import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, UserX, ShieldAlert, Key, Lock, CheckCircle2, AlertOctagon } from 'lucide-react';
import { adminApi } from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { DataTable } from '../components/common/DataTable';
import { Badge } from '../components/common/Badge';

export const LoginAnalytics = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAuthAnalytics = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getAuthAnalytics();
      setData(res.data);
    } catch (err) {
      console.error('[LoginAnalytics] Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAuthAnalytics();
  }, [fetchAuthAnalytics]);

  const securityColumns = [
    {
      header: 'Event ID',
      accessor: 'id',
      render: (row) => <span className="font-mono text-xs">{row.id?.substring(0, 8)}</span>,
    },
    {
      header: 'Actor',
      accessor: 'actor_email',
      render: (row) => (
        <span className="font-medium text-slate-800 dark:text-slate-200">
          {row.actor_email || 'System Gate'}
        </span>
      ),
    },
    {
      header: 'Security Action',
      accessor: 'action',
      render: (row) => <span className="font-mono text-xs text-blue-600 dark:text-blue-400">{row.action}</span>,
    },
    {
      header: 'Outcome',
      accessor: 'outcome',
      render: (row) => (
        <Badge variant={row.outcome === 'SUCCESS' ? 'success' : 'denied'}>
          {row.outcome}
        </Badge>
      ),
    },
    {
      header: 'Timestamp',
      accessor: 'created_at',
      render: (row) => (
        <span className="font-mono text-xs text-slate-500">
          {new Date(row.created_at).toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          Login & Session Analytics
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Supabase Auth identity monitoring, session integrity, and suspicious event telemetry.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Active Accounts"
          value={data?.accounts?.active}
          subtext="Unrestricted platform candidates"
          icon={ShieldCheck}
          isLoading={isLoading}
        />

        <StatCard
          title="Suspended Accounts"
          value={data?.accounts?.suspended}
          subtext="Restricted by administrative action"
          icon={UserX}
          badgeText={data?.accounts?.suspended > 0 ? 'Review Needed' : 'Nominal'}
          isLoading={isLoading}
        />

        <StatCard
          title="Security Denials (30 Days)"
          value={data?.security?.failedAuthAttemptsPeriod}
          subtext="Rejected administrative or API requests"
          icon={ShieldAlert}
          isLoading={isLoading}
        />
      </div>

      {/* Security Architecture Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Lock className="w-4 h-4 text-blue-500" />
          <span>Active Authentication Architecture</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
            <span className="text-slate-400 block mb-1">Identity Provider</span>
            <span className="font-semibold text-slate-900 dark:text-white">Supabase Auth (PostgreSQL)</span>
            <p className="text-[11px] text-slate-500 mt-1">Multi-tab session sync with secure refresh rotation</p>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
            <span className="text-slate-400 block mb-1">Authorization Enforcement</span>
            <span className="font-semibold text-slate-900 dark:text-white">Cloudflare Worker Middleware</span>
            <p className="text-[11px] text-slate-500 mt-1">Validates JWT bearer token on every single request</p>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
            <span className="text-slate-400 block mb-1">Gateway Protection</span>
            <span className="font-semibold text-slate-900 dark:text-white">Cloudflare Access Compatible</span>
            <p className="text-[11px] text-slate-500 mt-1">Pre-gateway zero-trust allowlist option supported</p>
          </div>
        </div>
      </div>

      {/* Recent Security & Session Events */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Recent Administrative Session Events
        </h3>
        <DataTable
          columns={securityColumns}
          data={data?.security?.recentSecurityEvents || []}
          isLoading={isLoading}
          emptyTitle="No recent security alerts"
          emptyDescription="Authentication sessions and administrative requests are running normally."
        />
      </div>
    </div>
  );
};
