-- ==============================================================================
-- NavAI AI Gateway Phase 4: Postgres Response Cache & Shedding Thresholds
-- Migration: 20261210_ai_gateway_phase4_scaling.sql
-- ==============================================================================

-- 1. Postgres AI Cache (replaces KV for response caching per C1 & C12)
CREATE TABLE IF NOT EXISTS public.ai_cache (
  cache_key TEXT PRIMARY KEY,
  task TEXT NOT NULL,
  model_used TEXT,
  prompt_version TEXT DEFAULT 'v1',
  response_json JSONB NOT NULL,
  tokens_saved INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ai_cache_expires
  ON public.ai_cache (expires_at);

ALTER TABLE public.ai_cache ENABLE ROW LEVEL SECURITY;

-- Only service_role (Worker) accesses ai_cache
REVOKE ALL ON public.ai_cache FROM anon, authenticated;

-- 2. Ensure system_settings exists & seed configurable shedding thresholds (Section 10.3 & 17.7)
CREATE TABLE IF NOT EXISTS public.system_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  description TEXT,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

INSERT INTO public.system_settings (key, value, description)
VALUES (
  'AI_SHEDDING_THRESHOLDS',
  '{"freeQuestionGenMinRpd": 100, "freeGlobalMinRpd": 50, "queueMaxWaitMs": 30000, "queueMaxLength": 200}'::jsonb,
  'Configurable priority shedding and queue backpressure thresholds'
)
ON CONFLICT (key) DO NOTHING;
