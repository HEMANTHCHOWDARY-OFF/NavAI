import { Env } from '../config';
import { createAdminServiceClient } from '../services/supabaseService';

export interface AuthenticatedUser {
  id: string;
  email?: string;
  role?: string;
  user_metadata?: Record<string, unknown>;
}

export interface AuthResult {
  user: AuthenticatedUser | null;
  errorResponse: Response | null;
  accessToken: string | null;
}

export async function authenticateRequest(request: Request, env: Env): Promise<AuthResult> {
  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      user: null,
      accessToken: null,
      errorResponse: new Response(
        JSON.stringify({
          error: 'Unauthorized',
          message: 'Missing or malformed Authorization bearer token.',
          code: 'AUTH_REQUIRED',
        }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }
      ),
    };
  }

  const token = authHeader.substring(7).trim();
  if (!token) {
    return {
      user: null,
      accessToken: null,
      errorResponse: new Response(
        JSON.stringify({
          error: 'Unauthorized',
          message: 'Empty authorization token provided.',
          code: 'TOKEN_EMPTY',
        }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }
      ),
    };
  }

  try {
    const supabase = createAdminServiceClient(env);
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return {
        user: null,
        accessToken: null,
        errorResponse: new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error?.message || 'Invalid or expired authentication session.',
            code: 'SESSION_INVALID',
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        ),
      };
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        user_metadata: user.user_metadata,
      },
      accessToken: token,
      errorResponse: null,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Authentication verification failure';
    return {
      user: null,
      accessToken: null,
      errorResponse: new Response(
        JSON.stringify({
          error: 'Unauthorized',
          message,
          code: 'AUTH_FAILED',
        }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }
      ),
    };
  }
}
