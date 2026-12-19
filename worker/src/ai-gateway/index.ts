import { Env } from '../config';
import {
  ChatMessage,
  DeploymentConfig,
  GatewayProviderError,
  GenerateRequest,
  GenerateResult,
  PickResult,
  ProviderAdapterId,
  SttRequest,
  SttResult,
} from './types';
import { COLD_START_CONFIG, DEPLOYMENTS, TASK_POLICIES } from './providerConfig';
import { computeAttemptTimeoutMs } from './router';
import { redactMessages } from './redact';
import { CreditReservation, commitCredits, refundCredits, reserveCredits } from './credits';
import { buildCacheKey, getCachedResult, setCachedResult, sha256Hex } from './cache';
import { evaluateShedding, resolvePriorityClass } from './priority';
import { runLocalGuards } from './guards';
import { getGatewayRuntimeSettings } from './settingsCache';
import { recordTelemetry } from './logger';
import { geminiAdapter } from './providers/gemini';
import { openAiCompatAdapter } from './providers/openai-compat';
import { generateWithWorkersAi, WorkersAiBinding } from './providers/workers-ai';
import { transcribeWithGroqStt } from './providers/groq-stt';
import { transcribeWithGeminiStt } from './providers/gemini-stt';
import { ProviderAdapter } from './providers/types';

export { QuotaCoordinator } from './coordinator';
export * from './types';

export class GatewayHttpError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown>;

  constructor(status: number, code: string, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = 'GatewayHttpError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const ADAPTERS: Partial<Record<ProviderAdapterId, ProviderAdapter>> = {
  gemini: geminiAdapter,
  'openai-compat': openAiCompatAdapter,
};

export function estimatePromptTokens(messages: ChatMessage[]): number {
  const chars = messages.reduce((sum, m) => sum + (m.content?.length ?? 0) + 16, 0);
  return Math.max(32, Math.ceil(chars / 4));
}

function parseJsonWithCleanup(raw: string): unknown {
  let cleaned = raw.trim().replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced?.[1]) {
    cleaned = fenced[1].trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    const sanitized = cleaned.replace(/,\s*([}\]])/g, '$1');
    try {
      return JSON.parse(sanitized);
    } catch {
      const first = sanitized.indexOf('{');
      const last = sanitized.lastIndexOf('}');
      if (first !== -1 && last > first) {
        return JSON.parse(sanitized.slice(first, last + 1));
      }
      throw new Error('Invalid JSON');
    }
  }
}

function isFallbackableError(err: unknown): boolean {
  if (err instanceof GatewayProviderError) {
    if (err.code === 'BAD_REQUEST') {
      const lower = err.message.toLowerCase();
      // Only fallback on context-length or unsupported-parameter 400s
      return lower.includes('context') || lower.includes('token') || lower.includes('length');
    }
    return true;
  }
  return true;
}

function getCoordinatorStub(env: Env): DurableObjectStub {
  if (!env.QUOTA_COORDINATOR) {
    throw new GatewayHttpError(500, 'COORDINATOR_NOT_BOUND', 'QUOTA_COORDINATOR Durable Object is not configured.');
  }
  const id = env.QUOTA_COORDINATOR.idFromName('global-quota-coordinator');
  return env.QUOTA_COORDINATOR.get(id);
}

interface PickDiagnostics {
  reasons: Record<string, number>;
  earliestCooldownInMs: number | null;
  provenCooldownInMs?: number | null;
}

interface ExtendedPickResult extends PickResult {
  isProven?: boolean;
  p95LatencyMs?: number;
  eligibleCount?: number;
  hasProvenEligible?: boolean;
  latencyTargetMs?: number;
}

interface CoordinatorPickResponse {
  pick: ExtendedPickResult | null;
  diagnostics?: PickDiagnostics;
}

// 30-second in-memory idempotency cache for screening requests (in-flight + completed)
const IDEMPOTENCY_TTL_MS = 30_000;
const inFlightRequests = new Map<string, Promise<GenerateResult>>();
const recentIdempotentResults = new Map<string, { result: GenerateResult; expiresAtMs: number }>();

const FAILED_ATTEMPT_CAP = 3;
const FAILED_ATTEMPT_WINDOW_MS = 5 * 60_000;

/**
 * Diagnostics exposure is strictly controlled by EXPOSE_DIAGNOSTICS (independent of ENVIRONMENT).
 */
export function shouldExposeDiagnostics(env: { ENVIRONMENT?: string; EXPOSE_DIAGNOSTICS?: string }): boolean {
  return env.EXPOSE_DIAGNOSTICS === 'true';
}

/**
 * Honest error classification for exhausted gateway requests.
 */
export function classifyExhaustionError(input: {
  attemptErrors: Array<{ deploymentId: string; code: string; message: string }>;
  noPickReasons?: Record<string, number>;
  earliestCooldownInMs?: number | null;
}): { status: number; code: 'AI_AT_CAPACITY' | 'AI_UPSTREAM_SLOW' | 'AI_UNAVAILABLE'; message: string; retryAfterSec: number } {
  const { attemptErrors, noPickReasons = {}, earliestCooldownInMs } = input;
  const retryAfterSec =
    typeof earliestCooldownInMs === 'number' && earliestCooldownInMs > 0
      ? Math.max(5, Math.ceil(earliestCooldownInMs / 1000))
      : 30;

  const timeoutCount = attemptErrors.filter((e) => e.code === 'TIMEOUT').length;
  const rateLimitCount = attemptErrors.filter((e) => e.code === 'RATE_LIMIT').length;
  const quotaReasons =
    (noPickReasons.QUOTA_EXHAUSTED ?? 0) +
    (noPickReasons.COOLDOWN_ACTIVE ?? 0) +
    (noPickReasons.TPM_HEADROOM_INSUFFICIENT ?? 0);

  if (timeoutCount > 0 && timeoutCount >= rateLimitCount) {
    return {
      status: 504,
      code: 'AI_UPSTREAM_SLOW',
      message: 'The AI service is slow right now. No credits were charged. Please retry shortly.',
      retryAfterSec: Math.min(retryAfterSec, 15),
    };
  }

  if (rateLimitCount > 0 || quotaReasons > 0) {
    return {
      status: 503,
      code: 'AI_AT_CAPACITY',
      message: 'AI services are currently at capacity. No credits were charged. Please try again shortly.',
      retryAfterSec,
    };
  }

  return {
    status: 503,
    code: 'AI_UNAVAILABLE',
    message: 'AI services are temporarily unavailable. No credits were charged. Please try again shortly.',
    retryAfterSec: Math.min(retryAfterSec, 20),
  };
}

export function getMissingCredentialSummary(env: Env): Array<{ vendor: string; apiKeyEnvVar: string; deployments: string[] }> {
  const byVar = new Map<string, { vendor: string; apiKeyEnvVar: string; deployments: string[] }>();
  for (const dep of DEPLOYMENTS) {
    if (!dep.enabled) continue;
    const isMissing = dep.adapter === 'workers-ai' ? !env.AI : !getApiKeyForDeployment(env, dep);
    if (!isMissing) continue;
    const existing = byVar.get(dep.apiKeyEnvVar);
    if (existing) {
      existing.deployments.push(dep.id);
    } else {
      byVar.set(dep.apiKeyEnvVar, {
        vendor: dep.vendor,
        apiKeyEnvVar: dep.apiKeyEnvVar,
        deployments: [dep.id],
      });
    }
  }
  return Array.from(byVar.values());
}

async function checkFailedAttemptCap(
  stub: DurableObjectStub,
  key: string
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  try {
    const res = await stub.fetch('https://coordinator.internal/request-guard/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, limit: FAILED_ATTEMPT_CAP, windowMs: FAILED_ATTEMPT_WINDOW_MS }),
    });
    if (!res.ok) return { allowed: true, retryAfterSec: 0 };
    const data = (await res.json()) as { allowed?: boolean; retryAfterSec?: number };
    return { allowed: data.allowed !== false, retryAfterSec: data.retryAfterSec ?? 0 };
  } catch {
    return { allowed: true, retryAfterSec: 0 };
  }
}

async function recordFailedAttempt(stub: DurableObjectStub, key: string): Promise<void> {
  try {
    await stub.fetch('https://coordinator.internal/request-guard/fail', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, windowMs: FAILED_ATTEMPT_WINDOW_MS }),
    });
  } catch {
    // non-fatal
  }
}

async function coordinatorPick(
  stub: DurableObjectStub,
  payload: Record<string, unknown>
): Promise<CoordinatorPickResponse> {
  const res = await stub.fetch('https://coordinator.internal/pick', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) return { pick: null };
  const data = (await res.json()) as CoordinatorPickResponse;
  return {
    pick: data.pick ?? null,
    diagnostics: data.diagnostics,
  };
}

async function coordinatorReport(
  stub: DurableObjectStub,
  payload: Record<string, unknown>
): Promise<void> {
  await stub.fetch('https://coordinator.internal/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

function getApiKeyForDeployment(env: Env, deployment: DeploymentConfig): string | undefined {
  const record = env as unknown as Record<string, unknown>;
  const val = record[deployment.apiKeyEnvVar];
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : undefined;
}

function getMissingCredentialIds(env: Env, task: GenerateRequest['task']): string[] {
  const missing: string[] = [];
  for (const dep of DEPLOYMENTS) {
    if (!dep.enabled || !dep.tasks.includes(task)) continue;
    if (dep.adapter === 'workers-ai') {
      if (!env.AI) missing.push(dep.id);
      continue;
    }
    if (!getApiKeyForDeployment(env, dep)) {
      missing.push(dep.id);
    }
  }
  return missing;
}

/**
 * C14: x-mock-ai header is ONLY honored when ENVIRONMENT === 'staging'.
 * In production it is ignored and logged as a security warning.
 */
export function isMockAiAllowed(env: Env, headerValue: string | null): boolean {
  if (headerValue !== 'true' && headerValue !== '1') return false;
  if (env.ENVIRONMENT === 'staging') return true;
  console.warn('[Security] x-mock-ai header ignored outside staging environment');
  return false;
}

export async function generate(env: Env, req: GenerateRequest): Promise<GenerateResult> {
  const policy = TASK_POLICIES[req.task];
  const expectJson = req.expectJson ?? policy.expectJson;
  const maxTokens = req.maxTokens ?? policy.maxOutputTokens;
  const temperature = req.temperature ?? (req.task === 'screening' ? 0 : 0.6);
  const isProduction = env.ENVIRONMENT === 'production';
  const exposeDiagnostics = shouldExposeDiagnostics(env);

  // 0.5 Local guards first (C13): block prompt injection / profanity / oversized input before credits
  const guard = runLocalGuards(req.messages);
  if (!guard.safe) {
    throw new GatewayHttpError(400, guard.code || 'GUARD_BLOCKED', guard.reason || 'Request blocked by safety guard.');
  }

  // 0.6 Admin kill-switches & runtime thresholds (~30s cache)
  const runtimeSettings = await getGatewayRuntimeSettings(env);
  if (!runtimeSettings.globalAiEnabled) {
    throw new GatewayHttpError(503, 'AI_GATEWAY_DISABLED', 'AI services are temporarily paused by administrator.');
  }
  const disabledKillSwitchIds = Array.from(runtimeSettings.disabledDeployments);

  // 1. Mandatory PII redaction for PII-bearing tasks unless explicitly allowed
  let workingMessages = req.messages;
  let piiRedacted = false;
  if (policy.containsPII && !req.allowUnredactedPII) {
    const redacted = redactMessages(req.messages);
    workingMessages = redacted.messages;
    piiRedacted = true;
  }

  // 1.5 Staging-only mock AI response (C14)
  if (req.mockAi && env.ENVIRONMENT === 'staging') {
    const mockText = expectJson
      ? JSON.stringify({
          mock: true,
          score: 85,
          strengths: ['Mocked strength'],
          gaps: ['Mocked gap'],
          suggestions: ['Mocked suggestion'],
          questions: [{ id: 'mock-1', question: 'Mock question?' }],
        })
      : 'Mock AI response (staging)';
    return {
      text: mockText,
      parsedJson: expectJson ? JSON.parse(mockText) : undefined,
      providerUsed: 'gemini',
      modelUsed: 'mock-ai-staging',
      deploymentId: 'mock-ai-staging',
      tokensUsed: 100,
      promptTokens: 60,
      outputTokens: 40,
      latencyMs: 5,
      fromCache: false,
      redactionMode: piiRedacted ? 'redacted' : 'none',
      degraded: false,
    };
  }

  // 1.6 Check Postgres ai_cache BEFORE reserving credits or calling AI (Section 9C / C12)
  let cacheKey: string | null = null;
  if (policy.cacheTtlSeconds > 0 && !req.stream) {
    const cacheParts = workingMessages.map((m) => `${m.role}:${m.content}`);
    if (req.inlineData?.data) {
      const inlineHash = await sha256Hex(req.inlineData.data);
      cacheParts.push(`inline:${req.inlineData.mimeType || 'application/pdf'}:${inlineHash}`);
    }
    cacheKey = await buildCacheKey(req.task, cacheParts);
    const cached = await getCachedResult(env, cacheKey);
    if (cached) {
      console.log(`[ai_cache] HIT task=${req.task} key=${cacheKey.slice(0, 24)} model=${cached.modelUsed}`);
      return cached;
    }
    console.log(`[ai_cache] MISS task=${req.task} key=${cacheKey.slice(0, 24)}`);
  }

  // Reserve a realistic output token budget; coordinatorReport reconciles actual tokens afterward.
  // Using full maxOutputTokens (e.g. 8192 for screening) would permanently block 8k-TPM fallbacks like Groq.
  const estimatedOutputTokens = Math.min(maxTokens, 1500);
  const estimatedTokens = estimatePromptTokens(workingMessages) + estimatedOutputTokens;
  const stub = getCoordinatorStub(env);
  const guardKey = `fail:${req.userId}:${req.task}`;

  // 1.65 Failed-attempt cap per user per task (3 failures / 5 min)
  if (req.task === 'screening' || req.task === 'questions' || req.task === 'builder') {
    const capCheck = await checkFailedAttemptCap(stub, guardKey);
    if (!capCheck.allowed) {
      throw new GatewayHttpError(
        429,
        'AI_AT_CAPACITY',
        'Too many failed attempts recently. No credits were charged. Please wait before retrying.',
        {
          requestId: req.requestId,
          retryAfterSec: capCheck.retryAfterSec || 60,
          creditsCharged: 0,
        }
      );
    }
  }

  // 1.66 30s screening idempotency (in-flight + recent result deduplication)
  let idempotencyKey: string | null = null;
  if (req.task === 'screening' && cacheKey && !req.stream) {
    idempotencyKey = `${req.userId}:${cacheKey}`;
    const recent = recentIdempotentResults.get(idempotencyKey);
    if (recent && recent.expiresAtMs > Date.now()) {
      return { ...recent.result, fromCache: true };
    }
    const existingFlight = inFlightRequests.get(idempotencyKey);
    if (existingFlight) {
      return existingFlight;
    }
  }

  // 1.7 Priority & Shedding check before reserving credits (Section 9D)
  const priority = resolvePriorityClass(req.task, req.userPlan, req.isActiveInterview);
  if (priority === 'P2_FREE_SCREENING' || priority === 'P3_FREE_LOW') {
    try {
      const capRes = await stub.fetch(`https://coordinator.internal/capacity?task=${encodeURIComponent(req.task)}`);
      if (capRes.ok) {
        const capData = (await capRes.json()) as {
          tasks?: Record<string, { requestsRemainingToday: number }>;
        };
        const remainingRpd = capData.tasks?.[req.task]?.requestsRemainingToday ?? 999;
        const shed = evaluateShedding(priority, req.task, remainingRpd, runtimeSettings.shedding);
        if (!shed.allowed) {
          throw new GatewayHttpError(503, shed.errorCode || 'AI_AT_CAPACITY', shed.reason || 'AI at capacity', {
            retryIn: shed.retryInSeconds,
            creditsCharged: 0,
          });
        }
      }
    } catch (err) {
      if (err instanceof GatewayHttpError) throw err;
    }
  }

  // 2. Reserve NavAI credits BEFORE calling any AI provider (unless session already reserved)
  let creditReservation: CreditReservation | undefined;
  if (policy.featureKey !== 'SYSTEM' && !req.skipCreditReserve) {
    const reserve = await reserveCredits(
      env,
      req.userId,
      policy.featureKey,
      req.requestId,
      { task: req.task },
      req.accessToken
    );
    if (!reserve.ok) {
      if (reserve.errorCode === 'INSUFFICIENT_CREDITS') {
        throw new GatewayHttpError(402, 'INSUFFICIENT_CREDITS', reserve.message || 'Insufficient credits.', {
          creditsRequired: reserve.creditsRequired,
          creditsRemaining: reserve.creditsRemaining,
        });
      }
      throw new GatewayHttpError(500, 'CREDIT_SYSTEM_ERROR', reserve.message || 'Credit reservation failed.');
    }
    creditReservation = reserve.reservation;
  }

  const excludeIds: string[] = getMissingCredentialIds(env, req.task);
  const attemptErrors: Array<{ deploymentId: string; code: string; message: string }> = [];
  const startDeadlineMs = Date.now();
  const softDeadline = startDeadlineMs + policy.deadlineMs;
  const hardDeadline =
    req.task === 'interview' || req.task === 'interviewVoice' || req.task === 'stt'
      ? softDeadline
      : startDeadlineMs + COLD_START_CONFIG.maxNonInteractiveHardMs;
  let lastDiagnostics: PickDiagnostics | undefined;
  let waitedForCooldown = false;
  let coldTried = false;
  let grantedFinalProvenAttempt = false;

  const runGatewayLoop = async (): Promise<GenerateResult> => {
  try {
    for (let attempt = 1; attempt <= policy.maxAttempts && Date.now() < hardDeadline; attempt++) {
      if (Date.now() >= softDeadline && grantedFinalProvenAttempt) {
        break;
      }

      const pickRes = await coordinatorPick(stub, {
        task: req.task,
        estimatedTokens,
        isProduction,
        containsPII: policy.containsPII,
        piiRedacted,
        requireStream: false,
        requireJson: expectJson,
        excludeIds,
        disabledKillSwitchIds,
        coldTried,
      });

      const pick = pickRes.pick;
      if (!pick) {
        lastDiagnostics = pickRes.diagnostics;
        const cooldownMs = lastDiagnostics?.earliestCooldownInMs;
        if (
          !waitedForCooldown &&
          typeof cooldownMs === 'number' &&
          cooldownMs > 0 &&
          cooldownMs <= 4000 &&
          Date.now() + cooldownMs + 2500 < softDeadline
        ) {
          waitedForCooldown = true;
          await new Promise((resolve) => setTimeout(resolve, cooldownMs + 100));
          attempt--;
          continue;
        }
        break;
      }

      // If soft deadline passed, grant at most one final attempt to a proven candidate
      if (Date.now() >= softDeadline) {
        if (!pick.isProven || grantedFinalProvenAttempt) {
          break;
        }
        grantedFinalProvenAttempt = true;
      }

      const deployment = pick.deployment;
      if (!pick.isProven) {
        coldTried = true;
      }
      const isWorkersAi = deployment.adapter === 'workers-ai';
      const adapter = ADAPTERS[deployment.adapter];
      const apiKey = isWorkersAi ? 'BINDING' : getApiKeyForDeployment(env, deployment);

      if ((!isWorkersAi && !adapter) || !apiKey || (isWorkersAi && !env.AI)) {
        await coordinatorReport(stub, {
          reservationId: pick.reservationId,
          deploymentId: deployment.id,
          success: false,
          actualTokens: 0,
          latencyMs: 0,
          updateLatency: false,
          task: req.task,
          errorCode: 'AUTH',
        });
        attemptErrors.push({
          deploymentId: deployment.id,
          code: 'AUTH',
          message: 'Missing adapter or API key',
        });

        excludeIds.push(deployment.id);
        continue;
      }

      const remainingMs = Math.max(1500, (grantedFinalProvenAttempt ? hardDeadline : softDeadline) - Date.now());
      const deploymentTimeoutMs =
        pick.isProven && (pick.p95LatencyMs ?? 0) > 0
          ? Math.max(4000, Math.round((pick.p95LatencyMs ?? 4000) * 2))
          : COLD_START_CONFIG.coldTimeoutMs;
      const attemptTimeoutMs = computeAttemptTimeoutMs({
        deploymentTimeoutMs,
        remainingMs,
        isLastCandidate: (pick.eligibleCount ?? 1) <= 1,
        minAttemptMs: COLD_START_CONFIG.minAttemptMs,
      });
      const callModel = (msgs: ChatMessage[], jsonMode: boolean, temp: number, timeout: number) =>
        isWorkersAi
          ? generateWithWorkersAi(env.AI as unknown as WorkersAiBinding, deployment, {
              messages: msgs,
              expectJson: jsonMode,
              maxTokens,
              temperature: temp,
              timeoutMs: timeout,
              apiKey,
            })
          : adapter!.generate(deployment, {
              messages: msgs,
              inlineData: req.inlineData,
              expectJson: jsonMode,
              maxTokens,
              temperature: temp,
              timeoutMs: timeout,
              apiKey,
            });

      const callStartedAt = performance.now();
      try {
        let out = await callModel(workingMessages, expectJson, temperature, attemptTimeoutMs);

        let parsedJson: unknown;
        if (expectJson) {
          try {
            parsedJson = parseJsonWithCleanup(out.text);
            if (req.validateJson && !req.validateJson(parsedJson)) {
              throw new Error('Schema validation failed');
            }
          } catch {
            // One repair attempt on the same deployment
            const repairOut = await callModel(
              [
                ...workingMessages,
                { role: 'assistant', content: out.text },
                {
                  role: 'user',
                  content: 'Your previous response was not valid JSON matching the required schema. Output ONLY valid JSON.',
                },
              ],
              true,
              0,
              Math.max(1500, Math.min(remainingMs, COLD_START_CONFIG.coldTimeoutMs))
            );
            out = {
              ...repairOut,
              tokensUsed: out.tokensUsed + repairOut.tokensUsed,
              promptTokens: out.promptTokens + repairOut.promptTokens,
              outputTokens: out.outputTokens + repairOut.outputTokens,
              latencyMs: out.latencyMs + repairOut.latencyMs,
            };
            try {
              parsedJson = parseJsonWithCleanup(out.text);
              if (req.validateJson && !req.validateJson(parsedJson)) {
                throw new Error('Schema validation failed after repair');
              }
            } catch {
              throw new GatewayProviderError('BAD_OUTPUT', 'Model produced invalid JSON after repair attempt');
            }
          }
        }

        const elapsedMs = Math.max(1, Math.round(performance.now() - callStartedAt));
        console.log('[AI Gateway] Attempt', {
          requestId: req.requestId,
          task: req.task,
          deployment: deployment.id,
          outcome: 'success',
          elapsedMs,
          attemptTimeoutMs,
          remainingMs,
          isProven: !!pick.isProven,
        });

        await coordinatorReport(stub, {
          reservationId: pick.reservationId,
          deploymentId: deployment.id,
          success: true,
          actualTokens: out.tokensUsed,
          latencyMs: elapsedMs,
          updateLatency: true,
          task: req.task,
          rateLimitHeaders: out.rateLimitHeaders,
        });

        if (creditReservation) {
          await commitCredits(
            env,
            creditReservation,
            {
              providerUsed: deployment.vendor,
              modelUsed: deployment.apiModelId,
              tokensUsed: out.tokensUsed,
            },
            req.accessToken
          );
        }

        const finalResult: GenerateResult = {
          text: out.text,
          parsedJson,
          providerUsed: deployment.vendor,
          modelUsed: deployment.apiModelId,
          deploymentId: deployment.id,
          tokensUsed: out.tokensUsed,
          promptTokens: out.promptTokens,
          outputTokens: out.outputTokens,
          latencyMs: out.latencyMs,
          fromCache: false,
          redactionMode: piiRedacted ? 'redacted' : 'none',
          degraded: attempt > 1,
        };

        if (cacheKey && policy.cacheTtlSeconds > 0) {
          await setCachedResult(env, {
            cacheKey,
            task: req.task,
            result: finalResult,
            ttlSeconds: policy.cacheTtlSeconds,
          });
          console.log(`[ai_cache] SET task=${req.task} key=${cacheKey.slice(0, 24)} model=${finalResult.modelUsed}`);
        }

        await recordTelemetry(env, {
          userId: req.userId,
          requestId: req.requestId,
          feature: policy.featureKey,
          provider: deployment.vendor,
          model: deployment.apiModelId,
          attemptNo: attempt,
          tokensPrompt: out.promptTokens,
          tokensCompletion: out.outputTokens,
          latencyMs: out.latencyMs,
          status: 'SUCCESS',
          fromCache: false,
          redactionMode: piiRedacted ? 'redacted' : 'none',
          degraded: attempt > 1,
          creditsDelta: -(creditReservation?.creditsReserved ?? 0),
        });

        return finalResult;
      } catch (err: unknown) {
        const providerErr =
          err instanceof GatewayProviderError
            ? err
            : new GatewayProviderError('SERVER_ERROR', err instanceof Error ? err.message : 'Provider failure');
        const elapsedMs = Math.max(1, Math.round(performance.now() - callStartedAt));
        const shouldUpdateLatency = providerErr.code === 'TIMEOUT';

        console.warn('[AI Gateway] Attempt', {
          requestId: req.requestId,
          task: req.task,
          deployment: deployment.id,
          outcome: 'error',
          errorKind: providerErr.code,
          elapsedMs,
          attemptTimeoutMs,
          remainingMs,
          isProven: !!pick.isProven,
        });

        await coordinatorReport(stub, {
          reservationId: pick.reservationId,
          deploymentId: deployment.id,
          success: false,
          actualTokens: 0,
          latencyMs: elapsedMs,
          updateLatency: shouldUpdateLatency,
          task: req.task,
          errorCode: providerErr.code,
          retryAfterMs: providerErr.retryAfterMs,
          isDailyQuota: providerErr.isDailyQuota,
          rateLimitHeaders: providerErr.rateLimitHeaders,
        });

        await recordTelemetry(env, {
          userId: req.userId,
          requestId: req.requestId,
          feature: policy.featureKey,
          provider: deployment.vendor,
          model: deployment.apiModelId,
          attemptNo: attempt,
          tokensPrompt: 0,
          tokensCompletion: 0,
          latencyMs: elapsedMs,
          status:
            providerErr.code === 'RATE_LIMIT'
              ? 'RATE_LIMITED'
              : providerErr.code === 'TIMEOUT'
              ? 'TIMEOUT'
              : 'ERROR',
          errorKind: providerErr.code,
          errorMessage: providerErr.message,
          fromCache: false,
          redactionMode: piiRedacted ? 'redacted' : 'none',
          degraded: true,
          creditsDelta: 0,
        });

        if (!isFallbackableError(providerErr)) {
          if (creditReservation) {
            await refundCredits(env, creditReservation, providerErr.code, req.accessToken);
          }
          throw new GatewayHttpError(400, providerErr.code, providerErr.message);
        }

        attemptErrors.push({
          deploymentId: deployment.id,
          code: providerErr.code,
          message: providerErr.message,
        });

        excludeIds.push(deployment.id);
        if (providerErr.code === 'AUTH') {
          for (const sibling of DEPLOYMENTS) {
            if (
              sibling.apiKeyEnvVar === deployment.apiKeyEnvVar &&
              !excludeIds.includes(sibling.id)
            ) {
              excludeIds.push(sibling.id);
            }
          }
        }
      }
    }

    // All eligible deployments failed or exhausted
    await recordFailedAttempt(stub, guardKey);
    const classified = classifyExhaustionError({
      attemptErrors,
      noPickReasons: lastDiagnostics?.reasons,
      earliestCooldownInMs: lastDiagnostics?.earliestCooldownInMs,
    });
    console.warn('[AI Gateway] All deployments exhausted', {
      task: req.task,
      requestId: req.requestId,
      code: classified.code,
      retryAfterSec: classified.retryAfterSec,
      estimatedTokens,
      attemptErrors,
      excludedIds: excludeIds,
      noPickDiagnostics: lastDiagnostics,
      missingCredentials: getMissingCredentialSummary(env),
    });
    if (creditReservation) {
      await refundCredits(env, creditReservation, classified.code, req.accessToken);
    }
    throw new GatewayHttpError(
      classified.status,
      classified.code,
      classified.message,
      {
        requestId: req.requestId,
        retryAfterSec: classified.retryAfterSec,
        creditsCharged: 0,
        ...(exposeDiagnostics
          ? { attemptErrors, noPickDiagnostics: lastDiagnostics, missingCredentials: getMissingCredentialSummary(env) }
          : {}),
      }
    );
  } catch (err) {
    if (err instanceof GatewayHttpError) {
      throw err;
    }
    if (creditReservation) {
      await refundCredits(env, creditReservation, 'INTERNAL_ERROR', req.accessToken);
    }
    throw new GatewayHttpError(500, 'GATEWAY_ERROR', 'Unexpected AI gateway failure. No credits were charged.', {
      requestId: req.requestId,
      creditsCharged: 0,
    });
  }
  };

  if (idempotencyKey) {
    const promise = runGatewayLoop()
      .then((res) => {
        recentIdempotentResults.set(idempotencyKey!, {
          result: res,
          expiresAtMs: Date.now() + IDEMPOTENCY_TTL_MS,
        });
        return res;
      })
      .finally(() => {
        inFlightRequests.delete(idempotencyKey!);
      });
    inFlightRequests.set(idempotencyKey, promise);
    return promise;
  }

  return runGatewayLoop();
}

/**
 * Speech-to-Text routing chain:
 * groq-whisper-turbo -> groq-whisper-v3 -> gemini-3.5-transcribe -> { fallback: 'client_stt' }
 */
export async function transcribeAudio(env: Env, req: SttRequest): Promise<SttResult> {
  const policy = TASK_POLICIES.stt;
  const isProduction = env.ENVIRONMENT === 'production';
  const estimatedAudioSec = Math.max(1, Math.ceil(req.estimatedSeconds ?? 15));
  const stub = getCoordinatorStub(env);
  const excludeIds: string[] = getMissingCredentialIds(env, 'stt');
  const deadline = Date.now() + policy.deadlineMs;
  const fileName =
    req.fileName ||
    (req.mimeType?.includes('mp4')
      ? 'audio.m4a'
      : req.mimeType?.includes('wav')
      ? 'audio.wav'
      : req.mimeType?.includes('ogg')
      ? 'audio.ogg'
      : 'audio.webm');

  for (let attempt = 1; attempt <= policy.maxAttempts && Date.now() < deadline; attempt++) {
    const pickRes = await coordinatorPick(stub, {
      task: 'stt',
      estimatedTokens: 512,
      estimatedAudioSec,
      isProduction,
      containsPII: false,
      piiRedacted: true,
      requireStream: false,
      requireJson: false,
      excludeIds,
    });

    const pick = pickRes.pick;
    if (!pick) {
      break;
    }

    const deployment = pick.deployment;
    const apiKey = getApiKeyForDeployment(env, deployment);
    if (!apiKey) {
      await coordinatorReport(stub, {
        reservationId: pick.reservationId,
        deploymentId: deployment.id,
        success: false,
        actualTokens: 0,
        actualAudioSec: 0,
        latencyMs: 0,
        errorCode: 'AUTH',
      });
      excludeIds.push(deployment.id);
      continue;
    }

    const remainingMs = Math.max(1500, deadline - Date.now());
    try {
      const sttRes =
        deployment.adapter === 'gemini-stt'
          ? await transcribeWithGeminiStt(deployment, {
              audioBuffer: req.audioBuffer,
              mimeType: req.mimeType,
              fileName,
              prompt: req.prompt,
              timeoutMs: remainingMs,
              apiKey,
            })
          : await transcribeWithGroqStt(deployment, {
              audioBuffer: req.audioBuffer,
              mimeType: req.mimeType,
              fileName,
              prompt: req.prompt,
              timeoutMs: remainingMs,
              apiKey,
            });

      await coordinatorReport(stub, {
        reservationId: pick.reservationId,
        deploymentId: deployment.id,
        success: true,
        actualTokens: 0,
        actualAudioSec: sttRes.audioSeconds,
        latencyMs: sttRes.latencyMs,
        rateLimitHeaders: sttRes.rateLimitHeaders,
      });

      return {
        text: sttRes.text,
        noSpeechProb: sttRes.noSpeechProb,
        avgLogprob: sttRes.avgLogprob,
        providerUsed: deployment.vendor,
        modelUsed: deployment.apiModelId,
        audioSeconds: sttRes.audioSeconds,
        latencyMs: sttRes.latencyMs,
        degraded: attempt > 1,
      };
    } catch (err: unknown) {
      const providerErr =
        err instanceof GatewayProviderError
          ? err
          : new GatewayProviderError('SERVER_ERROR', err instanceof Error ? err.message : 'STT failure');

      await coordinatorReport(stub, {
        reservationId: pick.reservationId,
        deploymentId: deployment.id,
        success: false,
        actualTokens: 0,
        actualAudioSec: 0,
        latencyMs: 0,
        errorCode: providerErr.code,
        retryAfterMs: providerErr.retryAfterMs,
        isDailyQuota: providerErr.isDailyQuota,
        rateLimitHeaders: providerErr.rateLimitHeaders,
      });

      excludeIds.push(deployment.id);
    }
  }

  return {
    text: '',
    noSpeechProb: 0,
    avgLogprob: 0,
    providerUsed: 'client',
    modelUsed: 'client_stt',
    audioSeconds: 0,
    latencyMs: 0,
    fallback: 'client_stt',
    degraded: true,
  };
}

/**
 * Streaming SSE wrapper over the AI gateway.
 * Routes through generate() so quota accounting, circuit breaker, telemetry,
 * PII policy, and credits are enforced identically to non-streaming calls.
 * Emits OpenAI-compatible SSE frames:
 *   data: {"choices":[{"delta":{"content":"..."}}],...}\n\n
 *   data: [DONE]\n\n
 */
export async function stream(
  env: Env,
  req: GenerateRequest
): Promise<{ response: Response; result: GenerateResult }> {
  const result = await generate(env, {
    ...req,
    stream: false,
  });

  const encoder = new TextEncoder();
  const payload =
    `data: ${JSON.stringify({
      choices: [{ delta: { content: result.text } }],
      requestId: req.requestId,
      degraded: result.degraded,
      providerUsed: result.providerUsed,
      modelUsed: result.modelUsed,
    })}\n\n` + `data: [DONE]\n\n`;

  const response = new Response(encoder.encode(payload), {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
    },
  });

  return { response, result };
}
