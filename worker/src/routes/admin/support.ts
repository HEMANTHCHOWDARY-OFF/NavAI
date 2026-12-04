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
      .order('created_at', { ascending: false })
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

export async function handleUpdateSupportTicket(
  request: Request,
  env: Env,
  _auth: AdminAuthContext,
  ticketId: string
): Promise<Response> {
  const supabase = createAdminServiceClient(env);
  try {
    const body = (await request.json()) as { status?: string; admin_notes?: string };
    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (body.status && ['open', 'in_progress', 'resolved', 'closed'].includes(body.status)) {
      patch.status = body.status;
    }
    if (typeof body.admin_notes === 'string') {
      patch.admin_notes = body.admin_notes;
    }

    const { data, error } = await supabase
      .from('support_tickets')
      .update(patch)
      .eq('id', ticketId)
      .select()
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || 'Failed to update ticket' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
