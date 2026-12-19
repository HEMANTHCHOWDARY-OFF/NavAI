import { DeploymentConfig } from './types';
import { getEffectiveLimits, RoutingCandidateState } from './router';

export const FIXED_INTERVIEW_QUESTIONS = 8;

export interface InterviewBudgetInput {
  totalQuestions?: number;
}

export interface InterviewBudget {
  totalQuestions: number;
  worstCaseTurns: number;
  typicalTurns: number;
  estimatedChatTokens: number;
  estimatedWhisperSec: number;
  estimatedLiveTokens: number;
  estimatedLiveTpmPerConcurrent: number;
}

export function computeInterviewBudget(input: InterviewBudgetInput = {}): InterviewBudget {
  const totalQuestions = input.totalQuestions ? Math.min(FIXED_INTERVIEW_QUESTIONS, Math.max(1, input.totalQuestions)) : FIXED_INTERVIEW_QUESTIONS;
  const worstCaseTurns = totalQuestions;
  const typicalTurns = totalQuestions;

  return {
    totalQuestions,
    worstCaseTurns,
    typicalTurns,
    estimatedChatTokens: typicalTurns * 900 + 1300,
    estimatedWhisperSec: typicalTurns * 45,
    estimatedLiveTokens: 16 * 1750,
    estimatedLiveTpmPerConcurrent: 25_000,
  };
}

export interface AdmissionResult {
  admitted: boolean;
  mode: 'live' | 'text' | null;
  liveModelId?: string;
  reason?: string;
  retryAfterSeconds?: number;
}

/**
 * C6 Admission Rule:
 * Checks pooled headroom for Live Mode first (if preferred/available), then Text Mode.
 * If pooled headroom cannot finish the interview, denies admission with 0 credits charged.
 */
export function evaluateInterviewAdmission(
  deployments: DeploymentConfig[],
  states: Record<string, RoutingCandidateState>,
  budget: InterviewBudget,
  opts: {
    nowMs: number;
    isProduction: boolean;
    reservedLiveTokens: number;
    reservedChatCalls: number;
    reservedWhisperSec: number;
    preferredMode?: 'live' | 'text';
  }
): AdmissionResult {
  const { nowMs, isProduction, reservedLiveTokens, reservedChatCalls, reservedWhisperSec, preferredMode } = opts;

  // 1. Check Live Mode pooled headroom (unless text explicitly requested)
  if (preferredMode !== 'text') {
    const liveCandidates = deployments
      .filter(
        (d) =>
          d.enabled &&
          d.tasks.includes('interviewVoice') &&
          (!isProduction || d.productionOk) &&
          (states[d.id]?.breaker.status ?? 'CLOSED') !== 'OPEN' &&
          (states[d.id]?.usage.cooldownUntilMs ?? 0) <= nowMs
      )
      .sort((a, b) => (b.baseWeight.interviewVoice ?? 0) - (a.baseWeight.interviewVoice ?? 0));

    let totalLiveTpmHeadroom = 0;
    let bestLiveId: string | undefined;

    for (const d of liveCandidates) {
      const lim = getEffectiveLimits(d, nowMs, true);
      const tpmUsed = states[d.id]?.usage.tpmUsed ?? 0;
      const avail = Math.max(0, (lim.tpm ?? 0) - tpmUsed);
      if (avail >= budget.estimatedLiveTpmPerConcurrent && !bestLiveId) {
        bestLiveId = d.id;
      }
      totalLiveTpmHeadroom += avail;
    }

    if (bestLiveId && totalLiveTpmHeadroom - reservedLiveTokens >= budget.estimatedLiveTpmPerConcurrent) {
      return {
        admitted: true,
        mode: 'live',
        liveModelId: bestLiveId,
      };
    }
  }

  // 2. Check Text Mode pooled headroom (Chat calls + Evaluation + STT)
  const chatDeps = deployments.filter(
    (d) =>
      d.enabled &&
      d.tasks.includes('interview') &&
      (!isProduction || d.productionOk) &&
      (states[d.id]?.breaker.status ?? 'CLOSED') !== 'OPEN' &&
      (states[d.id]?.usage.cooldownUntilMs ?? 0) <= nowMs
  );

  let pooledChatRpdRemaining = 0;
  for (const d of chatDeps) {
    const lim = getEffectiveLimits(d, nowMs, true);
    const used = states[d.id]?.usage.rpdUsed ?? 0;
    if (lim.rpd !== undefined) {
      pooledChatRpdRemaining += Math.max(0, lim.rpd - used);
    }
  }

  const sttDeps = deployments.filter(
    (d) =>
      d.enabled &&
      d.tasks.includes('stt') &&
      (!isProduction || d.productionOk) &&
      (states[d.id]?.breaker.status ?? 'CLOSED') !== 'OPEN' &&
      (states[d.id]?.usage.cooldownUntilMs ?? 0) <= nowMs
  );

  let pooledWhisperSecRemaining = 0;
  for (const d of sttDeps) {
    const lim = getEffectiveLimits(d, nowMs, true);
    if (lim.audioSecondsPerDay !== undefined) {
      pooledWhisperSecRemaining += Math.max(0, lim.audioSecondsPerDay - (states[d.id]?.usage.audioSecDayUsed ?? 0));
    } else if (lim.rpd !== undefined) {
      // e.g. Gemini 3.5 Transcribe fallback
      pooledWhisperSecRemaining += Math.max(0, lim.rpd - (states[d.id]?.usage.rpdUsed ?? 0)) * 30;
    }
  }

  const neededCalls = budget.typicalTurns + 1;
  if (
    pooledChatRpdRemaining - reservedChatCalls >= neededCalls &&
    pooledWhisperSecRemaining - reservedWhisperSec >= budget.estimatedWhisperSec
  ) {
    return {
      admitted: true,
      mode: 'text',
    };
  }

  return {
    admitted: false,
    mode: null,
    reason: 'Pooled interview capacity is insufficient to guarantee completion.',
    retryAfterSeconds: 300,
  };
}
