import { Env } from '../config';
import { AuthenticatedUser } from './authentication';
import { createAdminServiceClient } from '../services/supabaseService';
import { AdminRole, AdminPermission } from '../../../shared/types';

export interface AdminAuthContext {
  user: AuthenticatedUser;
  adminRole: AdminRole;
  permissions: string[];
}

export interface AuthorizationResult {
  context: AdminAuthContext | null;
  errorResponse: Response | null;
}

export async function authorizeAdmin(
  user: AuthenticatedUser,
  env: Env,
  requiredPermission?: AdminPermission
): Promise<AuthorizationResult> {
  try {
    const supabase = createAdminServiceClient(env);

    // Query admin role
    const { data: roleRecord, error } = await supabase
      .from('admin_roles')
      .select('role, is_active, permissions')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .single();

    if (error || !roleRecord) {
      return {
        context: null,
        errorResponse: new Response(
          JSON.stringify({
            error: 'Forbidden',
            message: 'Administrative privileges required. User does not possess an active administrator assignment.',
            code: 'ADMIN_ACCESS_REQUIRED',
          }),
          {
            status: 403,
            headers: { 'Content-Type': 'application/json' },
          }
        ),
      };
    }

    const adminRole = roleRecord.role as AdminRole;
    const permissions: string[] = Array.isArray(roleRecord.permissions) ? roleRecord.permissions : [];

    // Verify permission if required
    if (requiredPermission && requiredPermission !== 'all') {
      const isAllowed = checkPermission(adminRole, permissions, requiredPermission);
      if (!isAllowed) {
        return {
          context: null,
          errorResponse: new Response(
            JSON.stringify({
              error: 'Forbidden',
              message: `Insufficient permissions. Role '${adminRole}' cannot execute '${requiredPermission}'.`,
              code: 'PERMISSION_DENIED',
              requiredPermission,
            }),
            {
              status: 403,
              headers: { 'Content-Type': 'application/json' },
            }
          ),
        };
      }
    }

    return {
      context: {
        user,
        adminRole,
        permissions,
      },
      errorResponse: null,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Authorization lookup failed';
    return {
      context: null,
      errorResponse: new Response(
        JSON.stringify({
          error: 'Forbidden',
          message,
          code: 'AUTHZ_ERROR',
        }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        }
      ),
    };
  }
}

function checkPermission(role: AdminRole, customPermissions: string[], required: AdminPermission): boolean {
  if (role === 'super_admin') return true;
  if (customPermissions.includes(required)) return true;

  switch (role) {
    case 'admin':
      return [
        'dashboard.read',
        'users.read',
        'users.update',
        'users.suspend',
        'resumes.read',
        'resumes.download',
        'screenings.read',
        'interviews.read',
        'questions.read',
        'analytics.read',
        'analytics.export',
        'ai.read',
        'support.read',
        'support.write',
        'audit.read',
        'settings.read',
      ].includes(required);

    case 'support_admin':
      return [
        'dashboard.read',
        'users.read',
        'resumes.read',
        'screenings.read',
        'interviews.read',
        'support.read',
        'support.write',
      ].includes(required);

    case 'analyst':
      return [
        'dashboard.read',
        'analytics.read',
        'analytics.export',
        'ai.read',
        'screenings.read',
        'interviews.read',
        'questions.read',
      ].includes(required);

    case 'billing_admin':
      return [
        'dashboard.read',
        'billing.read',
        'billing.update',
        'analytics.read',
        'analytics.export',
      ].includes(required);

    default:
      return false;
  }
}
