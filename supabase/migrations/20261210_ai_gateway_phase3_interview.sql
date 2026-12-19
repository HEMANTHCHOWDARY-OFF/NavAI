-- ==============================================================================
-- NavAI AI Gateway Phase 3: Live Interview Transcripts & Session Tracking
-- Migration: 20261210_ai_gateway_phase3_interview.sql
-- ==============================================================================

-- 0. Ensure interview_sessions exists (in case earlier admin migration was not yet applied)
CREATE TABLE IF NOT EXISTS public.interview_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT,
  role TEXT,
  difficulty TEXT DEFAULT 'intermediate',
  language TEXT DEFAULT 'en',
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned', 'failed')),
  duration_seconds INTEGER DEFAULT 0,
  score NUMERIC(5,2),
  turns_count INTEGER DEFAULT 0,
  feedback_summary TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_interviews_user ON public.interview_sessions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_interviews_status ON public.interview_sessions(status, created_at DESC);

-- 1. Extend interview_sessions with gateway tracking columns
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'interview_sessions' AND column_name = 'mode'
  ) THEN
    ALTER TABLE public.interview_sessions ADD COLUMN mode TEXT DEFAULT 'text' CHECK (mode IN ('live', 'text', 'hybrid'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'interview_sessions' AND column_name = 'model_used'
  ) THEN
    ALTER TABLE public.interview_sessions ADD COLUMN model_used TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'interview_sessions' AND column_name = 'credit_request_id'
  ) THEN
    ALTER TABLE public.interview_sessions ADD COLUMN credit_request_id TEXT;
  END IF;
END $$;

-- 2. Real-time interview_transcripts table (saved every turn for Live->Text fallback & evaluation)
CREATE TABLE IF NOT EXISTS public.interview_transcripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.interview_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  turn_index INTEGER NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  text TEXT NOT NULL,
  question_index INTEGER DEFAULT 0,
  is_followup BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (timezone('utc'::text, now()) + interval '90 days'),
  UNIQUE (session_id, turn_index)
);

CREATE INDEX IF NOT EXISTS idx_interview_transcripts_session
  ON public.interview_transcripts (session_id, turn_index ASC);

CREATE INDEX IF NOT EXISTS idx_interview_transcripts_expires
  ON public.interview_transcripts (expires_at);

ALTER TABLE public.interview_transcripts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own interview transcripts" ON public.interview_transcripts;
CREATE POLICY "Users can view their own interview transcripts"
  ON public.interview_transcripts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

REVOKE INSERT, UPDATE, DELETE ON public.interview_transcripts FROM anon, authenticated;
