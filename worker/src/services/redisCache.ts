import { Redis } from '@upstash/redis/cloudflare';
import { Env } from '../config';

let cachedClient: Redis | null = null;
let cachedUrl = '';
let cachedToken = '';

/**
 * Lazily creates an Upstash Redis REST client for Cloudflare Workers.
 * Returns null if credentials are not configured so callers degrade gracefully.
 */
export function getRedisClient(env: Env): Redis | null {
  const url = env.UPSTASH_REDIS_REST_URL?.trim();
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  if (cachedClient && cachedUrl === url && cachedToken === token) {
    return cachedClient;
  }

  cachedClient = new Redis({ url, token });
  cachedUrl = url;
  cachedToken = token;
  return cachedClient;
}

export function isRedisConfigured(env: Env): boolean {
  return Boolean(env.UPSTASH_REDIS_REST_URL?.trim() && env.UPSTASH_REDIS_REST_TOKEN?.trim());
}

/**
 * Retrieve a JSON-deserialized value from Redis. Never throws.
 */
export async function cacheGet<T>(env: Env, key: string): Promise<T | null> {
  const redis = getRedisClient(env);
  if (!redis) return null;
  try {
    const val = await redis.get<T>(key);
    return val ?? null;
  } catch (err) {
    console.warn('[redis] get error:', key, err instanceof Error ? err.message : String(err));
    return null;
  }
}

/**
 * Store a value in Redis with an expiration TTL in seconds. Never throws.
 */
export async function cacheSet<T>(
  env: Env,
  key: string,
  value: T,
  ttlSeconds: number
): Promise<boolean> {
  const redis = getRedisClient(env);
  if (!redis || ttlSeconds <= 0) return false;
  try {
    await redis.set(key, value, { ex: Math.max(1, Math.floor(ttlSeconds)) });
    return true;
  } catch (err) {
    console.warn('[redis] set error:', key, err instanceof Error ? err.message : String(err));
    return false;
  }
}

/**
 * Delete one or more keys from Redis. Never throws.
 */
export async function cacheDel(env: Env, keys: string | string[]): Promise<number> {
  const redis = getRedisClient(env);
  if (!redis) return 0;
  const list = Array.isArray(keys) ? keys.filter(Boolean) : [keys].filter(Boolean);
  if (!list.length) return 0;
  try {
    return await redis.del(...list);
  } catch (err) {
    console.warn('[redis] del error:', err instanceof Error ? err.message : String(err));
    return 0;
  }
}

/**
 * Cache-aside helper: returns cached value on HIT, otherwise runs `fetcher`,
 * stores the result in Redis with `ttlSeconds`, and returns it.
 */
export async function cacheGetOrSet<T>(
  env: Env,
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<{ value: T; hit: boolean }> {
  const cached = await cacheGet<T>(env, key);
  if (cached !== null) {
    return { value: cached, hit: true };
  }
  const fresh = await fetcher();
  await cacheSet(env, key, fresh, ttlSeconds);
  return { value: fresh, hit: false };
}

/**
 * Atomic fixed-window counter for distributed rate limiting across Worker isolates.
 * Returns the new count, or null if Redis is unavailable.
 */
export async function cacheIncrWithWindow(
  env: Env,
  key: string,
  windowSeconds: number
): Promise<number | null> {
  const redis = getRedisClient(env);
  if (!redis) return null;
  try {
    const count = await redis.incr(key);
    if (count === 1) {
      await redis.expire(key, Math.max(1, Math.floor(windowSeconds)));
    }
    return count;
  } catch (err) {
    console.warn('[redis] incr error:', key, err instanceof Error ? err.message : String(err));
    return null;
  }
}

/**
 * Standardized cache key namespaces for NavAI.
 */
export const REDIS_KEYS = {
  aiResponse: (cacheKey: string) => `navai:ai:${cacheKey}`,
  gatewaySettings: () => 'navai:settings:gateway',
  adminSettings: () => 'navai:admin:settings',
  adminDashboard: (timeRange: string) => `navai:admin:dashboard:${timeRange}`,
  adminAnalytics: (timeRange: string) => `navai:admin:analytics:${timeRange}`,
  adminAiMonitoring: (timeRange: string) => `navai:admin:ai-monitoring:${timeRange}`,
  adminAuthAnalytics: () => 'navai:admin:auth-analytics',
  rateLimit: (ip: string) => `navai:rl:${ip}`,
} as const;
