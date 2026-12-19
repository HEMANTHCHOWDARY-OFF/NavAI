import { ChatMessage, DeploymentConfig, RateLimitHeaderInfo } from '../types';

export interface AdapterGenerateParams {
  messages: ChatMessage[];
  inlineData?: { mimeType: string; data: string } | null;
  expectJson: boolean;
  maxTokens: number;
  temperature: number;
  timeoutMs: number;
  apiKey: string;
}

export interface AdapterGenerateResult {
  text: string;
  promptTokens: number;
  outputTokens: number;
  tokensUsed: number;
  latencyMs: number;
  rateLimitHeaders?: RateLimitHeaderInfo;
}

export interface ProviderAdapter {
  generate(deployment: DeploymentConfig, params: AdapterGenerateParams): Promise<AdapterGenerateResult>;
}

export function sanitizeProviderErrorMessage(msg: string, apiKey?: string): string {
  let clean = msg || 'Provider request failed';
  if (apiKey && apiKey.length > 4) {
    clean = clean.split(apiKey).join('[REDACTED_KEY]');
  }
  // Strip any bearer/key query params
  clean = clean.replace(/([?&]key=)[^&\s]+/gi, '$1[REDACTED_KEY]');
  clean = clean.replace(/(Bearer\s+)[A-Za-z0-9._\-]+/gi, '$1[REDACTED_KEY]');
  return clean.slice(0, 300);
}

export function parseRetryAfterMs(headers: Headers): number | undefined {
  const retryAfter = headers.get('retry-after');
  if (!retryAfter) return undefined;
  const seconds = Number(retryAfter);
  if (!Number.isNaN(seconds) && seconds >= 0) {
    return Math.ceil(seconds * 1000);
  }
  const dateMs = Date.parse(retryAfter);
  if (!Number.isNaN(dateMs)) {
    return Math.max(0, dateMs - Date.now());
  }
  return undefined;
}

export function extractRateLimitHeaders(headers: Headers): RateLimitHeaderInfo | undefined {
  const remReq = headers.get('x-ratelimit-remaining-requests');
  const limReq = headers.get('x-ratelimit-limit-requests');
  const remTok = headers.get('x-ratelimit-remaining-tokens');
  const limTok = headers.get('x-ratelimit-limit-tokens');
  const retryAfterMs = parseRetryAfterMs(headers);

  if (!remReq && !limReq && !remTok && !limTok && retryAfterMs === undefined) {
    return undefined;
  }

  return {
    remainingRequests: remReq !== null ? Number(remReq) : undefined,
    limitRequests: limReq !== null ? Number(limReq) : undefined,
    remainingTokens: remTok !== null ? Number(remTok) : undefined,
    limitTokens: limTok !== null ? Number(limTok) : undefined,
    retryAfterMs,
  };
}
