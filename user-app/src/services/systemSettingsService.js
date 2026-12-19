import { supabase } from '../utils/supabaseClient';

const DEFAULT_STATE = {
  maintenanceMode: {
    enabled: false,
    notice: 'NavAI is briefly undergoing scheduled database optimization.',
  },
  registrationOpen: {
    enabled: true,
  },
};

function parseSettingsList(rows) {
  const map = {};
  for (const row of rows || []) {
    if (row?.key) map[row.key] = row.value;
  }

  return {
    maintenanceMode: {
      enabled: Boolean(map.MAINTENANCE_MODE?.enabled),
      notice: map.MAINTENANCE_MODE?.notice || DEFAULT_STATE.maintenanceMode.notice,
    },
    registrationOpen: {
      enabled:
        map.REGISTRATION_OPEN?.enabled !== undefined
          ? Boolean(map.REGISTRATION_OPEN.enabled)
          : true,
    },
  };
}

export async function fetchPublicSystemSettings() {
  // 1. Check shared local runtime state only in local dev (Vite serves this across ports)
  if (import.meta.env.DEV) {
    try {
      const res = await fetch('/__navai_local_state', { cache: 'no-store' });
      if (res.ok) {
        const runtime = await res.json();
        if (Array.isArray(runtime?.settings) && runtime.settings.length > 0) {
          return parseSettingsList(runtime.settings);
        }
      }
    } catch {}
  }

  // 2. Fallback to Supabase system_settings table (production / migrated DB)
  try {
    const { data, error } = await supabase
      .from('system_settings')
      .select('key, value')
      .in('key', ['MAINTENANCE_MODE', 'REGISTRATION_OPEN']);

    if (!error && data && data.length > 0) {
      return parseSettingsList(data);
    }
  } catch {}

  return DEFAULT_STATE;
}

export function subscribeToSystemSettings(onUpdate) {
  let active = true;

  const refresh = async () => {
    if (typeof document !== 'undefined' && document.hidden) return;
    const next = await fetchPublicSystemSettings();
    if (active) onUpdate(next);
  };

  refresh();

  // Supabase Realtime handles instant updates; poll infrequently as a fallback only
  const pollIntervalMs = import.meta.env.DEV ? 15000 : 60000;
  const intervalId = setInterval(refresh, pollIntervalMs);

  let channel = null;
  try {
    channel = supabase
      .channel('public:system_settings_watch')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'system_settings' },
        () => {
          refresh();
        }
      )
      .subscribe();
  } catch {}

  const onFocus = () => refresh();
  window.addEventListener('focus', onFocus);

  return () => {
    active = false;
    clearInterval(intervalId);
    window.removeEventListener('focus', onFocus);
    if (channel) {
      supabase.removeChannel(channel).catch(() => {});
    }
  };
}
