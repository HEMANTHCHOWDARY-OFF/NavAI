-- ==============================================================================
-- NavAI Single-Device Login Restriction & Active Session Management
-- Migration: 20261207_single_device_sessions.sql
--
-- Enforces strictly ONE active device session per user account at the database
-- level using a primary-keyed active session table and atomic row-locked RPCs.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.user_active_sessions (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  device_name TEXT NOT NULL,
  device_type TEXT NOT NULL CHECK (device_type IN ('Laptop', 'Desktop', 'Mobile', 'Tablet')),
  user_agent TEXT,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_active_sessions_expires_at
  ON public.user_active_sessions (expires_at);

ALTER TABLE public.user_active_sessions ENABLE ROW LEVEL SECURITY;

-- Users may inspect only their own active session metadata; all writes go through
-- SECURITY DEFINER RPCs or backend service_role.
DROP POLICY IF EXISTS "Users can view own active session" ON public.user_active_sessions;
CREATE POLICY "Users can view own active session"
  ON public.user_active_sessions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- Atomically claim the single active session for a user.
-- Rejects with ACCOUNT_ALREADY_ACTIVE if a different device holds an unexpired session.
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.claim_device_session(
  p_user_id UUID,
  p_session_id TEXT,
  p_device_id TEXT,
  p_device_name TEXT,
  p_device_type TEXT,
  p_user_agent TEXT DEFAULT NULL,
  p_ip_address TEXT DEFAULT NULL,
  p_ttl_seconds INTEGER DEFAULT 900
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_ttl INTEGER := GREATEST(60, COALESCE(p_ttl_seconds, 900));
  v_expires_at TIMESTAMPTZ := v_now + make_interval(secs => v_ttl);
  v_device_type TEXT := CASE
    WHEN p_device_type IN ('Laptop', 'Desktop', 'Mobile', 'Tablet') THEN p_device_type
    ELSE 'Desktop'
  END;
  v_existing public.user_active_sessions;
  v_claimed public.user_active_sessions;
  v_attempt INTEGER := 0;
BEGIN
  IF v_jwt_role <> 'service_role' AND auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Forbidden: Cannot claim session for another user';
  END IF;

  IF p_session_id IS NULL OR length(trim(p_session_id)) = 0 THEN
    RAISE EXCEPTION 'Invalid session_id';
  END IF;

  IF p_device_id IS NULL OR length(trim(p_device_id)) = 0 THEN
    RAISE EXCEPTION 'Invalid device_id';
  END IF;

  LOOP
    v_attempt := v_attempt + 1;

    -- Fast-path atomic insert when no row exists for this user_id
    INSERT INTO public.user_active_sessions (
      user_id,
      session_id,
      device_id,
      device_name,
      device_type,
      user_agent,
      ip_address,
      created_at,
      last_active_at,
      expires_at
    )
    VALUES (
      p_user_id,
      p_session_id,
      p_device_id,
      COALESCE(NULLIF(trim(p_device_name), ''), 'Unknown Device'),
      v_device_type,
      p_user_agent,
      p_ip_address,
      v_now,
      v_now,
      v_expires_at
    )
    ON CONFLICT (user_id) DO NOTHING
    RETURNING * INTO v_claimed;

    IF FOUND THEN
      RETURN jsonb_build_object(
        'allowed', true,
        'session', jsonb_build_object(
          'session_id', v_claimed.session_id,
          'device_id', v_claimed.device_id,
          'device_name', v_claimed.device_name,
          'device_type', v_claimed.device_type,
          'created_at', v_claimed.created_at,
          'last_active_at', v_claimed.last_active_at,
          'expires_at', v_claimed.expires_at
        )
      );
    END IF;

    -- Lock the existing row to serialize concurrent login attempts
    SELECT * INTO v_existing
    FROM public.user_active_sessions
    WHERE user_id = p_user_id
    FOR UPDATE;

    -- If a concurrent logout deleted it between INSERT and SELECT, retry once
    IF NOT FOUND THEN
      IF v_attempt < 3 THEN
        CONTINUE;
      END IF;
      RAISE EXCEPTION 'Unable to acquire session lock';
    END IF;

    -- Allow if existing session has expired OR belongs to the exact same device_id
    IF v_existing.expires_at <= v_now OR v_existing.device_id = p_device_id THEN
      UPDATE public.user_active_sessions
      SET
        session_id = p_session_id,
        device_id = p_device_id,
        device_name = COALESCE(NULLIF(trim(p_device_name), ''), v_existing.device_name),
        device_type = v_device_type,
        user_agent = COALESCE(p_user_agent, v_existing.user_agent),
        ip_address = COALESCE(p_ip_address, v_existing.ip_address),
        created_at = CASE WHEN v_existing.expires_at <= v_now THEN v_now ELSE v_existing.created_at END,
        last_active_at = v_now,
        expires_at = v_expires_at
      WHERE user_id = p_user_id
      RETURNING * INTO v_claimed;

      RETURN jsonb_build_object(
        'allowed', true,
        'session', jsonb_build_object(
          'session_id', v_claimed.session_id,
          'device_id', v_claimed.device_id,
          'device_name', v_claimed.device_name,
          'device_type', v_claimed.device_type,
          'created_at', v_claimed.created_at,
          'last_active_at', v_claimed.last_active_at,
          'expires_at', v_claimed.expires_at
        )
      );
    END IF;

    -- Another device holds a valid, unexpired session: reject without modifying it
    RETURN jsonb_build_object(
      'allowed', false,
      'code', 'ACCOUNT_ALREADY_ACTIVE',
      'active_session', jsonb_build_object(
        'device_name', v_existing.device_name,
        'device_type', v_existing.device_type,
        'last_active_at', v_existing.last_active_at,
        'expires_at', v_existing.expires_at
      )
    );
  END LOOP;
END;
$$;

-- ------------------------------------------------------------------------------
-- Validate an active session and optionally extend its expiry (heartbeat).
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.validate_and_touch_device_session(
  p_user_id UUID,
  p_session_id TEXT,
  p_device_id TEXT,
  p_ttl_seconds INTEGER DEFAULT 900,
  p_touch BOOLEAN DEFAULT true
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
  v_now TIMESTAMPTZ := timezone('utc'::text, now());
  v_ttl INTEGER := GREATEST(60, COALESCE(p_ttl_seconds, 900));
  v_expires_at TIMESTAMPTZ := v_now + make_interval(secs => v_ttl);
  v_existing public.user_active_sessions;
BEGIN
  IF v_jwt_role <> 'service_role' AND auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Forbidden: Cannot validate session for another user';
  END IF;

  SELECT * INTO v_existing
  FROM public.user_active_sessions
  WHERE user_id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('valid', false, 'code', 'SESSION_NOT_FOUND');
  END IF;

  IF v_existing.expires_at <= v_now THEN
    DELETE FROM public.user_active_sessions WHERE user_id = p_user_id;
    RETURN jsonb_build_object('valid', false, 'code', 'SESSION_EXPIRED');
  END IF;

  IF v_existing.session_id <> p_session_id OR v_existing.device_id <> p_device_id THEN
    RETURN jsonb_build_object('valid', false, 'code', 'SESSION_MISMATCH');
  END IF;

  IF p_touch THEN
    UPDATE public.user_active_sessions
    SET
      last_active_at = v_now,
      expires_at = v_expires_at
    WHERE user_id = p_user_id
    RETURNING * INTO v_existing;
  END IF;

  RETURN jsonb_build_object(
    'valid', true,
    'session', jsonb_build_object(
      'session_id', v_existing.session_id,
      'device_id', v_existing.device_id,
      'device_name', v_existing.device_name,
      'device_type', v_existing.device_type,
      'created_at', v_existing.created_at,
      'last_active_at', v_existing.last_active_at,
      'expires_at', v_existing.expires_at
    )
  );
END;
$$;

-- ------------------------------------------------------------------------------
-- Explicitly release the active session on logout (only by the owning session/device).
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.release_device_session(
  p_user_id UUID,
  p_session_id TEXT,
  p_device_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
  v_deleted_count INTEGER := 0;
BEGIN
  IF v_jwt_role <> 'service_role' AND auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Forbidden: Cannot release session for another user';
  END IF;

  DELETE FROM public.user_active_sessions
  WHERE user_id = p_user_id
    AND session_id = p_session_id
    AND device_id = p_device_id;

  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;

  RETURN jsonb_build_object('released', v_deleted_count > 0);
END;
$$;

REVOKE ALL ON FUNCTION public.claim_device_session(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.validate_and_touch_device_session(UUID, TEXT, TEXT, INTEGER, BOOLEAN) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.release_device_session(UUID, TEXT, TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.claim_device_session(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.validate_and_touch_device_session(UUID, TEXT, TEXT, INTEGER, BOOLEAN) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.release_device_session(UUID, TEXT, TEXT) TO authenticated, service_role;
