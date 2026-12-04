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
  // 1. Check shared local runtime state first (in local dev, Vite serves this across ports)
  try {
    const res = await fetch('/__navai_local_state', { cache: 'no-store' });
    if (res.ok) {
      const runtime = await res.json();
      if (Array.isArray(runtime?.settings) && runtime.settings.length > 0) {
        return parseSettingsList(runtime.settings);
      }
    }
  } catch {}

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
    const next = await fetchPublicSystemSettings();
    if (active) onUpdate(next);
  };

  refresh();

  // Poll every 2.5s so admin toggles reflect almost immediately in user-app
  const intervalId = setInterval(refresh, 2500);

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
