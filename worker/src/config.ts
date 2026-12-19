export interface Env {
  ENVIRONMENT: string;
  EXPOSE_DIAGNOSTICS?: string;
  ALLOWED_ORIGINS: string;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  RATE_LIMIT_KV?: KVNamespace;
  ASSETS?: Fetcher;
  UPSTASH_REDIS_REST_URL?: string;
  UPSTASH_REDIS_REST_TOKEN?: string;
  QUOTA_COORDINATOR?: DurableObjectNamespace;
  INTERVIEW_SESSION_DO?: DurableObjectNamespace;
  AI?: Ai;
  GEMINI_API_KEY?: string;
  GROQ_API_KEY?: string;
  CEREBRAS_API_KEY?: string;
  NVIDIA_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
  SAMBANOVA_API_KEY?: string;
}

export function getAllowedOrigins(env: Env): string[] {
  const configured = env.ALLOWED_ORIGINS || 'https://navai.com,https://admin.navai.com,http://localhost:3000,http://localhost:3001,http://localhost:5173';
  return configured.split(',').map((o) => o.trim()).filter(Boolean);
}
