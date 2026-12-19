-- ==============================================================================
-- NavAI AI Gateway Phase 5: Hardening, Telemetry Columns, Kill-Switches & Alerts
-- Migration: 20261210_ai_gateway_phase5_hardening.sql
-- ==============================================================================

-- 0. Ensure ai_request_telemetry and system_settings exist
CREATE TABLE IF NOT EXISTS public.ai_request_telemetry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  feature TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT,
  tokens_prompt INTEGER DEFAULT 0,
  tokens_completion INTEGER DEFAULT 0,
  latency_ms INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'SUCCESS' CHECK (status IN ('SUCCESS', 'ERROR', 'RATE_LIMITED', 'TIMEOUT')),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.system_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  description TEXT,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 1. Extend ai_request_telemetry with gateway observability columns
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'ai_request_telemetry' AND column_name = 'request_id') THEN
    ALTER TABLE public.ai_request_telemetry ADD COLUMN request_id TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'ai_request_telemetry' AND column_name = 'attempt_no') THEN
    ALTER TABLE public.ai_request_telemetry ADD COLUMN attempt_no INTEGER DEFAULT 1;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'ai_request_telemetry' AND column_name = 'ttft_ms') THEN
    ALTER TABLE public.ai_request_telemetry ADD COLUMN ttft_ms INTEGER;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'ai_request_telemetry' AND column_name = 'error_kind') THEN
    ALTER TABLE public.ai_request_telemetry ADD COLUMN error_kind TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'ai_request_telemetry' AND column_name = 'from_cache') THEN
    ALTER TABLE public.ai_request_telemetry ADD COLUMN from_cache BOOLEAN DEFAULT false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'ai_request_telemetry' AND column_name = 'redaction_mode') THEN
    ALTER TABLE public.ai_request_telemetry ADD COLUMN redaction_mode TEXT DEFAULT 'none';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'ai_request_telemetry' AND column_name = 'degraded') THEN
    ALTER TABLE public.ai_request_telemetry ADD COLUMN degraded BOOLEAN DEFAULT false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'ai_request_telemetry' AND column_name = 'credits_delta') THEN
    ALTER TABLE public.ai_request_telemetry ADD COLUMN credits_delta INTEGER DEFAULT 0;
  END IF;
END $$;

-- 2. Seed kill-switches, abuse limits, and alert state in system_settings
INSERT INTO public.system_settings (key, value, description)
VALUES
  (
    'AI_GATEWAY_KILL_SWITCHES',
    '{"disabledDeployments": [], "globalAiEnabled": true}'::jsonb,
    'Admin kill-switches for individual AI deployments or global AI gateway'
  ),
  (
    'AI_ABUSE_LIMITS',
    '{"maxInterviewsPer5Min": 1, "maxScreeningsPerHour": 10, "maxIpRequestsPerMin": 20, "maxFreeInterviewsPerIpPerDay": 1}'::jsonb,
    'Configurable per-user and per-IP abuse limits enforced in QuotaCoordinator DO'
  ),
  (
    'AI_ALERTS',
    '{"activeAlerts": [], "lastEvaluatedAt": null}'::jsonb,
    'Automated AI gateway health alerts'
  )
ON CONFLICT (key) DO NOTHING;
