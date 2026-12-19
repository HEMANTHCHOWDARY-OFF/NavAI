import {
  BreakerState,
  CoordinatorReport,
  HealthSnapshot,
  PickResult,
  QuotaUsageSnapshot,
  TaskType,
} from './types';
import { DEPLOYMENTS, TASK_POLICIES, getDeploymentById } from './providerConfig';
import {
  createInitialBreakerState,
  evaluateBreaker,
  recordBreakerFailure,
  recordBreakerSuccess,
} from './breaker';
import {
  RoutingCandidateState,
  computeAdaptiveLatencyTarget,
  explainRouting,
  getEffectiveLimits,
  getNextDailyResetMs,
  isEligible,
  scoreEligibleDeployments,
  selectNextCandidateOrder,
} from './router';
import {
  AdmissionResult,
  computeInterviewBudget,
  evaluateInterviewAdmission,
} from './interviewAdmission';
import { InMemoryWaitQueue } from './queue';
import { Env } from '../config';

interface PickRequestBody {
  task: TaskType;
  estimatedTokens: number;
  estimatedAudioSec?: number;
  isProduction: boolean;
  containsPII: boolean;
  piiRedacted: boolean;
  requireStream?: boolean;
  requireJson?: boolean;
  excludeIds?: string[];
  disabledKillSwitchIds?: string[];
}

interface RecentCallSample {
  ts: number;
  ok: boolean;
  latencyMs: number;
  includeInLatency?: boolean;
  task?: TaskType;
}

const RESERVATION_TTL_MS = 60_000;
const HEALTH_WINDOW_MS = 5 * 60_000;

export class QuotaCoordinator {
  private state: DurableObjectState;
  private env: Env;
  private initialized = false;
  private waitQueue = new InMemoryWaitQueue();

  constructor(state: DurableObjectState, env: Env) {
    this.state = state;
    this.env = env;
  }

  private ensureSchema(): void {
    if (this.initialized) return;
    const sql = this.state.storage.sql;
    sql.exec(`
      CREATE TABLE IF NOT EXISTS quota_minute (
        deployment_id TEXT PRIMARY KEY,
        minute_bucket INTEGER NOT NULL,
        rpm_used INTEGER NOT NULL DEFAULT 0,
        tpm_used INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS quota_hour (
        deployment_id TEXT PRIMARY KEY,
        hour_bucket INTEGER NOT NULL,
        audio_sec_used INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS quota_day (
        deployment_id TEXT PRIMARY KEY,
        day_bucket TEXT NOT NULL,
        rpd_used INTEGER NOT NULL DEFAULT 0,
        tpd_used INTEGER NOT NULL DEFAULT 0,
        audio_sec_used INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS active_reservations (
        reservation_id TEXT PRIMARY KEY,
        deployment_id TEXT NOT NULL,
        estimated_tokens INTEGER NOT NULL,
        estimated_audio_sec INTEGER NOT NULL DEFAULT 0,
        minute_bucket INTEGER NOT NULL,
        hour_bucket INTEGER NOT NULL DEFAULT 0,
        day_bucket TEXT NOT NULL,
        expires_at_ms INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS deployment_health (
        deployment_id TEXT PRIMARY KEY,
        breaker_json TEXT NOT NULL,
        cooldown_until_ms INTEGER NOT NULL DEFAULT 0,
        recent_calls_json TEXT NOT NULL DEFAULT '[]'
      );
      CREATE TABLE IF NOT EXISTS interview_reservations (
        session_id TEXT PRIMARY KEY,
        mode TEXT NOT NULL,
        live_tokens INTEGER NOT NULL DEFAULT 0,
        chat_calls INTEGER NOT NULL DEFAULT 0,
        whisper_sec INTEGER NOT NULL DEFAULT 0,
        expires_at_ms INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS abuse_counters (
        bucket_key TEXT PRIMARY KEY,
        count INTEGER NOT NULL DEFAULT 0,
        expires_at_ms INTEGER NOT NULL
      );
    `);
    this.initialized = true;
  }

  private getMinuteBucket(nowMs: number): number {
    return Math.floor(nowMs / 60_000);
  }

  private getHourBucket(nowMs: number): number {
    return Math.floor(nowMs / 3_600_000);
  }

  private getDayBucket(nowMs: number, resetHourUtc = 0): string {
    const shifted = new Date(nowMs - resetHourUtc * 3_600_000);
    return shifted.toISOString().slice(0, 10);
  }

  private pruneExpiredReservations(nowMs: number): void {
    this.state.storage.sql.exec(
      'DELETE FROM active_reservations WHERE expires_at_ms <= ?',
      nowMs
    );
  }

  private loadCandidateStates(nowMs: number): Record<string, RoutingCandidateState> {
    const sql = this.state.storage.sql;
    const minuteBucket = this.getMinuteBucket(nowMs);

    const activeCounts = new Map<string, number>();
    for (const row of sql.exec<{ deployment_id: string; cnt: number }>(
      'SELECT deployment_id, COUNT(*) as cnt FROM active_reservations WHERE expires_at_ms > ? GROUP BY deployment_id',
      nowMs
    )) {
      activeCounts.set(row.deployment_id, Number(row.cnt) || 0);
    }

    const minuteMap = new Map<string, { rpm: number; tpm: number }>();
    for (const row of sql.exec<{ deployment_id: string; minute_bucket: number; rpm_used: number; tpm_used: number }>(
      'SELECT deployment_id, minute_bucket, rpm_used, tpm_used FROM quota_minute'
    )) {
      if (row.minute_bucket === minuteBucket) {
        minuteMap.set(row.deployment_id, { rpm: row.rpm_used, tpm: row.tpm_used });
      }
    }

    const hourBucket = this.getHourBucket(nowMs);
    const hourMap = new Map<string, number>();
    for (const row of sql.exec<{ deployment_id: string; hour_bucket: number; audio_sec_used: number }>(
      'SELECT deployment_id, hour_bucket, audio_sec_used FROM quota_hour'
    )) {
      if (row.hour_bucket === hourBucket) {
        hourMap.set(row.deployment_id, row.audio_sec_used);
      }
    }

    const dayMap = new Map<string, { day_bucket: string; rpd: number; tpd: number; audio: number }>();
    for (const row of sql.exec<{
      deployment_id: string;
      day_bucket: string;
      rpd_used: number;
      tpd_used: number;
      audio_sec_used: number;
    }>('SELECT deployment_id, day_bucket, rpd_used, tpd_used, audio_sec_used FROM quota_day')) {
      dayMap.set(row.deployment_id, {
        day_bucket: row.day_bucket,
        rpd: row.rpd_used,
        tpd: row.tpd_used,
        audio: row.audio_sec_used,
      });
    }

    const healthMap = new Map<
      string,
      { breaker: BreakerState; cooldownUntilMs: number; calls: RecentCallSample[] }
    >();
    for (const row of sql.exec<{
      deployment_id: string;
      breaker_json: string;
      cooldown_until_ms: number;
      recent_calls_json: string;
    }>('SELECT deployment_id, breaker_json, cooldown_until_ms, recent_calls_json FROM deployment_health')) {
      try {
        healthMap.set(row.deployment_id, {
          breaker: JSON.parse(row.breaker_json) as BreakerState,
          cooldownUntilMs: Number(row.cooldown_until_ms) || 0,
          calls: JSON.parse(row.recent_calls_json) as RecentCallSample[],
        });
      } catch {
        // ignore corrupted row, use defaults
      }
    }

    const result: Record<string, RoutingCandidateState> = {};

    for (const dep of DEPLOYMENTS) {
      const m = minuteMap.get(dep.id) ?? { rpm: 0, tpm: 0 };
      const expectedDay = this.getDayBucket(nowMs, dep.dailyResetHourUtc ?? 0);
      const dRow = dayMap.get(dep.id);
      const d = dRow && dRow.day_bucket === expectedDay ? dRow : { rpd: 0, tpd: 0, audio: 0 };
      const hRow = healthMap.get(dep.id);

      const recentCalls = (hRow?.calls ?? []).filter((c) => nowMs - c.ts <= HEALTH_WINDOW_MS);
      const totalCalls = recentCalls.length;
      const failedCalls = recentCalls.filter((c) => !c.ok).length;
      const successCalls = recentCalls.filter((c) => c.ok).length;
      const latencySamples = recentCalls
        .filter((c) => c.includeInLatency !== false && c.latencyMs > 0)
        .map((c) => c.latencyMs)
        .sort((a, b) => a - b);
      const sampleCount = latencySamples.length;
      const avgLatencyMs =
        sampleCount > 0
          ? latencySamples.reduce((sum, v) => sum + v, 0) / sampleCount
          : 0;
      const p95LatencyMs =
        sampleCount > 0
          ? latencySamples[Math.min(sampleCount - 1, Math.floor(sampleCount * 0.95))]
          : 0;

      const usage: QuotaUsageSnapshot = {
        rpmUsed: m.rpm,
        tpmUsed: m.tpm,
        rpdUsed: d.rpd,
        tpdUsed: d.tpd,
        audioSecHourUsed: hourMap.get(dep.id) ?? 0,
        audioSecDayUsed: d.audio,
        activeConnections: activeCounts.get(dep.id) ?? 0,
        cooldownUntilMs: hRow?.cooldownUntilMs ?? 0,
      };

      const health: HealthSnapshot = {
        errorRate5m: totalCalls > 0 ? failedCalls / totalCalls : 0,
        avgLatencyMs,
        totalCalls5m: totalCalls,
        failedCalls5m: failedCalls,
        sampleCount,
        successCount5m: successCalls,
        p95LatencyMs,
      };

      result[dep.id] = {
        usage,
        health,
        breaker: hRow?.breaker ?? createInitialBreakerState(),
      };
    }

    return result;
  }

  private getAdaptiveTaskTargetMs(task: TaskType): number {
    const policy = TASK_POLICIES[task];
    const sql = this.state.storage.sql;
    const latencies: number[] = [];
    for (const row of sql.exec<{ recent_calls_json: string }>(
      'SELECT recent_calls_json FROM deployment_health'
    )) {
      try {
        const calls = JSON.parse(row.recent_calls_json) as RecentCallSample[];
        for (const c of calls) {
          if (c.ok && c.latencyMs > 0 && (!c.task || c.task === task)) {
            latencies.push(c.latencyMs);
          }
        }
      } catch {
        // ignore corrupted rows
      }
    }
    return computeAdaptiveLatencyTarget(latencies.slice(-200), policy.latencyTargetMs);
  }

  private handlePick(body: PickRequestBody & { coldTried?: boolean }): {
    pick: (PickResult & {
      isProven?: boolean;
      p95LatencyMs?: number;
      eligibleCount?: number;
      hasProvenEligible?: boolean;
      latencyTargetMs?: number;
    }) | null;
    diagnostics?: {
      reasons: Record<string, number>;
      earliestCooldownInMs: number | null;
      provenCooldownInMs: number | null;
    };
  } {
    const nowMs = Date.now();
    this.pruneExpiredReservations(nowMs);
    const states = this.loadCandidateStates(nowMs);
    const latencyTargetMs = this.getAdaptiveTaskTargetMs(body.task);

    const ctx = {
      task: body.task,
      estimatedTokens: body.estimatedTokens,
      nowMs,
      isProduction: body.isProduction,
      containsPII: body.containsPII,
      piiRedacted: body.piiRedacted,
      requireStream: body.requireStream,
      requireJson: body.requireJson,
      latencyTargetMs,
      excludeIds: new Set(body.excludeIds ?? []),
      disabledKillSwitchIds: new Set(body.disabledKillSwitchIds ?? []),
      applySafetyMargin: true,
    };

    const scored = scoreEligibleDeployments(DEPLOYMENTS, states, ctx);
    let ordered = selectNextCandidateOrder(scored);
    if (body.coldTried && ordered.some((c) => c.isProven)) {
      ordered = ordered.filter((c) => c.isProven);
    }
    const picked = ordered.length > 0 ? ordered[0] : null;

    if (!picked) {
      const reasons: Record<string, number> = {};
      let earliestCooldownInMs: number | null = null;
      let provenCooldownInMs: number | null = null;
      for (const dep of DEPLOYMENTS) {
        if (!dep.enabled || !dep.tasks.includes(body.task)) continue;
        const state = states[dep.id];
        if (!state) continue;
        const check = isEligible(dep, state, ctx);
        if (!check.eligible) {
          const reason = check.reason || 'UNKNOWN';
          reasons[reason] = (reasons[reason] ?? 0) + 1;
          if (reason === 'COOLDOWN_ACTIVE') {
            const remaining = Math.max(0, state.usage.cooldownUntilMs - nowMs);
            if (earliestCooldownInMs === null || remaining < earliestCooldownInMs) {
              earliestCooldownInMs = remaining;
            }
            const isProven = (state.health.successCount5m ?? 0) >= 3;
            if (isProven && (provenCooldownInMs === null || remaining < provenCooldownInMs)) {
              provenCooldownInMs = remaining;
            }
          }
        }
      }
      return {
        pick: null,
        diagnostics: { reasons, earliestCooldownInMs, provenCooldownInMs },
      };
    }

    const dep = picked.deployment;
    const sql = this.state.storage.sql;
    const minuteBucket = this.getMinuteBucket(nowMs);
    const hourBucket = this.getHourBucket(nowMs);
    const dayBucket = this.getDayBucket(nowMs, dep.dailyResetHourUtc ?? 0);
    const estimatedAudioSec = body.estimatedAudioSec ?? 0;
    const reservationId = crypto.randomUUID();
    const currentState = states[dep.id];

    // Atomically persist minute, hour, day, reservation, and HALF_OPEN probe flag
    sql.exec(
      `INSERT INTO quota_minute (deployment_id, minute_bucket, rpm_used, tpm_used)
       VALUES (?, ?, 1, ?)
       ON CONFLICT(deployment_id) DO UPDATE SET
         rpm_used = CASE WHEN quota_minute.minute_bucket = excluded.minute_bucket THEN quota_minute.rpm_used + 1 ELSE 1 END,
         tpm_used = CASE WHEN quota_minute.minute_bucket = excluded.minute_bucket THEN quota_minute.tpm_used + excluded.tpm_used ELSE excluded.tpm_used END,
         minute_bucket = excluded.minute_bucket`,
      dep.id,
      minuteBucket,
      body.estimatedTokens
    );

    if (estimatedAudioSec > 0) {
      sql.exec(
        `INSERT INTO quota_hour (deployment_id, hour_bucket, audio_sec_used)
         VALUES (?, ?, ?)
         ON CONFLICT(deployment_id) DO UPDATE SET
           audio_sec_used = CASE WHEN quota_hour.hour_bucket = excluded.hour_bucket THEN quota_hour.audio_sec_used + excluded.audio_sec_used ELSE excluded.audio_sec_used END,
           hour_bucket = excluded.hour_bucket`,
        dep.id,
        hourBucket,
        estimatedAudioSec
      );
    }

    sql.exec(
      `INSERT INTO quota_day (deployment_id, day_bucket, rpd_used, tpd_used, audio_sec_used)
       VALUES (?, ?, 1, ?, ?)
       ON CONFLICT(deployment_id) DO UPDATE SET
         rpd_used = CASE WHEN quota_day.day_bucket = excluded.day_bucket THEN quota_day.rpd_used + 1 ELSE 1 END,
         tpd_used = CASE WHEN quota_day.day_bucket = excluded.day_bucket THEN quota_day.tpd_used + excluded.tpd_used ELSE excluded.tpd_used END,
         audio_sec_used = CASE WHEN quota_day.day_bucket = excluded.day_bucket THEN quota_day.audio_sec_used + excluded.audio_sec_used ELSE excluded.audio_sec_used END,
         day_bucket = excluded.day_bucket`,
      dep.id,
      dayBucket,
      body.estimatedTokens,
      estimatedAudioSec
    );

    sql.exec(
      `INSERT INTO active_reservations (reservation_id, deployment_id, estimated_tokens, estimated_audio_sec, minute_bucket, hour_bucket, day_bucket, expires_at_ms)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      reservationId,
      dep.id,
      body.estimatedTokens,
      estimatedAudioSec,
      minuteBucket,
      hourBucket,
      dayBucket,
      nowMs + RESERVATION_TTL_MS
    );

    const breakerEval = evaluateBreaker(currentState.breaker, nowMs);
    if (breakerEval.nextState.status !== currentState.breaker.status || breakerEval.nextState.halfOpenProbeInFlight) {
      sql.exec(
        `INSERT INTO deployment_health (deployment_id, breaker_json, cooldown_until_ms, recent_calls_json)
         VALUES (?, ?, 0, '[]')
         ON CONFLICT(deployment_id) DO UPDATE SET breaker_json = excluded.breaker_json`,
        dep.id,
        JSON.stringify(breakerEval.nextState)
      );
    }

    const rpdLimit = picked.effectiveLimits.rpd ?? 999_999;
    const quotaRemainingAfterPick = Math.max(0, rpdLimit - (currentState.usage.rpdUsed + 1));

    return {
      pick: {
        deployment: dep,
        reservationId,
        score: picked.score,
        weight: picked.weight,
        quotaRemainingAfterPick,
        isProven: picked.isProven,
        p95LatencyMs: currentState.health.p95LatencyMs ?? 0,
        eligibleCount: ordered.length,
        hasProvenEligible: ordered.some((c) => c.isProven),
        latencyTargetMs,
      },
    };
  }

  private handleReport(report: CoordinatorReport): void {
    const nowMs = Date.now();
    const sql = this.state.storage.sql;
    const dep = getDeploymentById(report.deploymentId);

    // 1. Reconcile reservation delta
    let estimatedTokens = 0;
    let estimatedAudioSec = 0;
    let resMinuteBucket = this.getMinuteBucket(nowMs);
    let resHourBucket = this.getHourBucket(nowMs);
    let resDayBucket = this.getDayBucket(nowMs, dep?.dailyResetHourUtc ?? 0);

    for (const row of sql.exec<{
      estimated_tokens: number;
      estimated_audio_sec: number;
      minute_bucket: number;
      hour_bucket: number;
      day_bucket: string;
    }>(
      'SELECT estimated_tokens, estimated_audio_sec, minute_bucket, hour_bucket, day_bucket FROM active_reservations WHERE reservation_id = ?',
      report.reservationId
    )) {
      estimatedTokens = row.estimated_tokens;
      estimatedAudioSec = row.estimated_audio_sec;
      resMinuteBucket = row.minute_bucket;
      resHourBucket = row.hour_bucket;
      resDayBucket = row.day_bucket;
    }

    sql.exec('DELETE FROM active_reservations WHERE reservation_id = ?', report.reservationId);

    const tokenDelta = report.actualTokens - estimatedTokens;
    if (tokenDelta !== 0) {
      sql.exec(
        `UPDATE quota_minute
         SET tpm_used = MAX(0, tpm_used + ?)
         WHERE deployment_id = ? AND minute_bucket = ?`,
        tokenDelta,
        report.deploymentId,
        resMinuteBucket
      );
      sql.exec(
        `UPDATE quota_day
         SET tpd_used = MAX(0, tpd_used + ?)
         WHERE deployment_id = ? AND day_bucket = ?`,
        tokenDelta,
        report.deploymentId,
        resDayBucket
      );
    }

    const audioDelta = (report.actualAudioSec ?? 0) - estimatedAudioSec;
    if (audioDelta !== 0) {
      sql.exec(
        `UPDATE quota_hour
         SET audio_sec_used = MAX(0, audio_sec_used + ?)
         WHERE deployment_id = ? AND hour_bucket = ?`,
        audioDelta,
        report.deploymentId,
        resHourBucket
      );
      sql.exec(
        `UPDATE quota_day
         SET audio_sec_used = MAX(0, audio_sec_used + ?)
         WHERE deployment_id = ? AND day_bucket = ?`,
        audioDelta,
        report.deploymentId,
        resDayBucket
      );
    }

    // 2. Sync with authoritative provider rate-limit headers when present
    if (report.rateLimitHeaders && dep) {
      const limits = getEffectiveLimits(dep, nowMs, false);
      if (report.rateLimitHeaders.remainingRequests !== undefined && limits.rpd !== undefined) {
        const inferredUsed = Math.max(0, limits.rpd - report.rateLimitHeaders.remainingRequests);
        sql.exec(
          `UPDATE quota_day SET rpd_used = ? WHERE deployment_id = ? AND day_bucket = ?`,
          inferredUsed,
          report.deploymentId,
          resDayBucket
        );
      }
      if (report.rateLimitHeaders.remainingTokens !== undefined && limits.tpm !== undefined) {
        const inferredTpmUsed = Math.max(0, limits.tpm - report.rateLimitHeaders.remainingTokens);
        sql.exec(
          `UPDATE quota_minute SET tpm_used = ? WHERE deployment_id = ? AND minute_bucket = ?`,
          inferredTpmUsed,
          report.deploymentId,
          this.getMinuteBucket(nowMs)
        );
      }
    }

    // 3. Update health window, circuit breaker, and cooldowns
    let breaker = createInitialBreakerState();
    let cooldownUntilMs = 0;
    let recentCalls: RecentCallSample[] = [];

    for (const row of sql.exec<{
      breaker_json: string;
      cooldown_until_ms: number;
      recent_calls_json: string;
    }>(
      'SELECT breaker_json, cooldown_until_ms, recent_calls_json FROM deployment_health WHERE deployment_id = ?',
      report.deploymentId
    )) {
      try {
        breaker = JSON.parse(row.breaker_json) as BreakerState;
        cooldownUntilMs = Number(row.cooldown_until_ms) || 0;
        recentCalls = JSON.parse(row.recent_calls_json) as RecentCallSample[];
      } catch {
        // ignore
      }
    }

    const includeInLatency =
      report.updateLatency !== undefined
        ? report.updateLatency
        : report.success || report.errorCode === 'TIMEOUT';

    recentCalls = recentCalls.filter((c) => nowMs - c.ts <= HEALTH_WINDOW_MS);
    recentCalls.push({
      ts: nowMs,
      ok: report.success,
      latencyMs: Math.max(0, Math.round(report.latencyMs)),
      includeInLatency,
      task: report.task,
    });
    if (recentCalls.length > 200) {
      recentCalls = recentCalls.slice(-200);
    }

    if (report.success) {
      breaker = recordBreakerSuccess(breaker);
      cooldownUntilMs = 0;
    } else {
      const isBreakerError =
        report.errorCode === 'RATE_LIMIT' ||
        report.errorCode === 'SERVER_ERROR' ||
        report.errorCode === 'TIMEOUT';

      if (isBreakerError) {
        breaker = recordBreakerFailure(breaker, nowMs, report.errorCode);
      }

      if (report.errorCode === 'RATE_LIMIT') {
        if (report.isDailyQuota) {
          cooldownUntilMs = getNextDailyResetMs(nowMs, dep?.dailyResetHourUtc ?? 0);
        } else if (report.retryAfterMs && report.retryAfterMs > 0) {
          cooldownUntilMs = nowMs + report.retryAfterMs;
        } else {
          // Next minute boundary + 1-3s jitter
          const nextMin = (Math.floor(nowMs / 60_000) + 1) * 60_000;
          cooldownUntilMs = nextMin + 1000 + Math.floor(Math.random() * 2000);
        }
      } else if (report.errorCode === 'AUTH' || report.errorCode === 'NOT_FOUND') {
        // Disable deployment for 24h until admin intervenes
        cooldownUntilMs = nowMs + 86_400_000;
      }
    }

    sql.exec(
      `INSERT INTO deployment_health (deployment_id, breaker_json, cooldown_until_ms, recent_calls_json)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(deployment_id) DO UPDATE SET
         breaker_json = excluded.breaker_json,
         cooldown_until_ms = excluded.cooldown_until_ms,
         recent_calls_json = excluded.recent_calls_json`,
      report.deploymentId,
      JSON.stringify(breaker),
      cooldownUntilMs,
      JSON.stringify(recentCalls)
    );
  }

  private handleCapacity(task?: TaskType): Record<string, unknown> {
    const nowMs = Date.now();
    this.pruneExpiredReservations(nowMs);
    const states = this.loadCandidateStates(nowMs);

    const tasksToReport: TaskType[] = task
      ? [task]
      : ['screening', 'interview', 'questions', 'evaluation', 'cheap', 'builder'];

    const byTask: Record<string, { requestsRemainingToday: number; minutesUntilReset: number }> = {};

    for (const t of tasksToReport) {
      let remaining = 0;
      let minResetMs = Infinity;
      for (const dep of DEPLOYMENTS) {
        if (!dep.enabled || !dep.tasks.includes(t)) continue;
        const limits = getEffectiveLimits(dep, nowMs, true);
        const usage = states[dep.id]?.usage;
        if (limits.rpd !== undefined && usage) {
          remaining += Math.max(0, limits.rpd - usage.rpdUsed);
        }
        const resetMs = getNextDailyResetMs(nowMs, dep.dailyResetHourUtc ?? 0);
        if (resetMs < minResetMs) minResetMs = resetMs;
      }
      byTask[t] = {
        requestsRemainingToday: remaining,
        minutesUntilReset: minResetMs === Infinity ? 0 : Math.max(1, Math.ceil((minResetMs - nowMs) / 60_000)),
      };
    }

    return { timestamp: new Date(nowMs).toISOString(), tasks: byTask };
  }

  private handleHealth(): Record<string, unknown> {
    const nowMs = Date.now();
    this.pruneExpiredReservations(nowMs);
    const states = this.loadCandidateStates(nowMs);
    return {
      timestamp: new Date(nowMs).toISOString(),
      queueDepth: this.waitQueue.depth(nowMs),
      deployments: DEPLOYMENTS.map((d) => ({
        id: d.id,
        vendor: d.vendor,
        enabled: d.enabled,
        productionOk: d.productionOk,
        dataPolicy: d.dataPolicy,
        limits: getEffectiveLimits(d, nowMs, true),
        usage: states[d.id]?.usage,
        health: states[d.id]?.health,
        breaker: states[d.id]?.breaker.status,
      })),
    };
  }

  private handleInterviewReserve(body: {
    sessionId: string;
    totalQuestions?: number;
    isProduction: boolean;
    preferredMode?: 'live' | 'text';
  }): AdmissionResult {
    const nowMs = Date.now();
    const sql = this.state.storage.sql;
    sql.exec('DELETE FROM interview_reservations WHERE expires_at_ms <= ?', nowMs);

    const budget = computeInterviewBudget({
      totalQuestions: body.totalQuestions,
    });

    let reservedLiveTokens = 0;
    let reservedChatCalls = 0;
    let reservedWhisperSec = 0;
    for (const row of sql.exec<{ live_tokens: number; chat_calls: number; whisper_sec: number }>(
      'SELECT live_tokens, chat_calls, whisper_sec FROM interview_reservations'
    )) {
      reservedLiveTokens += Number(row.live_tokens) || 0;
      reservedChatCalls += Number(row.chat_calls) || 0;
      reservedWhisperSec += Number(row.whisper_sec) || 0;
    }

    const states = this.loadCandidateStates(nowMs);
    const admission = evaluateInterviewAdmission(DEPLOYMENTS, states, budget, {
      nowMs,
      isProduction: body.isProduction,
      reservedLiveTokens,
      reservedChatCalls,
      reservedWhisperSec,
      preferredMode: body.preferredMode,
    });

    if (admission.admitted && admission.mode) {
      // Safety TTL for abandoned reservations (no duration limit on active interviews).
      const ttlMs = 30 * 60_000;
      sql.exec(
        `INSERT INTO interview_reservations (session_id, mode, live_tokens, chat_calls, whisper_sec, expires_at_ms)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(session_id) DO UPDATE SET
           mode = excluded.mode,
           live_tokens = excluded.live_tokens,
           chat_calls = excluded.chat_calls,
           whisper_sec = excluded.whisper_sec,
           expires_at_ms = excluded.expires_at_ms`,
        body.sessionId,
        admission.mode,
        admission.mode === 'live' ? budget.estimatedLiveTpmPerConcurrent : 0,
        admission.mode === 'text' ? budget.typicalTurns + 1 : 1,
        admission.mode === 'text' ? budget.estimatedWhisperSec : 0,
        nowMs + ttlMs
      );
    }

    return admission;
  }

  private handleInterviewRelease(sessionId: string): void {
    this.state.storage.sql.exec('DELETE FROM interview_reservations WHERE session_id = ?', sessionId);
  }

  async fetch(request: Request): Promise<Response> {
    this.ensureSchema();
    const url = new URL(request.url);

    try {
      if (url.pathname === '/pick' && request.method === 'POST') {
        const body = (await request.json()) as PickRequestBody;
        const result = this.handlePick(body);
        return new Response(JSON.stringify(result), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/report' && request.method === 'POST') {
        const body = (await request.json()) as CoordinatorReport;
        this.handleReport(body);
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/capacity' && request.method === 'GET') {
        const task = url.searchParams.get('task') as TaskType | null;
        return new Response(JSON.stringify(this.handleCapacity(task ?? undefined)), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/health' && request.method === 'GET') {
        return new Response(JSON.stringify(this.handleHealth()), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/explain' && request.method === 'POST') {
        const body = (await request.json()) as {
          task: TaskType;
          estimatedTokens?: number;
          isProduction?: boolean;
          containsPII?: boolean;
          piiRedacted?: boolean;
          excludeIds?: string[];
          disabledKillSwitchIds?: string[];
        };
        const nowMs = Date.now();
        this.pruneExpiredReservations(nowMs);
        const states = this.loadCandidateStates(nowMs);
        const policy = TASK_POLICIES[body.task];
        const latencyTargetMs = this.getAdaptiveTaskTargetMs(body.task);
        const explain = explainRouting(DEPLOYMENTS, states, {
          task: body.task,
          estimatedTokens: body.estimatedTokens ?? 2000,
          nowMs,
          isProduction: body.isProduction ?? false,
          containsPII: body.containsPII ?? policy.containsPII,
          piiRedacted: body.piiRedacted ?? true,
          requireJson: policy.expectJson,
          latencyTargetMs,
          excludeIds: new Set(body.excludeIds ?? []),
          disabledKillSwitchIds: new Set(body.disabledKillSwitchIds ?? []),
          applySafetyMargin: true,
        });
        return new Response(JSON.stringify({ task: body.task, latencyTargetMs, deployments: explain }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/request-guard/check' && request.method === 'POST') {
        const body = (await request.json()) as { key: string; limit: number; windowMs: number };
        const nowMs = Date.now();
        const sql = this.state.storage.sql;
        sql.exec('DELETE FROM abuse_counters WHERE expires_at_ms <= ?', nowMs);
        let count = 0;
        let expiresAtMs = nowMs + body.windowMs;
        for (const row of sql.exec<{ count: number; expires_at_ms: number }>(
          'SELECT count, expires_at_ms FROM abuse_counters WHERE bucket_key = ?',
          body.key
        )) {
          count = Number(row.count) || 0;
          expiresAtMs = Number(row.expires_at_ms) || expiresAtMs;
        }
        const allowed = count < body.limit;
        const retryAfterSec = allowed ? 0 : Math.max(1, Math.ceil((expiresAtMs - nowMs) / 1000));
        return new Response(JSON.stringify({ allowed, count, limit: body.limit, retryAfterSec }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/request-guard/fail' && request.method === 'POST') {
        const body = (await request.json()) as { key: string; windowMs: number };
        const nowMs = Date.now();
        const sql = this.state.storage.sql;
        sql.exec('DELETE FROM abuse_counters WHERE expires_at_ms <= ?', nowMs);
        sql.exec(
          `INSERT INTO abuse_counters (bucket_key, count, expires_at_ms)
           VALUES (?, 1, ?)
           ON CONFLICT(bucket_key) DO UPDATE SET count = abuse_counters.count + 1`,
          body.key,
          nowMs + body.windowMs
        );
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/interview/reserve' && request.method === 'POST') {
        const body = (await request.json()) as {
          sessionId: string;
          totalQuestions?: number;
          isProduction: boolean;
          preferredMode?: 'live' | 'text';
        };
        const result = this.handleInterviewReserve(body);
        return new Response(JSON.stringify(result), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/interview/release' && request.method === 'POST') {
        const body = (await request.json()) as { sessionId: string };
        this.handleInterviewRelease(body.sessionId);
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/queue/enqueue' && request.method === 'POST') {
        const body = (await request.json()) as { id: string };
        const res = this.waitQueue.enqueue(body.id, Date.now());
        return new Response(JSON.stringify(res), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/queue/leave' && request.method === 'POST') {
        const body = (await request.json()) as { id: string };
        this.waitQueue.leave(body.id);
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/queue/depth' && request.method === 'GET') {
        return new Response(JSON.stringify({ depth: this.waitQueue.depth(Date.now()) }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/abuse/check' && request.method === 'POST') {
        const body = (await request.json()) as {
          key: string;
          limit: number;
          windowMs: number;
        };
        const nowMs = Date.now();
        const sql = this.state.storage.sql;
        sql.exec('DELETE FROM abuse_counters WHERE expires_at_ms <= ?', nowMs);

        let currentCount = 0;
        for (const row of sql.exec<{ count: number }>(
          'SELECT count FROM abuse_counters WHERE bucket_key = ?',
          body.key
        )) {
          currentCount = Number(row.count) || 0;
        }

        if (currentCount >= body.limit) {
          return new Response(JSON.stringify({ allowed: false, count: currentCount, limit: body.limit }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        sql.exec(
          `INSERT INTO abuse_counters (bucket_key, count, expires_at_ms)
           VALUES (?, 1, ?)
           ON CONFLICT(bucket_key) DO UPDATE SET count = abuse_counters.count + 1`,
          body.key,
          nowMs + body.windowMs
        );

        return new Response(JSON.stringify({ allowed: true, count: currentCount + 1, limit: body.limit }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ error: 'Not Found' }), { status: 404 });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Coordinator error';
      return new Response(JSON.stringify({ error: message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }
}
