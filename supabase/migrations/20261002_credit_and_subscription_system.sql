-- ==============================================================================
-- NavAI Strict Credit Usage & Subscription Management System
-- Migration: 20261002_credit_and_subscription_system.sql
-- ==============================================================================

-- 1. Configuration Table (Database source of truth for credit parameters)
CREATE TABLE IF NOT EXISTS public.credit_system_config (
  key TEXT PRIMARY KEY,
  value_numeric NUMERIC,
  value_text TEXT,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Seed central configuration values
INSERT INTO public.credit_system_config (key, value_numeric, value_text, description)
VALUES 
  ('FREE_BASE_CREDITS', 100, NULL, 'Base credits granted to free tier accounts'),
  ('PAID_CREDIT_MULTIPLIER', 5, NULL, 'Multiplier for paid tier daily credits (5x base = 500)'),
  ('FREE_RESET_DAYS', 7, NULL, 'Reset cycle duration for free tier in days'),
  ('PAID_RESET_HOURS', 24, NULL, 'Reset cycle duration for paid tiers in hours'),
  ('SPIRIT_DURATION_DAYS', 12, NULL, 'Duration of Spirit Pass in days'),
  ('PRO_DURATION_DAYS', 30, NULL, 'Duration of Pro Plan in days'),
  ('PREMIUM_DURATION_DAYS', 90, NULL, 'Duration of ₹500 Plan in days'),
  ('AI_INTERVIEW_COST', 100, NULL, 'Credit cost for starting an AI Mock Interview'),
  ('QUESTION_GENERATOR_COST', 50, NULL, 'Credit cost for Interview Question Generation'),
  ('RESUME_SCREENING_COST', 50, NULL, 'Credit cost for Deep Neural Resume Screening'),
  ('RESUME_BUILDER_COST', 10, NULL, 'Credit cost for AI Resume Summary Enhancement')
ON CONFLICT (key) DO UPDATE SET
  value_numeric = EXCLUDED.value_numeric,
  description = EXCLUDED.description,
  updated_at = timezone('utc'::text, now());

-- Helper function to fetch config numeric value safely
CREATE OR REPLACE FUNCTION public.get_credit_config_numeric(p_key TEXT, p_default NUMERIC)
RETURNS NUMERIC
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    (SELECT value_numeric FROM public.credit_system_config WHERE key = p_key),
    p_default
  );
$$;

-- 2. User Subscriptions / Credits Table
CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL DEFAULT 'FREE', -- 'FREE', 'SPIRIT_100', 'PRO_200', 'PREMIUM_500'
  subscription_status TEXT NOT NULL DEFAULT 'FREE', -- 'FREE', 'ACTIVE', 'EXPIRED', 'CANCELLED'
  subscription_started_at TIMESTAMPTZ,
  subscription_expires_at TIMESTAMPTZ,
  credit_limit INTEGER NOT NULL DEFAULT 100,
  credits_remaining INTEGER NOT NULL DEFAULT 100,
  credit_period_started_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  next_credit_reset_at TIMESTAMPTZ NOT NULL DEFAULT (timezone('utc'::text, now()) + interval '7 days'),
  total_credits_consumed BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user 
ON public.user_subscriptions (user_id);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_reset 
ON public.user_subscriptions (next_credit_reset_at);

-- 3. Credit Transaction Ledger
CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  feature TEXT, -- 'AI_INTERVIEW', 'RESUME_SCREENING', 'QUESTION_GENERATOR', 'RESUME_BUILDER', 'SYSTEM'
  transaction_type TEXT NOT NULL, -- 'INITIAL_GRANT', 'FEATURE_USAGE', 'PERIOD_RESET', 'PLAN_PURCHASE', 'PLAN_EXPIRATION', 'ADMIN_ADJUSTMENT', 'REFUND'
  credits INTEGER NOT NULL, -- negative for deduction, positive for grant/reset
  balance_before INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_credit_transactions_user 
ON public.credit_transactions (user_id, created_at DESC);

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ==============================================================================
ALTER TABLE public.credit_system_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

-- Config: Read-only for authenticated users
DROP POLICY IF EXISTS "Anyone authenticated can view credit config" ON public.credit_system_config;
CREATE POLICY "Anyone authenticated can view credit config"
ON public.credit_system_config FOR SELECT
TO authenticated
USING (true);

-- User Subscriptions: Users can only view their own subscription
DROP POLICY IF EXISTS "Users can view their own subscription" ON public.user_subscriptions;
CREATE POLICY "Users can view their own subscription"
ON public.user_subscriptions FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Direct client updates/inserts/deletes disallowed (must use SECURITY DEFINER RPCs)
DROP POLICY IF EXISTS "Block direct insert on subscriptions" ON public.user_subscriptions;
DROP POLICY IF EXISTS "Block direct update on subscriptions" ON public.user_subscriptions;
DROP POLICY IF EXISTS "Block direct delete on subscriptions" ON public.user_subscriptions;

-- Credit Transactions: Users can only view their own transactions
DROP POLICY IF EXISTS "Users can view their own credit transactions" ON public.credit_transactions;
CREATE POLICY "Users can view their own credit transactions"
ON public.credit_transactions FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- ==============================================================================
-- 5. Internal Idempotent Lazy Reset & Expiration Function
-- (Must be executed with row-level lock on user_subscriptions)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.internal_apply_reset_and_expiration(p_sub public.user_subscriptions)
RETURNS public.user_subscriptions
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_sub public.user_subscriptions := p_sub;
  v_free_credits INTEGER;
  v_paid_multiplier INTEGER;
  v_paid_credits INTEGER;
  v_free_days INTEGER;
  v_paid_hours INTEGER;
  v_cycles_elapsed BIGINT;
  v_prev_balance INTEGER;
BEGIN
  -- Read configuration
  v_free_credits := public.get_credit_config_numeric('FREE_BASE_CREDITS', 100)::INTEGER;
  v_paid_multiplier := public.get_credit_config_numeric('PAID_CREDIT_MULTIPLIER', 5)::INTEGER;
  v_paid_credits := v_free_credits * v_paid_multiplier;
  v_free_days := public.get_credit_config_numeric('FREE_RESET_DAYS', 7)::INTEGER;
  v_paid_hours := public.get_credit_config_numeric('PAID_RESET_HOURS', 24)::INTEGER;

  -- ------------------------------------------------------------------------
  -- CHECK 1: Paid Plan Expiration
  -- ------------------------------------------------------------------------
  IF v_sub.subscription_status = 'ACTIVE' 
     AND v_sub.plan_type <> 'FREE' 
     AND v_sub.subscription_expires_at IS NOT NULL 
     AND v_now >= v_sub.subscription_expires_at THEN

    v_prev_balance := v_sub.credits_remaining;

    -- Record transaction for plan expiration
    INSERT INTO public.credit_transactions (
      user_id, feature, transaction_type, credits, balance_before, balance_after, metadata, created_at
    ) VALUES (
      v_sub.user_id,
      'SYSTEM',
      'PLAN_EXPIRATION',
      v_free_credits - v_prev_balance,
      v_prev_balance,
      v_free_credits,
      jsonb_build_object(
        'expired_plan', v_sub.plan_type,
        'expired_at', v_sub.subscription_expires_at,
        'fallback_plan', 'FREE'
      ),
      v_now
    );

    -- Fall back to Free tier
    v_sub.plan_type := 'FREE';
    v_sub.subscription_status := 'EXPIRED';
    v_sub.credit_limit := v_free_credits;
    v_sub.credits_remaining := v_free_credits;
    v_sub.credit_period_started_at := v_now;
    v_sub.next_credit_reset_at := v_now + (v_free_days * interval '1 day');
    v_sub.updated_at := v_now;

    UPDATE public.user_subscriptions
    SET
      plan_type = v_sub.plan_type,
      subscription_status = v_sub.subscription_status,
      credit_limit = v_sub.credit_limit,
      credits_remaining = v_sub.credits_remaining,
      credit_period_started_at = v_sub.credit_period_started_at,
      next_credit_reset_at = v_sub.next_credit_reset_at,
      updated_at = v_sub.updated_at
    WHERE user_id = v_sub.user_id;

    RETURN v_sub;
  END IF;

  -- ------------------------------------------------------------------------
  -- CHECK 2: Cycle Credit Reset (Free 7-day or Paid 24-hour reset)
  -- ------------------------------------------------------------------------
  IF v_now >= v_sub.next_credit_reset_at THEN
    v_prev_balance := v_sub.credits_remaining;

    IF v_sub.plan_type = 'FREE' THEN
      -- Free tier reset: resets to exact FREE_BASE_CREDITS (Controlled reset, NO accumulation)
      -- Calculate elapsed intervals to advance next_credit_reset_at accurately
      v_cycles_elapsed := CEIL(EXTRACT(EPOCH FROM (v_now - v_sub.next_credit_reset_at)) / (v_free_days * 86400))::BIGINT + 1;
      
      v_sub.credits_remaining := v_free_credits;
      v_sub.credit_limit := v_free_credits;
      v_sub.credit_period_started_at := v_sub.next_credit_reset_at + ((v_cycles_elapsed - 1) * (v_free_days * interval '1 day'));
      v_sub.next_credit_reset_at := v_sub.credit_period_started_at + (v_free_days * interval '1 day');
      v_sub.updated_at := v_now;

      INSERT INTO public.credit_transactions (
        user_id, feature, transaction_type, credits, balance_before, balance_after, metadata, created_at
      ) VALUES (
        v_sub.user_id,
        'SYSTEM',
        'PERIOD_RESET',
        v_free_credits - v_prev_balance,
        v_prev_balance,
        v_free_credits,
        jsonb_build_object('plan_type', 'FREE', 'cycle_type', '7_DAYS_RESET'),
        v_now
      );

    ELSE
      -- Paid tier daily reset: resets to exact 5x base allowance (500) (NO accumulation)
      v_cycles_elapsed := CEIL(EXTRACT(EPOCH FROM (v_now - v_sub.next_credit_reset_at)) / (v_paid_hours * 3600))::BIGINT + 1;

      v_sub.credits_remaining := v_sub.credit_limit;
      v_sub.credit_period_started_at := v_sub.next_credit_reset_at + ((v_cycles_elapsed - 1) * (v_paid_hours * interval '1 hour'));
      v_sub.next_credit_reset_at := v_sub.credit_period_started_at + (v_paid_hours * interval '1 hour');
      v_sub.updated_at := v_now;

      INSERT INTO public.credit_transactions (
        user_id, feature, transaction_type, credits, balance_before, balance_after, metadata, created_at
      ) VALUES (
        v_sub.user_id,
        'SYSTEM',
        'PERIOD_RESET',
        v_sub.credit_limit - v_prev_balance,
        v_prev_balance,
        v_sub.credit_limit,
        jsonb_build_object('plan_type', v_sub.plan_type, 'cycle_type', '24_HOURS_RESET'),
        v_now
      );
    END IF;

    UPDATE public.user_subscriptions
    SET
      credits_remaining = v_sub.credits_remaining,
      credit_limit = v_sub.credit_limit,
      credit_period_started_at = v_sub.credit_period_started_at,
      next_credit_reset_at = v_sub.next_credit_reset_at,
      updated_at = v_sub.updated_at
    WHERE user_id = v_sub.user_id;

  END IF;

  RETURN v_sub;
END;
$$;

-- ==============================================================================
-- 6. Helper: Ensure user credit record exists
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.ensure_user_subscription(p_user_id UUID)
RETURNS public.user_subscriptions
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_sub public.user_subscriptions;
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_free_credits INTEGER;
  v_free_days INTEGER;
BEGIN
  v_free_credits := public.get_credit_config_numeric('FREE_BASE_CREDITS', 100)::INTEGER;
  v_free_days := public.get_credit_config_numeric('FREE_RESET_DAYS', 7)::INTEGER;

  -- Attempt to get existing record
  SELECT * INTO v_sub
  FROM public.user_subscriptions
  WHERE user_id = p_user_id;

  IF NOT FOUND THEN
    INSERT INTO public.user_subscriptions (
      user_id,
      plan_type,
      subscription_status,
      credit_limit,
      credits_remaining,
      credit_period_started_at,
      next_credit_reset_at,
      created_at,
      updated_at
    ) VALUES (
      p_user_id,
      'FREE',
      'FREE',
      v_free_credits,
      v_free_credits,
      v_now,
      v_now + (v_free_days * interval '1 day'),
      v_now,
      v_now
    )
    ON CONFLICT (user_id) DO NOTHING
    RETURNING * INTO v_sub;

    IF v_sub.id IS NOT NULL THEN
      -- Record initial grant in transaction ledger
      INSERT INTO public.credit_transactions (
        user_id, feature, transaction_type, credits, balance_before, balance_after, metadata, created_at
      ) VALUES (
        p_user_id,
        'SYSTEM',
        'INITIAL_GRANT',
        v_free_credits,
        0,
        v_free_credits,
        jsonb_build_object('plan_type', 'FREE', 'note', 'Welcome initial grant'),
        v_now
      );
    ELSE
      SELECT * INTO v_sub FROM public.user_subscriptions WHERE user_id = p_user_id;
    END IF;
  END IF;

  RETURN v_sub;
END;
$$;

-- ==============================================================================
-- 7. RPC: get_user_credits
-- Fetches current authoritative state, applying lazy reset or expiration atomically
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.get_user_credits(p_user_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_sub public.user_subscriptions;
  v_target_user UUID := COALESCE(p_user_id, auth.uid());
BEGIN
  IF v_target_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Ensure record exists
  PERFORM public.ensure_user_subscription(v_target_user);

  -- Lock row FOR UPDATE to safely apply lazy resets without race conditions
  SELECT * INTO v_sub
  FROM public.user_subscriptions
  WHERE user_id = v_target_user
  FOR UPDATE;

  -- Apply resets or expiration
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

-- ==============================================================================
-- 8. RPC: consume_user_credits
-- Strict, concurrency-safe, server-determined credit deduction
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.consume_user_credits(
  p_feature TEXT,
  p_metadata JSONB DEFAULT '{}'::jsonb,
  p_user_id UUID DEFAULT auth.uid()
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_target_user UUID := COALESCE(p_user_id, auth.uid());
  v_sub public.user_subscriptions;
  v_cost INTEGER;
  v_normalized_feature TEXT;
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_tx_id UUID;
BEGIN
  IF v_target_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Normalize and resolve feature cost strictly from database configuration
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

  -- Ensure subscription record exists
  PERFORM public.ensure_user_subscription(v_target_user);

  -- Atomic row lock FOR UPDATE protects against concurrent tab/window exploits
  SELECT * INTO v_sub
  FROM public.user_subscriptions
  WHERE user_id = v_target_user
  FOR UPDATE;

  -- Check and execute any pending period reset or plan expiration before checking balance
  v_sub := public.internal_apply_reset_and_expiration(v_sub);

  -- Strict balance check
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

  -- Deduct credits atomically
  UPDATE public.user_subscriptions
  SET
    credits_remaining = credits_remaining - v_cost,
    total_credits_consumed = total_credits_consumed + v_cost,
    updated_at = v_now
  WHERE user_id = v_target_user
  RETURNING * INTO v_sub;

  -- Record deduction in transaction ledger
  INSERT INTO public.credit_transactions (
    user_id,
    feature,
    transaction_type,
    credits,
    balance_before,
    balance_after,
    metadata,
    created_at
  ) VALUES (
    v_target_user,
    v_normalized_feature,
    'FEATURE_USAGE',
    -v_cost,
    v_sub.credits_remaining + v_cost,
    v_sub.credits_remaining,
    p_metadata,
    v_now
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

-- ==============================================================================
-- 9. RPC: purchase_user_plan
-- Authoritative server-side plan upgrade with strict expiration and 24h reset cycle
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.purchase_user_plan(
  p_plan_type TEXT,
  p_payment_metadata JSONB DEFAULT '{}'::jsonb,
  p_user_id UUID DEFAULT auth.uid()
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_target_user UUID := COALESCE(p_user_id, auth.uid());
  v_sub public.user_subscriptions;
  v_plan_code TEXT;
  v_duration_days INTEGER;
  v_paid_allowance INTEGER;
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_prev_balance INTEGER;
  v_tx_id UUID;
BEGIN
  IF v_target_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Normalize plan code
  v_plan_code := UPPER(TRIM(p_plan_type));
  IF v_plan_code IN ('SPIRIT', 'SPIRIT_100', '100', 'SPIRIT PASS') THEN
    v_plan_code := 'SPIRIT_100';
    v_duration_days := public.get_credit_config_numeric('SPIRIT_DURATION_DAYS', 12)::INTEGER;
  ELSIF v_plan_code IN ('PRO', 'PRO_200', '200', 'PRO ARCHITECTURE') THEN
    v_plan_code := 'PRO_200';
    v_duration_days := public.get_credit_config_numeric('PRO_DURATION_DAYS', 30)::INTEGER;
  ELSIF v_plan_code IN ('PREMIUM', 'PREMIUM_500', '500', 'EXECUTIVE') THEN
    v_plan_code := 'PREMIUM_500';
    v_duration_days := public.get_credit_config_numeric('PREMIUM_DURATION_DAYS', 90)::INTEGER;
  ELSE
    RETURN jsonb_build_object(
      'success', false,
      'code', 'INVALID_PLAN',
      'error', 'Unknown plan specified for purchase.'
    );
  END IF;

  -- Calculate paid allowance: 5x base free credits (500)
  v_paid_allowance := (public.get_credit_config_numeric('FREE_BASE_CREDITS', 100) * 
                       public.get_credit_config_numeric('PAID_CREDIT_MULTIPLIER', 5))::INTEGER;

  -- Ensure record exists
  PERFORM public.ensure_user_subscription(v_target_user);

  -- Lock row FOR UPDATE
  SELECT * INTO v_sub
  FROM public.user_subscriptions
  WHERE user_id = v_target_user
  FOR UPDATE;

  v_prev_balance := v_sub.credits_remaining;

  -- Establish new paid entitlement (starts fresh 24h cycle, sets expiration)
  UPDATE public.user_subscriptions
  SET
    plan_type = v_plan_code,
    subscription_status = 'ACTIVE',
    subscription_started_at = v_now,
    subscription_expires_at = v_now + (v_duration_days * interval '1 day'),
    credit_limit = v_paid_allowance,
    credits_remaining = v_paid_allowance, -- Active entitlement resets to paid allowance (no stacking)
    credit_period_started_at = v_now,
    next_credit_reset_at = v_now + interval '24 hours',
    updated_at = v_now
  WHERE user_id = v_target_user
  RETURNING * INTO v_sub;

  -- Record transaction
  INSERT INTO public.credit_transactions (
    user_id,
    feature,
    transaction_type,
    credits,
    balance_before,
    balance_after,
    metadata,
    created_at
  ) VALUES (
    v_target_user,
    'SYSTEM',
    'PLAN_PURCHASE',
    v_paid_allowance - v_prev_balance,
    v_prev_balance,
    v_paid_allowance,
    jsonb_build_object(
      'purchased_plan', v_plan_code,
      'duration_days', v_duration_days,
      'expires_at', v_sub.subscription_expires_at,
      'payment_info', p_payment_metadata
    ),
    v_now
  )
  RETURNING id INTO v_tx_id;

  RETURN jsonb_build_object(
    'success', true,
    'plan_type', v_sub.plan_type,
    'subscription_status', v_sub.subscription_status,
    'credits_remaining', v_sub.credits_remaining,
    'credit_limit', v_sub.credit_limit,
    'subscription_expires_at', v_sub.subscription_expires_at,
    'next_credit_reset_at', v_sub.next_credit_reset_at,
    'transaction_id', v_tx_id
  );
END;
$$;

-- ==============================================================================
-- 10. RPC: get_user_credit_ledger
-- Retrieve audit history of user credit changes
-- ==============================================================================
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
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT 
    t.id,
    t.feature,
    t.transaction_type,
    t.credits,
    t.balance_before,
    t.balance_after,
    t.metadata,
    t.created_at
  FROM public.credit_transactions t
  WHERE t.user_id = COALESCE(p_user_id, auth.uid())
  ORDER BY t.created_at DESC
  LIMIT LEAST(p_limit, 100);
$$;

-- ==============================================================================
-- 11. RPC: admin_adjust_user_credits
-- Administrative tool for support and debugging
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.admin_adjust_user_credits(
  p_target_user_id UUID,
  p_adjustment INTEGER,
  p_reason TEXT DEFAULT 'Support adjustment'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_sub public.user_subscriptions;
  v_prev_balance INTEGER;
  v_new_balance INTEGER;
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_tx_id UUID;
BEGIN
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
    p_target_user_id,
    'SYSTEM',
    'ADMIN_ADJUSTMENT',
    p_adjustment,
    v_prev_balance,
    v_new_balance,
    jsonb_build_object('reason', p_reason, 'adjusted_by', auth.uid()),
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

-- ==============================================================================
-- 12. Trigger: Initialize credits on new Supabase user signup
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_auth_user_credits()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  PERFORM public.ensure_user_subscription(NEW.id);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_credits ON auth.users;
CREATE TRIGGER on_auth_user_created_credits
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user_credits();

-- ==============================================================================
-- 13. Backfill existing users (Migration Safety)
-- Guarantees existing users receive default Free-tier state without data loss
-- ==============================================================================
DO $$
DECLARE
  u RECORD;
BEGIN
  FOR u IN SELECT id FROM auth.users LOOP
    PERFORM public.ensure_user_subscription(u.id);
  END LOOP;
END;
$$;
