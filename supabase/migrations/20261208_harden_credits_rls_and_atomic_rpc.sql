-- ==============================================================================
-- NavAI Cross-Device Credit Consistency, Strict RLS & Atomic RPC Migration
-- Migration: 20261208_harden_credits_rls_and_atomic_rpc.sql
-- ==============================================================================

-- 1. Enforce strict RLS on user_subscriptions & credit_transactions:
--    Clients can SELECT their own row, but NEVER INSERT/UPDATE/DELETE directly.
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

REVOKE INSERT, UPDATE, DELETE ON public.user_subscriptions FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.credit_transactions FROM anon, authenticated;

DROP POLICY IF EXISTS "Block direct insert on subscriptions" ON public.user_subscriptions;
CREATE POLICY "Block direct insert on subscriptions"
  ON public.user_subscriptions FOR INSERT TO authenticated WITH CHECK (false);

DROP POLICY IF EXISTS "Block direct update on subscriptions" ON public.user_subscriptions;
CREATE POLICY "Block direct update on subscriptions"
  ON public.user_subscriptions FOR UPDATE TO authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Block direct delete on subscriptions" ON public.user_subscriptions;
CREATE POLICY "Block direct delete on subscriptions"
  ON public.user_subscriptions FOR DELETE TO authenticated USING (false);

-- 2. Enable Supabase Realtime on user_subscriptions so cross-device updates sync immediately
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.user_subscriptions;
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END;
  END IF;
END;
$$;

-- 3. Atomic check-or-deduct RPC for server-side LLM/STT enforcement & client spend.
--    Increments total_credits_consumed / decrements credits_remaining only if sufficient;
--    raises INSUFFICIENT_CREDITS otherwise.
CREATE OR REPLACE FUNCTION public.consume_credits_atomic(
  p_amount INTEGER,
  p_feature TEXT DEFAULT 'AI_USAGE',
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_sub public.user_subscriptions;
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_tx_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '28000';
  END IF;

  IF p_amount IS NULL OR p_amount < 0 THEN
    RAISE EXCEPTION 'Invalid credit amount' USING ERRCODE = '22023';
  END IF;

  PERFORM public.ensure_user_subscription(v_user_id);

  SELECT * INTO v_sub
  FROM public.user_subscriptions
  WHERE user_id = v_user_id
  FOR UPDATE;

  v_sub := public.internal_apply_reset_and_expiration(v_sub);

  IF v_sub.credits_remaining < p_amount THEN
    RAISE EXCEPTION 'INSUFFICIENT_CREDITS: remaining=%, required=%', v_sub.credits_remaining, p_amount
      USING ERRCODE = 'P0001';
  END IF;

  IF p_amount > 0 THEN
    UPDATE public.user_subscriptions
    SET
      credits_remaining = credits_remaining - p_amount,
      total_credits_consumed = total_credits_consumed + p_amount,
      updated_at = v_now
    WHERE user_id = v_user_id
    RETURNING * INTO v_sub;

    INSERT INTO public.credit_transactions (
      user_id, feature, transaction_type, credits, balance_before, balance_after, metadata, created_at
    ) VALUES (
      v_user_id, UPPER(TRIM(p_feature)), 'FEATURE_USAGE', -p_amount,
      v_sub.credits_remaining + p_amount, v_sub.credits_remaining, p_metadata, v_now
    )
    RETURNING id INTO v_tx_id;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'credits_deducted', p_amount,
    'credits_remaining', v_sub.credits_remaining,
    'credit_limit', v_sub.credit_limit,
    'plan_type', v_sub.plan_type,
    'next_reset_at', v_sub.next_credit_reset_at,
    'transaction_id', v_tx_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.consume_credits_atomic(INTEGER, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_credits_atomic(INTEGER, TEXT, JSONB) TO authenticated, service_role;
