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
    lower.includes('requests per day') ||
    lower.includes('tokens per day') ||
    lower.includes('rpd') ||
    lower.includes('tpd') ||
    lower.includes('daily')
  );
}

export const openAiCompatAdapter: ProviderAdapter = {
  async generate(
    deployment: DeploymentConfig,
    params: AdapterGenerateParams
  ): Promise<AdapterGenerateResult> {
    const startMs = Date.now();
    const url = `${deployment.baseUrl.replace(/\/$/, '')}/chat/completions`;

    const promptTokenEst = Math.ceil(
      params.messages.reduce((sum, m) => sum + (m.content?.length ?? 0) + 16, 0) / 4
    );
    const tpmSafeMax =
      deployment.limits.tpm && deployment.limits.tpm > 0
        ? Math.max(512, Math.floor(deployment.limits.tpm * 0.85) - promptTokenEst)
        : deployment.capabilities.maxOutputTokens;
    const effectiveMaxTokens = Math.min(
      params.maxTokens,
      deployment.capabilities.maxOutputTokens,
      tpmSafeMax
    );

    const body: Record<string, unknown> = {
      model: deployment.apiModelId,
      messages: params.messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      temperature: params.temperature,
      max_tokens: effectiveMaxTokens,
    };

    if (params.temperature === 0) {
      body.top_p = 1;
      body.seed = 42;
    }

    const hasJsonKeyword = params.messages.some((m) => /json/i.test(m.content));
    if (params.expectJson && deployment.capabilities.json && hasJsonKeyword) {
      body.response_format = { type: 'json_object' };
    }

    let res: Response;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${params.apiKey}`,
        },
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

      if (res.status === 429 || lower.includes('rate limit') || lower.includes('quota')) {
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

    const choices = (data.choices as Array<Record<string, unknown>> | undefined) ?? [];
    const first = choices[0];
    const finishReason = first?.finish_reason;
    if (finishReason === 'content_filter') {
      throw new GatewayProviderError('SAFETY', 'Provider blocked output due to content_filter');
    }

    const message = first?.message as { content?: string } | undefined;
    const text = (message?.content ?? '').trim();
    if (!text) {
      throw new GatewayProviderError('BAD_OUTPUT', 'Provider returned empty message content');
    }

    const usage = data.usage as Record<string, number> | undefined;
    const promptTokens = usage?.prompt_tokens ?? 0;
    const outputTokens = usage?.completion_tokens ?? 0;
    const tokensUsed = usage?.total_tokens ?? promptTokens + outputTokens;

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
