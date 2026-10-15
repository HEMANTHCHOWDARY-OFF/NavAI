import React, { useState, useEffect, useCallback } from 'react';
import { Cpu, Zap, Activity, AlertTriangle, Layers, Clock, Shield } from 'lucide-react';
import { adminApi } from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { ALLOWED_TIME_RANGES } from '../../../shared/validation/schemas';

export const AIUsageMonitoring = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [metrics, setMetrics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMetrics = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getAIMonitoring(timeRange);
      setMetrics(res.data);
    } catch (err) {
      console.error('[AIUsageMonitoring] Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            AI Provider Usage & Telemetry Monitoring
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Observability across model endpoints: OpenRouter (Qwen/Gemma), Gemini Flash, and Groq Voice.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs">
          {ALLOWED_TIME_RANGES.map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                timeRange === range
                  ? 'bg-blue-600 text-white shadow-sm font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {range === 'today' ? 'Today' : range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : 'All'}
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
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-500" />
            <span>Active AI Provider Distribution</span>
          </h3>

          <div className="space-y-3 text-xs">
            {Object.entries(metrics?.providerDistribution || { openrouter: 0, gemini: 0, groq: 0 }).map(([provider, count]) => (
              <div key={provider}>
                <div className="flex justify-between font-medium mb-1 capitalize text-slate-700 dark:text-slate-300">
                  <span>{provider}</span>
                  <span className="font-mono">{count} calls</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{
                      width: `${Math.min(100, Math.max(5, (count / Math.max(1, metrics?.totalRequests || 1)) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Diagnostic Instrumentation Guide */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-500" />
              <span>Model Routing & Cost Compliance</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              NavAI utilizes zero-cost open-weight models via OpenRouter (e.g. Qwen 2.5 27B, Gemma 31B) alongside Gemini Flash and Groq Voice engines.
            </p>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
              <p>• <strong>Cost Policy:</strong> Zero synthetic currency calculations. Costs reflect strictly logged telemetry.</p>
              <p>• <strong>Privacy Policy:</strong> Full candidate prompt inputs and completed interview audio are never logged in plain text.</p>
              <p>• <strong>Failover:</strong> Automatic fallback to OpenRouter free models if quota limits are reached.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
