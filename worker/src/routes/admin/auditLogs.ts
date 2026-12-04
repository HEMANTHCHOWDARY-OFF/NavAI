import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';
import { parsePaginationParams, sanitizeSearchString } from '../../../../shared/validation/schemas';

export async function handleGetAuditLogs(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  const url = new URL(request.url);
  const pagination = parsePaginationParams(url.searchParams);
  const actionFilter = url.searchParams.get('action');
  const outcomeFilter = url.searchParams.get('outcome');
  const supabase = createAdminServiceClient(env);

  try {
    let query = supabase.from('admin_audit_logs').select('*', { count: 'exact' });

    if (pagination.search) {
      const clean = sanitizeSearchString(pagination.search);
      if (clean) {
        query = query.or(`action.ilike.%${clean}%,actor_email.ilike.%${clean}%,resource_type.ilike.%${clean}%`);
      }
    }

    if (actionFilter && actionFilter !== 'all') {
      query = query.eq('action', actionFilter);
    }

    if (outcomeFilter && outcomeFilter !== 'all') {
      query = query.eq('outcome', outcomeFilter);
    }

    const from = (pagination.page - 1) * pagination.limit;
    const to = from + pagination.limit - 1;

    query = query.order('created_at', { ascending: false }).range(from, to);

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
    const message = err instanceof Error ? err.message : 'Error retrieving audit logs';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
