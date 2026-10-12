// supabase/functions/ai-gateway/openrouter.ts
// Reusable OpenRouter service for Supabase Edge Functions

export interface OpenRouterOptions {
  model?: string;
  systemPrompt?: string;
  messages?: Array<{ role: string; content: string }>;
  temperature?: number;
  maxTokens?: number;
  allowPaidFallback?: boolean;
}

export interface OpenRouterResult {
  content: string;
  model: string;
  provider: 'openrouter';
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

// Recommended verified open-source / open-weight free models on OpenRouter
export const VERIFIED_FREE_MODELS = [
  'qwen/qwen3.8-27b:free',
  'google/gemma-4-31b-it:free',
  'google/gemma-4-26b-a4b-it:free',
  'nvidia/nemotron-3.5-lightning:free',
  'nvidia/nemotron-3-super-120b-a12b:free',
  'cohere/north-mini-code:free',
  'inclusionai/ling-3.0-flash-sante:free',
] as const;

/**
 * Reusable server-side function to generate completions via OpenRouter.
 * Safely accesses backend secrets (OPENROUTER_API_KEY) and NEVER exposes them.
 */
export async function generateWithOpenRouter(
  prompt: string,
  options: OpenRouterOptions = {}
): Promise<OpenRouterResult> {
  const apiKey = Deno.env.get('OPENROUTER_API_KEY');
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY secret is not configured in Supabase Edge Function environment.');
  }

  // Model resolution priority:
  // 1. Explicitly requested model in request payload options.model
  // 2. OPENROUTER_MODEL from Supabase environment secret
  // 3. Verified default free open-weight model
  const envModel = Deno.env.get('OPENROUTER_MODEL');
  const requestedModel = options.model || envModel || 'qwen/qwen3.8-27b:free';

  // Cost Protection Heuristics:
  // Warn if paid model is used without explicit free flag or allowPaidFallback
  const isFreeModel = requestedModel.endsWith(':free') || requestedModel === 'openrouter/free';
  if (!isFreeModel && !options.allowPaidFallback) {
    console.info(`[OpenRouter Cost Notice] Model "${requestedModel}" selected. Ensure token limits are calibrated.`);
  }

  // Build OpenAI-compatible chat messages
  const messages: Array<{ role: string; content: string }> = [];

  if (options.systemPrompt) {
    messages.push({ role: 'system', content: options.systemPrompt });
  }

  if (options.messages && options.messages.length > 0) {
    messages.push(...options.messages);
  }

  if (prompt) {
    messages.push({ role: 'user', content: prompt });
  }

  // Safe default token budget to prevent credit exhaustion
  const maxTokens = options.maxTokens ?? 2048;
  const temperature = options.temperature ?? 0.7;

  // Log provider and model used (NEVER log the API key!)
  console.log(`[AI Gateway] Routing to OpenRouter: model="${requestedModel}", tokens=${maxTokens}`);

  const payload = {
    model: requestedModel,
    messages,
    temperature,
    max_tokens: maxTokens,
  };

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://navai.app',
      'X-Title': 'NavAI Career Acceleration Platform',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    const errorMsg = data?.error?.message || `OpenRouter returned HTTP ${response.status}`;
    console.error(`[AI Gateway] OpenRouter error (${response.status}):`, errorMsg);

    // If selected free model is temporarily rate limited and openrouter/free fallback is allowed
    if (response.status === 429 && envModel === 'openrouter/free') {
      console.warn('[AI Gateway] Attempting configured openrouter/free fallback...');
      return generateWithOpenRouter(prompt, {
        ...options,
        model: 'openrouter/free',
      });
    }

    throw new Error(`OpenRouter inference failed: ${errorMsg}`);
  }

  const choice = data.choices?.[0];
  const content = choice?.message?.content || choice?.message?.reasoning || '';

  return {
    content: content.trim(),
    model: data.model || requestedModel,
    provider: 'openrouter',
    usage: data.usage,
  };
}
