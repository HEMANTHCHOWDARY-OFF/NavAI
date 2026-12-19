import { DeploymentConfig, GatewayProviderError, RateLimitHeaderInfo } from '../types';
import {
  extractRateLimitHeaders,
  parseRetryAfterMs,
  sanitizeProviderErrorMessage,
} from './types';

export interface SttAdapterParams {
  audioBuffer: ArrayBuffer;
  mimeType: string;
  fileName: string;
  prompt?: string;
  timeoutMs: number;
  apiKey: string;
}

export interface SttAdapterResult {
  text: string;
  noSpeechProb: number;
  avgLogprob: number;
  audioSeconds: number;
  latencyMs: number;
  rateLimitHeaders?: RateLimitHeaderInfo;
}

function isDailyAudioOrRequestLimit(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    lower.includes('per day') ||
    lower.includes('daily') ||
    lower.includes('asd') ||
    lower.includes('rpd') ||
    lower.includes('audio seconds per day')
  );
}

export async function transcribeWithGroqStt(
  deployment: DeploymentConfig,
  params: SttAdapterParams
): Promise<SttAdapterResult> {
  const startMs = Date.now();
  const formData = new FormData();
  const blob = new Blob([params.audioBuffer], { type: params.mimeType || 'audio/webm' });

  formData.append('file', blob, params.fileName);
  formData.append('model', deployment.apiModelId);
  formData.append('language', 'en');
  formData.append('temperature', '0');
  formData.append('response_format', 'verbose_json');
  if (params.prompt) {
    formData.append('prompt', params.prompt.slice(0, 750));
  }

  const url = `${deployment.baseUrl.replace(/\/$/, '')}/audio/transcriptions`;
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
      },
      body: formData,
      signal: AbortSignal.timeout(params.timeoutMs),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network error';
    const isTimeout = msg.toLowerCase().includes('timeout') || msg.toLowerCase().includes('abort');
    throw new GatewayProviderError(
      isTimeout ? 'TIMEOUT' : 'SERVER_ERROR',
      sanitizeProviderErrorMessage(msg, params.apiKey)
    );
  }

  const latencyMs = Date.now() - startMs;
  const rateLimitHeaders = extractRateLimitHeaders(res.headers);
  const retryAfterMs = parseRetryAfterMs(res.headers);
  const rawText = await res.text();

  let data: Record<string, unknown> = {};
  try {
    data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
  } catch {
    // non-JSON
  }

  if (!res.ok) {
    const errObj = data.error as Record<string, unknown> | undefined;
    const rawMsg = typeof errObj?.message === 'string' ? errObj.message : rawText || `HTTP ${res.status}`;
    const cleanMsg = sanitizeProviderErrorMessage(rawMsg, params.apiKey);
    const lower = cleanMsg.toLowerCase();

    if (res.status === 429 || lower.includes('rate limit') || lower.includes('quota')) {
      throw new GatewayProviderError('RATE_LIMIT', cleanMsg, {
        status: res.status,
        retryAfterMs,
        isDailyQuota: isDailyAudioOrRequestLimit(cleanMsg),
        rateLimitHeaders,
      });
    }
    if (res.status === 401 || res.status === 403) {
      throw new GatewayProviderError('AUTH', cleanMsg, { status: res.status });
    }
    if (res.status === 404) {
      throw new GatewayProviderError('NOT_FOUND', cleanMsg, { status: res.status });
    }
    if (res.status === 400 || res.status === 422) {
      throw new GatewayProviderError('BAD_REQUEST', cleanMsg, { status: res.status });
    }
    throw new GatewayProviderError('SERVER_ERROR', cleanMsg, { status: res.status });
  }

  const segments = Array.isArray(data.segments)
    ? (data.segments as Array<{ no_speech_prob?: number; avg_logprob?: number; end?: number }>)
    : [];

  const noSpeechProb = segments.length
    ? segments.reduce((s, seg) => s + (seg.no_speech_prob ?? 0), 0) / segments.length
    : 0;
  const avgLogprob = segments.length
    ? segments.reduce((s, seg) => s + (seg.avg_logprob ?? 0), 0) / segments.length
    : 0;
  const durationFromResp = typeof data.duration === 'number' ? data.duration : 0;
  const lastSegmentEnd = segments.length ? (segments[segments.length - 1]?.end ?? 0) : 0;
  const audioSeconds = Math.max(1, Math.ceil(durationFromResp || lastSegmentEnd || 10));

  return {
    text: typeof data.text === 'string' ? data.text.trim() : '',
    noSpeechProb,
    avgLogprob,
    audioSeconds,
    latencyMs,
    rateLimitHeaders,
  };
}
