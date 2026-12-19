import { Env } from '../config';
import { createAdminServiceClient } from '../services/supabaseService';
import { cacheGet, cacheSet, cacheDel, REDIS_KEYS } from '../services/redisCache';
import { SheddingThresholds, DEFAULT_SHEDDING_THRESHOLDS } from './priority';

export interface GatewayRuntimeSettings {
  globalAiEnabled: boolean;
  disabledDeployments: Set<string>;
  shedding: SheddingThresholds;
  abuseLimits: {
    maxInterviewsPer5Min: number;
    maxScreeningsPerHour: number;
    maxIpRequestsPerMin: number;
    maxFreeInterviewsPerIpPerDay: number;
  };
}

const DEFAULT_SETTINGS: GatewayRuntimeSettings = {
  globalAiEnabled: true,
  disabledDeployments: new Set(),
  shedding: DEFAULT_SHEDDING_THRESHOLDS,
  abuseLimits: {
    maxInterviewsPer5Min: 1,
    maxScreeningsPerHour: 10,
    maxIpRequestsPerMin: 20,
    maxFreeInterviewsPerIpPerDay: 1,
  },
};

const SETTINGS_TTL_MS = 30_000;
const SETTINGS_TTL_SECONDS = 30;
let cachedSettings: GatewayRuntimeSettings | null = null;
let cachedAtMs = 0;

interface SerializedGatewayRuntimeSettings {
  globalAiEnabled: boolean;
  disabledDeployments: string[];
  shedding: SheddingThresholds;
  abuseLimits: GatewayRuntimeSettings['abuseLimits'];
}

export function clearSettingsCache(env?: Env): void {
  cachedSettings = null;
  cachedAtMs = 0;
  if (env) {
    void cacheDel(env, REDIS_KEYS.gatewaySettings());
  }
}

/**
 * Loads kill-switches, shedding thresholds, and abuse limits with:
 *   L1: 30s isolate memory cache
 *   L2: Upstash Redis (shared across all Worker isolates)
 *   L3: Supabase `system_settings`
 */
export async function getGatewayRuntimeSettings(
  env: Env,
  nowMs = Date.now()
): Promise<GatewayRuntimeSettings> {
  if (cachedSettings && nowMs - cachedAtMs < SETTINGS_TTL_MS) {
    return cachedSettings;
  }

  // L2: Upstash Redis
  const redisHit = await cacheGet<SerializedGatewayRuntimeSettings>(env, REDIS_KEYS.gatewaySettings());
  if (redisHit) {
    const hydrated: GatewayRuntimeSettings = {
      globalAiEnabled: redisHit.globalAiEnabled ?? true,
      disabledDeployments: new Set(Array.isArray(redisHit.disabledDeployments) ? redisHit.disabledDeployments : []),
      shedding: redisHit.shedding ?? { ...DEFAULT_SHEDDING_THRESHOLDS },
      abuseLimits: redisHit.abuseLimits ?? { ...DEFAULT_SETTINGS.abuseLimits },
    };
    cachedSettings = hydrated;
    cachedAtMs = nowMs;
    return hydrated;
  }

  try {
    const supabase = createAdminServiceClient(env);
    const { data, error } = await supabase
      .from('system_settings')
      .select('key, value')
      .in('key', ['AI_GATEWAY_KILL_SWITCHES', 'AI_SHEDDING_THRESHOLDS', 'AI_ABUSE_LIMITS']);

    if (error || !data) {
      return cachedSettings ?? DEFAULT_SETTINGS;
    }

    const next: GatewayRuntimeSettings = {
      globalAiEnabled: true,
      disabledDeployments: new Set(),
      shedding: { ...DEFAULT_SHEDDING_THRESHOLDS },
      abuseLimits: { ...DEFAULT_SETTINGS.abuseLimits },
    };

    for (const row of data) {
      const val = (row.value || {}) as Record<string, unknown>;
      if (row.key === 'AI_GATEWAY_KILL_SWITCHES') {
        if (typeof val.globalAiEnabled === 'boolean') next.globalAiEnabled = val.globalAiEnabled;
        if (Array.isArray(val.disabledDeployments)) {
          for (const id of val.disabledDeployments) {
            if (typeof id === 'string') next.disabledDeployments.add(id);
          }
        }
      } else if (row.key === 'AI_SHEDDING_THRESHOLDS') {
        if (typeof val.freeQuestionGenMinRpd === 'number') next.shedding.freeQuestionGenMinRpd = val.freeQuestionGenMinRpd;
        if (typeof val.freeGlobalMinRpd === 'number') next.shedding.freeGlobalMinRpd = val.freeGlobalMinRpd;
      } else if (row.key === 'AI_ABUSE_LIMITS') {
        if (typeof val.maxInterviewsPer5Min === 'number') next.abuseLimits.maxInterviewsPer5Min = val.maxInterviewsPer5Min;
        if (typeof val.maxScreeningsPerHour === 'number') next.abuseLimits.maxScreeningsPerHour = val.maxScreeningsPerHour;
        if (typeof val.maxIpRequestsPerMin === 'number') next.abuseLimits.maxIpRequestsPerMin = val.maxIpRequestsPerMin;
        if (typeof val.maxFreeInterviewsPerIpPerDay === 'number') {
          next.abuseLimits.maxFreeInterviewsPerIpPerDay = val.maxFreeInterviewsPerIpPerDay;
        }
      }
    }

    cachedSettings = next;
    cachedAtMs = nowMs;
    await cacheSet<SerializedGatewayRuntimeSettings>(
      env,
      REDIS_KEYS.gatewaySettings(),
      {
        globalAiEnabled: next.globalAiEnabled,
        disabledDeployments: Array.from(next.disabledDeployments),
        shedding: next.shedding,
        abuseLimits: next.abuseLimits,
      },
      SETTINGS_TTL_SECONDS
    );
    return next;
  } catch {
    return cachedSettings ?? DEFAULT_SETTINGS;
  }
}
