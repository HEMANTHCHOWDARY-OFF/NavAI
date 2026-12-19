import test from 'node:test';
import assert from 'node:assert/strict';

import { DEPLOYMENTS } from '../providerConfig';
import { computeInterviewBudget, evaluateInterviewAdmission } from '../interviewAdmission';
import { pickDeployment, RoutingCandidateState } from '../router';
import { createInitialBreakerState } from '../breaker';
import { QuotaUsageSnapshot } from '../types';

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
  breakerStatus: 'CLOSED' | 'OPEN' = 'CLOSED'
): RoutingCandidateState {
  const breaker = createInitialBreakerState();
  if (breakerStatus === 'OPEN') {
    breaker.status = 'OPEN';
    breaker.openedAtMs = Date.now();
  }
  return {
    usage: makeUsage(usageOverrides),
    health: { errorRate5m: 0, avgLatencyMs: 300, totalCalls5m: 10, failedCalls5m: 0 },
    breaker,
  };
}

test('C6: computeInterviewBudget uses real durationMinutes, primaryQuestions, and maxFollowUps', () => {
  const b15 = computeInterviewBudget({ durationMinutes: 15, primaryQuestions: 12, maxFollowUps: 2 });
  assert.equal(b15.worstCaseTurns, 36);
  assert.equal(b15.typicalTurns, 18);
  assert.equal(b15.estimatedWhisperSec, 540);
  assert.equal(b15.estimatedLiveTokens, 15 * 1750);

  const b30 = computeInterviewBudget({ durationMinutes: 30, primaryQuestions: 15, maxFollowUps: 3 });
  assert.equal(b30.worstCaseTurns, 60);
  assert.equal(b30.typicalTurns, 23);
  assert.equal(b30.estimatedLiveTokens, 30 * 1750);
  assert.equal(b30.estimatedLiveTpmPerConcurrent, 45_000);
});

test('C6 Admission Control: admits Live -> falls back to Text -> denies when pooled headroom exhausted', () => {
  const states: Record<string, RoutingCandidateState> = {};
  for (const d of DEPLOYMENTS) {
    states[d.id] = makeState();
  }

  const budget15 = computeInterviewBudget({ durationMinutes: 15, primaryQuestions: 12, maxFollowUps: 2 });

  // 1. Live mode admitted when healthy
  const admLive = evaluateInterviewAdmission(DEPLOYMENTS, states, budget15, {
    nowMs: Date.now(),
    isProduction: true,
    reservedLiveTokens: 0,
    reservedChatCalls: 0,
    reservedWhisperSec: 0,
  });
  assert.equal(admLive.admitted, true);
  assert.equal(admLive.mode, 'live');
  assert.equal(admLive.liveModelId, 'gemini-live-2.5-native');

  // 2. When all Live models are OPEN, falls back cleanly to Text mode
  for (const d of DEPLOYMENTS.filter((x) => x.tasks.includes('interviewVoice'))) {
    states[d.id] = makeState({}, 'OPEN');
  }
  const admText = evaluateInterviewAdmission(DEPLOYMENTS, states, budget15, {
    nowMs: Date.now(),
    isProduction: true,
    reservedLiveTokens: 0,
    reservedChatCalls: 0,
    reservedWhisperSec: 0,
  });
  assert.equal(admText.admitted, true);
  assert.equal(admText.mode, 'text');

  // 3. When Whisper + Gemini Transcribe are also exhausted, denies admission (0 credits charged)
  for (const d of DEPLOYMENTS.filter((x) => x.tasks.includes('stt'))) {
    states[d.id] = makeState({}, 'OPEN');
  }
  const admDenied = evaluateInterviewAdmission(DEPLOYMENTS, states, budget15, {
    nowMs: Date.now(),
    isProduction: true,
    reservedLiveTokens: 0,
    reservedChatCalls: 0,
    reservedWhisperSec: 0,
  });
  assert.equal(admDenied.admitted, false);
  assert.equal(admDenied.mode, null);
});

test('Evaluation task always picks a Text model and never a Live API model', () => {
  const states: Record<string, RoutingCandidateState> = {};
  for (const d of DEPLOYMENTS) {
    states[d.id] = makeState();
  }

  const picked = pickDeployment(DEPLOYMENTS, states, {
    task: 'evaluation',
    estimatedTokens: 6000,
    nowMs: Date.now(),
    isProduction: true,
    containsPII: false,
    piiRedacted: true,
    requireJson: true,
    latencyTargetMs: 2500,
  });

  assert.ok(picked);
  assert.notEqual(picked.deployment.adapter, 'gemini-live');
  assert.equal(picked.deployment.capabilities.json, true);
});
