-- ==============================================================================
-- NavAI Security Hardening Migration
-- Migration: 20261203_security_hardening_rpcs_and_rls.sql
--
-- Fixes:
-- 1. Enforces auth.uid() ownership & admin role checks inside SECURITY DEFINER RPCs.
-- 2. Sets explicit search_path = public on all SECURITY DEFINER functions.
-- 3. Protects admin-only columns (account_status, suspended_at, suspension_reason, role)
--    on public.profiles from self-modification via BEFORE UPDATE trigger.
-- 4. Tightens ai_request_telemetry INSERT RLS policy.
-- ==============================================================================

-- 1. Protect profiles admin-managed columns from non-admin self-updates
CREATE OR REPLACE FUNCTION public.protect_profile_admin_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
BEGIN
  -- Allow service_role (backend worker / migrations) and active admins
  IF v_jwt_role = 'service_role' OR public.is_admin(auth.uid()) THEN
    RETURN NEW;
  END IF;

  IF NEW.account_status IS DISTINCT FROM OLD.account_status
     OR NEW.suspended_at IS DISTINCT FROM OLD.suspended_at
     OR NEW.suspension_reason IS DISTINCT FROM OLD.suspension_reason
     OR NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'Forbidden: Administrative account fields cannot be modified directly.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_admin_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_admin_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_admin_columns();

-- 2. Harden get_user_credits (prevent IDOR across users)
CREATE OR REPLACE FUNCTION public.get_user_credits(p_user_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sub public.user_subscriptions;
  v_caller UUID := auth.uid();
  v_target_user UUID;
BEGIN
  IF v_caller IS NULL AND COALESCE(current_setting('request.jwt.claim.role', true), '') <> 'service_role' THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  v_target_user := COALESCE(p_user_id, v_caller);
  IF v_caller IS NOT NULL AND v_target_user <> v_caller AND NOT public.is_admin(v_caller) THEN
    RAISE EXCEPTION 'Forbidden: Cannot inspect another user''s credit balance';
  END IF;

  PERFORM public.ensure_user_subscription(v_target_user);

  SELECT * INTO v_sub
  FROM public.user_subscriptions
  WHERE user_id = v_target_user
  FOR UPDATE;

  v_sub := public.internal_apply_reset_and_expiration(v_sub);

  RETURN jsonb_build_object(
    'user_id', v_sub.user_id,
    'plan_type', v_sub.plan_type,
    'subscription_status', v_sub.subscription_status,
    'credits_remaining', v_sub.credits_remaining,
    'credit_limit', v_sub.credit_limit,
    'credit_period_started_at', v_sub.credit_period_started_at,
    'next_credit_reset_at', v_sub.next_credit_reset_at,
    'subscription_started_at', v_sub.subscription_started_at,
    'subscription_expires_at', v_sub.subscription_expires_at,
    'total_credits_consumed', v_sub.total_credits_consumed,
    'server_time', timezone('utc'::text, now())
  );
END;
$$;

-- 3. Harden consume_user_credits (enforce auth.uid() ownership)
CREATE OR REPLACE FUNCTION public.consume_user_credits(
  p_feature TEXT,
  p_metadata JSONB DEFAULT '{}'::jsonb,
  p_user_id UUID DEFAULT auth.uid()
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller UUID := auth.uid();
  v_target_user UUID;
  v_sub public.user_subscriptions;
  v_cost INTEGER;
  v_normalized_feature TEXT;
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_tx_id UUID;
BEGIN
  IF v_caller IS NULL AND COALESCE(current_setting('request.jwt.claim.role', true), '') <> 'service_role' THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  v_target_user := COALESCE(p_user_id, v_caller);
  IF v_caller IS NOT NULL AND v_target_user <> v_caller THEN
    RAISE EXCEPTION 'Forbidden: Cannot consume credits for another user';
  END IF;

  v_normalized_feature := UPPER(TRIM(p_feature));
  IF v_normalized_feature IN ('AI_INTERVIEW', 'INTERVIEW', 'START_INTERVIEW') THEN
    v_normalized_feature := 'AI_INTERVIEW';
    v_cost := public.get_credit_config_numeric('AI_INTERVIEW_COST', 100)::INTEGER;
  ELSIF v_normalized_feature IN ('QUESTION_GENERATOR', 'INTERVIEW_QUESTION_GENERATOR', 'QUESTIONS') THEN
    v_normalized_feature := 'QUESTION_GENERATOR';
    v_cost := public.get_credit_config_numeric('QUESTION_GENERATOR_COST', 50)::INTEGER;
  ELSIF v_normalized_feature IN ('RESUME_SCREENING', 'SCREEN_RESUME', 'SCREENER') THEN
    v_normalized_feature := 'RESUME_SCREENING';
    v_cost := public.get_credit_config_numeric('RESUME_SCREENING_COST', 50)::INTEGER;
  ELSIF v_normalized_feature IN ('RESUME_BUILDER', 'RESUME_ENHANCE', 'BUILDER') THEN
    v_normalized_feature := 'RESUME_BUILDER';
    v_cost := public.get_credit_config_numeric('RESUME_BUILDER_COST', 10)::INTEGER;
  ELSE
    RETURN jsonb_build_object(
      'success', false,
      'code', 'UNKNOWN_FEATURE',
      'error', 'Invalid feature specified for credit consumption.'
    );
  END IF;

  PERFORM public.ensure_user_subscription(v_target_user);

  SELECT * INTO v_sub
  FROM public.user_subscriptions
  WHERE user_id = v_target_user
  FOR UPDATE;

  v_sub := public.internal_apply_reset_and_expiration(v_sub);

  IF v_sub.credits_remaining < v_cost THEN
    RETURN jsonb_build_object(
      'success', false,
      'code', 'INSUFFICIENT_CREDITS',
      'error', 'You do not have enough credits for this action.',
      'required', v_cost,
      'remaining', v_sub.credits_remaining,
      'next_reset_at', v_sub.next_credit_reset_at,
      'plan_type', v_sub.plan_type
    );
  END IF;

  UPDATE public.user_subscriptions
  SET
    credits_remaining = credits_remaining - v_cost,
    total_credits_consumed = total_credits_consumed + v_cost,
    updated_at = v_now
  WHERE user_id = v_target_user
  RETURNING * INTO v_sub;

  INSERT INTO public.credit_transactions (
    user_id, feature, transaction_type, credits, balance_before, balance_after, metadata, created_at
  ) VALUES (
    v_target_user, v_normalized_feature, 'FEATURE_USAGE', -v_cost,
    v_sub.credits_remaining + v_cost, v_sub.credits_remaining, p_metadata, v_now
  )
  RETURNING id INTO v_tx_id;

  RETURN jsonb_build_object(
    'success', true,
    'feature', v_normalized_feature,
    'credits_deducted', v_cost,
    'credits_remaining', v_sub.credits_remaining,
    'credit_limit', v_sub.credit_limit,
    'transaction_id', v_tx_id,
    'next_reset_at', v_sub.next_credit_reset_at
  );
END;
$$;

-- 4. Harden get_user_credit_ledger (prevent IDOR)
CREATE OR REPLACE FUNCTION public.get_user_credit_ledger(
  p_limit INTEGER DEFAULT 25,
  p_user_id UUID DEFAULT auth.uid()
)
RETURNS TABLE (
  id UUID,
  feature TEXT,
  transaction_type TEXT,
  credits INTEGER,
  balance_before INTEGER,
  balance_after INTEGER,
  metadata JSONB,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller UUID := auth.uid();
  v_target_user UUID;
BEGIN
  IF v_caller IS NULL AND COALESCE(current_setting('request.jwt.claim.role', true), '') <> 'service_role' THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  v_target_user := COALESCE(p_user_id, v_caller);
  IF v_caller IS NOT NULL AND v_target_user <> v_caller AND NOT public.is_admin(v_caller) THEN
    RAISE EXCEPTION 'Forbidden: Cannot access another user''s credit ledger';
  END IF;

  RETURN QUERY
  SELECT
    t.id, t.feature, t.transaction_type, t.credits,
    t.balance_before, t.balance_after, t.metadata, t.created_at
  FROM public.credit_transactions t
  WHERE t.user_id = v_target_user
  ORDER BY t.created_at DESC
  LIMIT LEAST(GREATEST(p_limit, 1), 100);
END;
$$;

-- 5. Harden admin_adjust_user_credits (require active admin or service_role)
CREATE OR REPLACE FUNCTION public.admin_adjust_user_credits(
  p_target_user_id UUID,
  p_adjustment INTEGER,
  p_reason TEXT DEFAULT 'Support adjustment'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller UUID := auth.uid();
  v_jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
  v_sub public.user_subscriptions;
  v_prev_balance INTEGER;
  v_new_balance INTEGER;
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_tx_id UUID;
BEGIN
  IF v_jwt_role <> 'service_role' AND NOT public.has_admin_permission(v_caller, 'billing.update') THEN
    RAISE EXCEPTION 'Forbidden: Administrative billing permission required to adjust credits.';
  END IF;

  PERFORM public.ensure_user_subscription(p_target_user_id);

  SELECT * INTO v_sub
  FROM public.user_subscriptions
  WHERE user_id = p_target_user_id
  FOR UPDATE;

  v_prev_balance := v_sub.credits_remaining;
  v_new_balance := GREATEST(0, v_prev_balance + p_adjustment);

  UPDATE public.user_subscriptions
  SET
    credits_remaining = v_new_balance,
    updated_at = v_now
  WHERE user_id = p_target_user_id
  RETURNING * INTO v_sub;

  INSERT INTO public.credit_transactions (
    user_id, feature, transaction_type, credits, balance_before, balance_after, metadata, created_at
  ) VALUES (
    p_target_user_id, 'SYSTEM', 'ADMIN_ADJUSTMENT', p_adjustment,
    v_prev_balance, v_new_balance,
    jsonb_build_object('reason', p_reason, 'adjusted_by', v_caller),
    v_now
  )
  RETURNING id INTO v_tx_id;

  RETURN jsonb_build_object(
    'success', true,
    'credits_remaining', v_new_balance,
    'adjustment', p_adjustment,
    'transaction_id', v_tx_id
  );
END;
$$;

-- 6. Harden suspend_user_account & reactivate_user_account (use auth.uid(), never trust p_admin_id)
CREATE OR REPLACE FUNCTION public.suspend_user_account(
  p_user_id UUID,
  p_reason TEXT,
  p_admin_id UUID DEFAULT auth.uid()
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller UUID := COALESCE(auth.uid(), p_admin_id);
  v_jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
  v_admin_role TEXT;
BEGIN
  IF v_jwt_role <> 'service_role' THEN
    v_caller := auth.uid();
    SELECT role INTO v_admin_role FROM public.admin_roles WHERE user_id = v_caller AND is_active = true;
    IF v_admin_role NOT IN ('super_admin', 'admin') THEN
      RAISE EXCEPTION 'Unauthorized: Only super_admin or admin can suspend accounts.';
    END IF;
  END IF;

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
    actor_id, action, resource_type, resource_id, outcome, metadata
  ) VALUES (
    v_caller, 'USER_SUSPEND', 'USER', p_user_id::text, 'SUCCESS', jsonb_build_object('reason', p_reason)
  );

  RETURN jsonb_build_object('success', true, 'status', 'suspended', 'user_id', p_user_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.reactivate_user_account(
  p_user_id UUID,
  p_admin_id UUID DEFAULT auth.uid()
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller UUID := COALESCE(auth.uid(), p_admin_id);
  v_jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
  v_admin_role TEXT;
BEGIN
  IF v_jwt_role <> 'service_role' THEN
    v_caller := auth.uid();
    SELECT role INTO v_admin_role FROM public.admin_roles WHERE user_id = v_caller AND is_active = true;
    IF v_admin_role NOT IN ('super_admin', 'admin') THEN
      RAISE EXCEPTION 'Unauthorized: Only super_admin or admin can reactivate accounts.';
    END IF;
  END IF;

  UPDATE public.profiles
  SET
    account_status = 'active',
    suspended_at = NULL,
    suspension_reason = NULL,
    updated_at = timezone('utc'::text, now())
  WHERE id = p_user_id;

  INSERT INTO public.admin_audit_logs (
    actor_id, action, resource_type, resource_id, outcome, metadata
  ) VALUES (
    v_caller, 'USER_REACTIVATE', 'USER', p_user_id::text, 'SUCCESS', '{}'::jsonb
  );

  RETURN jsonb_build_object('success', true, 'status', 'active', 'user_id', p_user_id);
END;
$$;

-- 7. Tighten ai_request_telemetry INSERT policy
DROP POLICY IF EXISTS "Authenticated users can insert AI telemetry" ON public.ai_request_telemetry;
CREATE POLICY "Authenticated users can insert AI telemetry"
ON public.ai_request_telemetry FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 8. Revoke public execute on internal/admin functions
REVOKE ALL ON FUNCTION public.admin_adjust_user_credits(UUID, INTEGER, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_adjust_user_credits(UUID, INTEGER, TEXT) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.suspend_user_account(UUID, TEXT, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.suspend_user_account(UUID, TEXT, UUID) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.reactivate_user_account(UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reactivate_user_account(UUID, UUID) TO authenticated, service_role;
