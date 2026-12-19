import { Env } from '../config';
import { createAdminServiceClient } from '../services/supabaseService';
import { cacheGet, cacheSet, REDIS_KEYS } from '../services/redisCache';
import { GenerateResult, TaskType } from './types';

export const PROMPT_VERSION = 'v4';

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function normalizeCacheText(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function buildCacheKey(
  task: TaskType,
  payloadParts: string[],
  promptVersion = PROMPT_VERSION
): Promise<string> {
  const joined = payloadParts.map(normalizeCacheText).join('||');
  const digest = await sha256Hex(joined);
  return `${task}:${promptVersion}:${digest}`;
}

export async function getCachedResult(
  env: Env,
  cacheKey: string
): Promise<GenerateResult | null> {
  // L1: Upstash Redis (sub-10ms edge retrieval)
  const redisHit = await cacheGet<GenerateResult>(env, REDIS_KEYS.aiResponse(cacheKey));
  if (redisHit) {
    return {
      ...redisHit,
      fromCache: true,
    };
  }

  // L2: Supabase `ai_cache` persistent fallback
  try {
    const supabase = createAdminServiceClient(env);
    const { data, error } = await supabase
      .from('ai_cache')
      .select('response_json, expires_at')
      .eq('cache_key', cacheKey)
      .maybeSingle();

    if (error) {
      console.warn('[ai_cache] read error:', error.message);
      return null;
    }
    if (!data) return null;
    const remainingSec = Math.floor((Date.parse(data.expires_at) - Date.now()) / 1000);
    if (remainingSec <= 0) {
      return null;
    }

    const cached = data.response_json as GenerateResult;
    // Backfill L1 Redis asynchronously for subsequent fast retrievals
    await cacheSet(env, REDIS_KEYS.aiResponse(cacheKey), cached, Math.min(remainingSec, 86400));
    return {
      ...cached,
      fromCache: true,
    };
  } catch (err) {
    console.warn('[ai_cache] read exception:', err instanceof Error ? err.message : String(err));
    return null;
  }
}

export async function setCachedResult(
  env: Env,
  params: {
    cacheKey: string;
    task: TaskType;
    result: GenerateResult;
    ttlSeconds: number;
    promptVersion?: string;
  }
): Promise<void> {
  if (params.ttlSeconds <= 0) return;

  // L1: Write to Upstash Redis immediately for fast subsequent retrievals
  await cacheSet(env, REDIS_KEYS.aiResponse(params.cacheKey), params.result, params.ttlSeconds);

  // L2: Persist in Supabase `ai_cache`
  try {
    const supabase = createAdminServiceClient(env);
    const expiresAt = new Date(Date.now() + params.ttlSeconds * 1000).toISOString();
    const { error } = await supabase.from('ai_cache').upsert(
      {
        cache_key: params.cacheKey,
        task: params.task,
        model_used: params.result.modelUsed,
        prompt_version: params.promptVersion ?? PROMPT_VERSION,
        response_json: params.result,
        tokens_saved: params.result.tokensUsed,
        expires_at: expiresAt,
      },
      { onConflict: 'cache_key' }
    );
    if (error) {
      console.warn('[ai_cache] write error:', error.message);
    }
  } catch (err) {
    // Cache write failure is non-fatal, but log for visibility
    console.warn('[ai_cache] write exception:', err instanceof Error ? err.message : String(err));
  }
}
