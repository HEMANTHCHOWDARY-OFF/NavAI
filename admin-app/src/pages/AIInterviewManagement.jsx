import React, { useState, useEffect, useCallback } from 'react';
import { Mic, Eye, Clock, Award, MessageSquare } from 'lucide-react';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { FilterBar } from '../components/common/FilterBar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export const AIInterviewManagement = () => {
  const [interviews, setInterviews] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  const [selectedInterview, setSelectedInterview] = useState(null);

  const fetchInterviews = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getInterviews({
        page: pagination.page,
        limit: pagination.limit,
        search,
        status: statusFilter,
      });
      setInterviews(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 });
    } catch (err) {
      console.error('[AIInterviewManagement] Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, search, statusFilter]);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  const columns = [
    {
      header: 'Interview Role',
      accessor: 'role',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#171615] dark:text-[#F5F3F0] truncate max-w-xs" title={row.role}>
            {row.role || 'General Software Engineering'}
          </p>
          <p className="text-[11px] text-[#66615C] dark:text-[#B2ADA7] font-mono">
            {row.category || 'Technical'} · {row.difficulty || 'Intermediate'} · {row.language?.toUpperCase() || 'EN'}
          </p>
        </div>
      ),
    },
    {
      header: 'Candidate',
      accessor: 'profiles',
      render: (row) => (
        <span className="font-medium text-[#171615] dark:text-[#F5F3F0]">
          {row.profiles?.email || 'Candidate'}
        </span>
      ),
    },
    {
      header: 'Session Status',
      accessor: 'status',
      render: (row) => <Badge variant={row.status}>{row.status}</Badge>,
    },
    {
      header: 'Vocal Duration',
      accessor: 'duration_seconds',
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs font-mono text-[#66615C] dark:text-[#B2ADA7]">
          <Clock className="w-3.5 h-3.5 text-[#858079] dark:text-[#79736D]" />
          <span>{Math.floor((row.duration_seconds || 0) / 60)}m {(row.duration_seconds || 0) % 60}s</span>
        </div>
      ),
    },
    {
      header: 'Turns',
      accessor: 'turns_count',
      render: (row) => (
        <span className="font-mono text-xs text-[#171615] dark:text-[#F5F3F0]">
          {row.turns_count || 0} turns
        </span>
      ),
    },
    {
      header: 'Conducted At',
      accessor: 'created_at',
      render: (row) => (
        <span className="font-mono text-xs text-[#66615C] dark:text-[#B2ADA7]">
          {new Date(row.created_at).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: 'Action',
      align: 'right',
      render: (row) => (
        <button
          onClick={() => setSelectedInterview(row)}
          className="p-1.5 rounded-lg border border-[#DDE3DD] dark:border-white/10 text-[#66615C] dark:text-[#B2ADA7] hover:text-[#2F6B4F] dark:hover:text-[#FF7028] hover:bg-[#FAF9F7] dark:hover:bg-[#171514] transition-colors"
          title="Inspect Session"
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
          AI Mock Interview Management
        </h2>
        <p className="text-xs text-[#66615C] dark:text-[#B2ADA7]">
          Supervise vocal drills, completion rates, and AI session performance while preserving candidate privacy.
        </p>
      </div>

      <FilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPagination((p) => ({ ...p, page: 1 }));
        }}
        searchPlaceholder="Search interviews by role or category..."
        filters={[
          {
            key: 'status',
            options: [
              { label: 'All Statuses', value: 'all' },
              { label: 'Completed', value: 'completed' },
              { label: 'In Progress', value: 'in_progress' },
              { label: 'Abandoned', value: 'abandoned' },
              { label: 'Failed', value: 'failed' },
            ],
          },
        ]}
        activeFilters={{ status: statusFilter }}
        onFilterChange={(_k, val) => {
          setStatusFilter(val);
          setPagination((p) => ({ ...p, page: 1 }));
        }}
        onRefresh={fetchInterviews}
        isLoading={isLoading}
      />

      <DataTable
        columns={columns}
        data={interviews}
        isLoading={isLoading}
        emptyTitle="No interview sessions recorded"
        emptyDescription="Candidate mock interviews conducted via Voice AI will appear here."
        pagination={pagination}
        onPageChange={(newPage) => setPagination((p) => ({ ...p, page: newPage }))}
      />

      {/* Detail Modal */}
      <Modal
        isOpen={!!selectedInterview}
        onClose={() => setSelectedInterview(null)}
        title="Interview Session Telemetry"
        maxWidth="max-w-md"
      >
        {selectedInterview && (
          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FAF9F7] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 space-y-1">
              <p><strong>Role:</strong> {selectedInterview.role}</p>
              <p><strong>Candidate:</strong> {selectedInterview.profiles?.email}</p>
              <p><strong>Status:</strong> <Badge variant={selectedInterview.status}>{selectedInterview.status}</Badge></p>
              <p><strong>Turns Exchanged:</strong> <span className="font-mono">{selectedInterview.turns_count || 0}</span></p>
              <p><strong>Evaluation Score:</strong> <span className="font-bold text-[#2F6B4F] dark:text-[#FF7028] font-mono">{selectedInterview.score ?? '—'}/100</span></p>
            </div>

            <div className="p-3 rounded-lg bg-[#F2F0ED] dark:bg-[#171514] text-[#66615C] dark:text-[#B2ADA7] text-[11px] leading-relaxed">
              <strong>Privacy Protection Note:</strong> In compliance with security standards, full conversational audio streams and private candidate speech transcripts are not exposed in default administrative dashboards.
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
