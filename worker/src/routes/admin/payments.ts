import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';
import { parsePaginationParams } from '../../../../shared/validation/schemas';

export async function handleGetPayments(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  const url = new URL(request.url);
  const pagination = parsePaginationParams(url.searchParams);
  const supabase = createAdminServiceClient(env);

  try {
    // Check credit_transactions for PLAN_PURCHASE transactions
    const from = (pagination.page - 1) * pagination.limit;
    const to = from + pagination.limit - 1;

    const { data: transactions, count, error } = await supabase
      .from('credit_transactions')
      .select('id, user_id, transaction_type, feature, credits, balance_before, balance_after, metadata, created_at, profiles(email, full_name)', { count: 'exact' })
      .eq('transaction_type', 'PLAN_PURCHASE')
      .order('created_at', { ascending: pagination.sortOrder === 'asc' })
      .range(from, to);

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        data: transactions || [],
        gatewayStatus: {
          configured: false,
          activeGateway: null,
          supportedGateways: ['Stripe', 'Razorpay'],
          statusMessage: 'Payment Gateway Integration Ready: No external merchant payment gateway (Stripe/Razorpay) has been attached to this environment yet. Direct plan transactions and credit grants are logged internally in the credit ledger.',
        },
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
    const message = err instanceof Error ? err.message : 'Error retrieving payment records';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
