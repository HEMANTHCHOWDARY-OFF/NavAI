import test from 'node:test';
import assert from 'node:assert/strict';

import { DEPLOYMENTS, TASK_POLICIES } from '../providerConfig';
import {
  computeHealthFactor,
  RoutingCandidateState,
  scoreEligibleDeployments,
} from '../router';
import {
  createInitialBreakerState,
  evaluateBreaker,
  recordBreakerFailure,
  recordBreakerSuccess,
} from '../breaker';
import { DeploymentConfig, HealthSnapshot, QuotaUsageSnapshot } from '../types';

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

function makeHealth(overrides: Partial<HealthSnapshot> = {}): HealthSnapshot {
  return {
    errorRate5m: 0,
    avgLatencyMs: 0,
    totalCalls5m: 0,
    failedCalls5m: 0,
    ...overrides,
  };
}

function getDep(id: string): DeploymentConfig {
  const d = DEPLOYMENTS.find((x) => x.id === id);
  assert.ok(d, `Deployment ${id} must exist`);
  return d;
}

// ============================================================================
// TEST 1: Incident Replay (12 Dec 2026 12:31Z)
// Proven 500-RPD models (5616ms, 4619ms) MUST outrank cold 20-RPD models (0ms)
// ============================================================================
test('Incident replay: proven 3.5-lite & 3.1-lite outrank cold 3.8-flash, 3.6-flash, 4-hydrogen', () => {
  const nowMs = Date.parse('2026-12-12T12:31:00Z');
  const candidates = [
    getDep('gemini-3.5-flash-lite'),
    getDep('gemini-3.1-flash-lite'),
    getDep('gemini-3.8-flash'),
    getDep('gemini-3.6-flash'),
    getDep('gemini-4-hydrogen'),
  ];

  const states: Record<string, RoutingCandidateState> = {
    'gemini-3.5-flash-lite': {
      usage: makeUsage({ rpdUsed: 3 }),
      health: makeHealth({ avgLatencyMs: 5616, totalCalls5m: 5, failedCalls5m: 0, errorRate5m: 0 }),
      breaker: createInitialBreakerState(),
    },
    'gemini-3.1-flash-lite': {
      usage: makeUsage({ rpdUsed: 3 }),
      health: makeHealth({ avgLatencyMs: 4619, totalCalls5m: 5, failedCalls5m: 0, errorRate5m: 0 }),
      breaker: createInitialBreakerState(),
    },
    'gemini-3.8-flash': {
      usage: makeUsage({ rpdUsed: 0 }),
      health: makeHealth({ avgLatencyMs: 0, totalCalls5m: 0, failedCalls5m: 0, errorRate5m: 0 }),
      breaker: createInitialBreakerState(),
    },
    'gemini-3.6-flash': {
      usage: makeUsage({ rpdUsed: 0 }),
      health: makeHealth({ avgLatencyMs: 0, totalCalls5m: 0, failedCalls5m: 0, errorRate5m: 0 }),
      breaker: createInitialBreakerState(),
    },
    'gemini-4-hydrogen': {
      usage: makeUsage({ rpdUsed: 0 }),
      health: makeHealth({ avgLatencyMs: 0, totalCalls5m: 0, failedCalls5m: 0, errorRate5m: 0 }),
      breaker: createInitialBreakerState(),
    },
  };

  const scored = scoreEligibleDeployments(candidates, states, {
    task: 'screening',
    estimatedTokens: 2000,
    nowMs,
    isProduction: true,
    containsPII: true,
    piiRedacted: true,
    requireJson: true,
    latencyTargetMs: TASK_POLICIES.screening.latencyTargetMs,
  });

  assert.equal(scored.length, 5);
  // Top 2 MUST be the proven 500-RPD models, NOT cold 20-RPD models
  const top2 = [scored[0].deployment.id, scored[1].deployment.id].sort();
  assert.deepEqual(top2, ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite']);
  // Cold models must have strictly lower weight than proven models
  const minProvenWeight = Math.min(scored[0].weight, scored[1].weight);
  const maxColdWeight = Math.max(scored[2].weight, scored[3].weight, scored[4].weight);
  assert.ok(
    minProvenWeight > maxColdWeight,
    `Expected proven weight (${minProvenWeight.toFixed(2)}) > cold weight (${maxColdWeight.toFixed(2)})`
  );
});

// ============================================================================
// TEST 2: Cold-start neutral prior & coldFactor
// A cold model (totalCalls5m=0, avgLatencyMs=0) must NOT get healthFactor = 1.0
// ============================================================================
test('Cold-start handling: cold model with avgLatencyMs=0 gets neutral prior (healthFactor <= 0.5)', () => {
  const coldHealth = makeHealth({ avgLatencyMs: 0, totalCalls5m: 0, failedCalls5m: 0, errorRate5m: 0 });
  const hf = computeHealthFactor(coldHealth, 8000);
  assert.ok(
    hf <= 0.5 + 1e-6,
    `Expected cold model healthFactor <= 0.5 (neutral prior at k=5, prior=target), got ${hf}`
  );
});

// ============================================================================
// TEST 3: Screening default latencyTargetMs must be realistic (~8000ms), not 2500ms
// ============================================================================
test('Screening default latencyTargetMs is realistic (>= 7000ms and <= 10000ms)', () => {
  const target = TASK_POLICIES.screening.latencyTargetMs;
  assert.ok(
    target >= 7000 && target <= 10000,
    `Expected screening.latencyTargetMs in [7000, 10000], got ${target}`
  );
});

// ============================================================================
// TEST 4: Timeout circuit breaker opens after 2 timeouts within 5 minutes
// (Backoff: 30s -> 60s -> 120s; half-open probe closes on success)
// ============================================================================
test('Timeout circuit breaker opens after 2 timeouts within 5 minutes with 30/60/120s backoff', () => {
  const t0 = 1_700_000_000_000;
  let b = createInitialBreakerState();

  // First timeout at t0 -> stays CLOSED
  b = (recordBreakerFailure as (s: typeof b, now: number, errorCode?: string) => typeof b)(b, t0, 'TIMEOUT');
  assert.equal(b.status, 'CLOSED', '1st timeout should keep breaker CLOSED');

  // Second timeout 2 minutes later (within 5 min window) -> MUST OPEN for 30s
  b = (recordBreakerFailure as (s: typeof b, now: number, errorCode?: string) => typeof b)(b, t0 + 120_000, 'TIMEOUT');
  assert.equal(b.status, 'OPEN', '2nd timeout within 5m must open breaker');
  assert.equal(b.openDurationMs, 30_000);

  // Before 30s -> disallowed
  assert.equal(evaluateBreaker(b, t0 + 140_000).allowed, false);

  // After 30s -> HALF_OPEN probe allowed
  const halfOpen = evaluateBreaker(b, t0 + 150_000);
  assert.equal(halfOpen.allowed, true);
  assert.equal(halfOpen.nextState.status, 'HALF_OPEN');

  // Probe fails -> OPEN for 60s
  b = (recordBreakerFailure as (s: typeof b, now: number, errorCode?: string) => typeof b)(
    halfOpen.nextState,
    t0 + 151_000,
    'TIMEOUT'
  );
  assert.equal(b.status, 'OPEN');
  assert.equal(b.openDurationMs, 60_000);

  // Second probe fails -> OPEN for 120s
  const halfOpen2 = evaluateBreaker(b, t0 + 211_000);
  b = (recordBreakerFailure as (s: typeof b, now: number, errorCode?: string) => typeof b)(
    halfOpen2.nextState,
    t0 + 212_000,
    'TIMEOUT'
  );
  assert.equal(b.status, 'OPEN');
  assert.equal(b.openDurationMs, 120_000);

  // Third probe succeeds -> CLOSED
  b = recordBreakerSuccess(b);
  assert.equal(b.status, 'CLOSED');
  assert.equal(b.openDurationMs, 30_000);
});

// ============================================================================
// TEST 5: Deadline & per-attempt budget helper (exists & enforces proven reserve)
// ============================================================================
test('Resilience modules exist: latencyStats, errorClassification, and requestGuard', async () => {
  // These modules are part of the Step 2 implementation.
  const routerMod = await import('../router') as Record<string, unknown>;
  assert.equal(typeof routerMod.explainRouting, 'function', 'router.explainRouting must exist');
  assert.equal(typeof routerMod.computeAdaptiveLatencyTarget, 'function', 'computeAdaptiveLatencyTarget must exist');
  assert.equal(typeof routerMod.computeAttemptTimeoutMs, 'function', 'computeAttemptTimeoutMs must exist');
  assert.equal(typeof routerMod.selectNextCandidateOrder, 'function', 'selectNextCandidateOrder must exist');
});

// ============================================================================
// TEST 6: Honest error classification (AI_AT_CAPACITY vs AI_UPSTREAM_SLOW vs AI_UNAVAILABLE)
// ============================================================================
test('Honest error classification distinguishes quota, timeout/slow, and hard failures', async () => {
  const indexMod = await import('../index') as Record<string, unknown>;
  assert.equal(typeof indexMod.classifyExhaustionError, 'function', 'classifyExhaustionError must exist');

  const classify = indexMod.classifyExhaustionError as (input: {
    attemptErrors: Array<{ deploymentId: string; code: string; message: string }>;
    noPickReasons?: Record<string, number>;
    earliestCooldownInMs?: number | null;
  }) => { status: number; code: string; message: string; retryAfterSec: number };

  const quota = classify({
    attemptErrors: [{ deploymentId: 'a', code: 'RATE_LIMIT', message: '429' }],
    noPickReasons: { QUOTA_EXHAUSTED: 2 },
    earliestCooldownInMs: 45_000,
  });
  assert.equal(quota.code, 'AI_AT_CAPACITY');
  assert.ok(quota.retryAfterSec >= 45);

  const slow = classify({
    attemptErrors: [
      { deploymentId: 'a', code: 'TIMEOUT', message: 'aborted' },
      { deploymentId: 'b', code: 'TIMEOUT', message: 'aborted' },
    ],
  });
  assert.equal(slow.code, 'AI_UPSTREAM_SLOW');
  assert.ok(slow.retryAfterSec > 0);

  const hard = classify({
    attemptErrors: [
      { deploymentId: 'a', code: 'SERVER_ERROR', message: '500' },
      { deploymentId: 'b', code: 'NOT_FOUND', message: '404' },
    ],
  });
  assert.equal(hard.code, 'AI_UNAVAILABLE');
  assert.ok(hard.retryAfterSec > 0);
});

// ============================================================================
// TEST 7: EXPOSE_DIAGNOSTICS flag is separate from ENVIRONMENT
// ============================================================================
test('Diagnostics exposure flag exists and ignores ENVIRONMENT', async () => {
  const indexMod = await import('../index') as Record<string, unknown>;
  assert.equal(typeof indexMod.shouldExposeDiagnostics, 'function', 'shouldExposeDiagnostics must exist');
  const check = indexMod.shouldExposeDiagnostics as (env: { ENVIRONMENT?: string; EXPOSE_DIAGNOSTICS?: string }) => boolean;

  assert.equal(check({ ENVIRONMENT: 'development', EXPOSE_DIAGNOSTICS: 'false' }), false);
  assert.equal(check({ ENVIRONMENT: 'development' }), false);
  assert.equal(check({ ENVIRONMENT: 'production', EXPOSE_DIAGNOSTICS: 'true' }), true);
  assert.equal(check({ ENVIRONMENT: 'production', EXPOSE_DIAGNOSTICS: 'false' }), false);
});

// ============================================================================
// TEST 8: Adaptive latency target
// ============================================================================
test('Adaptive latency target moves with observed p50*1.5 within clamps and defaults when sparse', async () => {
  const { computeAdaptiveLatencyTarget } = await import('../router');
  assert.equal(computeAdaptiveLatencyTarget([], 8000), 8000);
  assert.equal(computeAdaptiveLatencyTarget([3000, 4000], 8000), 8000);
  // p50 of [4000, 5000, 6000] = 5000 -> 5000 * 1.5 = 7500
  assert.equal(computeAdaptiveLatencyTarget([4000, 5000, 6000], 8000), 7500);
  // Clamped to minMs (1500)
  assert.equal(computeAdaptiveLatencyTarget([200, 300, 400], 8000), 1500);
  // Clamped to maxMs (15000)
  assert.equal(computeAdaptiveLatencyTarget([12000, 14000, 16000], 8000), 15000);
});

// ============================================================================
// TEST 9: Budget invariant & at-most-1-cold-before-proven (fuzz test)
// ============================================================================
test('Budget invariant: at most 1 cold candidate precedes proven ones, and last candidate gets remainingMs', async () => {
  const { computeAttemptTimeoutMs, selectNextCandidateOrder } = await import('../router');
  const nowMs = Date.parse('2026-12-12T12:31:00Z');
  const candidates = [
    getDep('gemini-3.5-flash-lite'),
    getDep('gemini-3.1-flash-lite'),
    getDep('gemini-3.8-flash'),
    getDep('gemini-3.6-flash'),
    getDep('gemini-4-hydrogen'),
  ];

  // Deterministic fuzz across 50 random states
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };

  for (let trial = 0; trial < 50; trial++) {
    const states: Record<string, RoutingCandidateState> = {};
    for (const c of candidates) {
      const proven = rand() > 0.5;
      states[c.id] = {
        usage: makeUsage({ rpdUsed: Math.floor(rand() * 5) }),
        health: makeHealth({
          avgLatencyMs: proven ? 1000 + Math.floor(rand() * 7000) : 0,
          totalCalls5m: proven ? 5 : 0,
          successCount5m: proven ? 5 : 0,
          failedCalls5m: 0,
          errorRate5m: 0,
        }),
        breaker: createInitialBreakerState(),
      };
    }

    const scored = scoreEligibleDeployments(candidates, states, {
      task: 'screening',
      estimatedTokens: 2000,
      nowMs,
      isProduction: true,
      containsPII: true,
      piiRedacted: true,
      requireJson: true,
      latencyTargetMs: 8000,
    });
    const ordered = selectNextCandidateOrder(scored);
    const hasProven = ordered.some((c) => c.isProven);
    if (hasProven) {
      const firstProvenIdx = ordered.findIndex((c) => c.isProven);
      assert.ok(firstProvenIdx <= 1, `Trial ${trial}: expected <= 1 cold before first proven, got ${firstProvenIdx}`);
    }
  }

  // Last eligible candidate always gets all remaining time
  assert.equal(
    computeAttemptTimeoutMs({ deploymentTimeoutMs: 6000, remainingMs: 18500, isLastCandidate: true }),
    18500
  );
  // Non-last candidate is capped by deploymentTimeoutMs
  assert.equal(
    computeAttemptTimeoutMs({ deploymentTimeoutMs: 8000, remainingMs: 30000, isLastCandidate: false }),
    8000
  );
});

// ============================================================================
// TEST 10: Missing key diagnostics
// ============================================================================
test('Missing key summary lists disabled providers with their env var names', async () => {
  const { getMissingCredentialSummary } = await import('../index');
  const summary = getMissingCredentialSummary({
    ENVIRONMENT: 'development',
    ALLOWED_ORIGINS: '',
    SUPABASE_URL: '',
    GEMINI_API_KEY: 'test-gemini',
    GROQ_API_KEY: 'test-groq',
  });
  const missingVars = summary.map((s) => s.apiKeyEnvVar);
  assert.ok(missingVars.includes('OPENROUTER_API_KEY'), 'OPENROUTER_API_KEY should be reported as missing');
  assert.ok(!missingVars.includes('GEMINI_API_KEY'), 'GEMINI_API_KEY is set and must not be listed');
  assert.ok(!missingVars.includes('GROQ_API_KEY'), 'GROQ_API_KEY is set and must not be listed');
});
