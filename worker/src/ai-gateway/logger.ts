import { Env } from '../config';
import { createAdminServiceClient } from '../services/supabaseService';

export interface TelemetryEvent {
  userId?: string | null;
  requestId: string;
  feature: string;
  provider: string;
  model: string;
  attemptNo: number;
  tokensPrompt: number;
  tokensCompletion: number;
  latencyMs: number;
  ttftMs?: number;
  status: 'SUCCESS' | 'ERROR' | 'RATE_LIMITED' | 'TIMEOUT';
  errorKind?: string;
  errorMessage?: string;
  fromCache: boolean;
  redactionMode: 'redacted' | 'none';
  degraded: boolean;
  creditsDelta: number;
}

const MAX_BATCH_SIZE = 10;
const telemetryBuffer: TelemetryEvent[] = [];

/**
 * Sanitizes telemetry rows so prompts, resume text, and secrets are NEVER stored.
 */
export function sanitizeTelemetryEvent(evt: TelemetryEvent): Record<string, unknown> {
  return {
    user_id: evt.userId || null,
    request_id: evt.requestId,
    feature: evt.feature,
    provider: evt.provider,
    model: evt.model,
    attempt_no: evt.attemptNo,
    tokens_prompt: evt.tokensPrompt,
    tokens_completion: evt.tokensCompletion,
    latency_ms: Math.round(evt.latencyMs),
    ttft_ms: evt.ttftMs !== undefined ? Math.round(evt.ttftMs) : null,
    status: evt.status,
    error_kind: evt.errorKind || null,
    error_message: evt.errorMessage ? evt.errorMessage.slice(0, 200) : null,
    from_cache: evt.fromCache,
    redaction_mode: evt.redactionMode,
    degraded: evt.degraded,
    credits_delta: evt.creditsDelta,
  };
}

export async function recordTelemetry(env: Env, evt: TelemetryEvent, flushNow = false): Promise<void> {
  telemetryBuffer.push(evt);
  if (flushNow || telemetryBuffer.length >= MAX_BATCH_SIZE) {
    await flushTelemetry(env);
  }
}

export async function flushTelemetry(env: Env): Promise<void> {
  if (telemetryBuffer.length === 0) return;
  const batch = telemetryBuffer.splice(0, telemetryBuffer.length).map(sanitizeTelemetryEvent);
  try {
    const supabase = createAdminServiceClient(env);
    await supabase.from('ai_request_telemetry').insert(batch);
  } catch (err) {
    console.warn('[Telemetry] Batch flush failed:', err instanceof Error ? err.message : 'err');
  }
}

export async function evaluateAndRecordAlerts(
  env: Env,
  metrics: { errorRate5m: number; queueDepth: number; disabledCount: number }
): Promise<string[]> {
  const alerts: string[] = [];
  if (metrics.errorRate5m > 0.1) alerts.push('HIGH_ERROR_RATE_GT_10_PCT');
  if (metrics.queueDepth > 50) alerts.push('HIGH_QUEUE_DEPTH_GT_50');
  if (metrics.disabledCount > 0) alerts.push('DEPLOYMENT_DISABLED_BY_401_404');

  if (alerts.length > 0) {
    console.warn('[AI_ALERTS]', alerts.join(', '));
    try {
      const supabase = createAdminServiceClient(env);
      await supabase.from('system_settings').upsert({
        key: 'AI_ALERTS',
        value: { activeAlerts: alerts, lastEvaluatedAt: new Date().toISOString() },
        updated_at: new Date().toISOString(),
      });
    } catch {
      // non-fatal
    }
  }
  return alerts;
}
