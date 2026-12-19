import { DeploymentConfig, GatewayProviderError } from '../types';
import { SttAdapterParams, SttAdapterResult } from './groq-stt';
import { parseRetryAfterMs, sanitizeProviderErrorMessage } from './types';

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function transcribeWithGeminiStt(
  deployment: DeploymentConfig,
  params: SttAdapterParams
): Promise<SttAdapterResult> {
  const startMs = Date.now();
  const base64Audio = arrayBufferToBase64(params.audioBuffer);
  const url = `${deployment.baseUrl.replace(/\/$/, '')}/models/${deployment.apiModelId}:generateContent?key=${encodeURIComponent(params.apiKey)}`;

  const body = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: params.prompt
              ? `Transcribe the following audio verbatim in English. Context: ${params.prompt.slice(0, 300)}`
              : 'Transcribe the following audio verbatim in English. Return only the spoken text.',
          },
          {
            inlineData: {
              mimeType: params.mimeType || 'audio/webm',
              data: base64Audio,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0,
      maxOutputTokens: deployment.capabilities.maxOutputTokens,
    },
  };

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

    if (res.status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
      throw new GatewayProviderError('RATE_LIMIT', cleanMsg, {
        status: res.status,
        retryAfterMs,
        isDailyQuota: lower.includes('per_day') || lower.includes('daily'),
      });
    }
    if (res.status === 401 || res.status === 403) {
      throw new GatewayProviderError('AUTH', cleanMsg, { status: res.status });
    }
    if (res.status === 404) {
      throw new GatewayProviderError('NOT_FOUND', cleanMsg, { status: res.status });
    }
    throw new GatewayProviderError('SERVER_ERROR', cleanMsg, { status: res.status });
  }

  const candidates = (data.candidates as Array<Record<string, unknown>> | undefined) ?? [];
  const content = candidates[0]?.content as { parts?: Array<{ text?: string }> } | undefined;
  const text = (content?.parts ?? []).map((p) => p.text ?? '').join('').trim();

  return {
    text,
    noSpeechProb: 0,
    avgLogprob: 0,
    audioSeconds: 10,
    latencyMs,
  };
}
