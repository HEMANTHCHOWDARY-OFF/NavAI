-- ==============================================================================
-- NavAI Admin Portal RBAC, Security, Audit Logging & Telemetry Migration
-- Migration: 20261004_admin_portal_rbac_and_audit.sql
-- ==============================================================================

-- 1. Create 'admin_roles' Table
CREATE TABLE IF NOT EXISTS public.admin_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'admin', 'support_admin', 'analyst', 'billing_admin')),
  granted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  is_active BOOLEAN NOT NULL DEFAULT true,
  permissions TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_admin_roles_user ON public.admin_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_roles_active ON public.admin_roles(role, is_active);

-- 2. Create 'admin_audit_logs' Table (Immutable Security Ledger)
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  outcome TEXT NOT NULL DEFAULT 'SUCCESS' CHECK (outcome IN ('SUCCESS', 'FAILURE', 'DENIED', 'ERROR')),
  ip_address TEXT,
  user_agent TEXT,
  correlation_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_actor ON public.admin_audit_logs(actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_action ON public.admin_audit_logs(action, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_resource ON public.admin_audit_logs(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON public.admin_audit_logs(created_at DESC);

-- 3. Create 'system_settings' Table
CREATE TABLE IF NOT EXISTS public.system_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  description TEXT,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Seed central system settings
INSERT INTO public.system_settings (key, value, description)
VALUES
  ('MAINTENANCE_MODE', '{"enabled": false, "notice": "NavAI is briefly undergoing scheduled database optimization."}'::jsonb, 'Global platform maintenance toggle'),
  ('REGISTRATION_OPEN', '{"enabled": true}'::jsonb, 'Allow new public user signups'),
  ('AI_RATE_LIMITS', '{"maxRequestsPerMinute": 30, "cooldownSeconds": 60}'::jsonb, 'Global AI request rate limits'),
  ('STORAGE_QUOTAS', '{"maxResumes": 2, "maxQuestionSets": 2, "maxFileSizeMb": 10}'::jsonb, 'Private storage quotas per user')
ON CONFLICT (key) DO UPDATE SET
  description = EXCLUDED.description,
  updated_at = timezone('utc'::text, now());

-- 4. Extend 'profiles' with account suspension & operational status
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'account_status') THEN
    ALTER TABLE public.profiles ADD COLUMN account_status TEXT NOT NULL DEFAULT 'active';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'suspended_at') THEN
    ALTER TABLE public.profiles ADD COLUMN suspended_at TIMESTAMPTZ;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'suspension_reason') THEN
    ALTER TABLE public.profiles ADD COLUMN suspension_reason TEXT;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_profiles_account_status ON public.profiles(account_status);

-- 5. Create 'screening_results' Table
CREATE TABLE IF NOT EXISTS public.screening_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  job_role TEXT,
  match_score NUMERIC(5,2),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  duration_ms INTEGER,
  model_version TEXT,
  error_message TEXT,
  report_storage_path TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_screenings_user ON public.screening_results(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_screenings_status ON public.screening_results(status, created_at DESC);

-- 6. Create 'interview_sessions' Table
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

-- 7. Create 'ai_request_telemetry' Table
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

CREATE INDEX IF NOT EXISTS idx_ai_telemetry_created ON public.ai_request_telemetry(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_telemetry_feature ON public.ai_request_telemetry(feature, status);

-- ==============================================================================
-- 8. HELPER SECURITY FUNCTIONS
-- ==============================================================================

-- Check if user is an active admin of any role
CREATE OR REPLACE FUNCTION public.is_admin(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_roles
    WHERE user_id = p_user_id AND is_active = true
  );
$$;

-- Get active role of user
CREATE OR REPLACE FUNCTION public.get_admin_role(p_user_id UUID)
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.admin_roles
  WHERE user_id = p_user_id AND is_active = true
  LIMIT 1;
$$;

-- Check if user has specific permission or is super_admin
CREATE OR REPLACE FUNCTION public.has_admin_permission(p_user_id UUID, p_permission TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  v_role TEXT;
  v_perms TEXT[];
BEGIN
  SELECT role, permissions INTO v_role, v_perms
  FROM public.admin_roles
  WHERE user_id = p_user_id AND is_active = true;

  IF v_role IS NULL THEN
    RETURN false;
  END IF;

  IF v_role = 'super_admin' THEN
    RETURN true;
  END IF;

  IF p_permission = ANY(v_perms) THEN
    RETURN true;
  END IF;

  -- Default role hierarchies
  IF v_role = 'admin' AND p_permission IN ('users.read', 'users.update', 'resumes.read', 'screenings.read', 'interviews.read', 'questions.read', 'analytics.read', 'ai.read', 'support.read', 'support.write') THEN
    RETURN true;
  END IF;

  IF v_role = 'support_admin' AND p_permission IN ('users.read', 'resumes.read', 'screenings.read', 'interviews.read', 'support.read', 'support.write') THEN
    RETURN true;
  END IF;

  IF v_role = 'analyst' AND p_permission IN ('analytics.read', 'ai.read', 'screenings.read', 'interviews.read', 'questions.read') THEN
    RETURN true;
  END IF;

  IF v_role = 'billing_admin' AND p_permission IN ('billing.read', 'billing.update', 'analytics.read') THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- Procedure: Suspend user account with audit record
CREATE OR REPLACE FUNCTION public.suspend_user_account(
  p_user_id UUID,
  p_reason TEXT,
  p_admin_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_admin_role TEXT;
BEGIN
  -- Verify caller is authorized admin
  SELECT role INTO v_admin_role FROM public.admin_roles WHERE user_id = p_admin_id AND is_active = true;
  IF v_admin_role NOT IN ('super_admin', 'admin') THEN
    RAISE EXCEPTION 'Unauthorized: Only super_admin or admin can suspend accounts.';
  END IF;

  -- Cannot suspend another active admin
  IF EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = p_user_id AND is_active = true) THEN
    RAISE EXCEPTION 'Forbidden: Cannot suspend an active administrative account directly.';
  END IF;

  UPDATE public.profiles
  SET
    account_status = 'suspended',
    suspended_at = timezone('utc'::text, now()),
    suspension_reason = p_reason,
    updated_at = timezone('utc'::text, now())
  WHERE id = p_user_id;

  INSERT INTO public.admin_audit_logs (
    actor_id,
    action,
    resource_type,
    resource_id,
    outcome,
    metadata
  ) VALUES (
    p_admin_id,
    'USER_SUSPEND',
    'USER',
    p_user_id::text,
    'SUCCESS',
    jsonb_build_object('reason', p_reason)
  );

  RETURN jsonb_build_object('success', true, 'status', 'suspended', 'user_id', p_user_id);
END;
$$;

-- Procedure: Reactivate user account
CREATE OR REPLACE FUNCTION public.reactivate_user_account(
  p_user_id UUID,
  p_admin_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_admin_role TEXT;
BEGIN
  SELECT role INTO v_admin_role FROM public.admin_roles WHERE user_id = p_admin_id AND is_active = true;
  IF v_admin_role NOT IN ('super_admin', 'admin') THEN
    RAISE EXCEPTION 'Unauthorized: Only super_admin or admin can reactivate accounts.';
  END IF;

  UPDATE public.profiles
  SET
    account_status = 'active',
    suspended_at = NULL,
    suspension_reason = NULL,
    updated_at = timezone('utc'::text, now())
  WHERE id = p_user_id;

  INSERT INTO public.admin_audit_logs (
    actor_id,
    action,
    resource_type,
    resource_id,
    outcome,
    metadata
  ) VALUES (
    p_admin_id,
    'USER_REACTIVATE',
    'USER',
    p_user_id::text,
    'SUCCESS',
    '{}'::jsonb
  );

  RETURN jsonb_build_object('success', true, 'status', 'active', 'user_id', p_user_id);
END;
$$;

-- ==============================================================================
-- 9. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screening_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_request_telemetry ENABLE ROW LEVEL SECURITY;

-- 9.1 admin_roles RLS
-- Ordinary users cannot view or manipulate admin roles.
DROP POLICY IF EXISTS "Admins can view admin roles" ON public.admin_roles;
CREATE POLICY "Admins can view admin roles"
ON public.admin_roles FOR SELECT
TO authenticated
USING (public.is_admin(auth.uid()));

-- Only super_admin can insert, update, or delete admin roles
DROP POLICY IF EXISTS "Super admins can manage admin roles" ON public.admin_roles;
CREATE POLICY "Super admins can manage admin roles"
ON public.admin_roles FOR ALL
TO authenticated
USING (public.get_admin_role(auth.uid()) = 'super_admin')
WITH CHECK (public.get_admin_role(auth.uid()) = 'super_admin');

-- 9.2 admin_audit_logs RLS
-- Strictly append-only. Only admins can read audit logs.
DROP POLICY IF EXISTS "Admins can view audit logs" ON public.admin_audit_logs;
CREATE POLICY "Admins can view audit logs"
ON public.admin_audit_logs FOR SELECT
TO authenticated
USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can insert audit logs" ON public.admin_audit_logs;
CREATE POLICY "Admins can insert audit logs"
ON public.admin_audit_logs FOR INSERT
TO authenticated
WITH CHECK (public.is_admin(auth.uid()));

-- No UPDATE or DELETE policy exists for admin_audit_logs -> Immutable!

-- 9.3 system_settings RLS
DROP POLICY IF EXISTS "Authenticated users can read non-sensitive system settings" ON public.system_settings;
CREATE POLICY "Authenticated users can read non-sensitive system settings"
ON public.system_settings FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Super admins can update system settings" ON public.system_settings;
CREATE POLICY "Super admins can update system settings"
ON public.system_settings FOR ALL
TO authenticated
USING (public.get_admin_role(auth.uid()) = 'super_admin')
WITH CHECK (public.get_admin_role(auth.uid()) = 'super_admin');

-- 9.4 screening_results RLS
DROP POLICY IF EXISTS "Users can view their own screening results" ON public.screening_results;
CREATE POLICY "Users can view their own screening results"
ON public.screening_results FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Users can insert their own screening results" ON public.screening_results;
CREATE POLICY "Users can insert their own screening results"
ON public.screening_results FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 9.5 interview_sessions RLS
DROP POLICY IF EXISTS "Users can view their own interview sessions" ON public.interview_sessions;
CREATE POLICY "Users can view their own interview sessions"
ON public.interview_sessions FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Users can insert their own interview sessions" ON public.interview_sessions;
CREATE POLICY "Users can insert their own interview sessions"
ON public.interview_sessions FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own interview sessions" ON public.interview_sessions;
CREATE POLICY "Users can update their own interview sessions"
ON public.interview_sessions FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 9.6 ai_request_telemetry RLS
DROP POLICY IF EXISTS "Admins can view AI telemetry" ON public.ai_request_telemetry;
CREATE POLICY "Admins can view AI telemetry"
ON public.ai_request_telemetry FOR SELECT
TO authenticated
USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Authenticated users can insert AI telemetry" ON public.ai_request_telemetry;
CREATE POLICY "Authenticated users can insert AI telemetry"
ON public.ai_request_telemetry FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id OR auth.uid() IS NULL);

-- ==============================================================================
-- 10. Initial One-Time Admin Provisioning Script (Example / Template)
-- To promote an existing user to super_admin safely via SQL:
--
-- INSERT INTO public.admin_roles (user_id, role, is_active, permissions)
-- SELECT id, 'super_admin', true, ARRAY['all']
-- FROM auth.users
-- WHERE email = 'admin@navai.com'
-- ON CONFLICT (user_id) DO UPDATE SET role = 'super_admin', is_active = true;
-- ==============================================================================
