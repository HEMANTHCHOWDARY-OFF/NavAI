import React from 'react';
import { HelpCircle, FileJson, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { FilterBar } from '../components/common/FilterBar';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ADMIN_CACHE_POLICIES, adminQueryKeys } from '../lib/queryClient';
import { useAdminUiStore } from '../stores/adminUiStore';

export const QuestionGeneratorManagement = () => {
  const { user } = useAdminAuth();
  const page = useAdminUiStore((s) => s.questions.page);
  const limit = useAdminUiStore((s) => s.questions.limit);
  const search = useAdminUiStore((s) => s.questions.search);
  const setPageFilter = useAdminUiStore((s) => s.setPageFilter);

  const setSearch = (val) => setPageFilter('questions', { search: val, page: 1 });

  const { data: res, isLoading } = useQuery({
    queryKey: adminQueryKeys.questions(user?.id, { page, limit, search }),
    queryFn: () => adminApi.getQuestions({ page, limit, search }),
    enabled: Boolean(user?.id),
    staleTime: ADMIN_CACHE_POLICIES.OPERATIONAL.staleTime,
    gcTime: ADMIN_CACHE_POLICIES.OPERATIONAL.gcTime,
  });

  const questions = res?.data || [];
  const pagination = res?.pagination || { page, limit, total: 0, totalPages: 1 };
  const setPagination = (updater) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater;
    setPageFilter('questions', { page: next.page || 1, limit: next.limit || 15 });
  };

  const columns = [
    {
      header: 'Target Job Role',
      accessor: 'job_role',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-[#171615] dark:text-[#F5F3F0] truncate max-w-xs" title={row.job_role}>
              {row.job_role || 'Custom Domain Question Batch'}
            </p>
            <p className="text-[11px] text-[#66615C] dark:text-[#B2ADA7] font-mono">
              Batch Size: <span className="text-[#171615] dark:text-[#F5F3F0] font-semibold">{row.question_count || 0} questions</span>
            </p>
          </div>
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
      header: 'Storage Reference',
      accessor: 'storage_path',
      render: (row) => (
        <span className="font-mono text-[11px] text-[#66615C] dark:text-[#B2ADA7] truncate max-w-xs block" title={row.storage_path}>
          {row.storage_path}
        </span>
      ),
    },
    {
      header: 'Generated Date',
      accessor: 'created_at',
      render: (row) => (
        <span className="font-mono text-xs text-[#66615C] dark:text-[#B2ADA7]">
          {new Date(row.created_at).toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-[#171615] dark:text-[#F5F3F0] tracking-tight">
          Interview Question Generator Telemetry
        </h2>
        <p className="text-xs text-[#66615C] dark:text-[#B2ADA7]">
          Supervise question batches synthesized for candidate technical and behavioral role preparation.
        </p>
      </div>

      <FilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPagination((p) => ({ ...p, page: 1 }));
        }}
        searchPlaceholder="Search question batches by role..."
        onRefresh={fetchQuestions}
        isLoading={isLoading}
      />

      <DataTable
        columns={columns}
        data={questions}
        isLoading={isLoading}
        emptyTitle="No question generation batches found"
        emptyDescription="AI-synthesized question banks will be listed here."
        pagination={pagination}
        onPageChange={(newPage) => setPagination((p) => ({ ...p, page: newPage }))}
      />
    </div>
  );
};
