import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';
import { cacheGet, cacheSet, REDIS_KEYS } from '../../services/redisCache';
import { validateDateRange } from '../../../../shared/validation/schemas';

const AI_MONITORING_CACHE_TTL_SECONDS = 60;

export async function handleGetAIMonitoring(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  const url = new URL(request.url);
  const timeRange = validateDateRange(url.searchParams.get('timeRange'));
  const cacheKey = REDIS_KEYS.adminAiMonitoring(timeRange);
  const cached = await cacheGet<Record<string, unknown>>(env, cacheKey);
  if (cached) {
    return new Response(JSON.stringify({ data: cached }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'X-Cache': 'HIT' },
    });
  }

  const supabase = createAdminServiceClient(env);

  let dateFilter: string | null = null;
  const now = new Date();
  if (timeRange === 'today') {
    dateFilter = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  } else if (timeRange === '7d') {
    dateFilter = new Date(now.getTime() - 7 * 86400000).toISOString();
  } else if (timeRange === '30d') {
    dateFilter = new Date(now.getTime() - 30 * 86400000).toISOString();
  } else if (timeRange === '90d') {
    dateFilter = new Date(now.getTime() - 90 * 86400000).toISOString();
  }

  try {
    let query = supabase.from('ai_request_telemetry').select('feature, provider, model, tokens_prompt, tokens_completion, latency_ms, status, created_at');
    if (dateFilter) {
      query = query.gte('created_at', dateFilter);
    }

    const { data: records, error } = await query.limit(500);

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const totalRequests = records?.length || 0;
    const requestsByFeature: Record<string, number> = {};
    const providerDistribution: Record<string, number> = {
      openrouter: 0,
      gemini: 0,
      groq: 0,
    };
    const modelDistribution: Record<string, number> = {};
    let totalLatency = 0;
    let errorCount = 0;
    let totalTokens = 0;

    for (const r of records || []) {
      requestsByFeature[r.feature] = (requestsByFeature[r.feature] || 0) + 1;
      const prov = (r.provider || 'unknown').toLowerCase();
      providerDistribution[prov] = (providerDistribution[prov] || 0) + 1;
      if (r.model) {
        modelDistribution[r.model] = (modelDistribution[r.model] || 0) + 1;
      }
      totalLatency += Number(r.latency_ms) || 0;
      totalTokens += (Number(r.tokens_prompt) || 0) + (Number(r.tokens_completion) || 0);
      if (r.status === 'ERROR' || r.status === 'RATE_LIMITED') {
        errorCount++;
      }
    }

    const averageLatencyMs = totalRequests > 0 ? Math.round(totalLatency / totalRequests) : 0;
    const errorRatePercentage = totalRequests > 0 ? Number(((errorCount / totalRequests) * 100).toFixed(2)) : 0;

    const payload = {
      totalRequests,
      requestsByFeature,
      providerDistribution,
      modelDistribution,
      averageLatencyMs,
      errorRatePercentage,
      estimatedTokens: totalTokens,
      timeRange,
      instrumentationStatus: {
        telemetryActive: true,
        storageType: 'ai_request_telemetry',
      },
    };
    await cacheSet(env, cacheKey, payload, AI_MONITORING_CACHE_TTL_SECONDS);

    return new Response(
      JSON.stringify({ data: payload }),
      { status: 200, headers: { 'Content-Type': 'application/json', 'X-Cache': 'MISS' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error retrieving AI monitoring metrics';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
