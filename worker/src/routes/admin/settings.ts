import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';
import { logAdminEvent } from '../../services/auditService';
import { cacheGet, cacheSet, cacheDel, REDIS_KEYS } from '../../services/redisCache';
import { clearSettingsCache } from '../../ai-gateway/settingsCache';

const SETTINGS_CACHE_TTL_SECONDS = 60;
const ALLOWED_SETTING_KEYS = new Set([
  'MAINTENANCE_MODE',
  'REGISTRATION_OPEN',
  'AI_RATE_LIMITS',
  'STORAGE_QUOTAS',
  'AI_GATEWAY_SETTINGS',
]);

export async function handleGetSettings(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  const cacheKey = REDIS_KEYS.adminSettings();
  const cached = await cacheGet<unknown[]>(env, cacheKey);
  if (cached) {
    return new Response(JSON.stringify({ data: cached }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'X-Cache': 'HIT' },
    });
  }

  const supabase = createAdminServiceClient(env);

  try {
    const { data: settings, error } = await supabase
      .from('system_settings')
      .select('*')
      .order('key', { ascending: true });

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const list = settings || [];
    await cacheSet(env, cacheKey, list, SETTINGS_CACHE_TTL_SECONDS);

    return new Response(
      JSON.stringify({ data: list }),
      { status: 200, headers: { 'Content-Type': 'application/json', 'X-Cache': 'MISS' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error retrieving settings';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function handleUpdateSetting(
  request: Request,
  env: Env,
  auth: AdminAuthContext,
  key: string
): Promise<Response> {
  if (auth.adminRole !== 'super_admin') {
    return new Response(
      JSON.stringify({ error: 'Forbidden', message: 'Only super_admin can modify system configuration.' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  if (!ALLOWED_SETTING_KEYS.has(key)) {
    return new Response(
      JSON.stringify({ error: 'Bad Request', message: `Unsupported setting key '${key}'.` }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const supabase = createAdminServiceClient(env);
  let body: { value?: Record<string, unknown>; description?: string } = {};

  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!body.value || typeof body.value !== 'object' || Array.isArray(body.value)) {
    return new Response(JSON.stringify({ error: 'Bad Request', message: 'value must be a JSON object.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const { data: updated, error } = await supabase
      .from('system_settings')
      .upsert({
        key,
        value: body.value || {},
        description: body.description,
        updated_by: auth.user.id,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Invalidate both admin settings and AI gateway runtime settings caches
    clearSettingsCache(env);
    await cacheDel(env, [REDIS_KEYS.adminSettings(), REDIS_KEYS.gatewaySettings()]);

    await logAdminEvent(env, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: 'SYSTEM_SETTINGS_UPDATE',
      resourceType: 'SYSTEM_SETTING',
      resourceId: key,
      outcome: 'SUCCESS',
      request,
      metadata: { key, updatedValue: body.value },
    });

    return new Response(
      JSON.stringify({ success: true, data: updated }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error updating setting';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
