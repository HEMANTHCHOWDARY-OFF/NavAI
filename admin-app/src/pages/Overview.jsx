import React from 'react';
import {
  Users,
  FileText,
  ScanText,
  Mic,
  HelpCircle,
  Coins,
  Activity,
  ShieldAlert,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { ALLOWED_TIME_RANGES } from '../../../shared/validation/schemas';
import { Link } from 'react-router-dom';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ADMIN_CACHE_POLICIES, adminQueryKeys } from '../lib/queryClient';
import { useAdminUiStore } from '../stores/adminUiStore';

export const Overview = () => {
  const { user } = useAdminAuth();
  const timeRange = useAdminUiStore((s) => s.overview.timeRange);
  const setPageFilter = useAdminUiStore((s) => s.setPageFilter);
  const setTimeRange = (range) => setPageFilter('overview', { timeRange: range });

  const {
    data: kpis = null,
    isLoading,
    error,
    refetch: fetchDashboard,
  } = useQuery({
    queryKey: adminQueryKeys.dashboard(user?.id, timeRange),
    queryFn: async () => {
      const res = await adminApi.getDashboard(timeRange);
      return res.data;
    },
    enabled: Boolean(user?.id),
    staleTime: ADMIN_CACHE_POLICIES.ANALYTICS.staleTime,
    gcTime: ADMIN_CACHE_POLICIES.ANALYTICS.gcTime,
  });

  const errorMsg = error ? error.message || 'Failed to load dashboard metrics.' : null;

  return (
    <div className="space-y-6">
      {/* Page Header + Time Range Filter */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#DDE3DD] dark:border-white/10">
        <div>
          <h2 className="text-xl font-bold text-[#171615] dark:text-[#F5F3F0] tracking-tight">
            Platform Mission Control Overview
          </h2>
          <p className="text-xs text-[#66615C] dark:text-[#B2ADA7] mt-0.5">
            Real-time telemetry and aggregate system metrics across NavAI services.
          </p>
        </div>

        {/* Date Filter Pills */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl text-xs">
          {ALLOWED_TIME_RANGES.map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                timeRange === range
                  ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white shadow-sm font-semibold'
                  : 'text-[#66615C] dark:text-[#B2ADA7] hover:text-[#171615] dark:hover:text-[#F5F3F0]'
              }`}
            >
              {range === 'today'
                ? 'Today'
                : range === '7d'
                ? 'Last 7 Days'
                : range === '30d'
                ? 'Last 30 Days'
                : range === '90d'
                ? 'Last 90 Days'
                : 'All Time'}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            onClick={fetchDashboard}
            className="text-xs font-semibold underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Registered Users"
          value={kpis?.totalUsers}
          subtext={`+${kpis?.newUsersPeriod || 0} registered in selected period`}
          icon={Users}
          isLoading={isLoading}
        />

        <StatCard
          title="Resumes Uploaded"
          value={kpis?.totalResumes}
          subtext="Total documents in private storage"
          icon={FileText}
          isLoading={isLoading}
        />

        <StatCard
          title="Resume Screenings"
          value={kpis?.totalScreenings}
          subtext="ATS deep evaluations completed"
          icon={ScanText}
          isLoading={isLoading}
        />

        <StatCard
          title="AI Mock Interviews"
          value={kpis?.totalInterviews}
          subtext={`${kpis?.completedInterviews || 0} completed · ${kpis?.abandonedInterviews || 0} abandoned`}
          icon={Mic}
          isLoading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Question Sets Generated"
          value={kpis?.questionGenerations}
          subtext="Domain questions created by AI"
          icon={HelpCircle}
          isLoading={isLoading}
        />

        <StatCard
          title="Total Credits Consumed"
          value={kpis?.totalCreditsConsumed?.toLocaleString()}
          subtext="Platform-wide ledger burn"
          icon={Coins}
          isLoading={isLoading}
        />

        <StatCard
          title="Worker API Reliability"
          value={`${kpis?.apiSuccessRate || 99.8}%`}
          badgeText="Operational"
          subtext="Edge runtime uptime"
          icon={Activity}
          isLoading={isLoading}
        />

        <StatCard
          title="Security & Audit Events"
          value={kpis?.recentSecurityEvents}
          subtext={`${kpis?.aiProviderErrors || 0} AI provider errors in period`}
          icon={ShieldAlert}
          isLoading={isLoading}
        />
      </div>

      {/* Quick Launchpad & Feature Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Activity Summary */}
        <div className="lg:col-span-2 bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-6 shadow-[0_4px_20px_rgba(23,34,27,0.03)] dark:shadow-none">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F5F3F0]">
                Feature Workload Distribution
              </h3>
              <p className="text-xs text-[#66615C] dark:text-[#B2ADA7] mt-0.5">
                Relative throughput across core AI services in selected period
              </p>
            </div>
            <Sparkles className="w-4 h-4 text-[#2F6B4F] dark:text-[#FF7028]" />
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5 text-[#171615] dark:text-[#F5F3F0]">
                <span>Resume Screenings</span>
                <span className="text-[#66615C] dark:text-[#B2ADA7]">{kpis?.totalScreenings || 0} calls</span>
              </div>
              <div className="h-2 rounded-full bg-[#F2F0ED] dark:bg-[#171514] overflow-hidden">
                <div
                  className="h-full bg-[#2F6B4F] dark:bg-[#FF7028] rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(5, ((kpis?.totalScreenings || 0) / Math.max(1, (kpis?.totalScreenings || 0) + (kpis?.totalInterviews || 0) + (kpis?.questionGenerations || 0) + (kpis?.totalResumes || 0))) * 100))}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5 text-[#171615] dark:text-[#F5F3F0]">
                <span>AI Mock Interview Sessions</span>
                <span className="text-[#66615C] dark:text-[#B2ADA7]">{kpis?.totalInterviews || 0} sessions</span>
              </div>
              <div className="h-2 rounded-full bg-[#F2F0ED] dark:bg-[#171514] overflow-hidden">
                <div
                  className="h-full bg-[#E7B65A] dark:bg-[#FFD078] rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(5, ((kpis?.totalInterviews || 0) / Math.max(1, (kpis?.totalScreenings || 0) + (kpis?.totalInterviews || 0) + (kpis?.questionGenerations || 0) + (kpis?.totalResumes || 0))) * 100))}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5 text-[#171615] dark:text-[#F5F3F0]">
                <span>Interview Question Generations</span>
                <span className="text-[#66615C] dark:text-[#B2ADA7]">{kpis?.questionGenerations || 0} batches</span>
              </div>
              <div className="h-2 rounded-full bg-[#F2F0ED] dark:bg-[#171514] overflow-hidden">
                <div
                  className="h-full bg-[#3d8b66] dark:bg-[#FF9B32] rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(5, ((kpis?.questionGenerations || 0) / Math.max(1, (kpis?.totalScreenings || 0) + (kpis?.totalInterviews || 0) + (kpis?.questionGenerations || 0) + (kpis?.totalResumes || 0))) * 100))}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5 text-[#171615] dark:text-[#F5F3F0]">
                <span>Resume Builder Creations</span>
                <span className="text-[#66615C] dark:text-[#B2ADA7]">{kpis?.totalResumes || 0} files</span>
              </div>
              <div className="h-2 rounded-full bg-[#F2F0ED] dark:bg-[#171514] overflow-hidden">
                <div
                  className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(5, ((kpis?.totalResumes || 0) / Math.max(1, (kpis?.totalScreenings || 0) + (kpis?.totalInterviews || 0) + (kpis?.questionGenerations || 0) + (kpis?.totalResumes || 0))) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Mission Control Quick Actions */}
        <div className="bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-6 shadow-[0_4px_20px_rgba(23,34,27,0.03)] dark:shadow-none flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F5F3F0] mb-1">
              Operations Quick Links
            </h3>
            <p className="text-xs text-[#66615C] dark:text-[#B2ADA7] mb-4">
              Immediate access to high-priority management consoles
            </p>

            <div className="space-y-2">
              <Link
                to="/users"
                className="flex items-center justify-between p-2.5 rounded-xl border border-[#DDE3DD] dark:border-white/10 hover:bg-[#FAF9F7] dark:hover:bg-[#171514] text-xs font-medium text-[#171615] dark:text-[#F5F3F0] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#2F6B4F] dark:text-[#FF7028]" />
                  <span>Inspect Platform Users</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#858079] dark:text-[#79736D]" />
              </Link>

              <Link
                to="/audit-logs"
                className="flex items-center justify-between p-2.5 rounded-xl border border-[#DDE3DD] dark:border-white/10 hover:bg-[#FAF9F7] dark:hover:bg-[#171514] text-xs font-medium text-[#171615] dark:text-[#F5F3F0] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#2F6B4F] dark:text-[#FFD078]" />
                  <span>Audit Security Ledger</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#858079] dark:text-[#79736D]" />
              </Link>

              <Link
                to="/ai-monitoring"
                className="flex items-center justify-between p-2.5 rounded-xl border border-[#DDE3DD] dark:border-white/10 hover:bg-[#FAF9F7] dark:hover:bg-[#171514] text-xs font-medium text-[#171615] dark:text-[#F5F3F0] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>AI Latency & Models</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#858079] dark:text-[#79736D]" />
              </Link>

              <Link
                to="/settings"
                className="flex items-center justify-between p-2.5 rounded-xl border border-[#DDE3DD] dark:border-white/10 hover:bg-[#FAF9F7] dark:hover:bg-[#171514] text-xs font-medium text-[#171615] dark:text-[#F5F3F0] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#E7B65A] dark:text-[#FF9B32]" />
                  <span>System Maintenance Flags</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#858079] dark:text-[#79736D]" />
              </Link>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#DDE3DD] dark:border-white/10 text-[11px] text-[#858079] dark:text-[#79736D] flex items-center justify-between">
            <span>Server Time:</span>
            <span className="font-mono text-[#66615C] dark:text-[#B2ADA7]">
              {kpis?.serverTimestamp ? new Date(kpis.serverTimestamp).toLocaleTimeString() : '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
