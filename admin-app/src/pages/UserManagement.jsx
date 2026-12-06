import React, { useState } from 'react';
import {
  Users,
  Search,
  Eye,
  Ban,
  CheckCircle,
  AlertTriangle,
  FileText,
  CreditCard,
  Briefcase,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { FilterBar } from '../components/common/FilterBar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ADMIN_CACHE_POLICIES, adminQueryKeys } from '../lib/queryClient';
import { useAdminUiStore } from '../stores/adminUiStore';

export const UserManagement = () => {
  const { user, hasPermission } = useAdminAuth();
  const qc = useQueryClient();

  const page = useAdminUiStore((s) => s.users.page);
  const limit = useAdminUiStore((s) => s.users.limit);
  const search = useAdminUiStore((s) => s.users.search);
  const statusFilter = useAdminUiStore((s) => s.users.statusFilter);
  const setPageFilter = useAdminUiStore((s) => s.setPageFilter);

  const setSearch = (val) => setPageFilter('users', { search: val, page: 1 });
  const setStatusFilter = (val) => setPageFilter('users', { statusFilter: val, page: 1 });

  // Selected User Modal State
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Suspend Modal State
  const [suspendTarget, setSuspendTarget] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');

  // Reactivate Confirmation State
  const [reactivateTarget, setReactivateTarget] = useState(null);

  const { data: usersRes, isLoading } = useQuery({
    queryKey: adminQueryKeys.users(user?.id, { page, limit, search, status: statusFilter }),
    queryFn: () => adminApi.getUsers({ page, limit, search, status: statusFilter }),
    enabled: Boolean(user?.id),
    staleTime: ADMIN_CACHE_POLICIES.OPERATIONAL.staleTime,
    gcTime: ADMIN_CACHE_POLICIES.OPERATIONAL.gcTime,
  });

  const users = usersRes?.data || [];
  const pagination = usersRes?.pagination || { page, limit, total: 0, totalPages: 1 };
  const setPagination = (updater) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater;
    setPageFilter('users', { page: next.page || 1, limit: next.limit || 15 });
  };

  const { data: selectedUser = null, isLoading: isLoadingDetail } = useQuery({
    queryKey: adminQueryKeys.userDetail(user?.id, selectedUserId),
    queryFn: async () => {
      const res = await adminApi.getUserDetail(selectedUserId);
      return res.data;
    },
    enabled: Boolean(user?.id && isDetailOpen && selectedUserId),
    staleTime: ADMIN_CACHE_POLICIES.OPERATIONAL.staleTime,
  });

  const handleOpenDetail = (targetUser) => {
    setSelectedUserId(targetUser.id);
    setIsDetailOpen(true);
  };

  const suspendMutation = useMutation({
    mutationFn: ({ targetId, reason }) => adminApi.suspendUser(targetId, reason),
    onSuccess: (_, { targetId }) => {
      setSuspendTarget(null);
      setSuspendReason('');
      qc.invalidateQueries({ queryKey: ['admin', user?.id, 'users'] });
      qc.invalidateQueries({ queryKey: adminQueryKeys.userDetail(user?.id, targetId) });
      qc.invalidateQueries({ queryKey: ['admin', user?.id, 'dashboard'] });
    },
    onError: (err) => {
      alert(`Suspend failed: ${err.message}`);
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: (targetId) => adminApi.reactivateUser(targetId),
    onSuccess: (_, targetId) => {
      setReactivateTarget(null);
      qc.invalidateQueries({ queryKey: ['admin', user?.id, 'users'] });
      qc.invalidateQueries({ queryKey: adminQueryKeys.userDetail(user?.id, targetId) });
      qc.invalidateQueries({ queryKey: ['admin', user?.id, 'dashboard'] });
    },
    onError: (err) => {
      alert(`Reactivation failed: ${err.message}`);
    },
  });

  const isSubmittingSuspend = suspendMutation.isPending;
  const isSubmittingReactivate = reactivateMutation.isPending;

  const handleConfirmSuspend = () => {
    if (!suspendTarget) return;
    suspendMutation.mutate({ targetId: suspendTarget.id, reason: suspendReason });
  };

  const handleConfirmReactivate = () => {
    if (!reactivateTarget) return;
    reactivateMutation.mutate(reactivateTarget.id);
  };

  const columns = [
    {
      header: 'User Identity',
      accessor: 'email',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#171615] dark:text-[#F5F3F0] truncate max-w-xs" title={row.email}>
            {row.email || 'No email registered'}
          </p>
          <p className="text-[11px] text-[#66615C] dark:text-[#B2ADA7] truncate">
            {row.full_name || 'No full name provided'} · ID: <span className="font-mono">{row.id?.substring(0, 8)}</span>
          </p>
        </div>
      ),
    },
    {
      header: 'Target Career Role',
      accessor: 'target_role',
      render: (row) => (
        <div>
          <p className="text-xs font-medium text-[#171615] dark:text-[#F5F3F0]">
            {row.target_role || row.role || 'Job Seeker'}
          </p>
          <p className="text-[10px] text-[#858079] dark:text-[#79736D]">
            {row.experience_level || 'General'} · {row.career_stage || 'Not specified'}
          </p>
        </div>
      ),
    },
    {
      header: 'Plan & Balance',
      accessor: 'plan_type',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Badge variant="default" className="text-[10px]">
            {row.plan_type || 'FREE'}
          </Badge>
          <span className="text-xs font-mono font-medium text-[#171615] dark:text-[#F5F3F0]">
            {row.credits_remaining ?? 100} cr
          </span>
        </div>
      ),
    },
    {
      header: 'Account Status',
      accessor: 'account_status',
      render: (row) => (
        <Badge variant={row.account_status === 'suspended' ? 'suspended' : 'active'}>
          {row.account_status === 'suspended' ? 'Suspended' : 'Active'}
        </Badge>
      ),
    },
    {
      header: 'Registered At',
      accessor: 'created_at',
      render: (row) => (
        <span className="text-xs font-mono text-[#66615C] dark:text-[#B2ADA7]">
          {new Date(row.created_at).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => handleOpenDetail(row)}
            className="p-1.5 rounded-lg border border-[#DDE3DD] dark:border-white/10 text-[#66615C] dark:text-[#B2ADA7] hover:text-[#2F6B4F] dark:hover:text-[#FF7028] hover:bg-[#FAF9F7] dark:hover:bg-[#171514] transition-colors"
            title="Inspect User Record"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>

          {hasPermission('users.suspend') && (
            row.account_status === 'suspended' ? (
              <button
                onClick={() => setReactivateTarget(row)}
                className="p-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800/60 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
                title="Reactivate User Account"
              >
                <CheckCircle className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => {
                  setSuspendTarget(row);
                  setSuspendReason('');
                }}
                className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-800/60 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                title="Suspend User Account"
              >
                <Ban className="w-3.5 h-3.5" />
              </button>
            )
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-[#171615] dark:text-[#F5F3F0] tracking-tight">
          User Management & Security
        </h2>
        <p className="text-xs text-[#66615C] dark:text-[#B2ADA7]">
          Search registered platform candidates, inspect profiles, monitor ledger allocations, and enforce access controls.
        </p>
      </div>

      <FilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPagination((p) => ({ ...p, page: 1 }));
        }}
        searchPlaceholder="Search candidates by email or full name..."
        filters={[
          {
            key: 'status',
            options: [
              { label: 'All Account Statuses', value: 'all' },
              { label: 'Active Only', value: 'active' },
              { label: 'Suspended Only', value: 'suspended' },
            ],
          },
        ]}
        activeFilters={{ status: statusFilter }}
        onFilterChange={(_k, val) => {
          setStatusFilter(val);
          setPagination((p) => ({ ...p, page: 1 }));
        }}
        onRefresh={fetchUsers}
        isLoading={isLoading}
      />

      <DataTable
        columns={columns}
        data={users}
        isLoading={isLoading}
        emptyTitle="No platform candidates found"
        emptyDescription="No users match the search terms or filter criteria."
        pagination={pagination}
        onPageChange={(newPage) => setPagination((p) => ({ ...p, page: newPage }))}
      />

      {/* User Detail Modal */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title="Candidate Profile & Telemetry Dossier"
        maxWidth="max-w-2xl"
      >
        {isLoadingDetail ? (
          <div className="py-12 flex justify-center">
            <div className="w-8 h-8 border-2 border-[#2F6B4F] dark:border-[#FF7028] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : selectedUser ? (
          <div className="space-y-5">
            {/* Top Identity Card */}
            <div className="p-4 rounded-xl bg-[#FAF9F7] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10/60 flex items-start justify-between">
              <div>
                <h4 className="text-sm font-bold text-[#171615] dark:text-[#F5F3F0]">
                  {selectedUser.profile?.full_name || 'Anonymous User'}
                </h4>
                <p className="text-xs text-[#66615C] dark:text-[#B2ADA7] font-mono mt-0.5">{selectedUser.profile?.email}</p>
                <p className="text-[11px] text-[#858079] dark:text-[#79736D] mt-1">
                  ID: <span className="font-mono text-[#66615C] dark:text-[#B2ADA7]">{selectedUser.profile?.id}</span>
                </p>
              </div>
              <Badge variant={selectedUser.profile?.account_status === 'suspended' ? 'suspended' : 'active'}>
                {selectedUser.profile?.account_status === 'suspended' ? 'Suspended' : 'Active'}
              </Badge>
            </div>

            {/* Career & Onboarding Details */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-[#DDE3DD] dark:border-white/10 bg-[#FFFFFF] dark:bg-[#111111]">
                <span className="text-[#858079] dark:text-[#79736D] block mb-1">Target Role</span>
                <span className="font-semibold text-[#171615] dark:text-[#F5F3F0]">
                  {selectedUser.profile?.target_role || 'Not specified'}
                </span>
              </div>
              <div className="p-3 rounded-lg border border-[#DDE3DD] dark:border-white/10 bg-[#FFFFFF] dark:bg-[#111111]">
                <span className="text-[#858079] dark:text-[#79736D] block mb-1">Experience Level</span>
                <span className="font-semibold text-[#171615] dark:text-[#F5F3F0]">
                  {selectedUser.profile?.experience_level || 'General'}
                </span>
              </div>
              <div className="p-3 rounded-lg border border-[#DDE3DD] dark:border-white/10 bg-[#FFFFFF] dark:bg-[#111111]">
                <span className="text-[#858079] dark:text-[#79736D] block mb-1">Subscription Plan</span>
                <span className="font-semibold text-[#171615] dark:text-[#F5F3F0] font-mono">
                  {selectedUser.subscription?.plan_type || 'FREE'}
                </span>
              </div>
              <div className="p-3 rounded-lg border border-[#DDE3DD] dark:border-white/10 bg-[#FFFFFF] dark:bg-[#111111]">
                <span className="text-[#858079] dark:text-[#79736D] block mb-1">Credit Balance</span>
                <span className="font-bold text-[#2F6B4F] dark:text-[#FF7028] font-mono">
                  {selectedUser.subscription?.credits_remaining ?? 100} credits
                </span>
              </div>
            </div>

            {/* Resumes List */}
            <div>
              <h5 className="text-xs font-semibold text-[#171615] dark:text-[#F5F3F0] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF7028]" />
                <span>Uploaded Resumes ({selectedUser.resumes?.length || 0})</span>
              </h5>
              {selectedUser.resumes?.length === 0 ? (
                <p className="text-xs text-[#858079] dark:text-[#79736D] italic">No resume records stored for this account.</p>
              ) : (
                <div className="space-y-1.5">
                  {selectedUser.resumes?.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-[#FAF9F7] dark:bg-[#171514]/40 border border-[#DDE3DD] dark:border-white/10 text-xs"
                    >
                      <span className="font-medium text-[#171615] dark:text-[#F5F3F0] truncate max-w-sm">
                        {r.file_name}
                      </span>
                      <span className="text-[11px] text-[#858079] dark:text-[#79736D] font-mono">
                        {new Date(r.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Suspend Confirmation Modal */}
      <Modal
        isOpen={!!suspendTarget}
        onClose={() => setSuspendTarget(null)}
        title="Confirm Account Suspension"
        maxWidth="max-w-md"
        footer={
          <>
            <button
              onClick={() => setSuspendTarget(null)}
              className="py-1.5 px-3 rounded-lg border border-[#DDE3DD] dark:border-white/10 text-xs text-[#66615C] dark:text-[#B2ADA7] hover:bg-[#FAF9F7] dark:hover:bg-[#171514]"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmSuspend}
              disabled={isSubmittingSuspend || !suspendReason.trim()}
              className="py-1.5 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold disabled:opacity-50"
            >
              {isSubmittingSuspend ? 'Suspending...' : 'Suspend Account'}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-[#66615C] dark:text-[#B2ADA7] leading-relaxed">
            Are you sure you want to suspend access for <span className="font-semibold text-[#171615] dark:text-[#F5F3F0] font-mono">{suspendTarget?.email}</span>?
            The user will be immediately blocked from running AI interviews, question generation, and screening workflows.
          </p>

          <div>
            <label className="block text-xs font-semibold text-[#171615] dark:text-[#F5F3F0] mb-1">
              Suspension Reason (Required for Audit Trail)
            </label>
            <textarea
              rows={3}
              value={suspendReason}
              onChange={(e) => setSuspendReason(e.target.value)}
              placeholder="e.g. Terms of Service violation, automated scraping, abusive AI prompting..."
              className="w-full p-2 text-xs rounded-lg border border-[#DDE3DD] dark:border-white/10 bg-[#FAF9F7] dark:bg-[#171514] text-[#171615] dark:text-[#F5F3F0] placeholder-[#858079] dark:placeholder-[#79736D] focus:outline-none focus:ring-1 focus:ring-rose-500"
            />
          </div>
        </div>
      </Modal>

      {/* Reactivate Confirmation Modal */}
      <Modal
        isOpen={!!reactivateTarget}
        onClose={() => setReactivateTarget(null)}
        title="Confirm Account Reactivation"
        maxWidth="max-w-md"
        footer={
          <>
            <button
              onClick={() => setReactivateTarget(null)}
              className="py-1.5 px-3 rounded-lg border border-[#DDE3DD] dark:border-white/10 text-xs text-[#66615C] dark:text-[#B2ADA7] hover:bg-[#FAF9F7] dark:hover:bg-[#171514]"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmReactivate}
              disabled={isSubmittingReactivate}
              className="py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50"
            >
              {isSubmittingReactivate ? 'Reactivating...' : 'Reactivate Account'}
            </button>
          </>
        }
      >
        <p className="text-xs text-[#66615C] dark:text-[#B2ADA7] leading-relaxed">
          Reactivate access for <span className="font-semibold text-[#171615] dark:text-[#F5F3F0] font-mono">{reactivateTarget?.email}</span>?
          This will restore their ability to sign in and interact with platform services. An audit record will be logged.
        </p>
      </Modal>
    </div>
  );
};
