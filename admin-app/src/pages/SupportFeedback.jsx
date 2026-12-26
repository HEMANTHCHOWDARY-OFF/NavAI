import React, { useState } from 'react';
import { LifeBuoy, RefreshCw, Search, MessageSquare, AlertCircle } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { Modal } from '../components/common/Modal';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ADMIN_CACHE_POLICIES, adminQueryKeys } from '../lib/queryClient';
import { useAdminUiStore } from '../stores/adminUiStore';

export const SupportFeedback = () => {
  const { user } = useAdminAuth();
  const qc = useQueryClient();

  const statusFilter = useAdminUiStore((s) => s.support.statusFilter);
  const typeFilter = useAdminUiStore((s) => s.support.typeFilter);
  const searchQuery = useAdminUiStore((s) => s.support.searchQuery);
  const setPageFilter = useAdminUiStore((s) => s.setPageFilter);

  const setStatusFilter = (val) => setPageFilter('support', { statusFilter: val });
  const setTypeFilter = (val) => setPageFilter('support', { typeFilter: val });
  const setSearchQuery = (val) => setPageFilter('support', { searchQuery: val });

  // Selected ticket modal state
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [editStatus, setEditStatus] = useState('open');
  const [editNotes, setEditNotes] = useState('');

  const {
    data: supportRes,
    isLoading,
    refetch: fetchSupport,
  } = useQuery({
    queryKey: adminQueryKeys.support(user?.id, {
      status: statusFilter,
      type: typeFilter,
      search: searchQuery,
    }),
    queryFn: () =>
      adminApi.getSupport({
        status: statusFilter,
        type: typeFilter,
        search: searchQuery,
      }),
    enabled: Boolean(user?.id),
    staleTime: ADMIN_CACHE_POLICIES.OPERATIONAL.staleTime,
    gcTime: ADMIN_CACHE_POLICIES.OPERATIONAL.gcTime,
  });

  const tickets = supportRes?.data || [];
  const deskStatus = supportRes?.supportDeskStatus || null;

  const updateTicketMutation = useMutation({
    mutationFn: ({ id, payload }) => adminApi.updateSupportTicket(id, payload),
    onSuccess: () => {
      setSelectedTicket(null);
      qc.invalidateQueries({ queryKey: ['admin', user?.id, 'support'] });
    },
    onError: (err) => {
      console.error('[SupportFeedback] Update error:', err);
    },
  });

  const isSaving = updateTicketMutation.isPending;

  const openTicketModal = (ticket) => {
    setSelectedTicket(ticket);
    setEditStatus(ticket.status || 'open');
    setEditNotes(ticket.admin_notes || '');
  };

  const handleSaveTicket = () => {
    if (!selectedTicket) return;
    updateTicketMutation.mutate({
      id: selectedTicket.id,
      payload: { status: editStatus, admin_notes: editNotes },
    });
  };

  const statusBadgeClass = (status) => {
    switch ((status || 'open').toLowerCase()) {
      case 'resolved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40';
      case 'in_progress':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/40';
      case 'closed':
        return 'bg-stone-100 text-stone-600 border-stone-200 dark:bg-white/10 dark:text-stone-400 dark:border-white/10';
      default:
        return 'bg-[#D8E8DC]/60 text-[#2F6B4F] border-[#2F6B4F]/20 dark:bg-[#F0584D]/15 dark:text-[#F47167] dark:border-[#F0584D]/30';
    }
  };

  const priorityBadgeClass = (priority) => {
    switch ((priority || 'medium').toLowerCase()) {
      case 'high':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/40';
      case 'low':
        return 'bg-stone-100 text-stone-600 border-stone-200 dark:bg-white/5 dark:text-stone-400 dark:border-white/10';
      default:
        return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/40';
    }
  };

  const columns = [
    {
      header: 'Ticket',
      accessor: 'id',
      render: (row) => (
        <div className="space-y-0.5">
          <span className="font-mono text-xs font-bold text-[#2F6B4F] dark:text-[#F47167] block">
            {row.id}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#F2F0ED] dark:bg-white/5 text-[#66615C] dark:text-[#B5B3B0]">
            {row.type === 'feedback' ? (
              <MessageSquare className="w-2.5 h-2.5" />
            ) : (
              <AlertCircle className="w-2.5 h-2.5" />
            )}
            {row.type === 'feedback' ? 'Feedback' : 'Ticket'}
          </span>
        </div>
      ),
    },
    {
      header: 'User',
      accessor: 'user_email',
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="text-xs font-semibold text-[#171615] dark:text-[#F0EEEC]">
            {row.user_name || 'NavAI User'}
          </div>
          <div className="text-[11px] text-[#66615C] dark:text-[#B5B3B0] truncate max-w-[180px]">
            {row.user_email || row.user_id || '—'}
          </div>
        </div>
      ),
    },
    {
      header: 'Subject & Problem',
      accessor: 'subject',
      render: (row) => (
        <div className="max-w-xs space-y-0.5">
          <div className="text-xs font-semibold text-[#171615] dark:text-[#F0EEEC] truncate">
            {row.subject}
          </div>
          <div className="text-[11px] text-[#66615C] dark:text-[#B5B3B0] line-clamp-2">
            {row.description}
          </div>
        </div>
      ),
    },
    {
      header: 'Category',
      accessor: 'category',
      render: (row) => (
        <span className="text-xs text-[#171615] dark:text-[#E5E3E1] whitespace-nowrap">
          {row.category || 'General'}
        </span>
      ),
    },
    {
      header: 'Priority',
      accessor: 'priority',
      render: (row) => (
        <span
          className={`text-[10px] font-mono uppercase font-semibold px-2 py-0.5 rounded-full border ${priorityBadgeClass(
            row.priority
          )}`}
        >
          {row.priority || 'medium'}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => (
        <span
          className={`text-[10px] font-mono uppercase font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap ${statusBadgeClass(
            row.status
          )}`}
        >
          {(row.status || 'open').replace('_', ' ')}
        </span>
      ),
    },
    {
      header: 'Submitted',
      accessor: 'created_at',
      render: (row) => (
        <span className="text-[11px] font-mono text-[#66615C] dark:text-[#B5B3B0] whitespace-nowrap">
          {row.created_at ? new Date(row.created_at).toLocaleDateString() : '—'}
        </span>
      ),
    },
    {
      header: 'Action',
      accessor: 'actions',
      render: (row) => (
        <button
          type="button"
          onClick={() => openTicketModal(row)}
          className="px-3 py-1.5 rounded-lg bg-[#F2F0ED] dark:bg-white/10 hover:bg-[#D8E8DC] dark:hover:bg-[#F0584D]/20 text-xs font-semibold text-[#171615] dark:text-[#F0EEEC] transition-colors whitespace-nowrap"
        >
          Inspect / Reply
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#171615] dark:text-[#F0EEEC] tracking-tight">
            Support Desk & User Feedback
          </h2>
          <p className="text-xs text-[#66615C] dark:text-[#B5B3B0]">
            Candidate technical assistance inquiries, bug submissions, and customer service requests.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchSupport}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 text-xs font-semibold text-[#171615] dark:text-[#F0EEEC] hover:bg-[#F7F8F3] dark:hover:bg-white/5 self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Status Card */}
      <div className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#D8E8DC]/60 dark:bg-[#17171A] text-[#2F6B4F] dark:text-[#F0584D] flex items-center justify-center flex-shrink-0">
            <LifeBuoy className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[#171615] dark:text-[#F0EEEC] flex flex-wrap items-center gap-2">
              <span>Support Desk Queue</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-[#D8E8DC]/60 dark:bg-[#F0584D]/15 text-[#2F6B4F] dark:text-[#F47167]">
                {deskStatus?.openCount ?? 0} Open / {deskStatus?.totalCount ?? tickets.length} Total
              </span>
            </h3>
            <p className="text-xs text-[#66615C] dark:text-[#B5B3B0] max-w-2xl leading-relaxed">
              {deskStatus?.message ||
                'Tickets and feedback submitted from the User Portal appear here automatically.'}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[#8C968E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ticket ID, user, subject, or problem..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#171615] dark:text-[#F0EEEC] focus:outline-none"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#171615] dark:text-[#F0EEEC]"
        >
          <option value="all">All Types</option>
          <option value="ticket">Tickets Only</option>
          <option value="feedback">Feedback Only</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#171615] dark:text-[#F0EEEC]"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={tickets}
        isLoading={isLoading}
        emptyTitle="No support tickets or feedback yet"
        emptyDescription="Submissions from the User Portal Support & Feedback section will appear here."
      />

      {/* Ticket Inspection & Response Modal */}
      {selectedTicket && (
        <Modal
          isOpen={!!selectedTicket}
          onClose={() => setSelectedTicket(null)}
          title={`Ticket ${selectedTicket.id}`}
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10">
              <div>
                <span className="text-[10px] font-mono uppercase text-[#66615C] block">User</span>
                <span className="font-semibold text-[#171615] dark:text-[#F0EEEC]">
                  {selectedTicket.user_name || 'NavAI User'}
                </span>
                <span className="text-[11px] text-[#66615C] block">
                  {selectedTicket.user_email}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-[#66615C] block">Details</span>
                <span className="font-semibold text-[#171615] dark:text-[#F0EEEC] capitalize">
                  {selectedTicket.type} &bull; {selectedTicket.category}
                </span>
                <span className="text-[11px] text-[#66615C] block capitalize">
                  Priority: {selectedTicket.priority || 'medium'}
                </span>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase text-[#66615C] block mb-1">Subject</span>
              <p className="text-sm font-bold text-[#171615] dark:text-[#F0EEEC]">
                {selectedTicket.subject}
              </p>
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase text-[#66615C] block mb-1">
                Problem / Feedback Description
              </span>
              <div className="p-3.5 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-[#171615] dark:text-[#F0EEEC] whitespace-pre-wrap leading-relaxed">
                {selectedTicket.description}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-2 border-t border-[#DDE3DD] dark:border-white/10">
              <div>
                <label className="text-[10px] font-mono uppercase text-[#66615C] block mb-1">
                  Ticket Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#171615] dark:text-[#F0EEEC]"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-[#66615C] block mb-1">
                  Admin Response / Resolution Notes
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Write a response or resolution note (visible to the user in My Tickets)..."
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#171615] dark:text-[#F0EEEC]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="px-4 py-2 rounded-xl border border-[#DDE3DD] dark:border-white/10 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveTicket}
                disabled={isSaving}
                className="px-5 py-2 rounded-xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] text-white text-xs font-semibold disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save Update'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
