import React, { useState } from 'react';
import { Settings, Shield, Save, AlertTriangle, CheckCircle2, Sliders } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../services/api';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ADMIN_CACHE_POLICIES, adminQueryKeys } from '../lib/queryClient';

export const SystemSettings = () => {
  const { user, adminRole } = useAdminAuth();
  const qc = useQueryClient();
  const isSuperAdmin = adminRole === 'super_admin';

  const [updatingKey, setUpdatingKey] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const { data: settings = [], isLoading } = useQuery({
    queryKey: adminQueryKeys.settings(user?.id),
    queryFn: async () => {
      const res = await adminApi.getSettings();
      return res.data || [];
    },
    enabled: Boolean(user?.id),
    staleTime: ADMIN_CACHE_POLICIES.OPERATIONAL.staleTime,
    gcTime: ADMIN_CACHE_POLICIES.OPERATIONAL.gcTime,
  });

  const updateSettingMutation = useMutation({
    mutationFn: ({ key, value }) => adminApi.updateSetting(key, { value }),
    onSuccess: (_, { message }) => {
      setSuccessMsg(message);
      qc.invalidateQueries({ queryKey: adminQueryKeys.settings(user?.id) });
    },
    onError: (err, { fallbackError }) => {
      setErrorMsg(err.message || fallbackError);
    },
    onSettled: () => {
      setUpdatingKey(null);
    },
  });

  const handleToggleMaintenance = (currentSetting) => {
    if (!isSuperAdmin) return;
    const currentVal = currentSetting.value || {};
    const newEnabled = !currentVal.enabled;
    setUpdatingKey(currentSetting.key);
    setErrorMsg(null);
    setSuccessMsg(null);

    updateSettingMutation.mutate({
      key: currentSetting.key,
      value: { ...currentVal, enabled: newEnabled },
      message: `Maintenance mode ${newEnabled ? 'enabled' : 'disabled'} successfully.`,
      fallbackError: 'Error updating maintenance mode.',
    });
  };

  const handleToggleRegistration = (currentSetting) => {
    if (!isSuperAdmin) return;
    const currentVal = currentSetting.value || {};
    const newEnabled = !currentVal.enabled;
    setUpdatingKey(currentSetting.key);
    setErrorMsg(null);
    setSuccessMsg(null);

    updateSettingMutation.mutate({
      key: currentSetting.key,
      value: { ...currentVal, enabled: newEnabled },
      message: `Public registration ${newEnabled ? 'opened' : 'paused'} successfully.`,
      fallbackError: 'Error updating registration flag.',
    });
  };

  const maintenanceSetting = settings.find((s) => s.key === 'MAINTENANCE_MODE');
  const registrationSetting = settings.find((s) => s.key === 'REGISTRATION_OPEN');
  const rateLimitSetting = settings.find((s) => s.key === 'AI_RATE_LIMITS');
  const quotaSetting = settings.find((s) => s.key === 'STORAGE_QUOTAS');

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-[#DDE3DD] dark:border-white/10">
        <h2 className="text-xl font-bold text-[#171615] dark:text-[#F5F3F0] tracking-tight">
          Global System Settings
        </h2>
        <p className="text-xs text-[#66615C] dark:text-[#B2ADA7] mt-0.5">
          Configure platform maintenance flags, public registration gates, AI throttles, and private storage quotas.
        </p>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!isSuperAdmin && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>Read-only Mode: Only super_admin accounts can modify system configuration.</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Maintenance Mode Toggle */}
        <div className="bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F5F3F0]">
                Platform Maintenance Mode
              </h3>
              <p className="text-xs text-[#66615C] dark:text-[#B2ADA7] mt-0.5">
                Temporarily pause user access during major database upgrades or security patch deployments.
              </p>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                maintenanceSetting?.value?.enabled
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                  : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
              }`}
            >
              {maintenanceSetting?.value?.enabled ? 'Active' : 'Disabled'}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-[#FAF9F7] dark:bg-[#171514] text-xs text-[#66615C] dark:text-[#B2ADA7] space-y-1">
            <p><strong>Notice to Users:</strong> "{maintenanceSetting?.value?.notice || 'NavAI is undergoing maintenance.'}"</p>
          </div>

          <button
            onClick={() => maintenanceSetting && handleToggleMaintenance(maintenanceSetting)}
            disabled={!isSuperAdmin || updatingKey === 'MAINTENANCE_MODE'}
            className={`w-full py-2 px-4 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 ${
              maintenanceSetting?.value?.enabled
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-rose-600 hover:bg-rose-500 text-white'
            }`}
          >
            {updatingKey === 'MAINTENANCE_MODE'
              ? 'Updating...'
              : maintenanceSetting?.value?.enabled
              ? 'Disable Maintenance Mode'
              : 'Enable Maintenance Mode'}
          </button>
        </div>

        {/* Public Registration Gate */}
        <div className="bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F5F3F0]">
                Public Candidate Signups
              </h3>
              <p className="text-xs text-[#66615C] dark:text-[#B2ADA7] mt-0.5">
                Controls whether new candidate registrations are accepted or temporarily restricted.
              </p>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                registrationSetting?.value?.enabled
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
              }`}
            >
              {registrationSetting?.value?.enabled ? 'Open' : 'Paused'}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-[#FAF9F7] dark:bg-[#171514] text-xs text-[#66615C] dark:text-[#B2ADA7] space-y-1">
            <p>When paused, existing registered users can still log in, but new accounts cannot be created.</p>
          </div>

          <button
            onClick={() => registrationSetting && handleToggleRegistration(registrationSetting)}
            disabled={!isSuperAdmin || updatingKey === 'REGISTRATION_OPEN'}
            className={`w-full py-2 px-4 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 ${
              registrationSetting?.value?.enabled
                ? 'bg-amber-600 hover:bg-amber-500 text-white'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            {updatingKey === 'REGISTRATION_OPEN'
              ? 'Updating...'
              : registrationSetting?.value?.enabled
              ? 'Pause New Registrations'
              : 'Open Public Registrations'}
          </button>
        </div>

        {/* Storage Quotas */}
        <div className="bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F5F3F0] flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#2F6B4F] dark:text-[#FF7028]" />
            <span>Private Storage Quotas</span>
          </h3>

          <div className="space-y-2 text-xs text-[#171615] dark:text-[#F5F3F0]">
            <div className="flex justify-between py-1.5 border-b border-[#DDE3DD] dark:border-white/10">
              <span>Max Resumes Per Account:</span>
              <span className="font-mono font-bold">{quotaSetting?.value?.maxResumes || 2} documents</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#DDE3DD] dark:border-white/10">
              <span>Max Question Sets:</span>
              <span className="font-mono font-bold">{quotaSetting?.value?.maxQuestionSets || 2} batches</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span>Max File Size:</span>
              <span className="font-mono font-bold">{quotaSetting?.value?.maxFileSizeMb || 10} MB limit</span>
            </div>
          </div>
        </div>

        {/* AI Rate Limits */}
        <div className="bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F5F3F0] flex items-center gap-2">
            <Shield className="w-4 h-4 text-purple-500" />
            <span>AI Throttles & Protections</span>
          </h3>

          <div className="space-y-2 text-xs text-[#171615] dark:text-[#F5F3F0]">
            <div className="flex justify-between py-1.5 border-b border-[#DDE3DD] dark:border-white/10">
              <span>Max Invocations Per Min:</span>
              <span className="font-mono font-bold">{rateLimitSetting?.value?.maxRequestsPerMinute || 30} req/m</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#DDE3DD] dark:border-white/10">
              <span>Cooldown Window:</span>
              <span className="font-mono font-bold">{rateLimitSetting?.value?.cooldownSeconds || 60} seconds</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span>Failover Provider:</span>
              <span className="font-mono font-bold text-[#2F6B4F] dark:text-[#FF7028]">NavAI Secondary Inference Node</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
