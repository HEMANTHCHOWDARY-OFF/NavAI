import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Env } from '../config';

/**
 * Creates an authenticated Supabase client bounded to the user's JWT
 */
export function createScopedUserClient(env: Env, accessToken: string): SupabaseClient {
  const key = env.SUPABASE_ANON_KEY || 'sb_publishable_KdYZfekqJsmU1IdIAAa_lQ_rYolu9YA';
  return createClient(env.SUPABASE_URL, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

/**
 * Creates a server-side administrative client.
 * ONLY accessed from behind verified role authorization middleware.
 */
export function createAdminServiceClient(env: Env): SupabaseClient {
  // Use service role if available, fallback to anon key for dev environments
  const key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY || 'sb_publishable_KdYZfekqJsmU1IdIAAa_lQ_rYolu9YA';
  return createClient(env.SUPABASE_URL, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
