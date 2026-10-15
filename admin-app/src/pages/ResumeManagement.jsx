import React, { useState, useEffect, useCallback } from 'react';
import { FileText, Download, ExternalLink, ShieldAlert, Lock } from 'lucide-react';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { FilterBar } from '../components/common/FilterBar';
import { Modal } from '../components/common/Modal';
import { Badge } from '../components/common/Badge';

export const ResumeManagement = () => {
  const [resumes, setResumes] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Signed URL Inspection Modal
  const [inspectResume, setInspectResume] = useState(null);
  const [signedUrlData, setSignedUrlData] = useState(null);
  const [isGeneratingUrl, setIsGeneratingUrl] = useState(false);

  const fetchResumes = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getResumes({
        page: pagination.page,
        limit: pagination.limit,
        search,
      });
      setResumes(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 });
    } catch (err) {
      console.error('[ResumeManagement] Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, search]);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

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
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white truncate max-w-xs" title={row.file_name}>
              {row.file_name}
            </p>
            <p className="text-[11px] text-slate-500 font-mono">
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
          <span className="font-medium text-slate-800 dark:text-slate-200">
            {row.profiles?.email || 'Registered User'}
          </span>
          <p className="text-[11px] text-slate-400">
            {row.profiles?.full_name || 'No name provided'}
          </p>
        </div>
      ),
    },
    {
      header: 'Private Storage Path',
      accessor: 'storage_path',
      render: (row) => (
        <span className="font-mono text-[11px] text-slate-500 truncate max-w-xs block" title={row.storage_path}>
          {row.storage_path}
        </span>
      ),
    },
    {
      header: 'Uploaded Date',
      accessor: 'created_at',
      render: (row) => (
        <span className="font-mono text-xs text-slate-500">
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
          className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors"
          title="Inspect with Short-Lived Signed URL"
        >
          <Lock className="w-3.5 h-3.5 text-blue-500" />
          <span>Signed Access</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          Resume Document Repository
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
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
              className="py-1.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Document (60s Token)</span>
            </a>
          ) : (
            <button
              onClick={() => setInspectResume(null)}
              className="py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50"
            >
              Close
            </button>
          )
        }
      >
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 text-xs flex items-start gap-2">
            <Lock className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Security Authorization Active</p>
              <p className="mt-0.5 text-blue-700 dark:text-blue-400">
                A single-use, 60-second authenticated signed URL has been minted and an audit entry recorded.
              </p>
            </div>
          </div>

          <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-400">
            <p><strong>Document:</strong> {inspectResume?.file_name}</p>
            <p><strong>Candidate:</strong> {inspectResume?.profiles?.email || 'User'}</p>
            <p><strong>Storage Path:</strong> <code className="font-mono text-[11px]">{inspectResume?.storage_path}</code></p>
          </div>
        </div>
      </Modal>
    </div>
  );
};
