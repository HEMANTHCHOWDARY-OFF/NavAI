-- ==============================================================================
-- NavAI AI Gateway Phase 1: Idempotent Reserve/Commit/Refund Credits & Quota Log
-- Migration: 20261210_ai_gateway_phase1.sql
-- ==============================================================================

-- 1. Extend credit_transactions with request_id (idempotency) & status lifecycle
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'credit_transactions' AND column_name = 'request_id'
  ) THEN
    ALTER TABLE public.credit_transactions ADD COLUMN request_id TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'credit_transactions' AND column_name = 'status'
  ) THEN
    ALTER TABLE public.credit_transactions
      ADD COLUMN status TEXT NOT NULL DEFAULT 'success'
      CHECK (status IN ('reserved', 'success', 'failed', 'refunded'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'credit_transactions' AND column_name = 'provider_used'
  ) THEN
    ALTER TABLE public.credit_transactions ADD COLUMN provider_used TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'credit_transactions' AND column_name = 'model_used'
  ) THEN
    ALTER TABLE public.credit_transactions ADD COLUMN model_used TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'credit_transactions' AND column_name = 'tokens_used'
  ) THEN
    ALTER TABLE public.credit_transactions ADD COLUMN tokens_used INTEGER DEFAULT 0;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS idx_credit_transactions_request_id
  ON public.credit_transactions (user_id, request_id)
  WHERE request_id IS NOT NULL;

-- 2. Daily quota flush table (persists DO daily counters across restarts)
CREATE TABLE IF NOT EXISTS public.ai_daily_quota_usage (
  usage_date DATE NOT NULL,
  deployment_id TEXT NOT NULL,
  rpd_used INTEGER NOT NULL DEFAULT 0,
  tpd_used BIGINT NOT NULL DEFAULT 0,
  audio_seconds_used INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (usage_date, deployment_id)
);

ALTER TABLE public.ai_daily_quota_usage ENABLE ROW LEVEL SECURITY;

-- 3. Helper: resolve feature cost from credit_system_config (never hardcode)
CREATE OR REPLACE FUNCTION public.get_feature_credit_cost(p_feature TEXT)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_key TEXT := UPPER(TRIM(p_feature)) || '_COST';
  v_cost NUMERIC;
BEGIN
  SELECT value_numeric INTO v_cost
  FROM public.credit_system_config
  WHERE key = v_key;

  IF v_cost IS NULL THEN
    RETURN 0;
  END IF;

  RETURN GREATEST(0, FLOOR(v_cost)::INTEGER);
END;
$$;

-- 4. Atomic Idempotent Reserve RPC (prevents concurrent overspend)
CREATE OR REPLACE FUNCTION public.reserve_user_credits(
  p_user_id UUID,
  p_feature TEXT,
  p_request_id TEXT,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller UUID := auth.uid();
  v_sub public.user_subscriptions;
  v_existing public.credit_transactions;
  v_cost INTEGER;
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_tx_id UUID;
BEGIN
  -- Allow service_role (v_caller IS NULL) or the authenticated user themselves
  IF v_caller IS NOT NULL AND v_caller <> p_user_id THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = '42501';
  END IF;

  IF p_request_id IS NULL OR LENGTH(TRIM(p_request_id)) = 0 THEN
    RAISE EXCEPTION 'request_id is required' USING ERRCODE = '22023';
  END IF;

  -- Idempotency check
  SELECT * INTO v_existing
  FROM public.credit_transactions
  WHERE user_id = p_user_id AND request_id = p_request_id;

  IF FOUND THEN
    SELECT * INTO v_sub FROM public.user_subscriptions WHERE user_id = p_user_id;
    RETURN jsonb_build_object(
      'success', true,
      'idempotent', true,
      'transaction_id', v_existing.id,
      'status', v_existing.status,
      'credits_reserved', ABS(v_existing.credits),
      'credits_remaining', COALESCE(v_sub.credits_remaining, 0),
      'plan_type', COALESCE(v_sub.plan_type, 'FREE')
    );
  END IF;

  v_cost := public.get_feature_credit_cost(p_feature);

  PERFORM public.ensure_user_subscription(p_user_id);

  SELECT * INTO v_sub
  FROM public.user_subscriptions
  WHERE user_id = p_user_id
  FOR UPDATE;

  v_sub := public.internal_apply_reset_and_expiration(v_sub);

  IF v_sub.credits_remaining < v_cost THEN
    RETURN jsonb_build_object(
      'success', false,
      'code', 'INSUFFICIENT_CREDITS',
      'credits_required', v_cost,
      'credits_remaining', v_sub.credits_remaining,
      'plan_type', v_sub.plan_type,
      'next_reset_at', v_sub.next_credit_reset_at
    );
  END IF;

  UPDATE public.user_subscriptions
  SET
    credits_remaining = credits_remaining - v_cost,
    updated_at = v_now
  WHERE user_id = p_user_id
  RETURNING * INTO v_sub;

  INSERT INTO public.credit_transactions (
    user_id, feature, transaction_type, credits,
    balance_before, balance_after, metadata,
    request_id, status, created_at
  ) VALUES (
    p_user_id, UPPER(TRIM(p_feature)), 'FEATURE_USAGE', -v_cost,
    v_sub.credits_remaining + v_cost, v_sub.credits_remaining, p_metadata,
    p_request_id, 'reserved', v_now
  )
  RETURNING id INTO v_tx_id;

  RETURN jsonb_build_object(
    'success', true,
    'idempotent', false,
    'transaction_id', v_tx_id,
    'status', 'reserved',
    'credits_reserved', v_cost,
    'credits_remaining', v_sub.credits_remaining,
    'plan_type', v_sub.plan_type
  );
END;
$$;

-- 5. Atomic Idempotent Commit RPC (called ONLY on validated success)
CREATE OR REPLACE FUNCTION public.commit_user_credits(
  p_user_id UUID,
  p_request_id TEXT,
  p_provider_used TEXT DEFAULT NULL,
  p_model_used TEXT DEFAULT NULL,
  p_tokens_used INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller UUID := auth.uid();
  v_tx public.credit_transactions;
  v_cost INTEGER;
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
BEGIN
  IF v_caller IS NOT NULL AND v_caller <> p_user_id THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_tx
  FROM public.credit_transactions
  WHERE user_id = p_user_id AND request_id = p_request_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'code', 'RESERVATION_NOT_FOUND');
  END IF;

  IF v_tx.status = 'success' THEN
    RETURN jsonb_build_object('success', true, 'idempotent', true, 'transaction_id', v_tx.id, 'status', 'success');
  END IF;

  IF v_tx.status <> 'reserved' THEN
    RETURN jsonb_build_object('success', false, 'code', 'INVALID_STATE', 'status', v_tx.status);
  END IF;

  v_cost := ABS(v_tx.credits);

  UPDATE public.user_subscriptions
  SET
    total_credits_consumed = total_credits_consumed + v_cost,
    updated_at = v_now
  WHERE user_id = p_user_id;

  UPDATE public.credit_transactions
  SET
    status = 'success',
    provider_used = p_provider_used,
    model_used = p_model_used,
    tokens_used = COALESCE(p_tokens_used, 0)
  WHERE id = v_tx.id;

  RETURN jsonb_build_object(
    'success', true,
    'idempotent', false,
    'transaction_id', v_tx.id,
    'status', 'success',
    'credits_committed', v_cost
  );
END;
$$;

-- 6. Atomic Idempotent Refund RPC (called on total failure)
CREATE OR REPLACE FUNCTION public.refund_user_credits(
  p_user_id UUID,
  p_request_id TEXT,
  p_reason TEXT DEFAULT 'AI_GATEWAY_FAILURE'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller UUID := auth.uid();
  v_tx public.credit_transactions;
  v_sub public.user_subscriptions;
  v_cost INTEGER;
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
BEGIN
  IF v_caller IS NOT NULL AND v_caller <> p_user_id THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_tx
  FROM public.credit_transactions
  WHERE user_id = p_user_id AND request_id = p_request_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'code', 'RESERVATION_NOT_FOUND');
  END IF;

  IF v_tx.status = 'refunded' THEN
    RETURN jsonb_build_object('success', true, 'idempotent', true, 'transaction_id', v_tx.id, 'status', 'refunded');
  END IF;

  IF v_tx.status <> 'reserved' THEN
    RETURN jsonb_build_object('success', false, 'code', 'INVALID_STATE', 'status', v_tx.status);
  END IF;

  v_cost := ABS(v_tx.credits);

  SELECT * INTO v_sub
  FROM public.user_subscriptions
  WHERE user_id = p_user_id
  FOR UPDATE;

  UPDATE public.user_subscriptions
  SET
    credits_remaining = credits_remaining + v_cost,
    updated_at = v_now
  WHERE user_id = p_user_id
  RETURNING * INTO v_sub;

  UPDATE public.credit_transactions
  SET
    status = 'refunded',
    metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('refund_reason', p_reason, 'refunded_at', v_now)
  WHERE id = v_tx.id;

  RETURN jsonb_build_object(
    'success', true,
    'idempotent', false,
    'transaction_id', v_tx.id,
    'status', 'refunded',
    'credits_refunded', v_cost,
    'credits_remaining', v_sub.credits_remaining
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_feature_credit_cost(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.reserve_user_credits(UUID, TEXT, TEXT, JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.commit_user_credits(UUID, TEXT, TEXT, TEXT, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.refund_user_credits(UUID, TEXT, TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_feature_credit_cost(TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.reserve_user_credits(UUID, TEXT, TEXT, JSONB) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.commit_user_credits(UUID, TEXT, TEXT, TEXT, INTEGER) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.refund_user_credits(UUID, TEXT, TEXT) TO authenticated, service_role;
