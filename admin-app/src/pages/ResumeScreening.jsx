import React, { useState } from 'react';
import { ScanText, Eye, CheckCircle2, AlertCircle, Clock, Sparkles } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { FilterBar } from '../components/common/FilterBar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ADMIN_CACHE_POLICIES, adminQueryKeys } from '../lib/queryClient';
import { useAdminUiStore } from '../stores/adminUiStore';

export const ResumeScreening = () => {
  const { user } = useAdminAuth();
  const page = useAdminUiStore((s) => s.screenings.page);
  const limit = useAdminUiStore((s) => s.screenings.limit);
  const search = useAdminUiStore((s) => s.screenings.search);
  const statusFilter = useAdminUiStore((s) => s.screenings.statusFilter);
  const setPageFilter = useAdminUiStore((s) => s.setPageFilter);

  const setSearch = (val) => setPageFilter('screenings', { search: val, page: 1 });
  const setStatusFilter = (val) => setPageFilter('screenings', { statusFilter: val, page: 1 });

  // Detail Modal
  const [selectedScreening, setSelectedScreening] = useState(null);

  const { data: res, isLoading } = useQuery({
    queryKey: adminQueryKeys.screenings(user?.id, { page, limit, search, status: statusFilter }),
    queryFn: () => adminApi.getScreenings({ page, limit, search, status: statusFilter }),
    enabled: Boolean(user?.id),
    staleTime: ADMIN_CACHE_POLICIES.OPERATIONAL.staleTime,
    gcTime: ADMIN_CACHE_POLICIES.OPERATIONAL.gcTime,
  });

  const screenings = res?.data || [];
  const pagination = res?.pagination || { page, limit, total: 0, totalPages: 1 };
  const setPagination = (updater) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater;
    setPageFilter('screenings', { page: next.page || 1, limit: next.limit || 15 });
  };

  const columns = [
    {
      header: 'Screening Subject',
      accessor: 'file_name',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#171615] dark:text-[#F0EEEC] truncate max-w-xs" title={row.file_name}>
            {row.file_name}
          </p>
          <p className="text-[11px] text-[#66615C] dark:text-[#B5B3B0] truncate">
            Target: <span className="text-[#171615] dark:text-[#F0EEEC] font-medium">{row.job_role || 'General ATS Check'}</span>
          </p>
        </div>
      ),
    },
    {
      header: 'Candidate',
      accessor: 'profiles',
      render: (row) => (
        <span className="font-medium text-[#171615] dark:text-[#F0EEEC]">
          {row.profiles?.email || 'Registered User'}
        </span>
      ),
    },
    {
      header: 'Match Score (Advisory)',
      accessor: 'match_score',
      render: (row) => {
        const score = Number(row.match_score);
        return (
          <div className="flex items-center gap-2">
            <span
              className={`font-mono font-bold text-xs ${
                score >= 80 ? 'text-emerald-600 dark:text-emerald-400' : score >= 60 ? 'text-amber-600 dark:text-amber-400' : 'text-[#66615C] dark:text-[#B5B3B0]'
              }`}
            >
              {row.match_score !== null && row.match_score !== undefined ? `${row.match_score}%` : 'Pending'}
            </span>
            <span className="text-[10px] text-[#858079] dark:text-[#8A8885] font-sans">ATS Fit</span>
          </div>
        );
      },
    },
    {
      header: 'Processing Status',
      accessor: 'status',
      render: (row) => <Badge variant={row.status}>{row.status}</Badge>,
    },
    {
      header: 'Evaluated At',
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
          onClick={() => setSelectedScreening(row)}
          className="p-1.5 rounded-lg border border-[#DDE3DD] dark:border-white/10 text-[#66615C] dark:text-[#B5B3B0] hover:text-[#2F6B4F] dark:hover:text-[#F0584D] hover:bg-[#FAF9F7] dark:hover:bg-[#17171A] transition-colors"
          title="Inspect Evaluation Summary"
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
          Resume Screening Telemetry
        </h2>
        <p className="text-xs text-[#66615C] dark:text-[#B5B3B0]">
          ATS keyword matching, gap evaluations, and model-assisted screening records. Match scores are strictly advisory candidate aids.
        </p>
      </div>

      <FilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPagination((p) => ({ ...p, page: 1 }));
        }}
        searchPlaceholder="Search screenings by file or job role..."
        filters={[
          {
            key: 'status',
            options: [
              { label: 'All Statuses', value: 'all' },
              { label: 'Completed', value: 'completed' },
              { label: 'Pending', value: 'pending' },
              { label: 'Failed', value: 'failed' },
            ],
          },
        ]}
        activeFilters={{ status: statusFilter }}
        onFilterChange={(_k, val) => {
          setStatusFilter(val);
          setPagination((p) => ({ ...p, page: 1 }));
        }}
        onRefresh={fetchScreenings}
        isLoading={isLoading}
      />

      <DataTable
        columns={columns}
        data={screenings}
        isLoading={isLoading}
        emptyTitle="No screening records found"
        emptyDescription="Candidate ATS screening evaluations will appear here as they are processed."
        pagination={pagination}
        onPageChange={(newPage) => setPagination((p) => ({ ...p, page: newPage }))}
      />

      {/* Detail Modal */}
      <Modal
        isOpen={!!selectedScreening}
        onClose={() => setSelectedScreening(null)}
        title="Screening Report Summary"
        maxWidth="max-w-xl"
      >
        {selectedScreening && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FAF9F7] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 space-y-1">
              <p><strong>Candidate:</strong> {selectedScreening.profiles?.email}</p>
              <p><strong>Document:</strong> {selectedScreening.file_name}</p>
              <p><strong>Target Role:</strong> {selectedScreening.job_role || 'Not specified'}</p>
              <p><strong>Match Score:</strong> <span className="font-bold text-[#2F6B4F] dark:text-[#F0584D] font-mono">{selectedScreening.match_score ?? 'N/A'}%</span></p>
              <p><strong>Model Engine:</strong> NavAI Screening Engine</p>
            </div>

            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-[11px] leading-relaxed">
              <strong>Advisory Guidance Notice:</strong> Model-generated ATS compatibility scores are indicative feedback tools designed to help candidates identify alignment gaps. They must not be treated as automated employment decisions.
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
