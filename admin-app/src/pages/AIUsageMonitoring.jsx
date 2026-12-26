import React from 'react';
import { Cpu, Zap, Activity, AlertTriangle, Layers, Clock, Shield } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { ALLOWED_TIME_RANGES } from '../../../shared/validation/schemas';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ADMIN_CACHE_POLICIES, adminQueryKeys } from '../lib/queryClient';
import { useAdminUiStore } from '../stores/adminUiStore';

export const AIUsageMonitoring = () => {
  const { user } = useAdminAuth();
  const timeRange = useAdminUiStore((s) => s.aiMonitoring.timeRange);
  const setPageFilter = useAdminUiStore((s) => s.setPageFilter);
  const setTimeRange = (range) => setPageFilter('aiMonitoring', { timeRange: range });

  const { data: metrics = null, isLoading } = useQuery({
    queryKey: adminQueryKeys.aiMonitoring(user?.id, timeRange),
    queryFn: async () => {
      const res = await adminApi.getAIMonitoring(timeRange);
      return res.data;
    },
    enabled: Boolean(user?.id),
    staleTime: ADMIN_CACHE_POLICIES.ANALYTICS.staleTime,
    gcTime: ADMIN_CACHE_POLICIES.ANALYTICS.gcTime,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-[#DDE3DD] dark:border-white/10">
        <div>
          <h2 className="text-xl font-bold text-[#171615] dark:text-[#F0EEEC] tracking-tight">
            AI Provider Usage & Telemetry Monitoring
          </h2>
          <p className="text-xs text-[#66615C] dark:text-[#B5B3B0] mt-0.5">
            Observability across NavAI inference endpoints: Primary Neural Engine, Screening Engine, and Voice Engine.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F2F0ED] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-xl text-xs">
          {ALLOWED_TIME_RANGES.map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                timeRange === range
                  ? 'bg-[#2F6B4F] dark:bg-[#E5E3E1] text-white dark:text-[#060606] shadow-sm font-semibold'
                  : 'text-[#66615C] dark:text-[#B5B3B0] hover:text-[#171615] dark:hover:text-[#F0EEEC]'
              }`}
            >
              {range === 'today' ? 'Today' : range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : range === '90d' ? '90 Days' : 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          title="Total AI Invocations"
          value={metrics?.totalRequests || 0}
          subtext="Invocations in selected window"
          icon={Cpu}
          isLoading={isLoading}
        />

        <StatCard
          title="Average Latency"
          value={`${metrics?.averageLatencyMs || 0}ms`}
          subtext="Response turnaround time"
          icon={Clock}
          isLoading={isLoading}
        />

        <StatCard
          title="Provider Error Rate"
          value={`${metrics?.errorRatePercentage || 0}%`}
          badgeText={metrics?.errorRatePercentage === 0 ? 'Optimal' : 'Investigate'}
          subtext="Rate-limits or upstream dropouts"
          icon={AlertTriangle}
          isLoading={isLoading}
        />

        <StatCard
          title="Estimated Tokens"
          value={metrics?.estimatedTokens ? metrics.estimatedTokens.toLocaleString() : '0'}
          subtext="Aggregated prompt + completion"
          icon={Zap}
          isLoading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Provider Breakdown */}
        <div className="bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F0EEEC] mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#2F6B4F] dark:text-[#F0584D]" />
            <span>Active AI Provider Distribution</span>
          </h3>

          <div className="space-y-3 text-xs">
            {Object.entries(metrics?.providerDistribution || { primary: 0, neural: 0, voice: 0 }).map(([provider, count]) => {
              const labelMap = {
                openrouter: 'Primary AI Engine',
                gemini: 'Neural Reasoning Engine',
                groq: 'Voice AI Engine',
              };
              const displayLabel = labelMap[provider.toLowerCase()] || provider;
              return (
              <div key={provider}>
                <div className="flex justify-between font-medium mb-1 capitalize text-[#171615] dark:text-[#F0EEEC]">
                  <span>{displayLabel}</span>
                  <span className="font-mono">{count} calls</span>
                </div>
                <div className="h-2 rounded-full bg-[#F2F0ED] dark:bg-[#17171A] overflow-hidden">
                  <div
                    className="h-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0584D] dark:to-[#C45C53] rounded-full"
                    style={{
                      width: `${Math.min(100, Math.max(5, (count / Math.max(1, metrics?.totalRequests || 1)) * 100))}%`,
                    }}
                  />
                </div>
              </div>
              );
            })}
          </div>
        </div>

        {/* Diagnostic Instrumentation Guide */}
        <div className="bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F0EEEC] mb-2 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-500" />
              <span>Model Routing & Cost Compliance</span>
            </h3>
            <p className="text-xs text-[#66615C] dark:text-[#B5B3B0] mb-4 leading-relaxed">
              NavAI utilizes multi-tier neural inference engines alongside dedicated real-time voice processing pipelines.
            </p>

            <div className="p-3 rounded-lg bg-[#FAF9F7] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs space-y-1.5 text-[#66615C] dark:text-[#B5B3B0]">
              <p>• <strong>Cost Policy:</strong> Zero synthetic currency calculations. Costs reflect strictly logged telemetry.</p>
              <p>• <strong>Privacy Policy:</strong> Full candidate prompt inputs and completed interview audio are never logged in plain text.</p>
              <p>• <strong>Failover:</strong> Automatic fallback to secondary inference nodes if quota limits are reached.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
