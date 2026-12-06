import { SupabaseClient } from '@supabase/supabase-js';
import { Env } from '../config';
import { createAdminServiceClient, createScopedUserClient } from './supabaseService';

export type DeviceType = 'Laptop' | 'Desktop' | 'Mobile' | 'Tablet';

export const DEFAULT_SESSION_TTL_SECONDS = 900; // 15 minutes

export interface ActiveSessionInfo {
  deviceName: string;
  deviceType: DeviceType;
  lastActiveAt: string;
  expiresAt: string;
}

export interface ClaimSessionInput {
  userId: string;
  deviceId: string;
  sessionId?: string;
  deviceName?: string;
  deviceType?: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  ttlSeconds?: number;
}

export interface ClaimSessionResult {
  allowed: boolean;
  code?: 'ACCOUNT_ALREADY_ACTIVE';
  session?: {
    sessionId: string;
    deviceId: string;
    deviceName: string;
    deviceType: DeviceType;
    createdAt: string;
    lastActiveAt: string;
    expiresAt: string;
  };
  activeSession?: ActiveSessionInfo;
}

export interface ValidateSessionResult {
  valid: boolean;
  code?: 'SESSION_NOT_FOUND' | 'SESSION_EXPIRED' | 'SESSION_MISMATCH' | 'SESSION_HEADERS_MISSING';
  session?: {
    sessionId: string;
    deviceId: string;
    deviceName: string;
    deviceType: DeviceType;
    createdAt: string;
    lastActiveAt: string;
    expiresAt: string;
  };
}

export function getSessionSupabaseClient(env: Env, accessToken?: string): SupabaseClient {
  if (env.SUPABASE_SERVICE_ROLE_KEY) {
    return createAdminServiceClient(env);
  }
  if (accessToken) {
    return createScopedUserClient(env, accessToken);
  }
  return createAdminServiceClient(env);
}

export function normalizeDeviceType(raw?: string | null, userAgent?: string | null): DeviceType {
  if (raw === 'Laptop' || raw === 'Desktop' || raw === 'Mobile' || raw === 'Tablet') {
    return raw;
  }
  const ua = (userAgent || '').toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(ua)) {
    return 'Tablet';
  }
  if (/mobile|iphone|ipod|android.*mobile|windows phone|blackberry/.test(ua)) {
    return 'Mobile';
  }
  if (/macintosh|macbook|cros|laptop/.test(ua)) {
    return 'Laptop';
  }
  return 'Desktop';
}

export function parseDeviceName(rawName?: string | null, userAgent?: string | null): string {
  if (rawName && rawName.trim().length > 0) {
    return rawName.trim().slice(0, 120);
  }

  const ua = userAgent || '';
  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = 'Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';

  let os = 'Unknown OS';
  if (/iPhone|iPod/i.test(ua)) os = 'iOS';
  else if (/iPad/i.test(ua)) os = 'iPadOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Windows NT/i.test(ua)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/CrOS/i.test(ua)) os = 'ChromeOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  return `${browser} on ${os}`;
}

export function generateSessionId(): string {
  return crypto.randomUUID();
}

export async function claimDeviceSession(
  supabase: SupabaseClient,
  input: ClaimSessionInput
): Promise<ClaimSessionResult> {
  const sessionId = input.sessionId?.trim() || generateSessionId();
  const deviceName = parseDeviceName(input.deviceName, input.userAgent);
  const deviceType = normalizeDeviceType(input.deviceType, input.userAgent);
  const ttlSeconds = input.ttlSeconds ?? DEFAULT_SESSION_TTL_SECONDS;

  const { data, error } = await supabase.rpc('claim_device_session', {
    p_user_id: input.userId,
    p_session_id: sessionId,
    p_device_id: input.deviceId,
    p_device_name: deviceName,
    p_device_type: deviceType,
    p_user_agent: input.userAgent || null,
    p_ip_address: input.ipAddress || null,
    p_ttl_seconds: ttlSeconds,
  });

  if (error) {
    throw new Error(`Failed to claim device session: ${error.message}`);
  }

  if (!data?.allowed) {
    const active = data?.active_session || {};
    return {
      allowed: false,
      code: 'ACCOUNT_ALREADY_ACTIVE',
      activeSession: {
        deviceName: active.device_name || 'Another Device',
        deviceType: normalizeDeviceType(active.device_type),
        lastActiveAt: active.last_active_at || new Date().toISOString(),
        expiresAt: active.expires_at || new Date().toISOString(),
      },
    };
  }

  const s = data.session || {};
  return {
    allowed: true,
    session: {
      sessionId: s.session_id || sessionId,
      deviceId: s.device_id || input.deviceId,
      deviceName: s.device_name || deviceName,
      deviceType: normalizeDeviceType(s.device_type || deviceType),
      createdAt: s.created_at || new Date().toISOString(),
      lastActiveAt: s.last_active_at || new Date().toISOString(),
      expiresAt: s.expires_at || new Date(Date.now() + ttlSeconds * 1000).toISOString(),
    },
  };
}

export async function validateDeviceSession(
  supabase: SupabaseClient,
  params: {
    userId: string;
    sessionId: string;
    deviceId: string;
    ttlSeconds?: number;
    touch?: boolean;
  }
): Promise<ValidateSessionResult> {
  const { data, error } = await supabase.rpc('validate_and_touch_device_session', {
    p_user_id: params.userId,
    p_session_id: params.sessionId,
    p_device_id: params.deviceId,
    p_ttl_seconds: params.ttlSeconds ?? DEFAULT_SESSION_TTL_SECONDS,
    p_touch: params.touch ?? true,
  });

  if (error) {
    throw new Error(`Failed to validate device session: ${error.message}`);
  }

  if (!data?.valid) {
    return {
      valid: false,
      code: data?.code || 'SESSION_NOT_FOUND',
    };
  }

  const s = data.session || {};
  return {
    valid: true,
    session: {
      sessionId: s.session_id,
      deviceId: s.device_id,
      deviceName: s.device_name,
      deviceType: normalizeDeviceType(s.device_type),
      createdAt: s.created_at,
      lastActiveAt: s.last_active_at,
      expiresAt: s.expires_at,
    },
  };
}

export async function releaseDeviceSession(
  supabase: SupabaseClient,
  params: {
    userId: string;
    sessionId: string;
    deviceId: string;
  }
): Promise<boolean> {
  const { data, error } = await supabase.rpc('release_device_session', {
    p_user_id: params.userId,
    p_session_id: params.sessionId,
    p_device_id: params.deviceId,
  });

  if (error) {
    throw new Error(`Failed to release device session: ${error.message}`);
  }

  return Boolean(data?.released);
}
