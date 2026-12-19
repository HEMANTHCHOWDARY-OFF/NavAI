import { BreakerState } from './types';

export const BREAKER_WINDOW_MS = 60_000;
export const BREAKER_FAILURE_THRESHOLD = 3;
export const BREAKER_TIMEOUT_WINDOW_MS = 5 * 60_000;
export const BREAKER_TIMEOUT_THRESHOLD = 2;
export const BREAKER_BACKOFF_SCHEDULE_MS = [30_000, 60_000, 120_000] as const;

export function createInitialBreakerState(): BreakerState {
  return {
    status: 'CLOSED',
    failuresInWindow: [],
    timeoutsInWindow: [],
    openedAtMs: null,
    openDurationMs: BREAKER_BACKOFF_SCHEDULE_MS[0],
    backoffLevel: 0,
    halfOpenProbeInFlight: false,
  };
}

/**
 * Pure state-transition check before sending a request.
 * Returns { allowed, nextState }.
 */
export function evaluateBreaker(
  state: BreakerState,
  nowMs: number
): { allowed: boolean; nextState: BreakerState } {
  if (state.status === 'CLOSED') {
    return { allowed: true, nextState: state };
  }

  if (state.status === 'OPEN') {
    const openedAt = state.openedAtMs ?? nowMs;
    if (nowMs - openedAt >= state.openDurationMs) {
      // Transition to HALF_OPEN and allow a single probe
      return {
        allowed: true,
        nextState: {
          ...state,
          status: 'HALF_OPEN',
          halfOpenProbeInFlight: true,
        },
      };
    }
    return { allowed: false, nextState: state };
  }

  // HALF_OPEN: allow only 1 probe at a time
  if (!state.halfOpenProbeInFlight) {
    return {
      allowed: true,
      nextState: {
        ...state,
        halfOpenProbeInFlight: true,
      },
    };
  }

  return { allowed: false, nextState: state };
}

export function recordBreakerSuccess(state: BreakerState): BreakerState {
  return {
    status: 'CLOSED',
    failuresInWindow: [],
    timeoutsInWindow: [],
    openedAtMs: null,
    openDurationMs: BREAKER_BACKOFF_SCHEDULE_MS[0],
    backoffLevel: 0,
    halfOpenProbeInFlight: false,
  };
}

/**
 * Records a breaker-eligible failure (429 / 5xx / timeout / network).
 * - Opens after 3 failures within 60s, OR 2 timeouts within 5 minutes.
 * - Exponential backoff: 30s -> 60s -> 120s.
 */
export function recordBreakerFailure(
  state: BreakerState,
  nowMs: number,
  errorCode?: string
): BreakerState {
  if (state.status === 'HALF_OPEN') {
    const nextLevel = Math.min(state.backoffLevel + 1, BREAKER_BACKOFF_SCHEDULE_MS.length - 1);
    return {
      status: 'OPEN',
      failuresInWindow: [nowMs],
      timeoutsInWindow: errorCode === 'TIMEOUT' ? [nowMs] : [],
      openedAtMs: nowMs,
      openDurationMs: BREAKER_BACKOFF_SCHEDULE_MS[nextLevel],
      backoffLevel: nextLevel,
      halfOpenProbeInFlight: false,
    };
  }

  const pruned = state.failuresInWindow.filter((ts) => nowMs - ts <= BREAKER_WINDOW_MS);
  pruned.push(nowMs);

  const prunedTimeouts = (state.timeoutsInWindow ?? []).filter(
    (ts) => nowMs - ts <= BREAKER_TIMEOUT_WINDOW_MS
  );
  if (errorCode === 'TIMEOUT') {
    prunedTimeouts.push(nowMs);
  }

  if (
    pruned.length >= BREAKER_FAILURE_THRESHOLD ||
    prunedTimeouts.length >= BREAKER_TIMEOUT_THRESHOLD
  ) {
    const nextLevel =
      state.status === 'OPEN'
        ? Math.min(state.backoffLevel + 1, BREAKER_BACKOFF_SCHEDULE_MS.length - 1)
        : state.backoffLevel;
    return {
      status: 'OPEN',
      failuresInWindow: pruned,
      timeoutsInWindow: prunedTimeouts,
      openedAtMs: nowMs,
      openDurationMs: BREAKER_BACKOFF_SCHEDULE_MS[nextLevel],
      backoffLevel: nextLevel,
      halfOpenProbeInFlight: false,
    };
  }

  return {
    ...state,
    failuresInWindow: pruned,
    timeoutsInWindow: prunedTimeouts,
  };
}
