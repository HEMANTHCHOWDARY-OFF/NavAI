-- ==============================================================================
-- NavAI Pricing & Subscription Plan Update
-- Migration: 20261206_update_pricing_plans.sql
--
-- Updates server-side pricing configuration and purchase_user_plan RPC for:
--   - Free:    ₹0  | Ongoing | 100 credits / 7 days
--   - Starter: ₹39 | 12 days | 500 credits / 24 hours
--   - Pro:     ₹69 | 30 days | 500 credits / 24 hours
--   - Premium: ₹99 | 90 days | 500 credits / 24 hours
-- ==============================================================================

INSERT INTO public.credit_system_config (key, value_numeric, value_text, description)
VALUES
  ('STARTER_DURATION_DAYS', 12, NULL, 'Duration of Starter plan in days'),
  ('PRO_DURATION_DAYS', 30, NULL, 'Duration of Pro plan in days'),
  ('PREMIUM_DURATION_DAYS', 90, NULL, 'Duration of Premium plan in days'),
  ('STARTER_PRICE_INR', 39, NULL, 'Server-authoritative price of Starter plan in INR'),
  ('PRO_PRICE_INR', 69, NULL, 'Server-authoritative price of Pro plan in INR'),
  ('PREMIUM_PRICE_INR', 99, NULL, 'Server-authoritative price of Premium plan in INR')
ON CONFLICT (key) DO UPDATE SET
  value_numeric = EXCLUDED.value_numeric,
  description = EXCLUDED.description,
  updated_at = timezone('utc'::text, now());

-- Update purchase_user_plan to enforce server-side prices, canonical plan codes,
-- and duplicate-activation / idempotency protection.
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
  v_caller UUID := auth.uid();
  v_target_user UUID := COALESCE(p_user_id, auth.uid());
  v_sub public.user_subscriptions;
  v_plan_code TEXT;
  v_duration_days INTEGER;
  v_price_inr INTEGER;
  v_paid_allowance INTEGER;
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_prev_balance INTEGER;
  v_tx_id UUID;
  v_idempotency_key TEXT;
BEGIN
  IF v_target_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Prevent IDOR: only allow the authenticated user (or service role) to purchase for themselves
  IF v_caller IS NOT NULL AND v_target_user <> v_caller THEN
    RAISE EXCEPTION 'Forbidden: cannot purchase plan for another user';
  END IF;

  -- Normalize plan code & derive authoritative price + duration from server config
  v_plan_code := UPPER(TRIM(COALESCE(p_plan_type, '')));
  IF v_plan_code IN ('STARTER', 'STARTER_39', '39', 'SPIRIT', 'SPIRIT_100', '100', 'SPIRIT PASS') THEN
    v_plan_code := 'STARTER_39';
    v_duration_days := public.get_credit_config_numeric('STARTER_DURATION_DAYS', 12)::INTEGER;
    v_price_inr := public.get_credit_config_numeric('STARTER_PRICE_INR', 39)::INTEGER;
  ELSIF v_plan_code IN ('PRO', 'PRO_69', '69', 'PRO_200', '200', 'PRO ARCHITECTURE') THEN
    v_plan_code := 'PRO_69';
    v_duration_days := public.get_credit_config_numeric('PRO_DURATION_DAYS', 30)::INTEGER;
    v_price_inr := public.get_credit_config_numeric('PRO_PRICE_INR', 69)::INTEGER;
  ELSIF v_plan_code IN ('PREMIUM', 'PREMIUM_99', '99', 'PREMIUM_500', '500', 'EXECUTIVE', 'EXECUTIVE TIER', 'EXECUTIVE PASS') THEN
    v_plan_code := 'PREMIUM_99';
    v_duration_days := public.get_credit_config_numeric('PREMIUM_DURATION_DAYS', 90)::INTEGER;
    v_price_inr := public.get_credit_config_numeric('PREMIUM_PRICE_INR', 99)::INTEGER;
  ELSE
    RETURN jsonb_build_object(
      'success', false,
      'code', 'INVALID_PLAN',
      'error', 'Unknown or invalid plan specified for purchase.'
    );
  END IF;

  -- Idempotency check if payment metadata includes an idempotencyKey
  v_idempotency_key := NULLIF(TRIM(COALESCE(p_payment_metadata->>'idempotencyKey', '')), '');
  IF v_idempotency_key IS NOT NULL THEN
    IF EXISTS (
      SELECT 1
      FROM public.credit_transactions
      WHERE user_id = v_target_user
        AND transaction_type = 'PLAN_PURCHASE'
        AND metadata->>'idempotency_key' = v_idempotency_key
    ) THEN
      RETURN jsonb_build_object(
        'success', false,
        'code', 'DUPLICATE_PAYMENT',
        'error', 'This payment has already been processed.'
      );
    END IF;
  END IF;

  -- Calculate paid allowance: 5x base free credits (500)
  v_paid_allowance := (
    public.get_credit_config_numeric('FREE_BASE_CREDITS', 100) *
    public.get_credit_config_numeric('PAID_CREDIT_MULTIPLIER', 5)
  )::INTEGER;

  -- Ensure record exists
  PERFORM public.ensure_user_subscription(v_target_user);

  -- Lock row FOR UPDATE
  SELECT * INTO v_sub
  FROM public.user_subscriptions
  WHERE user_id = v_target_user
  FOR UPDATE;

  -- Prevent duplicate activation of the same active plan
  IF v_sub.subscription_status = 'ACTIVE'
     AND v_sub.plan_type = v_plan_code
     AND v_sub.subscription_expires_at IS NOT NULL
     AND v_sub.subscription_expires_at > v_now THEN
    RETURN jsonb_build_object(
      'success', false,
      'code', 'ALREADY_ACTIVE',
      'error', 'This subscription plan is already active.'
    );
  END IF;

  v_prev_balance := v_sub.credits_remaining;

  -- Establish new paid entitlement (starts fresh 24h cycle, sets expiration)
  UPDATE public.user_subscriptions
  SET
    plan_type = v_plan_code,
    subscription_status = 'ACTIVE',
    subscription_started_at = v_now,
    subscription_expires_at = v_now + (v_duration_days * interval '1 day'),
    credit_limit = v_paid_allowance,
    credits_remaining = v_paid_allowance,
    credit_period_started_at = v_now,
    next_credit_reset_at = v_now + interval '24 hours',
    updated_at = v_now
  WHERE user_id = v_target_user
  RETURNING * INTO v_sub;

  -- Record transaction with server-verified price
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
      'price_inr', v_price_inr,
      'duration_days', v_duration_days,
      'expires_at', v_sub.subscription_expires_at,
      'idempotency_key', v_idempotency_key,
      'payment_info', COALESCE(p_payment_metadata, '{}'::jsonb)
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
    'price_inr', v_price_inr,
    'subscription_expires_at', v_sub.subscription_expires_at,
    'next_credit_reset_at', v_sub.next_credit_reset_at,
    'transaction_id', v_tx_id
  );
END;
$$;
