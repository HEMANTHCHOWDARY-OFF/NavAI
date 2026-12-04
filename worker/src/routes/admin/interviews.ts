import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';
import { parsePaginationParams, sanitizeSearchString } from '../../../../shared/validation/schemas';
import { logAdminEvent } from '../../services/auditService';

export async function handleGetInterviews(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  const url = new URL(request.url);
  const pagination = parsePaginationParams(url.searchParams);
  const statusFilter = url.searchParams.get('status');
  const supabase = createAdminServiceClient(env);

  try {
    let query = supabase.from('interview_sessions').select('id, user_id, category, role, difficulty, language, status, duration_seconds, score, turns_count, created_at, completed_at, profiles(email, full_name)', { count: 'exact' });

    if (pagination.search) {
      const clean = sanitizeSearchString(pagination.search);
      if (clean) {
        query = query.or(`role.ilike.%${clean}%,category.ilike.%${clean}%`);
      }
    }

    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    const from = (pagination.page - 1) * pagination.limit;
    const to = from + pagination.limit - 1;

    query = query.order('created_at', { ascending: pagination.sortOrder === 'asc' }).range(from, to);

    const { data, count, error } = await query;

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        data: data || [],
        pagination: {
          page: pagination.page,
          limit: pagination.limit,
          total: count ?? 0,
          totalPages: Math.ceil((count ?? 0) / pagination.limit),
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error retrieving interviews';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function handleGetInterviewDetail(
  request: Request,
  env: Env,
  auth: AdminAuthContext,
  interviewId: string
): Promise<Response> {
  const supabase = createAdminServiceClient(env);

  try {
    const { data: interview, error } = await supabase
      .from('interview_sessions')
      .select('*, profiles(email, full_name)')
      .eq('id', interviewId)
      .single();

    if (error || !interview) {
      return new Response(JSON.stringify({ error: 'Interview session not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await logAdminEvent(env, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: 'INTERVIEW_SESSION_ACCESS',
      resourceType: 'INTERVIEW',
      resourceId: interviewId,
      outcome: 'SUCCESS',
      request,
    });

    return new Response(
      JSON.stringify({ data: interview }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error retrieving interview detail';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
