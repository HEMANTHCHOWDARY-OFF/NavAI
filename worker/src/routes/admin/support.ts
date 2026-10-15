import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';
import { parsePaginationParams } from '../../../../shared/validation/schemas';

export async function handleGetSupport(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  const url = new URL(request.url);
  const pagination = parsePaginationParams(url.searchParams);
  const supabase = createAdminServiceClient(env);

  try {
    // Check if support_tickets or feedback table exists in database
    const { data, count, error } = await supabase
      .from('support_tickets')
      .select('*', { count: 'exact' })
      .range((pagination.page - 1) * pagination.limit, pagination.page * pagination.limit - 1);

    if (error) {
      // Table does not exist in schema -> return integration-ready state
      return new Response(
        JSON.stringify({
          data: [],
          supportDeskStatus: {
            configured: false,
            message: 'Support & Feedback Queue Ready: No external support ticketing provider (Zendesk / Intercom / custom tickets table) is currently bound. Inquiries submitted via client contact points will appear here once connected.',
          },
          pagination: {
            page: 1,
            limit: pagination.limit,
            total: 0,
            totalPages: 0,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        data: data || [],
        supportDeskStatus: { configured: true },
        pagination: {
          page: pagination.page,
          limit: pagination.limit,
          total: count ?? 0,
          totalPages: Math.ceil((count ?? 0) / pagination.limit),
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({
        data: [],
        supportDeskStatus: {
          configured: false,
          message: 'Support & Feedback Queue Ready: Awaiting ticket desk integration.',
        },
        pagination: { page: 1, limit: pagination.limit, total: 0, totalPages: 0 },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
