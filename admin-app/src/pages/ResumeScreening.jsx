import React, { useState, useEffect, useCallback } from 'react';
import { ScanText, Eye, CheckCircle2, AlertCircle, Clock, Sparkles } from 'lucide-react';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { FilterBar } from '../components/common/FilterBar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export const ResumeScreening = () => {
  const [screenings, setScreenings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  // Detail Modal
  const [selectedScreening, setSelectedScreening] = useState(null);

  const fetchScreenings = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getScreenings({
        page: pagination.page,
        limit: pagination.limit,
        search,
        status: statusFilter,
      });
      setScreenings(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 });
    } catch (err) {
      console.error('[ResumeScreening] Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, search, statusFilter]);

  useEffect(() => {
    fetchScreenings();
  }, [fetchScreenings]);

  const columns = [
    {
      header: 'Screening Subject',
      accessor: 'file_name',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#171615] dark:text-[#F5F3F0] truncate max-w-xs" title={row.file_name}>
            {row.file_name}
          </p>
          <p className="text-[11px] text-[#66615C] dark:text-[#B2ADA7] truncate">
            Target: <span className="text-[#171615] dark:text-[#F5F3F0] font-medium">{row.job_role || 'General ATS Check'}</span>
          </p>
        </div>
      ),
    },
    {
      header: 'Candidate',
      accessor: 'profiles',
      render: (row) => (
        <span className="font-medium text-[#171615] dark:text-[#F5F3F0]">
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
                score >= 80 ? 'text-emerald-600 dark:text-emerald-400' : score >= 60 ? 'text-amber-600 dark:text-amber-400' : 'text-[#66615C] dark:text-[#B2ADA7]'
              }`}
            >
              {row.match_score !== null && row.match_score !== undefined ? `${row.match_score}%` : 'Pending'}
            </span>
            <span className="text-[10px] text-[#858079] dark:text-[#79736D] font-sans">ATS Fit</span>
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
        <span className="font-mono text-xs text-[#66615C] dark:text-[#B2ADA7]">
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
          className="p-1.5 rounded-lg border border-[#DDE3DD] dark:border-white/10 text-[#66615C] dark:text-[#B2ADA7] hover:text-[#2F6B4F] dark:hover:text-[#FF7028] hover:bg-[#FAF9F7] dark:hover:bg-[#171514] transition-colors"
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
        <h2 className="text-xl font-bold text-[#171615] dark:text-[#F5F3F0] tracking-tight">
          Resume Screening Telemetry
        </h2>
        <p className="text-xs text-[#66615C] dark:text-[#B2ADA7]">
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
            <div className="p-3.5 rounded-xl bg-[#FAF9F7] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 space-y-1">
              <p><strong>Candidate:</strong> {selectedScreening.profiles?.email}</p>
              <p><strong>Document:</strong> {selectedScreening.file_name}</p>
              <p><strong>Target Role:</strong> {selectedScreening.job_role || 'Not specified'}</p>
              <p><strong>Match Score:</strong> <span className="font-bold text-[#2F6B4F] dark:text-[#FF7028] font-mono">{selectedScreening.match_score ?? 'N/A'}%</span></p>
              <p><strong>Model Engine:</strong> {selectedScreening.model_version || 'Gemini Flash'}</p>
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
