import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';
import { cacheGet, cacheSet, REDIS_KEYS } from '../../services/redisCache';
import { validateDateRange } from '../../../../shared/validation/schemas';

const DASHBOARD_CACHE_TTL_SECONDS = 60;

export async function handleGetDashboard(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  const url = new URL(request.url);
  const timeRange = validateDateRange(url.searchParams.get('timeRange'));
  const cacheKey = REDIS_KEYS.adminDashboard(timeRange);
  const cached = await cacheGet<Record<string, unknown>>(env, cacheKey);
  if (cached) {
    return new Response(JSON.stringify({ data: cached }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'X-Cache': 'HIT' },
    });
  }

  const supabase = createAdminServiceClient(env);

  let dateFilter: string | null = null;
  const now = new Date();
  if (timeRange === 'today') {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    dateFilter = today.toISOString();
  } else if (timeRange === '7d') {
    dateFilter = new Date(now.getTime() - 7 * 86400000).toISOString();
  } else if (timeRange === '30d') {
    dateFilter = new Date(now.getTime() - 30 * 86400000).toISOString();
  } else if (timeRange === '90d') {
    dateFilter = new Date(now.getTime() - 90 * 86400000).toISOString();
  }

  try {
    // 1. Total Registered Users
    const { count: totalUsers } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    // 2. New Users in Period
    let newUsersQuery = supabase.from('profiles').select('*', { count: 'exact', head: true });
    if (dateFilter) {
      newUsersQuery = newUsersQuery.gte('created_at', dateFilter);
    }
    const { count: newUsersPeriod } = await newUsersQuery;

    // 3. Resumes count
    let resumesQuery = supabase.from('resumes').select('*', { count: 'exact', head: true });
    if (dateFilter) {
      resumesQuery = resumesQuery.gte('created_at', dateFilter);
    }
    const { count: totalResumes } = await resumesQuery;

    // 4. Screenings count
    let screeningsQuery = supabase.from('screening_results').select('*', { count: 'exact', head: true });
    if (dateFilter) {
      screeningsQuery = screeningsQuery.gte('created_at', dateFilter);
    }
    const { count: totalScreenings } = await screeningsQuery;

    // 5. Interviews count
    let interviewsQuery = supabase.from('interview_sessions').select('*', { count: 'exact', head: true });
    if (dateFilter) {
      interviewsQuery = interviewsQuery.gte('created_at', dateFilter);
    }
    const { count: totalInterviews } = await interviewsQuery;

    // 6. Completed vs Abandoned Interviews
    const { count: completedInterviews } = await supabase
      .from('interview_sessions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'completed');

    const { count: abandonedInterviews } = await supabase
      .from('interview_sessions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'abandoned');

    // 7. Total credits consumed across all users
    const { data: creditSumData } = await supabase
      .from('user_subscriptions')
      .select('total_credits_consumed');

    const totalCreditsConsumed = (creditSumData || []).reduce(
      (sum, row) => sum + (Number(row.total_credits_consumed) || 0),
      0
    );

    // 8. AI provider requests & errors telemetry in period
    let aiTotalQuery = supabase.from('ai_request_telemetry').select('*', { count: 'exact', head: true });
    let aiQuery = supabase.from('ai_request_telemetry').select('*', { count: 'exact', head: true }).eq('status', 'ERROR');
    if (dateFilter) {
      aiTotalQuery = aiTotalQuery.gte('created_at', dateFilter);
      aiQuery = aiQuery.gte('created_at', dateFilter);
    }
    const [{ count: aiTotalRequests }, { count: aiProviderErrors }] = await Promise.all([aiTotalQuery, aiQuery]);
    const apiSuccessRate =
      aiTotalRequests && aiTotalRequests > 0
        ? Number((((aiTotalRequests - (aiProviderErrors ?? 0)) / aiTotalRequests) * 100).toFixed(1))
        : 100;

    // 9. Recent security & admin audit events in period
    let auditQuery = supabase.from('admin_audit_logs').select('*', { count: 'exact', head: true });
    if (dateFilter) {
      auditQuery = auditQuery.gte('created_at', dateFilter);
    }
    const { count: recentSecurityEvents } = await auditQuery;

    const payload = {
      totalUsers: totalUsers ?? 0,
      newUsersPeriod: newUsersPeriod ?? 0,
      activeUsersPeriod: newUsersPeriod ?? 0,
      totalResumes: totalResumes ?? 0,
      totalScreenings: totalScreenings ?? 0,
      totalInterviews: totalInterviews ?? 0,
      completedInterviews: completedInterviews ?? 0,
      abandonedInterviews: abandonedInterviews ?? 0,
      totalCreditsConsumed,
      apiSuccessRate,
      aiProviderErrors: aiProviderErrors ?? 0,
      recentSecurityEvents: recentSecurityEvents ?? 0,
      timeRange,
      serverTimestamp: new Date().toISOString(),
    };
    await cacheSet(env, cacheKey, payload, DASHBOARD_CACHE_TTL_SECONDS);

    return new Response(
      JSON.stringify({ data: payload }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'X-Cache': 'MISS' },
      }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Dashboard calculation error';
    return new Response(
      JSON.stringify({ error: 'Internal Error', message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
