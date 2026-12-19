import { Env } from '../config';
import { cacheIncrWithWindow, REDIS_KEYS } from '../services/redisCache';

const inMemoryRateLimitMap = new Map<string, { count: number; resetTime: number }>();

export async function checkRateLimit(
  request: Request,
  env: Env,
  maxRequests = 60,
  windowSeconds = 60
): Promise<{ limited: boolean; response?: Response }> {
  const clientIp = request.headers.get('CF-Connecting-IP') || '127.0.0.1';
  const key = `rl_${clientIp}`;
  const now = Date.now();

  // Prefer Upstash Redis for atomic distributed rate limiting across all isolates
  const redisCount = await cacheIncrWithWindow(env, REDIS_KEYS.rateLimit(clientIp), windowSeconds);
  if (redisCount !== null) {
    if (redisCount > maxRequests) {
      return {
        limited: true,
        response: new Response(
          JSON.stringify({
            error: 'Too Many Requests',
            message: 'Rate limit exceeded. Please wait before making more administrative requests.',
            retryAfter: windowSeconds,
          }),
          {
            status: 429,
            headers: {
              'Content-Type': 'application/json',
              'Retry-After': String(windowSeconds),
            },
          }
        ),
      };
    }
    return { limited: false };
  }

  // Use Cloudflare KV if bound in wrangler.toml
  if (env.RATE_LIMIT_KV) {
    try {
      const currentRaw = await env.RATE_LIMIT_KV.get(key);
      const current = currentRaw ? Number(currentRaw) : 0;
      if (current >= maxRequests) {
        return {
          limited: true,
          response: new Response(
            JSON.stringify({
              error: 'Too Many Requests',
              message: 'Rate limit exceeded. Please wait before making more administrative requests.',
              retryAfter: windowSeconds,
            }),
            {
              status: 429,
              headers: {
                'Content-Type': 'application/json',
                'Retry-After': String(windowSeconds),
              },
            }
          ),
        };
      }
      await env.RATE_LIMIT_KV.put(key, String(current + 1), { expirationTtl: windowSeconds });
      return { limited: false };
    } catch {
      // Fallback to isolate memory if KV fails
    }
  }

  // Prune expired entries occasionally to prevent unbounded map growth
  if (inMemoryRateLimitMap.size > 500) {
    for (const [k, v] of inMemoryRateLimitMap.entries()) {
      if (now > v.resetTime) {
        inMemoryRateLimitMap.delete(k);
      }
    }
  }

  const record = inMemoryRateLimitMap.get(key);

  if (!record || now > record.resetTime) {
    inMemoryRateLimitMap.set(key, { count: 1, resetTime: now + windowSeconds * 1000 });
    return { limited: false };
  }

  record.count += 1;

  if (record.count > maxRequests) {
    return {
      limited: true,
      response: new Response(
        JSON.stringify({
          error: 'Too Many Requests',
          message: 'Rate limit exceeded. Please wait before making more administrative requests.',
          retryAfter: Math.ceil((record.resetTime - now) / 1000),
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': String(Math.ceil((record.resetTime - now) / 1000)),
          },
        }
      ),
    };
  }

  return { limited: false };
}
