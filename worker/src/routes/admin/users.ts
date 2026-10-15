import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';
import { parsePaginationParams, sanitizeSearchString } from '../../../../shared/validation/schemas';
import { logAdminEvent } from '../../services/auditService';

export async function handleGetUsers(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  const url = new URL(request.url);
  const pagination = parsePaginationParams(url.searchParams);
  const statusFilter = url.searchParams.get('status');
  const supabase = createAdminServiceClient(env);

  try {
    let query = supabase.from('profiles').select('*', { count: 'exact' });

    if (pagination.search) {
      const clean = sanitizeSearchString(pagination.search);
      query = query.or(`email.ilike.%${clean}%,full_name.ilike.%${clean}%`);
    }

    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('account_status', statusFilter);
    }

    const from = (pagination.page - 1) * pagination.limit;
    const to = from + pagination.limit - 1;

    query = query.order('created_at', { ascending: pagination.sortOrder === 'asc' }).range(from, to);

    const { data: users, count, error } = await query;

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Augment with subscription info
    const userIds = (users || []).map((u) => u.id);
    let subsMap: Record<string, { plan_type: string; credits_remaining: number }> = {};
    if (userIds.length > 0) {
      const { data: subs } = await supabase
        .from('user_subscriptions')
        .select('user_id, plan_type, credits_remaining')
        .in('user_id', userIds);

      if (subs) {
        subsMap = subs.reduce((acc, s) => {
          acc[s.user_id] = { plan_type: s.plan_type, credits_remaining: s.credits_remaining };
          return acc;
        }, {} as Record<string, { plan_type: string; credits_remaining: number }>);
      }
    }

    const items = (users || []).map((u) => ({
      ...u,
      plan_type: subsMap[u.id]?.plan_type || 'FREE',
      credits_remaining: subsMap[u.id]?.credits_remaining ?? 100,
    }));

    return new Response(
      JSON.stringify({
        data: items,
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
    const message = err instanceof Error ? err.message : 'Error retrieving users';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function handleGetUserDetail(request: Request, env: Env, auth: AdminAuthContext, userId: string): Promise<Response> {
  const supabase = createAdminServiceClient(env);

  try {
    const { data: profile, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (error || !profile) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Fetch subscription
    const { data: subscription } = await supabase
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .single();

    // Fetch recent resumes
    const { data: resumes } = await supabase
      .from('resumes')
      .select('id, file_name, file_type, file_size, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(5);

    // Fetch recent question sets
    const { data: questionSets } = await supabase
      .from('generated_questions')
      .select('id, job_role, question_count, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(5);

    // Fetch recent credit transactions
    const { data: creditHistory } = await supabase
      .from('credit_transactions')
      .select('id, feature, transaction_type, credits, balance_after, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10);

    return new Response(
      JSON.stringify({
        data: {
          profile,
          subscription: subscription || {
            plan_type: 'FREE',
            credits_remaining: 100,
            credit_limit: 100,
            subscription_status: 'FREE',
          },
          resumes: resumes || [],
          questionSets: questionSets || [],
          creditHistory: creditHistory || [],
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error retrieving user details';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function handleSuspendUser(request: Request, env: Env, auth: AdminAuthContext, userId: string): Promise<Response> {
  const supabase = createAdminServiceClient(env);
  let body: { reason?: string } = {};
  try {
    body = await request.json();
  } catch {
    // optional body
  }

  const reason = (body.reason || 'Administrative suspension').trim();

  try {
    const { error } = await supabase
      .from('profiles')
      .update({
        account_status: 'suspended',
        suspended_at: new Date().toISOString(),
        suspension_reason: reason,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      await logAdminEvent(env, {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        action: 'USER_SUSPEND_FAILED',
        resourceType: 'USER',
        resourceId: userId,
        outcome: 'FAILURE',
        request,
        metadata: { error: error.message },
      });

      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await logAdminEvent(env, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: 'USER_SUSPEND',
      resourceType: 'USER',
      resourceId: userId,
      outcome: 'SUCCESS',
      request,
      metadata: { reason },
    });

    return new Response(
      JSON.stringify({ success: true, message: 'User suspended successfully', userId, status: 'suspended' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error suspending user';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function handleReactivateUser(request: Request, env: Env, auth: AdminAuthContext, userId: string): Promise<Response> {
  const supabase = createAdminServiceClient(env);

  try {
    const { error } = await supabase
      .from('profiles')
      .update({
        account_status: 'active',
        suspended_at: null,
        suspension_reason: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      await logAdminEvent(env, {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        action: 'USER_REACTIVATE_FAILED',
        resourceType: 'USER',
        resourceId: userId,
        outcome: 'FAILURE',
        request,
        metadata: { error: error.message },
      });

      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await logAdminEvent(env, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: 'USER_REACTIVATE',
      resourceType: 'USER',
      resourceId: userId,
      outcome: 'SUCCESS',
      request,
    });

    return new Response(
      JSON.stringify({ success: true, message: 'User reactivated successfully', userId, status: 'active' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error reactivating user';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
