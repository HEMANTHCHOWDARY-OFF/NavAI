import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';
import { cacheGet, cacheSet, REDIS_KEYS } from '../../services/redisCache';

const AUTH_ANALYTICS_CACHE_TTL_SECONDS = 60;

export async function handleGetAuthAnalytics(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  const cacheKey = REDIS_KEYS.adminAuthAnalytics();
  const cached = await cacheGet<Record<string, unknown>>(env, cacheKey);
  if (cached) {
    return new Response(JSON.stringify({ data: cached }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'X-Cache': 'HIT' },
    });
  }

  const supabase = createAdminServiceClient(env);

  try {
    // 1. Account status distribution
    const { data: statusData } = await supabase.from('profiles').select('account_status');

    let activeCount = 0;
    let suspendedCount = 0;

    for (const p of statusData || []) {
      if (p.account_status === 'suspended') {
        suspendedCount++;
      } else {
        activeCount++;
      }
    }

    // 2. Security denial events in last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString();
    const { count: failedAuthEvents } = await supabase
      .from('admin_audit_logs')
      .select('*', { count: 'exact', head: true })
      .in('outcome', ['FAILURE', 'DENIED'])
      .gte('created_at', thirtyDaysAgo);

    // 3. Admin session activities
    const { data: recentAdminEvents } = await supabase
      .from('admin_audit_logs')
      .select('id, actor_email, action, outcome, created_at')
      .order('created_at', { ascending: false })
      .limit(20);

    const payload = {
      accounts: {
        active: activeCount,
        suspended: suspendedCount,
        total: activeCount + suspendedCount,
      },
      security: {
        failedAuthAttemptsPeriod: failedAuthEvents ?? 0,
        recentSecurityEvents: recentAdminEvents || [],
      },
      telemetryStatus: {
        provider: 'Supabase Auth',
        multiFactorSupport: 'Available via Supabase MFA',
        sessionProtection: 'Bearer JWT token with RLS verification',
      },
      timestamp: new Date().toISOString(),
    };
    await cacheSet(env, cacheKey, payload, AUTH_ANALYTICS_CACHE_TTL_SECONDS);

    return new Response(
      JSON.stringify({ data: payload }),
      { status: 200, headers: { 'Content-Type': 'application/json', 'X-Cache': 'MISS' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error retrieving auth analytics';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
