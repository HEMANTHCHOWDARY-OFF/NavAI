import { Env } from '../config';
import { AuthenticatedUser } from '../middleware/authentication';
import {
  claimDeviceSession,
  getSessionSupabaseClient,
  releaseDeviceSession,
  validateDeviceSession,
} from '../services/sessionService';

interface SessionBody {
  deviceId?: string;
  sessionId?: string;
  deviceName?: string;
  deviceType?: string;
}

async function parseJsonBody(request: Request): Promise<SessionBody> {
  try {
    const text = await request.text();
    if (!text) return {};
    return JSON.parse(text) as SessionBody;
  } catch {
    return {};
  }
}

function getClientIp(request: Request): string | null {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    null
  );
}

/**
 * POST /api/auth/session/claim
 * Atomically claims the single active session for the authenticated user.
 * Returns 409 Conflict (ACCOUNT_ALREADY_ACTIVE) if another device holds an active session.
 */
export async function handleClaimSession(
  request: Request,
  env: Env,
  user: AuthenticatedUser,
  accessToken: string
): Promise<Response> {
  const body = await parseJsonBody(request);
  const deviceId = (request.headers.get('X-NavAI-Device-Id') || body.deviceId || '').trim();
  const sessionId = (request.headers.get('X-NavAI-Session-Id') || body.sessionId || '').trim() || undefined;

  if (!deviceId) {
    return new Response(
      JSON.stringify({
        error: 'Bad Request',
        code: 'DEVICE_ID_REQUIRED',
        message: 'A valid device identifier is required to establish a session.',
      }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const supabase = getSessionSupabaseClient(env, accessToken);
  const result = await claimDeviceSession(supabase, {
    userId: user.id,
    deviceId,
    sessionId,
    deviceName: body.deviceName,
    deviceType: body.deviceType,
    userAgent: request.headers.get('User-Agent'),
    ipAddress: getClientIp(request),
  });

  if (!result.allowed) {
    return new Response(
      JSON.stringify({
        error: 'Account Already Active',
        code: 'ACCOUNT_ALREADY_ACTIVE',
        message:
          'This account is currently logged in on another device. To keep your account secure, NavAI allows only one active device at a time.',
        activeSession: result.activeSession,
      }),
      { status: 409, headers: { 'Content-Type': 'application/json' } }
    );
  }

  return new Response(
    JSON.stringify({
      allowed: true,
      session: result.session,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}

/**
 * POST /api/auth/session/heartbeat
 * Validates the caller's active session and extends its expiration window.
 */
export async function handleHeartbeatSession(
  request: Request,
  env: Env,
  user: AuthenticatedUser,
  accessToken: string
): Promise<Response> {
  const body = await parseJsonBody(request);
  const deviceId = (request.headers.get('X-NavAI-Device-Id') || body.deviceId || '').trim();
  const sessionId = (request.headers.get('X-NavAI-Session-Id') || body.sessionId || '').trim();

  if (!deviceId || !sessionId) {
    return new Response(
      JSON.stringify({
        valid: false,
        code: 'SESSION_HEADERS_MISSING',
        message: 'Active session and device identifiers are required.',
      }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const supabase = getSessionSupabaseClient(env, accessToken);
  const result = await validateDeviceSession(supabase, {
    userId: user.id,
    sessionId,
    deviceId,
    touch: true,
  });

  if (!result.valid) {
    return new Response(
      JSON.stringify({
        valid: false,
        code: result.code || 'SESSION_INVALID',
        message: 'Your session is no longer active or has expired.',
      }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  return new Response(
    JSON.stringify({
      valid: true,
      session: result.session,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}

/**
 * GET /api/auth/session/validate
 * Verifies that the current device holds the active session without necessarily rotating it.
 */
export async function handleValidateSession(
  request: Request,
  env: Env,
  user: AuthenticatedUser,
  accessToken: string
): Promise<Response> {
  const deviceId = (request.headers.get('X-NavAI-Device-Id') || '').trim();
  const sessionId = (request.headers.get('X-NavAI-Session-Id') || '').trim();

  if (!deviceId || !sessionId) {
    return new Response(
      JSON.stringify({
        valid: false,
        code: 'SESSION_HEADERS_MISSING',
        message: 'Active session and device identifiers are required.',
      }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const supabase = getSessionSupabaseClient(env, accessToken);
  const result = await validateDeviceSession(supabase, {
    userId: user.id,
    sessionId,
    deviceId,
    touch: true,
  });

  if (!result.valid) {
    return new Response(
      JSON.stringify({
        valid: false,
        code: result.code || 'SESSION_INVALID',
        message: 'Session is invalid or expired.',
      }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  return new Response(
    JSON.stringify({
      valid: true,
      session: result.session,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}

/**
 * POST /api/auth/session/logout
 * Explicitly terminates the active session for the owning device.
 */
export async function handleLogoutSession(
  request: Request,
  env: Env,
  user: AuthenticatedUser,
  accessToken: string
): Promise<Response> {
  const body = await parseJsonBody(request);
  const deviceId = (request.headers.get('X-NavAI-Device-Id') || body.deviceId || '').trim();
  const sessionId = (request.headers.get('X-NavAI-Session-Id') || body.sessionId || '').trim();

  if (!deviceId || !sessionId) {
    return new Response(
      JSON.stringify({
        released: false,
        message: 'Missing device or session identifier.',
      }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const supabase = getSessionSupabaseClient(env, accessToken);
  const released = await releaseDeviceSession(supabase, {
    userId: user.id,
    sessionId,
    deviceId,
  });

  return new Response(
    JSON.stringify({ released }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}
