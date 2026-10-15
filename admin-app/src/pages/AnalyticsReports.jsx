import React, { useState, useEffect, useCallback } from 'react';
import { BarChart3, Download, Calendar, Activity, CheckCircle2, TrendingUp, Users } from 'lucide-react';
import { adminApi } from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { ALLOWED_TIME_RANGES } from '../../../shared/validation/schemas';

export const AnalyticsReports = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getAnalytics(timeRange);
      setAnalytics(res.data);
    } catch (err) {
      console.error('[AnalyticsReports] Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Platform Analytics & Executive Reports
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Cross-service candidate engagement, feature adoption velocity, and system reliability.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Date Filter */}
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

          {/* Export Button */}
          <button
            onClick={handleExportJson}
            disabled={!analytics || isLoading}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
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
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-500" />
          <span>Candidate Registration Activity</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Daily registration volume recorded in PostgreSQL profiles in the selected range.
        </p>

        {Object.keys(analytics?.registrationsTrend || {}).length === 0 ? (
          <p className="text-xs text-slate-400 italic py-6 text-center">
            No registrations recorded during this specific time window.
          </p>
        ) : (
          <div className="space-y-2 pt-2">
            {Object.entries(analytics?.registrationsTrend || {}).map(([day, count]) => (
              <div key={day} className="flex items-center gap-4 text-xs">
                <span className="w-24 font-mono text-slate-500">{day}</span>
                <div className="flex-1 h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{ width: `${Math.min(100, Math.max(10, count * 20))}%` }}
                  />
                </div>
                <span className="w-12 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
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
