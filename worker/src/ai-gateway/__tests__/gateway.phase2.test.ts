import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

import { DEPLOYMENTS } from '../providerConfig';
import { isEligible, pickDeployment, RoutingCandidateState } from '../router';
import { createInitialBreakerState } from '../breaker';
import { openAiCompatAdapter } from '../providers/openai-compat';
import { generateWithWorkersAi, WorkersAiBinding } from '../providers/workers-ai';
import { transcribeWithGroqStt } from '../providers/groq-stt';
import { transcribeWithGeminiStt } from '../providers/gemini-stt';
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

function makeState(usageOverrides: Partial<QuotaUsageSnapshot> = {}): RoutingCandidateState {
  return {
    usage: makeUsage(usageOverrides),
    health: { errorRate5m: 0, avgLatencyMs: 200, totalCalls5m: 10, failedCalls5m: 0 },
    breaker: createInitialBreakerState(),
  };
}

test('C5: unverified/trial providers (Cerebras, NVIDIA, SambaNova) are excluded in production and allowed in staging', () => {
  const cerebras = DEPLOYMENTS.find((d) => d.id === 'cerebras-llama-70b')!;
  const nvidia = DEPLOYMENTS.find((d) => d.id === 'nvidia-llama-70b')!;
  const sambanova = DEPLOYMENTS.find((d) => d.id === 'sambanova-gpt-oss-120b')!;

  for (const dep of [cerebras, nvidia, sambanova]) {
    const prodCheck = isEligible(dep, makeState(), {
      task: 'screening',
      estimatedTokens: 1000,
      nowMs: Date.now(),
      isProduction: true,
      containsPII: true,
      piiRedacted: true,
      latencyTargetMs: 2500,
    });
    assert.equal(prodCheck.eligible, false, `${dep.id} should be blocked in production`);
    assert.equal(prodCheck.reason, 'NOT_PRODUCTION_OK');

    const stagingCheck = isEligible(dep, makeState(), {
      task: 'screening',
      estimatedTokens: 1000,
      nowMs: Date.now(),
      isProduction: false,
      containsPII: true,
      piiRedacted: true,
      latencyTargetMs: 2500,
    });
    assert.equal(stagingCheck.eligible, true, `${dep.id} should be allowed in staging`);
  }
});

test('OpenRouter :free blocks unredacted PII and allows redacted screening', () => {
  const orQwen = DEPLOYMENTS.find((d) => d.id === 'openrouter-qwen-free')!;

  const blocked = isEligible(orQwen, makeState(), {
    task: 'screening',
    estimatedTokens: 1500,
    nowMs: Date.now(),
    isProduction: true,
    containsPII: true,
    piiRedacted: false,
    latencyTargetMs: 2500,
  });
  assert.equal(blocked.eligible, false);
  assert.equal(blocked.reason, 'PII_POLICY_BLOCKED');

  const allowed = isEligible(orQwen, makeState(), {
    task: 'screening',
    estimatedTokens: 1500,
    nowMs: Date.now(),
    isProduction: true,
    containsPII: true,
    piiRedacted: true,
    latencyTargetMs: 2500,
  });
  assert.equal(allowed.eligible, true);
});

test('Workers AI adapter succeeds with binding and classifies neuron exhaustion as RATE_LIMIT', async () => {
  const workersDep = DEPLOYMENTS.find((d) => d.id === 'workers-ai-llama-8b')!;
  const okBinding: WorkersAiBinding = {
    async run() {
      return { response: '{"safe": true, "intent": "answer"}', usage: { prompt_tokens: 12, completion_tokens: 8, total_tokens: 20 } };
    },
  };

  const res = await generateWithWorkersAi(okBinding, workersDep, {
    messages: [{ role: 'user', content: 'Classify' }],
    expectJson: true,
    maxTokens: 100,
    temperature: 0,
    timeoutMs: 3000,
    apiKey: 'BINDING',
  });
  assert.equal(res.tokensUsed, 20);
  assert.ok(res.text.includes('"safe": true'));

  const quotaBinding: WorkersAiBinding = {
    async run() {
      throw new Error('Daily free Neuron quota exceeded (429)');
    },
  };

  await assert.rejects(
    () =>
      generateWithWorkersAi(quotaBinding, workersDep, {
        messages: [{ role: 'user', content: 'Classify' }],
        expectJson: true,
        maxTokens: 100,
        temperature: 0,
        timeoutMs: 3000,
        apiKey: 'BINDING',
      }),
    (err: unknown) => err instanceof GatewayProviderError && err.code === 'RATE_LIMIT'
  );
});

test('STT routing: audioSecondsPerDay exhaustion skips Whisper and picks Gemini 3.5 Transcribe', () => {
  const sttDeps = DEPLOYMENTS.filter((d) => d.tasks.includes('stt'));
  const states: Record<string, RoutingCandidateState> = {
    'groq-whisper-turbo': makeState({ audioSecDayUsed: 25_000 }), // > 28800 * 0.85 = 24,480
    'groq-whisper-v3': makeState({ audioSecDayUsed: 25_000 }),
    'gemini-3.5-transcribe': makeState(),
  };

  const pick = pickDeployment(sttDeps, states, {
    task: 'stt',
    estimatedTokens: 512,
    nowMs: Date.now(),
    isProduction: true,
    containsPII: false,
    piiRedacted: true,
    latencyTargetMs: 1500,
  });

  assert.equal(pick?.deployment.id, 'gemini-3.5-transcribe');
});

test('Fake STT & OpenAI-compat Server: Whisper 429 fallback to Gemini Transcribe & JSON screening', async () => {
  const server = http.createServer((req, res) => {
    if (req.url?.includes('/audio/transcriptions')) {
      res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '10' });
      res.end(JSON.stringify({ error: { message: 'Audio seconds per day (ASD) limit reached' } }));
      return;
    }
    if (req.url?.includes('gemini-3.5-transcribe:generateContent')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        candidates: [{ content: { parts: [{ text: 'I built microservices in TypeScript.' }] }, finishReason: 'STOP' }],
      }));
      return;
    }
    if (req.url?.includes('/chat/completions')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        choices: [{ message: { content: '{"requirements":["TypeScript"],"evidence":["5 years"]}' }, finish_reason: 'stop' }],
        usage: { prompt_tokens: 50, completion_tokens: 20, total_tokens: 70 },
      }));
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    const fakeWhisper = { ...DEPLOYMENTS.find((d) => d.id === 'groq-whisper-turbo')!, baseUrl };
    const fakeGeminiStt = { ...DEPLOYMENTS.find((d) => d.id === 'gemini-3.5-transcribe')!, baseUrl };
    const fakeCerebras = { ...DEPLOYMENTS.find((d) => d.id === 'cerebras-llama-70b')!, baseUrl };

    const dummyAudio = new Uint8Array([1, 2, 3, 4]).buffer;

    await assert.rejects(
      () =>
        transcribeWithGroqStt(fakeWhisper, {
          audioBuffer: dummyAudio,
          mimeType: 'audio/webm',
          fileName: 'audio.webm',
          timeoutMs: 3000,
          apiKey: 'gsk_test_123',
        }),
      (err: unknown) =>
        err instanceof GatewayProviderError &&
        err.code === 'RATE_LIMIT' &&
        err.isDailyQuota === true &&
        err.retryAfterMs === 10_000
    );

    const geminiSttRes = await transcribeWithGeminiStt(fakeGeminiStt, {
      audioBuffer: dummyAudio,
      mimeType: 'audio/webm',
      fileName: 'audio.webm',
      timeoutMs: 3000,
      apiKey: 'gem_test_123',
    });
    assert.equal(geminiSttRes.text, 'I built microservices in TypeScript.');

    const screeningRes = await openAiCompatAdapter.generate(fakeCerebras, {
      messages: [{ role: 'user', content: 'Extract JSON' }],
      expectJson: true,
      maxTokens: 500,
      temperature: 0,
      timeoutMs: 3000,
      apiKey: 'csk_test_123',
    });
    const parsed = JSON.parse(screeningRes.text) as { requirements: string[] };
    assert.deepEqual(parsed.requirements, ['TypeScript']);
  } finally {
    server.close();
  }
});
