import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';
import { parsePaginationParams, sanitizeSearchString } from '../../../../shared/validation/schemas';
import { logAdminEvent } from '../../services/auditService';

export async function handleGetScreenings(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  const url = new URL(request.url);
  const pagination = parsePaginationParams(url.searchParams);
  const statusFilter = url.searchParams.get('status');
  const supabase = createAdminServiceClient(env);

  try {
    let query = supabase.from('screening_results').select('*, profiles(email, full_name)', { count: 'exact' });

    if (pagination.search) {
      const clean = sanitizeSearchString(pagination.search);
      if (clean) {
        query = query.or(`file_name.ilike.%${clean}%,job_role.ilike.%${clean}%`);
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
    const message = err instanceof Error ? err.message : 'Error retrieving screenings';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function handleGetScreeningDetail(
  request: Request,
  env: Env,
  auth: AdminAuthContext,
  screeningId: string
): Promise<Response> {
  const supabase = createAdminServiceClient(env);

  try {
    const { data: screening, error } = await supabase
      .from('screening_results')
      .select('*, profiles(email, full_name)')
      .eq('id', screeningId)
      .single();

    if (error || !screening) {
      return new Response(JSON.stringify({ error: 'Screening record not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await logAdminEvent(env, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: 'SCREENING_REPORT_ACCESS',
      resourceType: 'SCREENING',
      resourceId: screeningId,
      outcome: 'SUCCESS',
      request,
    });

    return new Response(
      JSON.stringify({ data: screening }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error retrieving screening details';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
