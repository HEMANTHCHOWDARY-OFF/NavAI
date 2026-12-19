import {
  BreakerState,
  DeploymentConfig,
  HealthSnapshot,
  ProviderLimits,
  QuotaUsageSnapshot,
  TaskType,
} from './types';
import { evaluateBreaker } from './breaker';
import { COLD_START_CONFIG, SAFETY_MARGIN_DEFAULT } from './providerConfig';

export interface RoutingCandidateState {
  usage: QuotaUsageSnapshot;
  health: HealthSnapshot;
  breaker: BreakerState;
}

export interface RoutingContext {
  task: TaskType;
  estimatedTokens: number;
  nowMs: number;
  isProduction: boolean;
  containsPII: boolean;
  piiRedacted: boolean;
  requireStream?: boolean;
  requireJson?: boolean;
  latencyTargetMs: number;
  excludeIds?: Set<string>;
  disabledKillSwitchIds?: Set<string>;
  applySafetyMargin?: boolean; // default true
}

export interface RoutingPolicyConfig {
  pseudoSamplesK?: number;
  coldFactor?: number;
  minProvenSuccesses?: number;
}

export interface ScoredCandidate {
  deployment: DeploymentConfig;
  effectiveLimits: ProviderLimits;
  quotaFactor: number;
  healthFactor: number;
  effectiveLatencyMs: number;
  isProven: boolean;
  coldFactorApplied: number;
  weight: number;
  score: number;
  minRemainingRatio: number;
}

export interface RoutingExplanationEntry {
  id: string;
  vendor: string;
  eligible: boolean;
  reason?: string;
  quotaFactor: number;
  healthFactor: number;
  effectiveLatencyMs: number;
  sampleCount: number;
  successCount5m: number;
  isProven: boolean;
  coldFactorApplied: number;
  baseWeight: number;
  weight: number;
  score: number | null;
}

export function isProvenDeployment(
  health: HealthSnapshot,
  minProvenSuccesses: number = COLD_START_CONFIG.minProvenSuccesses
): boolean {
  const successes =
    health.successCount5m ?? Math.max(0, health.totalCalls5m - health.failedCalls5m);
  return successes >= minProvenSuccesses;
}

export function computeEffectiveLatencyMs(
  health: HealthSnapshot,
  latencyTargetMs: number,
  pseudoSamplesK: number = COLD_START_CONFIG.pseudoSamplesK
): number {
  const n = Math.max(0, health.sampleCount ?? health.totalCalls5m);
  const prior = Math.max(1, latencyTargetMs);
  const avg = Math.max(0, health.avgLatencyMs);
  if (n === 0 || avg === 0) {
    return prior;
  }
  return (n * avg + pseudoSamplesK * prior) / (n + pseudoSamplesK);
}

/**
 * Adaptive latency target per task: clamp(p50 * 1.5, minMs, maxMs),
 * falling back to defaultTargetMs when fewer than 3 samples exist.
 */
export function computeAdaptiveLatencyTarget(
  successLatenciesMs: number[],
  defaultTargetMs: number,
  minMs: number = COLD_START_CONFIG.adaptiveTargetMinMs,
  maxMs: number = COLD_START_CONFIG.adaptiveTargetMaxMs,
  multiplier: number = COLD_START_CONFIG.adaptiveTargetMultiplier
): number {
  const valid = successLatenciesMs.filter((v) => Number.isFinite(v) && v > 0).sort((a, b) => a - b);
  if (valid.length < 3) {
    return defaultTargetMs;
  }
  const mid = Math.floor(valid.length / 2);
  const p50 = valid.length % 2 === 1 ? valid[mid] : (valid[mid - 1] + valid[mid]) / 2;
  return Math.max(minMs, Math.min(maxMs, Math.round(p50 * multiplier)));
}

/**
 * Per-attempt timeout:
 * - Last eligible candidate gets all remaining time (floored at 1500ms).
 * - Otherwise min(deploymentTimeoutMs, max(remainingMs * 0.4, minAttemptMs)).
 */
export function computeAttemptTimeoutMs(params: {
  deploymentTimeoutMs: number;
  remainingMs: number;
  isLastCandidate: boolean;
  minAttemptMs?: number;
}): number {
  const remaining = Math.max(1500, Math.floor(params.remainingMs));
  if (params.isLastCandidate) {
    return remaining;
  }
  const minAttempt = params.minAttemptMs ?? COLD_START_CONFIG.minAttemptMs;
  const budget = Math.min(params.deploymentTimeoutMs, Math.max(Math.floor(remaining * 0.4), minAttempt));
  return Math.max(1500, Math.min(remaining, budget));
}

/**
 * Ensures at most one cold/unproven candidate precedes proven candidates when proven ones exist.
 */
export function selectNextCandidateOrder(
  scored: ScoredCandidate[]
): ScoredCandidate[] {
  const hasProven = scored.some((c) => c.isProven);
  if (!hasProven) return scored;

  const proven = scored.filter((c) => c.isProven);
  const cold = scored.filter((c) => !c.isProven);
  // If top-ranked candidate is cold, allow at most 1 cold before proven candidates
  if (scored.length > 0 && !scored[0].isProven) {
    return [cold[0], ...proven, ...cold.slice(1)];
  }
  return [...proven, ...cold];
}

/**
 * Resolves active limits for a deployment at `nowMs` (applying C10 limitSchedule)
 * and multiplies by safetyMargin (default 0.85) when `applySafetyMargin` is true.
 */
export function getEffectiveLimits(
  deployment: DeploymentConfig,
  nowMs: number,
  applySafetyMargin = true
): ProviderLimits {
  let activeLimits: ProviderLimits = { ...deployment.limits };

  if (deployment.limitSchedule && deployment.limitSchedule.length > 0) {
    const sorted = [...deployment.limitSchedule].sort(
      (a, b) => Date.parse(a.effectiveFrom) - Date.parse(b.effectiveFrom)
    );
    for (const entry of sorted) {
      if (nowMs >= Date.parse(entry.effectiveFrom)) {
        activeLimits = { ...activeLimits, ...entry.limits };
      }
    }
  }

  if (!applySafetyMargin) {
    return activeLimits;
  }

  const margin = deployment.safetyMargin ?? SAFETY_MARGIN_DEFAULT;
  const scaled: ProviderLimits = {};
  if (activeLimits.rpm !== undefined) scaled.rpm = Math.max(1, Math.floor(activeLimits.rpm * margin));
  if (activeLimits.rpd !== undefined) scaled.rpd = Math.max(1, Math.floor(activeLimits.rpd * margin));
  if (activeLimits.tpm !== undefined) scaled.tpm = Math.max(1, Math.floor(activeLimits.tpm * margin));
  if (activeLimits.tpd !== undefined) scaled.tpd = Math.max(1, Math.floor(activeLimits.tpd * margin));
  if (activeLimits.audioSecondsPerHour !== undefined) {
    scaled.audioSecondsPerHour = Math.max(1, Math.floor(activeLimits.audioSecondsPerHour * margin));
  }
  if (activeLimits.audioSecondsPerDay !== undefined) {
    scaled.audioSecondsPerDay = Math.max(1, Math.floor(activeLimits.audioSecondsPerDay * margin));
  }
  return scaled;
}

/**
 * QuotaFactor = MIN(remainingRPM/limitRPM, remainingRPD/limitRPD, remainingTPM/limitTPM, ...)
 * Includes only limits that exist on the deployment.
 */
export function computeQuotaFactor(limits: ProviderLimits, usage: QuotaUsageSnapshot): number {
  const ratios: number[] = [];

  if (limits.rpm !== undefined && limits.rpm > 0) {
    ratios.push(Math.max(0, limits.rpm - usage.rpmUsed) / limits.rpm);
  }
  if (limits.rpd !== undefined && limits.rpd > 0) {
    ratios.push(Math.max(0, limits.rpd - usage.rpdUsed) / limits.rpd);
  }
  if (limits.tpm !== undefined && limits.tpm > 0) {
    ratios.push(Math.max(0, limits.tpm - usage.tpmUsed) / limits.tpm);
  }
  if (limits.tpd !== undefined && limits.tpd > 0) {
    ratios.push(Math.max(0, limits.tpd - usage.tpdUsed) / limits.tpd);
  }
  if (limits.audioSecondsPerHour !== undefined && limits.audioSecondsPerHour > 0) {
    ratios.push(Math.max(0, limits.audioSecondsPerHour - usage.audioSecHourUsed) / limits.audioSecondsPerHour);
  }
  if (limits.audioSecondsPerDay !== undefined && limits.audioSecondsPerDay > 0) {
    ratios.push(Math.max(0, limits.audioSecondsPerDay - usage.audioSecDayUsed) / limits.audioSecondsPerDay);
  }

  if (ratios.length === 0) return 1;
  return Math.min(...ratios);
}

/**
 * HealthFactor = (1 - errorRate_5min) * (1 / (1 + effectiveLatencyMs / latencyTargetMs))
 * where effectiveLatencyMs uses Bayesian smoothing with k=5 pseudo-samples and prior=latencyTargetMs.
 * Cold deployments (0 samples) receive effectiveLatencyMs = latencyTargetMs -> healthFactor = 0.5.
 */
export function computeHealthFactor(
  health: HealthSnapshot,
  latencyTargetMs: number,
  opts?: RoutingPolicyConfig
): number {
  const safeTarget = Math.max(1, latencyTargetMs);
  const clampedError = Math.min(1, Math.max(0, health.errorRate5m));
  const effectiveLatency = computeEffectiveLatencyMs(
    health,
    safeTarget,
    opts?.pseudoSamplesK ?? COLD_START_CONFIG.pseudoSamplesK
  );
  const latencyPenalty = 1 / (1 + effectiveLatency / safeTarget);
  return (1 - clampedError) * latencyPenalty;
}

export function isEligible(
  deployment: DeploymentConfig,
  state: RoutingCandidateState,
  ctx: RoutingContext
): { eligible: boolean; reason?: string; effectiveLimits: ProviderLimits } {
  const effectiveLimits = getEffectiveLimits(
    deployment,
    ctx.nowMs,
    ctx.applySafetyMargin ?? true
  );

  if (!deployment.enabled) {
    return { eligible: false, reason: 'DISABLED_IN_CONFIG', effectiveLimits };
  }
  if (ctx.disabledKillSwitchIds?.has(deployment.id)) {
    return { eligible: false, reason: 'KILL_SWITCH_DISABLED', effectiveLimits };
  }
  if (ctx.excludeIds?.has(deployment.id)) {
    return { eligible: false, reason: 'EXCLUDED_AFTER_FAILURE', effectiveLimits };
  }
  if (!deployment.tasks.includes(ctx.task)) {
    return { eligible: false, reason: 'TASK_MISMATCH', effectiveLimits };
  }
  if (ctx.isProduction && !deployment.productionOk) {
    return { eligible: false, reason: 'NOT_PRODUCTION_OK', effectiveLimits };
  }
  // C5: PII tasks may only hit `no_training` deployments, OR any deployment after mandatory redaction
  if (ctx.containsPII && !ctx.piiRedacted && deployment.dataPolicy !== 'no_training') {
    return { eligible: false, reason: 'PII_POLICY_BLOCKED', effectiveLimits };
  }
  if (ctx.requireStream && !deployment.capabilities.stream) {
    return { eligible: false, reason: 'STREAM_UNSUPPORTED', effectiveLimits };
  }
  if (ctx.requireJson && !deployment.capabilities.json) {
    return { eligible: false, reason: 'JSON_UNSUPPORTED', effectiveLimits };
  }
  if (state.usage.cooldownUntilMs > ctx.nowMs) {
    return { eligible: false, reason: 'COOLDOWN_ACTIVE', effectiveLimits };
  }

  const breakerEval = evaluateBreaker(state.breaker, ctx.nowMs);
  if (!breakerEval.allowed) {
    return { eligible: false, reason: 'BREAKER_OPEN', effectiveLimits };
  }

  const quotaFactor = computeQuotaFactor(effectiveLimits, state.usage);
  if (quotaFactor <= 0) {
    return { eligible: false, reason: 'QUOTA_EXHAUSTED', effectiveLimits };
  }

  if (
    effectiveLimits.tpm !== undefined &&
    state.usage.tpmUsed + ctx.estimatedTokens > effectiveLimits.tpm
  ) {
    return { eligible: false, reason: 'TPM_HEADROOM_INSUFFICIENT', effectiveLimits };
  }

  const baseWeight = deployment.baseWeight[ctx.task] ?? 0;
  if (baseWeight <= 0) {
    return { eligible: false, reason: 'ZERO_BASE_WEIGHT', effectiveLimits };
  }

  return { eligible: true, effectiveLimits };
}

/**
 * Scores all eligible deployments using QAWLC with cold-start protection:
 * W_i = BaseWeight_i[task] * QuotaFactor_i * HealthFactor_i * ColdFactor_i
 * Score_i = (activeConnections_i + 1) / W_i
 */
export function scoreEligibleDeployments(
  deployments: DeploymentConfig[],
  states: Record<string, RoutingCandidateState>,
  ctx: RoutingContext,
  opts?: RoutingPolicyConfig
): ScoredCandidate[] {
  const scored: ScoredCandidate[] = [];
  const coldFactorCfg = opts?.coldFactor ?? COLD_START_CONFIG.coldFactor;
  const minProven = opts?.minProvenSuccesses ?? COLD_START_CONFIG.minProvenSuccesses;

  for (const deployment of deployments) {
    const state = states[deployment.id];
    if (!state) continue;

    const check = isEligible(deployment, state, ctx);
    if (!check.eligible) continue;

    const quotaFactor = computeQuotaFactor(check.effectiveLimits, state.usage);
    const effectiveLatencyMs = computeEffectiveLatencyMs(
      state.health,
      ctx.latencyTargetMs,
      opts?.pseudoSamplesK ?? COLD_START_CONFIG.pseudoSamplesK
    );
    const healthFactor = computeHealthFactor(state.health, ctx.latencyTargetMs, opts);
    const isProven = isProvenDeployment(state.health, minProven);
    const coldFactorApplied = isProven ? 1 : coldFactorCfg;
    const baseWeight = deployment.baseWeight[ctx.task] ?? 0;
    const weight = baseWeight * quotaFactor * healthFactor * coldFactorApplied;

    if (weight <= 0) continue;

    const score = (state.usage.activeConnections + 1) / weight;
    scored.push({
      deployment,
      effectiveLimits: check.effectiveLimits,
      quotaFactor,
      healthFactor,
      effectiveLatencyMs,
      isProven,
      coldFactorApplied,
      weight,
      score,
      minRemainingRatio: quotaFactor,
    });
  }

  // Lowest score wins; break ties by higher BaseWeight
  scored.sort((a, b) => {
    if (Math.abs(a.score - b.score) > 1e-9) {
      return a.score - b.score;
    }
    const bwA = a.deployment.baseWeight[ctx.task] ?? 0;
    const bwB = b.deployment.baseWeight[ctx.task] ?? 0;
    return bwB - bwA;
  });

  return scored;
}

/**
 * Returns full routing explanation for every task-matching deployment (used by /api/ai/health & diagnostics).
 */
export function explainRouting(
  deployments: DeploymentConfig[],
  states: Record<string, RoutingCandidateState>,
  ctx: RoutingContext,
  opts?: RoutingPolicyConfig
): RoutingExplanationEntry[] {
  const coldFactorCfg = opts?.coldFactor ?? COLD_START_CONFIG.coldFactor;
  const minProven = opts?.minProvenSuccesses ?? COLD_START_CONFIG.minProvenSuccesses;

  return deployments
    .filter((d) => d.tasks.includes(ctx.task))
    .map((deployment) => {
      const state = states[deployment.id];
      const baseWeight = deployment.baseWeight[ctx.task] ?? 0;
      if (!state) {
        return {
          id: deployment.id,
          vendor: deployment.vendor,
          eligible: false,
          reason: 'NO_STATE',
          quotaFactor: 0,
          healthFactor: 0,
          effectiveLatencyMs: ctx.latencyTargetMs,
          sampleCount: 0,
          successCount5m: 0,
          isProven: false,
          coldFactorApplied: coldFactorCfg,
          baseWeight,
          weight: 0,
          score: null,
        };
      }

      const check = isEligible(deployment, state, ctx);
      const quotaFactor = computeQuotaFactor(check.effectiveLimits, state.usage);
      const effectiveLatencyMs = computeEffectiveLatencyMs(
        state.health,
        ctx.latencyTargetMs,
        opts?.pseudoSamplesK ?? COLD_START_CONFIG.pseudoSamplesK
      );
      const healthFactor = computeHealthFactor(state.health, ctx.latencyTargetMs, opts);
      const isProven = isProvenDeployment(state.health, minProven);
      const coldFactorApplied = isProven ? 1 : coldFactorCfg;
      const weight = baseWeight * quotaFactor * healthFactor * coldFactorApplied;
      const score = check.eligible && weight > 0 ? (state.usage.activeConnections + 1) / weight : null;
      const sampleCount = state.health.sampleCount ?? state.health.totalCalls5m;
      const successCount5m =
        state.health.successCount5m ?? Math.max(0, state.health.totalCalls5m - state.health.failedCalls5m);

      return {
        id: deployment.id,
        vendor: deployment.vendor,
        eligible: check.eligible,
        reason: check.reason,
        quotaFactor,
        healthFactor,
        effectiveLatencyMs: Math.round(effectiveLatencyMs),
        sampleCount,
        successCount5m,
        isProven,
        coldFactorApplied,
        baseWeight,
        weight: Number(weight.toFixed(3)),
        score: score !== null ? Number(score.toFixed(6)) : null,
      };
    });
}

/**
 * Deterministic production selector (lowest Score_i).
 */
export function pickDeployment(
  deployments: DeploymentConfig[],
  states: Record<string, RoutingCandidateState>,
  ctx: RoutingContext
): ScoredCandidate | null {
  const ranked = scoreEligibleDeployments(deployments, states, ctx);
  return ranked.length > 0 ? ranked[0] : null;
}

/**
 * Probabilistic selector P_i = W_i / sum(W) for testing (spec 7B / 7F).
 */
export function pickDeploymentProbabilistic(
  deployments: DeploymentConfig[],
  states: Record<string, RoutingCandidateState>,
  ctx: RoutingContext,
  rand = Math.random
): ScoredCandidate | null {
  const scored = scoreEligibleDeployments(deployments, states, ctx);
  if (scored.length === 0) return null;

  const totalWeight = scored.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight <= 0) return null;

  let threshold = rand() * totalWeight;
  for (const item of scored) {
    threshold -= item.weight;
    if (threshold <= 0) return item;
  }
  return scored[scored.length - 1];
}

/**
 * Computes next UTC daily reset timestamp for a deployment's dailyResetHourUtc.
 */
export function getNextDailyResetMs(nowMs: number, resetHourUtc = 0): number {
  const d = new Date(nowMs);
  const resetToday = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), resetHourUtc, 0, 0, 0);
  if (nowMs < resetToday) {
    return resetToday;
  }
  return resetToday + 86_400_000;
}
