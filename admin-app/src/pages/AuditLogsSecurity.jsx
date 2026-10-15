import React, { useState, useEffect, useCallback } from 'react';
import { History, Shield, Eye, Lock, FileSearch, Filter } from 'lucide-react';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { FilterBar } from '../components/common/FilterBar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export const AuditLogsSecurity = () => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [outcomeFilter, setOutcomeFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  const [selectedLog, setSelectedLog] = useState(null);

  const fetchAuditLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getAuditLogs({
        page: pagination.page,
        limit: pagination.limit,
        search,
        action: actionFilter,
        outcome: outcomeFilter,
      });
      setLogs(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 });
    } catch (err) {
      console.error('[AuditLogsSecurity] Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, search, actionFilter, outcomeFilter]);

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  const columns = [
    {
      header: 'Actor & IP',
      accessor: 'actor_email',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white truncate max-w-xs" title={row.actor_email}>
            {row.actor_email || 'System Daemon'}
          </p>
          <p className="text-[11px] text-slate-400 font-mono">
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
          <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
            {row.action}
          </span>
          <p className="text-[10px] text-slate-400 font-mono">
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
        <span className="font-mono text-[11px] text-slate-400 truncate max-w-[120px] block" title={row.correlation_id}>
          {row.correlation_id || '—'}
        </span>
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
    {
      header: 'Action',
      align: 'right',
      render: (row) => (
        <button
          onClick={() => setSelectedLog(row)}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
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
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          Audit Logs & Security Ledger
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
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
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <p><strong>Event ID:</strong> <span className="font-mono text-slate-800 dark:text-slate-200">{selectedLog.id}</span></p>
              <p><strong>Actor:</strong> {selectedLog.actor_email || 'System Process'}</p>
              <p><strong>Action:</strong> <span className="font-mono font-bold text-blue-600">{selectedLog.action}</span></p>
              <p><strong>Resource:</strong> {selectedLog.resource_type} ({selectedLog.resource_id || 'N/A'})</p>
              <p><strong>Outcome:</strong> <Badge variant={selectedLog.outcome}>{selectedLog.outcome}</Badge></p>
              <p><strong>IP Address:</strong> <span className="font-mono">{selectedLog.ip_address || 'Cloudflare Proxy'}</span></p>
              <p><strong>User Agent:</strong> <span className="text-[11px] text-slate-500">{selectedLog.user_agent || 'Direct Worker API'}</span></p>
              <p><strong>Correlation ID:</strong> <span className="font-mono text-slate-400">{selectedLog.correlation_id}</span></p>
              <p><strong>Logged At:</strong> {new Date(selectedLog.created_at).toLocaleString()}</p>
            </div>

            <div>
              <h5 className="font-semibold text-slate-900 dark:text-white mb-1.5">Sanitized Event Metadata:</h5>
              <pre className="p-3 rounded-lg bg-slate-900 text-slate-200 font-mono text-[11px] overflow-x-auto border border-slate-800">
                {JSON.stringify(selectedLog.metadata || {}, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
