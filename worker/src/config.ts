export interface Env {
  ENVIRONMENT: string;
  ALLOWED_ORIGINS: string;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  RATE_LIMIT_KV?: KVNamespace;
}

export function getAllowedOrigins(env: Env): string[] {
  const configured = env.ALLOWED_ORIGINS || 'https://navai.com,https://admin.navai.com,http://localhost:3000,http://localhost:3001,http://localhost:5173';
  return configured.split(',').map((o) => o.trim()).filter(Boolean);
}
