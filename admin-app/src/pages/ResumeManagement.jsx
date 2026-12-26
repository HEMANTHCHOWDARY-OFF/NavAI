import React, { useState } from 'react';
import { FileText, Download, ExternalLink, ShieldAlert, Lock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { FilterBar } from '../components/common/FilterBar';
import { Modal } from '../components/common/Modal';
import { Badge } from '../components/common/Badge';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ADMIN_CACHE_POLICIES, adminQueryKeys } from '../lib/queryClient';
import { useAdminUiStore } from '../stores/adminUiStore';

export const ResumeManagement = () => {
  const { user } = useAdminAuth();
  const page = useAdminUiStore((s) => s.resumes.page);
  const limit = useAdminUiStore((s) => s.resumes.limit);
  const search = useAdminUiStore((s) => s.resumes.search);
  const setPageFilter = useAdminUiStore((s) => s.setPageFilter);

  const setSearch = (val) => setPageFilter('resumes', { search: val, page: 1 });

  // Signed URL Inspection Modal
  const [inspectResume, setInspectResume] = useState(null);
  const [signedUrlData, setSignedUrlData] = useState(null);
  const [isGeneratingUrl, setIsGeneratingUrl] = useState(false);

  const { data: res, isLoading } = useQuery({
    queryKey: adminQueryKeys.resumes(user?.id, { page, limit, search }),
    queryFn: () => adminApi.getResumes({ page, limit, search }),
    enabled: Boolean(user?.id),
    staleTime: ADMIN_CACHE_POLICIES.OPERATIONAL.staleTime,
    gcTime: ADMIN_CACHE_POLICIES.OPERATIONAL.gcTime,
  });

  const resumes = res?.data || [];
  const pagination = res?.pagination || { page, limit, total: 0, totalPages: 1 };
  const setPagination = (updater) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater;
    setPageFilter('resumes', { page: next.page || 1, limit: next.limit || 15 });
  };

  const handleInspectDocument = async (resume) => {
    setInspectResume(resume);
    setSignedUrlData(null);
    setIsGeneratingUrl(true);

    try {
      const res = await adminApi.getResumeSignedUrl(resume.id);
      setSignedUrlData(res);
    } catch (err) {
      alert(`Error generating secure download URL: ${err.message}`);
      setInspectResume(null);
    } finally {
      setIsGeneratingUrl(false);
    }
  };

  const columns = [
    {
      header: 'Resume File',
      accessor: 'file_name',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#D8E8DC]/60 dark:bg-[#17171A] text-[#2F6B4F] dark:text-[#F0584D] flex items-center justify-center flex-shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-[#171615] dark:text-[#F0EEEC] truncate max-w-xs" title={row.file_name}>
              {row.file_name}
            </p>
            <p className="text-[11px] text-[#66615C] dark:text-[#B5B3B0] font-mono">
              {(row.file_size / 1024).toFixed(1)} KB · {row.file_type || 'application/pdf'}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: 'Candidate Email',
      accessor: 'profiles',
      render: (row) => (
        <div>
          <span className="font-medium text-[#171615] dark:text-[#F0EEEC]">
            {row.profiles?.email || 'Registered User'}
          </span>
          <p className="text-[11px] text-[#858079] dark:text-[#8A8885]">
            {row.profiles?.full_name || 'No name provided'}
          </p>
        </div>
      ),
    },
    {
      header: 'Private Storage Path',
      accessor: 'storage_path',
      render: (row) => (
        <span className="font-mono text-[11px] text-[#66615C] dark:text-[#B5B3B0] truncate max-w-xs block" title={row.storage_path}>
          {row.storage_path}
        </span>
      ),
    },
    {
      header: 'Uploaded Date',
      accessor: 'created_at',
      render: (row) => (
        <span className="font-mono text-xs text-[#66615C] dark:text-[#B5B3B0]">
          {new Date(row.created_at).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: 'Access Control',
      align: 'right',
      render: (row) => (
        <button
          onClick={() => handleInspectDocument(row)}
          className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg border border-[#DDE3DD] dark:border-white/10 text-[#171615] dark:text-[#F0EEEC] hover:bg-[#FAF9F7] dark:hover:bg-[#17171A] text-xs font-medium transition-colors"
          title="Inspect with Short-Lived Signed URL"
        >
          <Lock className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#F0584D]" />
          <span>Signed Access</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-[#171615] dark:text-[#F0EEEC] tracking-tight">
          Resume Document Repository
        </h2>
        <p className="text-xs text-[#66615C] dark:text-[#B5B3B0]">
          Private user resume documents stored in encrypted Supabase storage. Never public; accessible only via temporary backend-authorized signed tokens.
        </p>
      </div>

      <FilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPagination((p) => ({ ...p, page: 1 }));
        }}
        searchPlaceholder="Search files by document name..."
        onRefresh={fetchResumes}
        isLoading={isLoading}
      />

      <DataTable
        columns={columns}
        data={resumes}
        isLoading={isLoading}
        emptyTitle="No resumes found"
        emptyDescription="No resume documents currently stored or matching your search."
        pagination={pagination}
        onPageChange={(newPage) => setPagination((p) => ({ ...p, page: newPage }))}
      />

      {/* Signed Document Inspection Modal */}
      <Modal
        isOpen={!!inspectResume}
        onClose={() => setInspectResume(null)}
        title="Authorizing Document Inspection"
        maxWidth="max-w-md"
        footer={
          signedUrlData?.signedUrl ? (
            <a
              href={signedUrlData.signedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1.5 px-4 rounded-lg bg-[#2F6B4F] hover:bg-[#23533c] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] dark:hover:opacity-95 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Document (60s Token)</span>
            </a>
          ) : (
            <button
              onClick={() => setInspectResume(null)}
              className="py-1.5 px-3 rounded-lg border border-[#DDE3DD] dark:border-white/10 text-xs text-[#66615C] dark:text-[#B5B3B0] hover:bg-[#FAF9F7]"
            >
              Close
            </button>
          )
        }
      >
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-[#D8E8DC]/60 dark:bg-[#17171A] border border-[#2F6B4F]/20 dark:border-[#F0584D]/30 text-[#2F6B4F] dark:text-[#E5E3E1] text-xs flex items-start gap-2">
            <Lock className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Security Authorization Active</p>
              <p className="mt-0.5 text-[#2F6B4F] dark:text-[#E5E3E1]">
                A single-use, 60-second authenticated signed URL has been minted and an audit entry recorded.
              </p>
            </div>
          </div>

          <div className="text-xs space-y-1.5 text-[#66615C] dark:text-[#B5B3B0]">
            <p><strong>Document:</strong> {inspectResume?.file_name}</p>
            <p><strong>Candidate:</strong> {inspectResume?.profiles?.email || 'User'}</p>
            <p><strong>Storage Path:</strong> <code className="font-mono text-[11px]">{inspectResume?.storage_path}</code></p>
          </div>
        </div>
      </Modal>
    </div>
  );
};
