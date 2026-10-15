-- ==============================================================================
-- NavAI Super Admin Provisioning Script
-- Migration: 20261005_seed_super_admin.sql
-- Admin Email: chowdaryhemanth475@gmail.com
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  v_user_id UUID;
  v_email TEXT := 'chowdaryhemanth475@gmail.com';
  v_password TEXT := 'Hemanth@2006';
BEGIN
  -- 1. Locate or create user in auth.users
  SELECT id INTO v_user_id FROM auth.users WHERE email = v_email;

  IF v_user_id IS NOT NULL THEN
    -- Update existing user credentials & ensure confirmation
    UPDATE auth.users
    SET
      encrypted_password = crypt(v_password, gen_salt('bf')),
      email_confirmed_at = COALESCE(email_confirmed_at, now()),
      raw_app_meta_data = raw_app_meta_data || '{"provider":"email","providers":["email"]}'::jsonb,
      raw_user_meta_data = raw_user_meta_data || '{"full_name":"Hemanth Chowdary","role":"super_admin"}'::jsonb,
      updated_at = now()
    WHERE id = v_user_id;
  ELSE
    -- Insert new authenticated user
    v_user_id := gen_random_uuid();
    INSERT INTO auth.users (
      id,
      instance_id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at
    ) VALUES (
      v_user_id,
      '00000000-0000-4000-a000-000000000000',
      'authenticated',
      'authenticated',
      v_email,
      crypt(v_password, gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Hemanth Chowdary","role":"super_admin"}'::jsonb,
      now(),
      now()
    );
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

  RAISE NOTICE 'Successfully provisioned Super Admin: % (ID: %)', v_email, v_user_id;
END $$;
