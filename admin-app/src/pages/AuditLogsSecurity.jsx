import React, { useState } from 'react';
import { History, Shield, Eye, Lock, FileSearch, Filter } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { FilterBar } from '../components/common/FilterBar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ADMIN_CACHE_POLICIES, adminQueryKeys } from '../lib/queryClient';
import { useAdminUiStore } from '../stores/adminUiStore';

export const AuditLogsSecurity = () => {
  const { user } = useAdminAuth();
  const page = useAdminUiStore((s) => s.auditLogs.page);
  const limit = useAdminUiStore((s) => s.auditLogs.limit);
  const search = useAdminUiStore((s) => s.auditLogs.search);
  const actionFilter = useAdminUiStore((s) => s.auditLogs.actionFilter);
  const outcomeFilter = useAdminUiStore((s) => s.auditLogs.outcomeFilter);
  const setPageFilter = useAdminUiStore((s) => s.setPageFilter);

  const setSearch = (val) => setPageFilter('auditLogs', { search: val, page: 1 });
  const setActionFilter = (val) => setPageFilter('auditLogs', { actionFilter: val, page: 1 });
  const setOutcomeFilter = (val) => setPageFilter('auditLogs', { outcomeFilter: val, page: 1 });

  const [selectedLog, setSelectedLog] = useState(null);

  const { data: logsRes, isLoading } = useQuery({
    queryKey: adminQueryKeys.auditLogs(user?.id, {
      page,
      limit,
      search,
      action: actionFilter,
      outcome: outcomeFilter,
    }),
    queryFn: () =>
      adminApi.getAuditLogs({
        page,
        limit,
        search,
        action: actionFilter,
        outcome: outcomeFilter,
      }),
    enabled: Boolean(user?.id),
    staleTime: ADMIN_CACHE_POLICIES.CRITICAL.staleTime,
    gcTime: ADMIN_CACHE_POLICIES.CRITICAL.gcTime,
    refetchOnWindowFocus: ADMIN_CACHE_POLICIES.CRITICAL.refetchOnWindowFocus,
  });

  const logs = logsRes?.data || [];
  const pagination = logsRes?.pagination || { page, limit, total: 0, totalPages: 1 };
  const setPagination = (updater) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater;
    setPageFilter('auditLogs', { page: next.page || 1, limit: next.limit || 15 });
  };

  const columns = [
    {
      header: 'Actor & IP',
      accessor: 'actor_email',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#171615] dark:text-[#F0EEEC] truncate max-w-xs" title={row.actor_email}>
            {row.actor_email || 'System Daemon'}
          </p>
          <p className="text-[11px] text-[#858079] dark:text-[#8A8885] font-mono">
            IP: {row.ip_address || 'Cloudflare Edge'}
          </p>
        </div>
      ),
    },
    {
      header: 'Security Action',
      accessor: 'action',
      render: (row) => (
        <div>
          <span className="font-mono text-xs font-semibold text-[#2F6B4F] dark:text-[#F0584D]">
            {row.action}
          </span>
          <p className="text-[10px] text-[#858079] dark:text-[#8A8885] font-mono">
            {row.resource_type}: {row.resource_id ? row.resource_id.substring(0, 8) : 'Global'}
          </p>
        </div>
      ),
    },
    {
      header: 'Outcome',
      accessor: 'outcome',
      render: (row) => <Badge variant={row.outcome}>{row.outcome}</Badge>,
    },
    {
      header: 'Correlation ID',
      accessor: 'correlation_id',
      render: (row) => (
        <span className="font-mono text-[11px] text-[#858079] dark:text-[#8A8885] truncate max-w-[120px] block" title={row.correlation_id}>
          {row.correlation_id || '—'}
        </span>
      ),
    },
    {
      header: 'Timestamp',
      accessor: 'created_at',
      render: (row) => (
        <span className="font-mono text-xs text-[#66615C] dark:text-[#B5B3B0]">
          {new Date(row.created_at).toLocaleString()}
        </span>
      ),
    },
    {
      header: 'Action',
      align: 'right',
      render: (row) => (
        <button
          onClick={() => setSelectedLog(row)}
          className="p-1.5 rounded-lg border border-[#DDE3DD] dark:border-white/10 text-[#66615C] dark:text-[#B5B3B0] hover:text-[#2F6B4F] dark:hover:text-[#F0584D] hover:bg-[#FAF9F7] dark:hover:bg-[#17171A] transition-colors"
          title="Inspect Event Metadata"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-[#171615] dark:text-[#F0EEEC] tracking-tight">
          Audit Logs & Security Ledger
        </h2>
        <p className="text-xs text-[#66615C] dark:text-[#B5B3B0]">
          Append-only, tamper-evident security records tracking privileged administrative operations, role modifications, and sensitive document access.
        </p>
      </div>

      <FilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPagination((p) => ({ ...p, page: 1 }));
        }}
        searchPlaceholder="Search by actor email, action, or resource..."
        filters={[
          {
            key: 'action',
            options: [
              { label: 'All Actions', value: 'all' },
              { label: 'USER_SUSPEND', value: 'USER_SUSPEND' },
              { label: 'USER_REACTIVATE', value: 'USER_REACTIVATE' },
              { label: 'ADMIN_ROLE_ASSIGN', value: 'ADMIN_ROLE_ASSIGN' },
              { label: 'RESUME_DOCUMENT_ACCESS', value: 'RESUME_DOCUMENT_ACCESS' },
              { label: 'SYSTEM_SETTINGS_UPDATE', value: 'SYSTEM_SETTINGS_UPDATE' },
            ],
          },
          {
            key: 'outcome',
            options: [
              { label: 'All Outcomes', value: 'all' },
              { label: 'SUCCESS Only', value: 'SUCCESS' },
              { label: 'FAILURE Only', value: 'FAILURE' },
              { label: 'DENIED Only', value: 'DENIED' },
            ],
          },
        ]}
        activeFilters={{ action: actionFilter, outcome: outcomeFilter }}
        onFilterChange={(key, val) => {
          if (key === 'action') setActionFilter(val);
          if (key === 'outcome') setOutcomeFilter(val);
          setPagination((p) => ({ ...p, page: 1 }));
        }}
        onRefresh={fetchAuditLogs}
        isLoading={isLoading}
      />

      <DataTable
        columns={columns}
        data={logs}
        isLoading={isLoading}
        emptyTitle="No audit records match criteria"
        emptyDescription="Administrative operations and security events will be recorded here."
        pagination={pagination}
        onPageChange={(newPage) => setPagination((p) => ({ ...p, page: newPage }))}
      />

      {/* Log Detail Modal */}
      <Modal
        isOpen={!!selectedLog}
        onClose={() => setSelectedLog(null)}
        title="Audit Event Dossier"
        maxWidth="max-w-xl"
      >
        {selectedLog && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FAF9F7] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 space-y-1.5">
              <p><strong>Event ID:</strong> <span className="font-mono text-[#171615] dark:text-[#F0EEEC]">{selectedLog.id}</span></p>
              <p><strong>Actor:</strong> {selectedLog.actor_email || 'System Process'}</p>
              <p><strong>Action:</strong> <span className="font-mono font-bold text-[#2F6B4F] dark:text-[#F0584D]">{selectedLog.action}</span></p>
              <p><strong>Resource:</strong> {selectedLog.resource_type} ({selectedLog.resource_id || 'N/A'})</p>
              <p><strong>Outcome:</strong> <Badge variant={selectedLog.outcome}>{selectedLog.outcome}</Badge></p>
              <p><strong>IP Address:</strong> <span className="font-mono">{selectedLog.ip_address || 'Cloudflare Proxy'}</span></p>
              <p><strong>User Agent:</strong> <span className="text-[11px] text-[#66615C] dark:text-[#B5B3B0]">{selectedLog.user_agent || 'Direct Worker API'}</span></p>
              <p><strong>Correlation ID:</strong> <span className="font-mono text-[#858079] dark:text-[#8A8885]">{selectedLog.correlation_id}</span></p>
              <p><strong>Logged At:</strong> {new Date(selectedLog.created_at).toLocaleString()}</p>
            </div>

            <div>
              <h5 className="font-semibold text-[#171615] dark:text-[#F0EEEC] mb-1.5">Sanitized Event Metadata:</h5>
              <pre className="p-3 rounded-lg bg-[#101012] text-[#F0EEEC] font-mono text-[11px] overflow-x-auto border border-white/10">
                {JSON.stringify(selectedLog.metadata || {}, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
