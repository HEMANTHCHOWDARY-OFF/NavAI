import { DeploymentConfig, GatewayProviderError } from '../types';
import {
  AdapterGenerateParams,
  AdapterGenerateResult,
  ProviderAdapter,
  extractRateLimitHeaders,
  parseRetryAfterMs,
  sanitizeProviderErrorMessage,
} from './types';

function isDailyQuotaMessage(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    lower.includes('per_day') ||
    lower.includes('per day') ||
    lower.includes('daily') ||
    lower.includes('rpd') ||
    lower.includes('requests_per_day') ||
    lower.includes('generaterequestsperday')
  );
}

export const geminiAdapter: ProviderAdapter = {
  async generate(
    deployment: DeploymentConfig,
    params: AdapterGenerateParams
  ): Promise<AdapterGenerateResult> {
    const startMs = Date.now();
    const systemParts = params.messages
      .filter((m) => m.role === 'system')
      .map((m) => ({ text: m.content }));

    const contents = params.messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

    if (contents.length === 0) {
      contents.push({ role: 'user', parts: [{ text: 'Proceed.' }] });
    }

    if (params.inlineData?.data) {
      const lastUser = [...contents].reverse().find((c) => c.role === 'user') ?? contents[contents.length - 1];
      (lastUser.parts as Array<Record<string, unknown>>).unshift({
        inlineData: {
          mimeType: params.inlineData.mimeType || 'application/pdf',
          data: params.inlineData.data,
        },
      });
    }

    const generationConfig: Record<string, unknown> = {
      temperature: params.temperature,
      maxOutputTokens: Math.min(params.maxTokens, deployment.capabilities.maxOutputTokens),
    };

    if (params.temperature === 0) {
      generationConfig.topK = 1;
      generationConfig.topP = 0;
      generationConfig.seed = 42;
    }

    if (params.expectJson && deployment.capabilities.json) {
      generationConfig.responseMimeType = 'application/json';
    }

    const body: Record<string, unknown> = {
      contents,
      generationConfig,
    };

    if (systemParts.length > 0) {
      body.systemInstruction = { parts: systemParts };
    }

    const url = `${deployment.baseUrl.replace(/\/$/, '')}/models/${deployment.apiModelId}:generateContent?key=${encodeURIComponent(params.apiKey)}`;

    let res: Response;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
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
      // non-JSON error body
    }

    if (!res.ok) {
      const errObj = data.error as Record<string, unknown> | undefined;
      const rawMsg = typeof errObj?.message === 'string' ? errObj.message : rawText || `HTTP ${res.status}`;
      const cleanMsg = sanitizeProviderErrorMessage(rawMsg, params.apiKey);
      const lower = cleanMsg.toLowerCase();

      if (res.status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
        throw new GatewayProviderError('RATE_LIMIT', cleanMsg, {
          status: res.status,
          retryAfterMs,
          isDailyQuota: isDailyQuotaMessage(cleanMsg),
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

    const candidates = (data.candidates as Array<Record<string, unknown>> | undefined) ?? [];
    const first = candidates[0];
    const finishReason = first?.finishReason;

    if (finishReason === 'SAFETY' || finishReason === 'RECITATION') {
      throw new GatewayProviderError('SAFETY', `Gemini blocked output (${String(finishReason)})`);
    }

    const content = first?.content as { parts?: Array<{ text?: string }> } | undefined;
    const text = (content?.parts ?? []).map((p) => p.text ?? '').join('').trim();

    if (!text) {
      throw new GatewayProviderError('BAD_OUTPUT', 'Gemini returned empty text');
    }

    const usage = data.usageMetadata as Record<string, number> | undefined;
    const promptTokens = usage?.promptTokenCount ?? 0;
    const outputTokens = usage?.candidatesTokenCount ?? 0;
    const tokensUsed = usage?.totalTokenCount ?? promptTokens + outputTokens;

    return {
      text,
      promptTokens,
      outputTokens,
      tokensUsed,
      latencyMs,
      rateLimitHeaders,
    };
  },
};
