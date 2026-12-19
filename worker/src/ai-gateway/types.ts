export type TaskType =
  | 'screening'
  | 'interview'
  | 'interviewVoice'
  | 'stt'
  | 'questions'
  | 'evaluation'
  | 'cheap'
  | 'builder';

export type ProviderAdapterId =
  | 'gemini'
  | 'gemini-live'
  | 'gemini-stt'
  | 'openai-compat'
  | 'groq-stt'
  | 'workers-ai';

export type ProviderVendor =
  | 'gemini'
  | 'groq'
  | 'cerebras'
  | 'nvidia'
  | 'openrouter'
  | 'workers-ai'
  | 'sambanova';

export type DataPolicy = 'training' | 'no_training' | 'unknown';

export type PriorityClass = 'P0_ACTIVE_INTERVIEW' | 'P1_PAID' | 'P2_FREE_SCREENING' | 'P3_FREE_LOW';

export type ProviderErrorCode =
  | 'RATE_LIMIT'
  | 'TIMEOUT'
  | 'SERVER_ERROR'
  | 'AUTH'
  | 'NOT_FOUND'
  | 'BAD_REQUEST'
  | 'BAD_OUTPUT'
  | 'SAFETY';

export interface ProviderLimits {
  rpm?: number;
  rpd?: number;
  tpm?: number;
  tpd?: number;
  audioSecondsPerHour?: number;
  audioSecondsPerDay?: number;
}

export interface LimitScheduleEntry {
  effectiveFrom: string; // ISO-8601 UTC timestamp, e.g. '2026-12-14T00:00:00Z'
  limits: ProviderLimits;
}

export interface DeploymentCapabilities {
  stream: boolean;
  json: boolean;
  audioIn: boolean;
  audioOut: boolean;
  maxContextTokens: number;
  maxOutputTokens: number;
}

export interface DeploymentConfig {
  id: string;
  displayName: string;
  apiModelId: string;
  vendor: ProviderVendor;
  adapter: ProviderAdapterId;
  baseUrl: string;
  apiKeyEnvVar: string;
  enabled: boolean;
  productionOk: boolean;
  dataPolicy: DataPolicy;
  tasks: TaskType[];
  baseWeight: Partial<Record<TaskType, number>>;
  limits: ProviderLimits;
  limitSchedule?: LimitScheduleEntry[];
  safetyMargin?: number; // default 0.85
  dailyResetHourUtc?: number; // 0 = 00:00 UTC, 8 = 00:00 PT (Google AI Studio)
  capabilities: DeploymentCapabilities;
  verified?: boolean;
  notes?: string;
}

export interface TaskPolicy {
  task: TaskType;
  featureKey: string; // maps to <FEATURE>_COST in credit_system_config
  containsPII: boolean;
  expectJson: boolean;
  maxInputTokens: number;
  maxOutputTokens: number;
  latencyTargetMs: number;
  deadlineMs: number;
  maxAttempts: number;
  cacheTtlSeconds: number;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GenerateRequest {
  requestId: string;
  userId: string;
  accessToken?: string;
  task: TaskType;
  messages: ChatMessage[];
  inlineData?: { mimeType: string; data: string } | null;
  expectJson?: boolean;
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
  userPlan?: string;
  allowUnredactedPII?: boolean;
  skipCreditReserve?: boolean;
  mockAi?: boolean;
  isActiveInterview?: boolean;
  validateJson?: (parsed: unknown) => boolean;
}

export interface GenerateResult {
  text: string;
  parsedJson?: unknown;
  providerUsed: ProviderVendor;
  modelUsed: string;
  deploymentId: string;
  tokensUsed: number;
  promptTokens: number;
  outputTokens: number;
  latencyMs: number;
  fromCache: boolean;
  redactionMode: 'redacted' | 'none';
  degraded: boolean;
}

export interface QuotaUsageSnapshot {
  rpmUsed: number;
  rpdUsed: number;
  tpmUsed: number;
  tpdUsed: number;
  audioSecHourUsed: number;
  audioSecDayUsed: number;
  activeConnections: number;
  cooldownUntilMs: number;
}

export interface HealthSnapshot {
  errorRate5m: number;
  avgLatencyMs: number;
  totalCalls5m: number;
  failedCalls5m: number;
  sampleCount?: number;
  successCount5m?: number;
  p95LatencyMs?: number;
}

export type BreakerStatus = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface BreakerState {
  status: BreakerStatus;
  failuresInWindow: number[];
  timeoutsInWindow?: number[];
  openedAtMs: number | null;
  openDurationMs: number;
  backoffLevel: number; // 0 -> 30s, 1 -> 60s, 2 -> 120s
  halfOpenProbeInFlight: boolean;
}

export class GatewayProviderError extends Error {
  public readonly code: ProviderErrorCode;
  public readonly status?: number;
  public readonly retryAfterMs?: number;
  public readonly isDailyQuota?: boolean;
  public readonly rateLimitHeaders?: RateLimitHeaderInfo;

  constructor(
    code: ProviderErrorCode,
    message: string,
    opts?: {
      status?: number;
      retryAfterMs?: number;
      isDailyQuota?: boolean;
      rateLimitHeaders?: RateLimitHeaderInfo;
    }
  ) {
    super(message);
    this.name = 'GatewayProviderError';
    this.code = code;
    this.status = opts?.status;
    this.retryAfterMs = opts?.retryAfterMs;
    this.isDailyQuota = opts?.isDailyQuota;
    this.rateLimitHeaders = opts?.rateLimitHeaders;
  }
}

export interface RateLimitHeaderInfo {
  remainingRequests?: number;
  limitRequests?: number;
  remainingTokens?: number;
  limitTokens?: number;
  retryAfterMs?: number;
}

export interface PickResult {
  deployment: DeploymentConfig;
  reservationId: string;
  score: number;
  weight: number;
  quotaRemainingAfterPick: number;
}

export interface CoordinatorReport {
  reservationId: string;
  deploymentId: string;
  success: boolean;
  actualTokens: number;
  actualAudioSec?: number;
  latencyMs: number;
  updateLatency?: boolean;
  task?: TaskType;
  errorCode?: ProviderErrorCode;
  retryAfterMs?: number;
  isDailyQuota?: boolean;
  rateLimitHeaders?: RateLimitHeaderInfo;
  disabledReason?: string;
}

export interface SttRequest {
  requestId: string;
  userId: string;
  audioBuffer: ArrayBuffer;
  mimeType: string;
  fileName?: string;
  estimatedSeconds?: number;
  prompt?: string;
}

export interface SttResult {
  text: string;
  noSpeechProb: number;
  avgLogprob: number;
  providerUsed: ProviderVendor | 'client';
  modelUsed: string;
  audioSeconds: number;
  latencyMs: number;
  fallback?: 'client_stt';
  degraded: boolean;
}
