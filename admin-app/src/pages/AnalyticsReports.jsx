import React from 'react';
import { BarChart3, Download, Calendar, Activity, CheckCircle2, TrendingUp, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { ALLOWED_TIME_RANGES } from '../../../shared/validation/schemas';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ADMIN_CACHE_POLICIES, adminQueryKeys } from '../lib/queryClient';
import { useAdminUiStore } from '../stores/adminUiStore';

export const AnalyticsReports = () => {
  const { user } = useAdminAuth();
  const timeRange = useAdminUiStore((s) => s.analytics.timeRange);
  const setPageFilter = useAdminUiStore((s) => s.setPageFilter);
  const setTimeRange = (range) => setPageFilter('analytics', { timeRange: range });

  const { data: analytics = null, isLoading } = useQuery({
    queryKey: adminQueryKeys.analytics(user?.id, timeRange),
    queryFn: async () => {
      const res = await adminApi.getAnalytics(timeRange);
      return res.data;
    },
    enabled: Boolean(user?.id),
    staleTime: ADMIN_CACHE_POLICIES.ANALYTICS.staleTime,
    gcTime: ADMIN_CACHE_POLICIES.ANALYTICS.gcTime,
  });

  const handleExportJson = () => {
    if (!analytics) return;
    const blob = new Blob([JSON.stringify(analytics, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `navai_analytics_report_${timeRange}_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-[#DDE3DD] dark:border-white/10">
        <div>
          <h2 className="text-xl font-bold text-[#171615] dark:text-[#F0EEEC] tracking-tight">
            Platform Analytics & Executive Reports
          </h2>
          <p className="text-xs text-[#66615C] dark:text-[#B5B3B0] mt-0.5">
            Cross-service candidate engagement, feature adoption velocity, and system reliability.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Date Filter */}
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

          {/* Export Button */}
          <button
            onClick={handleExportJson}
            disabled={!analytics || isLoading}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-[#101012] dark:bg-white text-white dark:text-[#171615] hover:bg-[#17171A] text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report (JSON)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          title="Resumes Created"
          value={analytics?.featureAdoption?.resumesCreated || 0}
          subtext="Saved to private storage"
          icon={TrendingUp}
          isLoading={isLoading}
        />

        <StatCard
          title="Screenings Ran"
          value={analytics?.featureAdoption?.screeningsPerformed || 0}
          subtext="ATS scans completed"
          icon={Activity}
          isLoading={isLoading}
        />

        <StatCard
          title="Mock Interviews"
          value={analytics?.featureAdoption?.interviewsConducted || 0}
          subtext="Vocal sessions initiated"
          icon={BarChart3}
          isLoading={isLoading}
        />

        <StatCard
          title="System Availability"
          value={`${analytics?.systemUptimePercentage || 99.98}%`}
          badgeText="Nominal"
          subtext="Edge runtime availability"
          icon={CheckCircle2}
          isLoading={isLoading}
        />
      </div>

      {/* Registration Velocity Timeline */}
      <div className="bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F0EEEC] mb-2 flex items-center gap-2">
          <Users className="w-4 h-4 text-[#2F6B4F] dark:text-[#F0584D]" />
          <span>Candidate Registration Activity</span>
        </h3>
        <p className="text-xs text-[#66615C] dark:text-[#B5B3B0] mb-4">
          Daily registration volume recorded in PostgreSQL profiles in the selected range.
        </p>

        {Object.keys(analytics?.registrationsTrend || {}).length === 0 ? (
          <p className="text-xs text-[#858079] dark:text-[#8A8885] italic py-6 text-center">
            No registrations recorded during this specific time window.
          </p>
        ) : (
          <div className="space-y-2 pt-2">
            {Object.entries(analytics?.registrationsTrend || {}).map(([day, count]) => (
              <div key={day} className="flex items-center gap-4 text-xs">
                <span className="w-24 font-mono text-[#66615C] dark:text-[#B5B3B0]">{day}</span>
                <div className="flex-1 h-3 rounded-full bg-[#F2F0ED] dark:bg-[#17171A] overflow-hidden">
                  <div
                    className="h-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0584D] dark:to-[#C45C53] rounded-full"
                    style={{ width: `${Math.min(100, Math.max(10, count * 20))}%` }}
                  />
                </div>
                <span className="w-12 text-right font-mono font-semibold text-[#171615] dark:text-[#F0EEEC]">
                  {count} {count === 1 ? 'user' : 'users'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
