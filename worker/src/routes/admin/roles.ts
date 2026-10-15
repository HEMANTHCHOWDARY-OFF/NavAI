import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';
import { logAdminEvent } from '../../services/auditService';
import { ALLOWED_ADMIN_ROLES } from '../../../../shared/validation/schemas';

export async function handleGetRoles(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  const supabase = createAdminServiceClient(env);

  try {
    const { data: roles, error } = await supabase
      .from('admin_roles')
      .select('id, user_id, role, is_active, permissions, granted_at, created_at, profiles(email, full_name)')
      .order('granted_at', { ascending: false });

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({ data: roles || [] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error retrieving roles';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function handleAssignRole(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  if (auth.adminRole !== 'super_admin') {
    return new Response(
      JSON.stringify({ error: 'Forbidden', message: 'Only a super_admin can assign or modify administrator roles.' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const supabase = createAdminServiceClient(env);
  let body: { userId?: string; email?: string; role?: string; permissions?: string[] } = {};

  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { userId, email, role, permissions = [] } = body;

  if (!role || !ALLOWED_ADMIN_ROLES.includes(role as typeof ALLOWED_ADMIN_ROLES[number])) {
    return new Response(
      JSON.stringify({
        error: 'Invalid role',
        message: `Role must be one of: ${ALLOWED_ADMIN_ROLES.join(', ')}`,
      }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    let targetUserId = userId;

    if (!targetUserId && email) {
      const { data: userProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email.trim().toLowerCase())
        .single();

      if (!userProfile) {
        return new Response(JSON.stringify({ error: `User with email '${email}' not found.` }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      targetUserId = userProfile.id;
    }

    if (!targetUserId) {
      return new Response(JSON.stringify({ error: 'Either userId or email must be provided.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { data: assigned, error } = await supabase
      .from('admin_roles')
      .upsert(
        {
          user_id: targetUserId,
          role,
          permissions,
          is_active: true,
          granted_by: auth.user.id,
          granted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )
      .select()
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await logAdminEvent(env, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: 'ADMIN_ROLE_ASSIGN',
      resourceType: 'ADMIN_ROLE',
      resourceId: targetUserId,
      outcome: 'SUCCESS',
      request,
      metadata: { targetUserId, assignedRole: role, permissions },
    });

    return new Response(
      JSON.stringify({ success: true, data: assigned }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error assigning role';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function handleRevokeRole(
  request: Request,
  env: Env,
  auth: AdminAuthContext,
  targetUserId: string
): Promise<Response> {
  if (auth.adminRole !== 'super_admin') {
    return new Response(
      JSON.stringify({ error: 'Forbidden', message: 'Only a super_admin can revoke administrator roles.' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Prevent super_admin from revoking their own access
  if (targetUserId === auth.user.id) {
    return new Response(
      JSON.stringify({ error: 'Forbidden', message: 'Cannot revoke your own super_admin role.' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const supabase = createAdminServiceClient(env);

  try {
    const { error } = await supabase
      .from('admin_roles')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('user_id', targetUserId);

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await logAdminEvent(env, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: 'ADMIN_ROLE_REVOKE',
      resourceType: 'ADMIN_ROLE',
      resourceId: targetUserId,
      outcome: 'SUCCESS',
      request,
      metadata: { targetUserId },
    });

    return new Response(
      JSON.stringify({ success: true, message: 'Admin role revoked successfully' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error revoking role';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
