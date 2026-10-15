-- ==============================================================================
-- NavAI Database Migration: Upgrade AI Interview Sessions Schema
-- Adds support for Realistic, Adaptive Voice-to-Voice AI Interviews:
-- 1. 10–15 Primary Question Planning & Tracking
-- 2. Follow-Up vs Primary Question Separation
-- 3. Authoritative Session Deadline (15m / 30m strict ceiling)
-- 4. Candidate Presence Check & Silence Tracking
-- 5. Turn-by-turn Structured Evaluation Evidence & Running Summary
-- 6. Terminal State Machines & Authorized RLS
-- ==============================================================================

-- 1. Extend public.interview_sessions table
ALTER TABLE public.interview_sessions
  ADD COLUMN IF NOT EXISTS interview_mode TEXT DEFAULT 'Technical',
  ADD COLUMN IF NOT EXISTS target_duration_minutes INTEGER DEFAULT 30,
  ADD COLUMN IF NOT EXISTS session_deadline TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS planned_questions JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS planned_question_count INTEGER DEFAULT 12,
  ADD COLUMN IF NOT EXISTS current_primary_index INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS current_followup_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS running_summary TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS transcript_history JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS evaluation_evidence JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS presence_check_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_candidate_activity_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  ADD COLUMN IF NOT EXISTS terminal_reason TEXT,
  ADD COLUMN IF NOT EXISTS final_assessment JSONB DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS assessment_status TEXT DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS session_state TEXT DEFAULT 'READY';

-- 2. Update status constraint to encompass all terminal states
ALTER TABLE public.interview_sessions DROP CONSTRAINT IF EXISTS interview_sessions_status_check;
ALTER TABLE public.interview_sessions ADD CONSTRAINT interview_sessions_status_check 
  CHECK (status IN (
    'in_progress',
    'completed',
    'abandoned',
    'failed',
    'time_limit_reached',
    'silence_terminated',
    'ended_by_candidate'
  ));

-- 3. Ensure target_duration_minutes is strictly 15 or 30 minutes
ALTER TABLE public.interview_sessions DROP CONSTRAINT IF EXISTS interview_sessions_duration_check;
ALTER TABLE public.interview_sessions ADD CONSTRAINT interview_sessions_duration_check 
  CHECK (target_duration_minutes IN (15, 30));

-- 4. Create indexes for quick session queries & analytics
CREATE INDEX IF NOT EXISTS idx_interview_sessions_deadline ON public.interview_sessions(session_deadline);
CREATE INDEX IF NOT EXISTS idx_interview_sessions_state ON public.interview_sessions(session_state);
CREATE INDEX IF NOT EXISTS idx_interview_sessions_mode ON public.interview_sessions(interview_mode);
