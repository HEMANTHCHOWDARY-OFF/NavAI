import { supabase } from '../utils/supabaseClient.js';

const DEVICE_ID_KEY = 'navai_device_id';
const SESSION_ID_KEY = 'navai_session_id';

function getApiBaseUrl() {
  try {
    return (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || '';
  } catch {
    return '';
  }
}

function generateUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getOrCreateDeviceId() {
  try {
    let deviceId = localStorage.getItem(DEVICE_ID_KEY);
    if (!deviceId) {
      deviceId = generateUuid();
      localStorage.setItem(DEVICE_ID_KEY, deviceId);
    }
    return deviceId;
  } catch {
    return generateUuid();
  }
}

export function getStoredSessionId() {
  try {
    return localStorage.getItem(SESSION_ID_KEY) || null;
  } catch {
    return null;
  }
}

export function setStoredSessionId(sessionId) {
  try {
    if (sessionId) {
      localStorage.setItem(SESSION_ID_KEY, sessionId);
    }
  } catch {}
}

export function clearStoredSessionId() {
  try {
    localStorage.removeItem(SESSION_ID_KEY);
  } catch {}
}

export function detectDeviceInfo() {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';

  let deviceType = 'Desktop';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    deviceType = 'Tablet';
  } else if (/mobile|iphone|ipod|android.*mobile|windows phone|blackberry/i.test(ua)) {
    deviceType = 'Mobile';
  } else if (/macintosh|macbook|cros/i.test(ua)) {
    deviceType = 'Laptop';
  }

  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = 'Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';

  let os = 'Desktop';
  if (/iPhone|iPod/i.test(ua)) os = 'iOS';
  else if (/iPad/i.test(ua)) os = 'iPadOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Windows NT/i.test(ua)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/CrOS/i.test(ua)) os = 'ChromeOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  return {
    deviceName: `${browser} on ${os}`,
    deviceType,
  };
}

export function getSessionHeaders(accessToken) {
  const deviceId = getOrCreateDeviceId();
  const sessionId = getStoredSessionId();
  const headers = {
    'Content-Type': 'application/json',
    'X-NavAI-Device-Id': deviceId,
  };
  if (sessionId) {
    headers['X-NavAI-Session-Id'] = sessionId;
  }
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }
  return headers;
}

/**
 * Atomically claims the single active session on the backend.
 * Returns { allowed: true, session } or { allowed: false, code: 'ACCOUNT_ALREADY_ACTIVE', activeSession }.
 */
export async function claimSingleDeviceSession({ accessToken, userId, candidateSessionId }) {
  const deviceId = getOrCreateDeviceId();
  const sessionId = candidateSessionId || getStoredSessionId() || generateUuid();
  const { deviceName, deviceType } = detectDeviceInfo();
  const apiBase = getApiBaseUrl();

  try {
    const response = await fetch(`${apiBase}/api/auth/session/claim`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'X-NavAI-Device-Id': deviceId,
        'X-NavAI-Session-Id': sessionId,
      },
      body: JSON.stringify({
        deviceId,
        sessionId,
        deviceName,
        deviceType,
      }),
    });

    if (response.status === 409) {
      const payload = await response.json().catch(() => ({}));
      return {
        allowed: false,
        code: payload.code || 'ACCOUNT_ALREADY_ACTIVE',
        message: payload.message,
        activeSession: payload.activeSession || null,
      };
    }

    if (response.ok) {
      const payload = await response.json();
      const confirmedSessionId = payload?.session?.sessionId || sessionId;
      setStoredSessionId(confirmedSessionId);
      return {
        allowed: true,
        session: payload.session,
      };
    }

    // If Vite proxy returns 502/503/504 or 404 because local worker isn't running, fall through to RPC
    if (response.status < 500 && response.status !== 404) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.message || 'Unable to establish device session');
    }
  } catch (err) {
    // Only fall back to Supabase RPC on network/proxy unavailability
    if (err && err.name !== 'TypeError' && !String(err.message || '').includes('Failed to fetch')) {
      throw err;
    }
  }

  // Fallback to direct Supabase atomic RPC when Worker proxy is offline in local dev
  if (userId) {
    const { data, error } = await supabase.rpc('claim_device_session', {
      p_user_id: userId,
      p_session_id: sessionId,
      p_device_id: deviceId,
      p_device_name: deviceName,
      p_device_type: deviceType,
      p_user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
      p_ip_address: null,
      p_ttl_seconds: 900,
    });

    if (error) {
      console.warn(
        '[NavAI Single-Device Session] Supabase RPC claim_device_session failed; single-device enforcement is bypassed until migration 20261207_single_device_sessions.sql is applied:',
        error.code || error.message
      );
    }

    if (!error && data) {
      if (!data.allowed) {
        const active = data.active_session || {};
        return {
          allowed: false,
          code: 'ACCOUNT_ALREADY_ACTIVE',
          activeSession: {
            deviceName: active.device_name || 'Another Device',
            deviceType: active.device_type || 'Desktop',
            lastActiveAt: active.last_active_at || null,
            expiresAt: active.expires_at || null,
          },
        };
      }

      const confirmedId = data.session?.session_id || sessionId;
      setStoredSessionId(confirmedId);
      return {
        allowed: true,
        session: {
          sessionId: confirmedId,
          deviceId,
          deviceName: data.session?.device_name || deviceName,
          deviceType: data.session?.device_type || deviceType,
          lastActiveAt: data.session?.last_active_at,
          expiresAt: data.session?.expires_at,
        },
      };
    }
  }

  // If neither Worker nor RPC is reachable/migrated yet, do not silently lock out local dev
  setStoredSessionId(sessionId);
  return {
    allowed: true,
    session: { sessionId, deviceId, deviceName, deviceType },
  };
}

/**
 * Validates and extends the active session via heartbeat.
 * Temporary network errors return { valid: true, offline: true } so connectivity blips
 * never terminate an active session prematurely.
 */
export async function sendSessionHeartbeat({ accessToken, userId }) {
  const deviceId = getOrCreateDeviceId();
  const sessionId = getStoredSessionId();
  if (!sessionId || !accessToken) {
    return { valid: false, code: 'SESSION_MISSING' };
  }

  const apiBase = getApiBaseUrl();

  try {
    const response = await fetch(`${apiBase}/api/auth/session/heartbeat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'X-NavAI-Device-Id': deviceId,
        'X-NavAI-Session-Id': sessionId,
      },
      body: JSON.stringify({ deviceId, sessionId }),
    });

    if (response.status === 401) {
      const payload = await response.json().catch(() => ({}));
      return {
        valid: false,
        code: payload.code || 'SESSION_INVALID',
      };
    }

    if (response.ok) {
      const payload = await response.json();
      return { valid: true, session: payload.session };
    }
  } catch {
    // Network error: try Supabase RPC, or treat as transient offline
  }

  if (userId) {
    try {
      const { data, error } = await supabase.rpc('validate_and_touch_device_session', {
        p_user_id: userId,
        p_session_id: sessionId,
        p_device_id: deviceId,
        p_ttl_seconds: 900,
        p_touch: true,
      });

      if (!error && data) {
        if (!data.valid) {
          return { valid: false, code: data.code || 'SESSION_INVALID' };
        }
        return { valid: true, session: data.session };
      }
    } catch {
      return { valid: true, offline: true };
    }
  }

  return { valid: true, offline: true };
}

/**
 * Explicitly releases the active session on logout.
 */
export async function releaseSingleDeviceSession({ accessToken, userId, sessionId: explicitSessionId }) {
  const deviceId = getOrCreateDeviceId();
  const sessionId = explicitSessionId || getStoredSessionId();
  const apiBase = getApiBaseUrl();

  clearStoredSessionId();

  if (sessionId && accessToken) {
    let releasedViaWorker = false;
    try {
      const res = await fetch(`${apiBase}/api/auth/session/logout`, {
        method: 'POST',
        keepalive: true,
        signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(3000) : undefined,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
          'X-NavAI-Device-Id': deviceId,
          'X-NavAI-Session-Id': sessionId,
        },
        body: JSON.stringify({ deviceId, sessionId }),
      });
      if (res.ok) {
        releasedViaWorker = true;
      }
    } catch {}

    if (!releasedViaWorker && userId) {
      try {
        await supabase.rpc('release_device_session', {
          p_user_id: userId,
          p_session_id: sessionId,
          p_device_id: deviceId,
        });
      } catch {}
    }
  }
}
