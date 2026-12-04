-- ==============================================================================
-- NavAI Super Admin Provisioning Script (Safe Idempotent Template)
-- Migration: 20261005_seed_super_admin.sql
--
-- NOTE: Never commit plaintext passwords in SQL migrations.
-- Pre-create the user via Supabase Auth Dashboard / CLI or password reset,
-- then run this migration to promote the verified user to super_admin.
-- ==============================================================================

DO $$
DECLARE
  v_user_id UUID;
  v_email TEXT := 'chowdaryhemanth475@gmail.com';
BEGIN
  -- 1. Locate existing user in auth.users
  SELECT id INTO v_user_id FROM auth.users WHERE email = v_email;

  IF v_user_id IS NULL THEN
    RAISE NOTICE 'Super Admin user % not found in auth.users. Create the user in Supabase Auth first, then re-run promotion.', v_email;
    RETURN;
  END IF;

  -- 2. Upsert into public.profiles
  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    role,
    account_status,
    created_at,
    updated_at
  ) VALUES (
    v_user_id,
    v_email,
    'Hemanth Chowdary',
    'super_admin',
    'active',
    now(),
    now()
  )
  ON CONFLICT (id) DO UPDATE SET
    role = 'super_admin',
    account_status = 'active',
    updated_at = now();

  -- 3. Upsert into public.admin_roles
  INSERT INTO public.admin_roles (
    user_id,
    role,
    is_active,
    permissions,
    created_at,
    updated_at
  ) VALUES (
    v_user_id,
    'super_admin',
    true,
    ARRAY['all'],
    now(),
    now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    role = 'super_admin',
    is_active = true,
    permissions = ARRAY['all'],
    updated_at = now();

  RAISE NOTICE 'Successfully promoted Super Admin: % (ID: %)', v_email, v_user_id;
END $$;
