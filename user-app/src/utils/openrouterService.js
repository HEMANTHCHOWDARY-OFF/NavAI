/**
 * OpenRouter Client Service for NavAI
 * Securely routes all OpenRouter requests through Supabase Edge Functions.
 *
 * ZERO API keys are exposed to the client.
 */

import { supabase } from './supabaseClient.js';

export const DEFAULT_OPENROUTER_MODEL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OPENROUTER_DEFAULT_MODEL) ||
  (typeof process !== 'undefined' && process.env?.VITE_OPENROUTER_DEFAULT_MODEL) ||
  'qwen/qwen3.8-27b:free';

/**
 * Execute OpenRouter request securely via Supabase Edge Function ai-gateway
 */
export const callOpenRouter = async ({
  prompt = '',
  systemPrompt = '',
  messages = [],
  model = DEFAULT_OPENROUTER_MODEL,
  temperature = 0.7,
  maxTokens = 2048,
  task = 'career-preparation',
  allowPaidFallback = false,
}) => {
  try {
    const { data, error } = await supabase.functions.invoke('ai-gateway', {
      body: {
        provider: 'openrouter',
        prompt,
        systemPrompt,
        messages,
        model,
        temperature,
        maxTokens,
        task,
        allowPaidFallback,
      },
    });

    if (error) {
      throw new Error(error.message || 'Supabase Edge Function invocation failed.');
    }

    if (!data?.success) {
      throw new Error(data?.error || 'OpenRouter request failed.');
    }

    return {
      content: data.data.content,
      modelUsed: data.data.model,
      raw: data.data,
    };
  } catch (err) {
    console.warn('[OpenRouter Client Service] Edge Function unavailable, falling back to local Groq gateway:', err?.message || err);
    try {
      const { callGroqChat } = await import('./groqService.js');
      const groqMessages = messages && messages.length > 0 ? messages : [{ role: 'user', content: prompt }];
      const groqRes = await callGroqChat({
        messages: groqMessages,
        systemPrompt,
        temperature,
        maxTokens,
      });
      if (groqRes?.content) {
        return {
          content: groqRes.content,
          modelUsed: `Groq Fallback (${groqRes.modelUsed})`,
          raw: groqRes,
        };
      }
    } catch (groqErr) {
      console.warn('[OpenRouter Client Service] Groq fallback also failed:', groqErr?.message || groqErr);
    }
    throw err;
  }
};

export default callOpenRouter;
