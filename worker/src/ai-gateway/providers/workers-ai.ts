import { DeploymentConfig, GatewayProviderError } from '../types';
import { AdapterGenerateParams, AdapterGenerateResult } from './types';

export interface WorkersAiBinding {
  run(
    model: string,
    inputs: {
      messages: Array<{ role: string; content: string }>;
      max_tokens?: number;
      temperature?: number;
    }
  ): Promise<{ response?: string; usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } }>;
}

export async function generateWithWorkersAi(
  aiBinding: WorkersAiBinding | undefined,
  deployment: DeploymentConfig,
  params: AdapterGenerateParams
): Promise<AdapterGenerateResult> {
  if (!aiBinding) {
    throw new GatewayProviderError('AUTH', 'Workers AI binding (env.AI) is not configured');
  }

  const startMs = Date.now();
  try {
    const out = await aiBinding.run(deployment.apiModelId, {
      messages: params.messages.map((m) => ({ role: m.role, content: m.content })),
      max_tokens: Math.min(params.maxTokens, deployment.capabilities.maxOutputTokens),
      temperature: params.temperature,
    });
    const latencyMs = Date.now() - startMs;
    const text = (out?.response ?? '').trim();
    if (!text) {
      throw new GatewayProviderError('BAD_OUTPUT', 'Workers AI returned empty response');
    }

    const promptTokens = out?.usage?.prompt_tokens ?? 0;
    const outputTokens = out?.usage?.completion_tokens ?? 0;
    const tokensUsed = out?.usage?.total_tokens ?? promptTokens + outputTokens;

    return {
      text,
      promptTokens,
      outputTokens,
      tokensUsed,
      latencyMs,
    };
  } catch (err: unknown) {
    if (err instanceof GatewayProviderError) throw err;
    const msg = err instanceof Error ? err.message : 'Workers AI error';
    const lower = msg.toLowerCase();
    if (lower.includes('429') || lower.includes('rate') || lower.includes('neuron') || lower.includes('quota')) {
      throw new GatewayProviderError('RATE_LIMIT', msg);
    }
    throw new GatewayProviderError('SERVER_ERROR', msg);
  }
}
