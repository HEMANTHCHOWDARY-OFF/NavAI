import React from 'react';
import { ShieldCheck, UserX, ShieldAlert, Key, Lock, CheckCircle2, AlertOctagon } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { DataTable } from '../components/common/DataTable';
import { Badge } from '../components/common/Badge';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ADMIN_CACHE_POLICIES, adminQueryKeys } from '../lib/queryClient';

export const LoginAnalytics = () => {
  const { user } = useAdminAuth();

  const { data = null, isLoading } = useQuery({
    queryKey: adminQueryKeys.authAnalytics(user?.id),
    queryFn: async () => {
      const res = await adminApi.getAuthAnalytics();
      return res.data;
    },
    enabled: Boolean(user?.id),
    staleTime: ADMIN_CACHE_POLICIES.ANALYTICS.staleTime,
    gcTime: ADMIN_CACHE_POLICIES.ANALYTICS.gcTime,
  });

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
        <span className="font-medium text-[#171615] dark:text-[#F5F3F0]">
          {row.actor_email || 'System Gate'}
        </span>
      ),
    },
    {
      header: 'Security Action',
      accessor: 'action',
      render: (row) => <span className="font-mono text-xs text-[#2F6B4F] dark:text-[#FF7028]">{row.action}</span>,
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
        <span className="font-mono text-xs text-[#66615C] dark:text-[#B2ADA7]">
          {new Date(row.created_at).toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#171615] dark:text-[#F5F3F0] tracking-tight">
          Login & Session Analytics
        </h2>
        <p className="text-xs text-[#66615C] dark:text-[#B2ADA7]">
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
      <div className="bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F5F3F0] mb-3 flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#2F6B4F] dark:text-[#FF7028]" />
          <span>Active Authentication Architecture</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-lg bg-[#FAF9F7] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10/60">
            <span className="text-[#858079] dark:text-[#79736D] block mb-1">Identity Provider</span>
            <span className="font-semibold text-[#171615] dark:text-[#F5F3F0]">Supabase Auth (PostgreSQL)</span>
            <p className="text-[11px] text-[#66615C] dark:text-[#B2ADA7] mt-1">Multi-tab session sync with secure refresh rotation</p>
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAF9F7] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10/60">
            <span className="text-[#858079] dark:text-[#79736D] block mb-1">Authorization Enforcement</span>
            <span className="font-semibold text-[#171615] dark:text-[#F5F3F0]">Cloudflare Worker Middleware</span>
            <p className="text-[11px] text-[#66615C] dark:text-[#B2ADA7] mt-1">Validates JWT bearer token on every single request</p>
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAF9F7] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10/60">
            <span className="text-[#858079] dark:text-[#79736D] block mb-1">Gateway Protection</span>
            <span className="font-semibold text-[#171615] dark:text-[#F5F3F0]">Cloudflare Access Compatible</span>
            <p className="text-[11px] text-[#66615C] dark:text-[#B2ADA7] mt-1">Pre-gateway zero-trust allowlist option supported</p>
          </div>
        </div>
      </div>

      {/* Recent Security & Session Events */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F5F3F0]">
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
