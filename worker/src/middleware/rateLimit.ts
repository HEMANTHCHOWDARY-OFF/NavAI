import { Env } from '../config';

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

  // If Cloudflare KV is available, we could use KV. Otherwise fallback to edge memory tracking.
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
