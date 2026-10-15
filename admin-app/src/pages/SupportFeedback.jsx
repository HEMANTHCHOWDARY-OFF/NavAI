import React, { useState, useEffect, useCallback } from 'react';
import { LifeBuoy, Inbox, MessageSquare, ExternalLink, ShieldCheck } from 'lucide-react';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { EmptyState } from '../components/common/EmptyState';

export const SupportFeedback = () => {
  const [tickets, setTickets] = useState([]);
  const [deskStatus, setDeskStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSupport = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getSupport();
      setTickets(res.data || []);
      setDeskStatus(res.supportDeskStatus);
    } catch (err) {
      console.error('[SupportFeedback] Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSupport();
  }, [fetchSupport]);

  const columns = [
    {
      header: 'Ticket ID',
      accessor: 'id',
      render: (row) => <span className="font-mono text-xs">{row.id}</span>,
    },
    {
      header: 'User Reference',
      accessor: 'user_id',
    },
    {
      header: 'Category',
      accessor: 'category',
    },
    {
      header: 'Status',
      accessor: 'status',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          Support Desk & User Feedback
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Candidate technical assistance inquiries, bug submissions, and customer service requests.
        </p>
      </div>

      {/* Integration-Ready Status Card */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0">
            <LifeBuoy className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Support Desk Architecture: Integration-Ready</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Queue Active
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              {deskStatus?.message ||
                'No external support ticketing provider (e.g. Zendesk, Crisp, Intercom, or dedicated PostgreSQL feedback table) is currently bound. Inquiries submitted through platform contact endpoints will populate here automatically once configured.'}
            </p>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={tickets}
        isLoading={isLoading}
        emptyTitle="No open support tickets"
        emptyDescription="All candidate inquiries have been resolved or awaiting new ticket submissions."
      />
    </div>
  );
};
