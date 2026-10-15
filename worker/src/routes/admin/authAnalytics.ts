import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';

export async function handleGetAuthAnalytics(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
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

    return new Response(
      JSON.stringify({
        data: {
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
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error retrieving auth analytics';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
