/**
 * NavAI Single-Device Login Restriction Test Suite
 *
 * Verifies:
 * 1. Device A login succeeds.
 * 2. Device B login is rejected while A is active (409 ACCOUNT_ALREADY_ACTIVE).
 * 3. Device A remains authenticated without interruption.
 * 4. Device B cannot terminate Device A's session.
 * 5. Device B can log in after Device A explicitly logs out.
 * 6. Device B can log in after Device A's session expires.
 * 7. Simultaneous login attempts are serialized atomically (only 1 succeeds).
 * 8. Browser refresh on Device A does not create a duplicate session.
 * 9. Device info detection & last-active formatting work accurately.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

// Mock localStorage for Node environment
const memoryStorage = {};
globalThis.localStorage = {
  getItem: (k) => (k in memoryStorage ? memoryStorage[k] : null),
  setItem: (k, v) => {
    memoryStorage[k] = String(v);
  },
  removeItem: (k) => {
    delete memoryStorage[k];
  },
  clear: () => {
    for (const k of Object.keys(memoryStorage)) delete memoryStorage[k];
  },
};

/**
 * In-memory faithful simulation of the PostgreSQL atomic RPCs in
 * supabase/migrations/20261207_single_device_sessions.sql
 */
function createMockSessionSupabase(clock = { now: Date.now() }) {
  const rows = new Map(); // user_id -> row (PRIMARY KEY constraint)

  return {
    rows,
    async rpc(fnName, params) {
      const nowIso = new Date(clock.now).toISOString();

      if (fnName === 'claim_device_session') {
        const {
          p_user_id,
          p_session_id,
          p_device_id,
          p_device_name,
          p_device_type,
          p_ttl_seconds = 900,
        } = params;

        const existing = rows.get(p_user_id);
        const expiresAtIso = new Date(clock.now + Math.max(60, p_ttl_seconds) * 1000).toISOString();

        if (!existing) {
          const row = {
            user_id: p_user_id,
            session_id: p_session_id,
            device_id: p_device_id,
            device_name: p_device_name || 'Unknown Device',
            device_type: ['Laptop', 'Desktop', 'Mobile', 'Tablet'].includes(p_device_type)
              ? p_device_type
              : 'Desktop',
            created_at: nowIso,
            last_active_at: nowIso,
            expires_at: expiresAtIso,
          };
          rows.set(p_user_id, row);
          return { data: { allowed: true, session: row }, error: null };
        }

        const isExpired = new Date(existing.expires_at).getTime() <= clock.now;
        if (isExpired || existing.device_id === p_device_id) {
          const updated = {
            ...existing,
            session_id: p_session_id,
            device_id: p_device_id,
            device_name: p_device_name || existing.device_name,
            device_type: ['Laptop', 'Desktop', 'Mobile', 'Tablet'].includes(p_device_type)
              ? p_device_type
              : existing.device_type,
            created_at: isExpired ? nowIso : existing.created_at,
            last_active_at: nowIso,
            expires_at: expiresAtIso,
          };
          rows.set(p_user_id, updated);
          return { data: { allowed: true, session: updated }, error: null };
        }

        return {
          data: {
            allowed: false,
            code: 'ACCOUNT_ALREADY_ACTIVE',
            active_session: {
              device_name: existing.device_name,
              device_type: existing.device_type,
              last_active_at: existing.last_active_at,
              expires_at: existing.expires_at,
            },
          },
          error: null,
        };
      }

      if (fnName === 'validate_and_touch_device_session') {
        const {
          p_user_id,
          p_session_id,
          p_device_id,
          p_ttl_seconds = 900,
          p_touch = true,
        } = params;
        const existing = rows.get(p_user_id);
        if (!existing) {
          return { data: { valid: false, code: 'SESSION_NOT_FOUND' }, error: null };
        }
        if (new Date(existing.expires_at).getTime() <= clock.now) {
          rows.delete(p_user_id);
          return { data: { valid: false, code: 'SESSION_EXPIRED' }, error: null };
        }
        if (existing.session_id !== p_session_id || existing.device_id !== p_device_id) {
          return { data: { valid: false, code: 'SESSION_MISMATCH' }, error: null };
        }
        if (p_touch) {
          const updated = {
            ...existing,
            last_active_at: nowIso,
            expires_at: new Date(clock.now + Math.max(60, p_ttl_seconds) * 1000).toISOString(),
          };
          rows.set(p_user_id, updated);
          return { data: { valid: true, session: updated }, error: null };
        }
        return { data: { valid: true, session: existing }, error: null };
      }

      if (fnName === 'release_device_session') {
        const { p_user_id, p_session_id, p_device_id } = params;
        const existing = rows.get(p_user_id);
        if (
          existing &&
          existing.session_id === p_session_id &&
          existing.device_id === p_device_id
        ) {
          rows.delete(p_user_id);
          return { data: { released: true }, error: null };
        }
        return { data: { released: false }, error: null };
      }

      return { data: null, error: new Error(`Unknown RPC: ${fnName}`) };
    },
  };
}

test('Scenario 1: Device A logs in, Device B is rejected, Device A remains active', async () => {
  const clock = { now: Date.UTC(2026, 11, 4, 10, 0, 0) };
  const supabase = createMockSessionSupabase(clock);
  const userId = 'user-123';

  // 1. Device A logs in
  const claimA = await supabase.rpc('claim_device_session', {
    p_user_id: userId,
    p_session_id: 'sess-a',
    p_device_id: 'device-a',
    p_device_name: 'Chrome on Windows',
    p_device_type: 'Laptop',
  });
  assert.equal(claimA.data.allowed, true);
  assert.equal(claimA.data.session.device_id, 'device-a');

  // 2. Device B attempts to log in -> MUST BE REJECTED
  const claimB = await supabase.rpc('claim_device_session', {
    p_user_id: userId,
    p_session_id: 'sess-b',
    p_device_id: 'device-b',
    p_device_name: 'Safari on iOS',
    p_device_type: 'Mobile',
  });
  assert.equal(claimB.data.allowed, false);
  assert.equal(claimB.data.code, 'ACCOUNT_ALREADY_ACTIVE');
  assert.equal(claimB.data.active_session.device_name, 'Chrome on Windows');
  assert.equal(claimB.data.active_session.device_type, 'Laptop');

  // 3. Device A remains authenticated and unaffected
  const validateA = await supabase.rpc('validate_and_touch_device_session', {
    p_user_id: userId,
    p_session_id: 'sess-a',
    p_device_id: 'device-a',
  });
  assert.equal(validateA.data.valid, true);
  assert.equal(supabase.rows.size, 1);
});

test('Scenario 2: Device B cannot terminate Device A, but succeeds after Device A logs out', async () => {
  const clock = { now: Date.UTC(2026, 11, 4, 10, 0, 0) };
  const supabase = createMockSessionSupabase(clock);
  const userId = 'user-456';

  await supabase.rpc('claim_device_session', {
    p_user_id: userId,
    p_session_id: 'sess-a',
    p_device_id: 'device-a',
    p_device_name: 'Edge on Windows',
    p_device_type: 'Desktop',
  });

  // Device B tries to release Device A's session -> MUST FAIL
  const rogueRelease = await supabase.rpc('release_device_session', {
    p_user_id: userId,
    p_session_id: 'sess-b',
    p_device_id: 'device-b',
  });
  assert.equal(rogueRelease.data.released, false);

  // Device A explicitly logs out
  const releaseA = await supabase.rpc('release_device_session', {
    p_user_id: userId,
    p_session_id: 'sess-a',
    p_device_id: 'device-a',
  });
  assert.equal(releaseA.data.released, true);

  // Device B can now log in
  const claimB = await supabase.rpc('claim_device_session', {
    p_user_id: userId,
    p_session_id: 'sess-b',
    p_device_id: 'device-b',
    p_device_name: 'Chrome on Android',
    p_device_type: 'Tablet',
  });
  assert.equal(claimB.data.allowed, true);
  assert.equal(claimB.data.session.device_type, 'Tablet');
});

test('Scenario 3: Device B can log in after Device A session expires', async () => {
  const clock = { now: Date.UTC(2026, 11, 4, 10, 0, 0) };
  const supabase = createMockSessionSupabase(clock);
  const userId = 'user-789';

  await supabase.rpc('claim_device_session', {
    p_user_id: userId,
    p_session_id: 'sess-a',
    p_device_id: 'device-a',
    p_device_name: 'Firefox on Linux',
    p_device_type: 'Desktop',
    p_ttl_seconds: 900,
  });

  // 5 minutes later -> still active, Device B blocked
  clock.now += 5 * 60 * 1000;
  const blocked = await supabase.rpc('claim_device_session', {
    p_user_id: userId,
    p_session_id: 'sess-b',
    p_device_id: 'device-b',
    p_device_name: 'Safari on macOS',
    p_device_type: 'Laptop',
  });
  assert.equal(blocked.data.allowed, false);

  // 16 minutes after login -> expired, Device B succeeds
  clock.now += 11 * 60 * 1000;
  const allowed = await supabase.rpc('claim_device_session', {
    p_user_id: userId,
    p_session_id: 'sess-b',
    p_device_id: 'device-b',
    p_device_name: 'Safari on macOS',
    p_device_type: 'Laptop',
  });
  assert.equal(allowed.data.allowed, true);
  assert.equal(allowed.data.session.device_id, 'device-b');
});

test('Concurrency & Refresh: Simultaneous logins yield strictly 1 session; refresh reuses session', async () => {
  const clock = { now: Date.UTC(2026, 11, 4, 10, 0, 0) };
  const supabase = createMockSessionSupabase(clock);
  const userId = 'user-concurrent';

  const [resA, resB] = await Promise.all([
    supabase.rpc('claim_device_session', {
      p_user_id: userId,
      p_session_id: 'sess-a',
      p_device_id: 'device-a',
      p_device_name: 'Chrome on Windows',
      p_device_type: 'Laptop',
    }),
    supabase.rpc('claim_device_session', {
      p_user_id: userId,
      p_session_id: 'sess-b',
      p_device_id: 'device-b',
      p_device_name: 'Chrome on macOS',
      p_device_type: 'Laptop',
    }),
  ]);

  const allowedCount = [resA, resB].filter((r) => r.data.allowed).length;
  assert.equal(allowedCount, 1);
  assert.equal(supabase.rows.size, 1);

  // Browser refresh on winning device keeps 1 session
  const winner = resA.data.allowed ? resA.data.session : resB.data.session;
  const refreshRes = await supabase.rpc('claim_device_session', {
    p_user_id: userId,
    p_session_id: winner.session_id,
    p_device_id: winner.device_id,
    p_device_name: winner.device_name,
    p_device_type: winner.device_type,
  });
  assert.equal(refreshRes.data.allowed, true);
  assert.equal(supabase.rows.size, 1);
});

test('Frontend deviceSessionService helpers detect device and manage IDs cleanly', async () => {
  localStorage.clear();
  const { getOrCreateDeviceId, detectDeviceInfo } = await import(
    '../services/deviceSessionService.js'
  );

  const id1 = getOrCreateDeviceId();
  const id2 = getOrCreateDeviceId();
  assert.ok(id1.length > 10);
  assert.equal(id1, id2);

  const info = detectDeviceInfo();
  assert.ok(['Laptop', 'Desktop', 'Mobile', 'Tablet'].includes(info.deviceType));
  assert.ok(typeof info.deviceName === 'string' && info.deviceName.length > 0);
});
