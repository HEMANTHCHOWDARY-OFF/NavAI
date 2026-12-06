import { Env, getAllowedOrigins } from '../config';

export function getCorsHeaders(request: Request, env: Env): Headers {
  const origin = request.headers.get('Origin');
  const allowed = getAllowedOrigins(env);
  const headers = new Headers();

  headers.set('Vary', 'Origin');

  if (origin && allowed.includes(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Credentials', 'true');
    headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'authorization, content-type, x-client-info, apikey, x-correlation-id, x-navai-device-id, x-navai-session-id');
    headers.set('Access-Control-Max-Age', '86400');
  }

  return headers;
}

export function handleOptionsPreflight(request: Request, env: Env): Response {
  const headers = getCorsHeaders(request, env);
  return new Response(null, {
    status: 204,
    headers,
  });
}
