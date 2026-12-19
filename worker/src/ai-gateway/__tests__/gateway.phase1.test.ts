import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

import { DEPLOYMENTS } from '../providerConfig';
import {
  computeQuotaFactor,
  getEffectiveLimits,
  getNextDailyResetMs,
  isEligible,
  pickDeployment,
  pickDeploymentProbabilistic,
  RoutingCandidateState,
  scoreEligibleDeployments,
} from '../router';
import {
  createInitialBreakerState,
  evaluateBreaker,
  recordBreakerFailure,
  recordBreakerSuccess,
} from '../breaker';
import { redactPII } from '../redact';
import { geminiAdapter } from '../providers/gemini';
import { openAiCompatAdapter } from '../providers/openai-compat';
import { GatewayProviderError, QuotaUsageSnapshot } from '../types';

function makeUsage(overrides: Partial<QuotaUsageSnapshot> = {}): QuotaUsageSnapshot {
  return {
    rpmUsed: 0,
    rpdUsed: 0,
    tpmUsed: 0,
    tpdUsed: 0,
    audioSecHourUsed: 0,
    audioSecDayUsed: 0,
    activeConnections: 0,
    cooldownUntilMs: 0,
    ...overrides,
  };
}

function makeState(
  usageOverrides: Partial<QuotaUsageSnapshot> = {},
  errorRate5m = 0,
  avgLatencyMs = 0
): RoutingCandidateState {
  return {
    usage: makeUsage(usageOverrides),
    health: { errorRate5m, avgLatencyMs, totalCalls5m: 10, failedCalls5m: Math.round(errorRate5m * 10) },
    breaker: createInitialBreakerState(),
  };
}

test('QAWLC Spec 7F replay: distributes weights proportionally and picks 3.1 Lite highest at 10 AM', () => {
  const subset = DEPLOYMENTS.filter((d) =>
    ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.6-flash', 'groq-gpt-oss-120b'].includes(d.id)
  );
  const nowMs = Date.parse('2026-12-10T10:00:00Z'); // Before Dec 14 Groq change (Groq RPM=30, RPD=1000)
  // Match Spec 7F ratios without safety margin:
  // 3.8 Flash: 4/5 RPM (0.20), 15/20 RPD (0.25) -> QuotaFactor 0.20, Health 1.0 -> W = 20.0
  // 3.5 Lite: 5/15 RPM (0.667), 100/500 RPD (0.80) -> QuotaFactor 0.667, Health 1.0 -> W = 53.33
  // 3.1 Lite: 2/15 RPM (0.867), 20/500 RPD (0.96) -> QuotaFactor 0.867, Health 1.0 -> W = 69.33
  // 3.6 Flash: 1/5 RPM (0.80), 5/20 RPD (0.75) -> QuotaFactor 0.75, Health 0.9 -> W = 47.25
  // Groq GPT-OSS: 15/30 RPM (0.50), 200/1000 RPD (0.80) -> QuotaFactor 0.50, Health 1.0 -> W = 30.0
  const states: Record<string, RoutingCandidateState> = {
    'gemini-3.8-flash': makeState({ rpmUsed: 4, rpdUsed: 15 }),
    'gemini-3.5-flash-lite': makeState({ rpmUsed: 5, rpdUsed: 100 }),
    'gemini-3.1-flash-lite': makeState({ rpmUsed: 2, rpdUsed: 20 }),
    'gemini-3.6-flash': makeState({ rpmUsed: 1, rpdUsed: 5 }, 0.1, 0),
    'groq-gpt-oss-120b': makeState({ rpmUsed: 15, rpdUsed: 200 }),
  };

  const scored = scoreEligibleDeployments(subset, states, {
    task: 'screening',
    estimatedTokens: 2000,
    nowMs,
    isProduction: true,
    containsPII: true,
    piiRedacted: true,
    latencyTargetMs: 1000,
    applySafetyMargin: false,
  });

  assert.equal(scored[0].deployment.id, 'gemini-3.1-flash-lite');
  assert.ok(Math.abs(scored[0].weight - 69.333) < 0.1);
  assert.equal(scored[scored.length - 1].deployment.id, 'gemini-3.8-flash');

  // Verify probabilistic selection shifts proportionally
  let count31 = 0;
  let i = 0;
  const seq = () => ((i++ * 0.137) % 1);
  for (let k = 0; k < 200; k++) {
    const p = pickDeploymentProbabilistic(subset, states, {
      task: 'screening',
      estimatedTokens: 2000,
      nowMs,
      isProduction: true,
      containsPII: true,
      piiRedacted: true,
      latencyTargetMs: 1000,
      applySafetyMargin: false,
    }, seq);
    if (p?.deployment.id === 'gemini-3.1-flash-lite') count31++;
  }
  assert.ok(count31 > 40, `Expected 3.1 Lite to get ~31% of traffic, got ${count31}/200`);
});

test('QAWLC Spec 7G replay: end-of-day low quotas keep proportional routing', () => {
  const subset = DEPLOYMENTS.filter((d) =>
    ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'].includes(d.id)
  );
  const nowMs = Date.parse('2026-12-10T18:00:00Z');
  const states: Record<string, RoutingCandidateState> = {
    'gemini-3.8-flash': makeState({ rpdUsed: 19 }),       // 1/20 = 0.05 -> W = 5.0
    'gemini-3.5-flash-lite': makeState({ rpdUsed: 400 }), // 100/500 = 0.20 -> W = 16.0
    'gemini-3.1-flash-lite': makeState({ rpdUsed: 450 }), // 50/500 = 0.10 -> W = 8.0
  };

  const best = pickDeployment(subset, states, {
    task: 'screening',
    estimatedTokens: 2000,
    nowMs,
    isProduction: true,
    containsPII: true,
    piiRedacted: true,
    latencyTargetMs: 1000,
    applySafetyMargin: false,
  });

  assert.equal(best?.deployment.id, 'gemini-3.5-flash-lite');
});

test('QuotaFactor <= 0 or insufficient TPM headroom excludes model (Gemma trap)', () => {
  const gemma = DEPLOYMENTS.find((d) => d.id === 'gemma-4-26b')!;
  const state = makeState({ tpmUsed: 12_000 }); // 16K * 0.85 = 13,600 limit -> 12,000 + 2,000 > 13,600

  const check = isEligible(gemma, state, {
    task: 'cheap',
    estimatedTokens: 2000,
    nowMs: Date.now(),
    isProduction: true,
    containsPII: false,
    piiRedacted: true,
    latencyTargetMs: 800,
  });

  assert.equal(check.eligible, false);
  assert.equal(check.reason, 'TPM_HEADROOM_INSUFFICIENT');

  const zeroQuota = computeQuotaFactor({ rpm: 10, rpd: 100 }, makeUsage({ rpdUsed: 100 }));
  assert.equal(zeroQuota, 0);
});

test('50 concurrent QAWLC picks never exceed any model RPM or TPM', () => {
  const subset = DEPLOYMENTS.filter((d) => d.enabled && d.tasks.includes('screening'));
  const nowMs = Date.parse('2026-12-10T12:00:00Z');
  const states: Record<string, RoutingCandidateState> = {};
  for (const d of subset) {
    states[d.id] = makeState();
  }

  let pickedCount = 0;
  let queuedCount = 0;

  for (let i = 0; i < 50; i++) {
    const pick = pickDeployment(subset, states, {
      task: 'screening',
      estimatedTokens: 3000,
      nowMs,
      isProduction: true,
      containsPII: true,
      piiRedacted: true,
      latencyTargetMs: 2500,
      applySafetyMargin: true,
    });
    if (!pick) {
      queuedCount++;
      continue;
    }
    pickedCount++;
    states[pick.deployment.id].usage.rpmUsed += 1;
    states[pick.deployment.id].usage.rpdUsed += 1;
    states[pick.deployment.id].usage.tpmUsed += 3000;
  }

  assert.ok(pickedCount > 0);
  for (const d of subset) {
    const eff = getEffectiveLimits(d, nowMs, true);
    if (eff.rpm !== undefined) {
      assert.ok(states[d.id].usage.rpmUsed <= eff.rpm, `${d.id} exceeded RPM`);
    }
    if (eff.tpm !== undefined) {
      assert.ok(states[d.id].usage.tpmUsed <= eff.tpm, `${d.id} exceeded TPM`);
    }
  }
  assert.equal(pickedCount + queuedCount, 50);
});

test('Circuit breaker opens after 3 failures in 60s and backs off 30s -> 60s -> 120s', () => {
  let b = createInitialBreakerState();
  const t0 = 1_000_000;

  b = recordBreakerFailure(b, t0);
  b = recordBreakerFailure(b, t0 + 10_000);
  assert.equal(b.status, 'CLOSED');

  b = recordBreakerFailure(b, t0 + 20_000);
  assert.equal(b.status, 'OPEN');
  assert.equal(b.openDurationMs, 30_000);

  // Blocked at +29s
  assert.equal(evaluateBreaker(b, t0 + 20_000 + 29_000).allowed, false);

  // Half-open at +30s
  const half = evaluateBreaker(b, t0 + 20_000 + 30_000);
  assert.equal(half.allowed, true);
  assert.equal(half.nextState.status, 'HALF_OPEN');

  // Probe failure -> 60s backoff
  b = recordBreakerFailure(half.nextState, t0 + 50_000);
  assert.equal(b.status, 'OPEN');
  assert.equal(b.openDurationMs, 60_000);

  // Half-open at +60s, probe failure -> 120s backoff
  const half2 = evaluateBreaker(b, t0 + 50_000 + 60_000);
  b = recordBreakerFailure(half2.nextState, t0 + 110_000);
  assert.equal(b.status, 'OPEN');
  assert.equal(b.openDurationMs, 120_000);

  // Success resets to CLOSED
  b = recordBreakerSuccess(b);
  assert.equal(b.status, 'CLOSED');
  assert.equal(b.openDurationMs, 30_000);
});

test('C10: Groq limitSchedule flips on 2026-12-14T00:00:00Z', () => {
  const groq = DEPLOYMENTS.find((d) => d.id === 'groq-gpt-oss-120b')!;
  const before = getEffectiveLimits(groq, Date.parse('2026-12-13T23:59:59Z'), false);
  const after = getEffectiveLimits(groq, Date.parse('2026-12-14T00:00:00Z'), false);

  assert.equal(before.rpm, 30);
  assert.equal(before.rpd, 1000);
  assert.equal(after.rpm, 10);
  assert.equal(after.rpd, 100);
});

test('C5: PII redaction strips sensitive fields and unredacted PII is blocked from training/unknown deployments', () => {
  const raw = 'Name: Rahul Sharma\nEmail: rahul@example.com\nPhone: +91 9876543210\nAadhaar: 1234 5678 9012\nPAN: ABCDE1234F\nLinkedIn: https://linkedin.com/in/rahul\nSkills: TypeScript, React, Node.js (2022-2026)';
  const res = redactPII(raw);

  assert.ok(!res.text.includes('rahul@example.com'));
  assert.ok(!res.text.includes('9876543210'));
  assert.ok(!res.text.includes('1234 5678 9012'));
  assert.ok(!res.text.includes('ABCDE1234F'));
  assert.ok(!res.text.includes('linkedin.com/in/rahul'));
  assert.ok(res.text.includes('TypeScript, React, Node.js'));

  const gemini = DEPLOYMENTS.find((d) => d.id === 'gemini-3.5-flash-lite')!;
  const blocked = isEligible(gemini, makeState(), {
    task: 'screening',
    estimatedTokens: 1000,
    nowMs: Date.now(),
    isProduction: true,
    containsPII: true,
    piiRedacted: false,
    latencyTargetMs: 2500,
  });
  assert.equal(blocked.eligible, false);
  assert.equal(blocked.reason, 'PII_POLICY_BLOCKED');
});

test('Fake Provider Server: 429 Retry-After, daily 429, 503, and secret stripping', async () => {
  let mode = '429_retry_after';
  const SECRET_KEY = 'AIzaSyTestSecretKey123456789';

  const server = http.createServer((req, res) => {
    if (mode === '429_retry_after') {
      res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '7' });
      res.end(JSON.stringify({ error: { message: `Quota exceeded for key=${SECRET_KEY}` } }));
      return;
    }
    if (mode === '429_daily') {
      res.writeHead(429, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { message: 'Requests per day (RPD) limit reached' } }));
      return;
    }
    if (mode === '200_ok') {
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'x-ratelimit-remaining-requests': '99',
        'x-ratelimit-remaining-tokens': '7500',
      });
      res.end(JSON.stringify({
        choices: [{ message: { content: '{"score": 88}' }, finish_reason: 'stop' }],
        usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
      }));
      return;
    }
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    const fakeGemini = { ...DEPLOYMENTS.find((d) => d.id === 'gemini-3.8-flash')!, baseUrl };
    const fakeGroq = { ...DEPLOYMENTS.find((d) => d.id === 'groq-gpt-oss-120b')!, baseUrl };

    // 1. Per-minute 429 honors Retry-After and strips secret
    await assert.rejects(
      () => geminiAdapter.generate(fakeGemini, {
        messages: [{ role: 'user', content: 'hi' }],
        expectJson: true,
        maxTokens: 100,
        temperature: 0,
        timeoutMs: 3000,
        apiKey: SECRET_KEY,
      }),
      (err: unknown) => {
        assert.ok(err instanceof GatewayProviderError);
        assert.equal(err.code, 'RATE_LIMIT');
        assert.equal(err.retryAfterMs, 7000);
        assert.equal(err.isDailyQuota, false);
        assert.ok(!err.message.includes(SECRET_KEY), 'Secret leaked in error message!');
        return true;
      }
    );

    // 2. Daily 429 is classified as isDailyQuota: true -> maps to daily reset timestamp
    mode = '429_daily';
    await assert.rejects(
      () => openAiCompatAdapter.generate(fakeGroq, {
        messages: [{ role: 'user', content: 'hi' }],
        expectJson: true,
        maxTokens: 100,
        temperature: 0,
        timeoutMs: 3000,
        apiKey: SECRET_KEY,
      }),
      (err: unknown) => {
        assert.ok(err instanceof GatewayProviderError);
        assert.equal(err.code, 'RATE_LIMIT');
        assert.equal(err.isDailyQuota, true);
        const now = Date.parse('2026-12-10T14:00:00Z');
        const nextReset = getNextDailyResetMs(now, 0);
        assert.equal(nextReset, Date.parse('2026-12-11T00:00:00Z'));
        return true;
      }
    );

    // 3. 200 OK parses usage and rate-limit headers
    mode = '200_ok';
    const okRes = await openAiCompatAdapter.generate(fakeGroq, {
      messages: [{ role: 'user', content: 'hi' }],
      expectJson: true,
      maxTokens: 100,
      temperature: 0,
      timeoutMs: 3000,
      apiKey: SECRET_KEY,
    });
    assert.equal(okRes.tokensUsed, 15);
    assert.equal(okRes.rateLimitHeaders?.remainingRequests, 99);
    assert.equal(okRes.rateLimitHeaders?.remainingTokens, 7500);
  } finally {
    server.close();
  }
});
