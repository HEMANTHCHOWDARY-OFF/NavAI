import React from 'react';
import { CreditCard, CheckCircle2, AlertCircle, HelpCircle, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ADMIN_CACHE_POLICIES, adminQueryKeys } from '../lib/queryClient';
import { useAdminUiStore } from '../stores/adminUiStore';

export const PaymentsTransactions = () => {
  const { user } = useAdminAuth();
  const page = useAdminUiStore((s) => s.payments.page);
  const limit = useAdminUiStore((s) => s.payments.limit);
  const setPageFilter = useAdminUiStore((s) => s.setPageFilter);

  const { data: queryData, isLoading } = useQuery({
    queryKey: adminQueryKeys.payments(user?.id, { page, limit }),
    queryFn: () => adminApi.getPayments({ page, limit }),
    enabled: Boolean(user?.id),
    staleTime: ADMIN_CACHE_POLICIES.CRITICAL.staleTime,
    gcTime: ADMIN_CACHE_POLICIES.CRITICAL.gcTime,
    refetchOnWindowFocus: ADMIN_CACHE_POLICIES.CRITICAL.refetchOnWindowFocus,
  });

  const transactions = queryData?.data || [];
  const gatewayStatus = queryData?.gatewayStatus || null;
  const pagination = queryData?.pagination || { page, limit, total: 0, totalPages: 1 };
  const setPagination = (updater) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater;
    setPageFilter('payments', { page: next.page || 1, limit: next.limit || 15 });
  };

  const columns = [
    {
      header: 'Transaction ID',
      accessor: 'id',
      render: (row) => <span className="font-mono text-xs">{row.id?.substring(0, 8)}...</span>,
    },
    {
      header: 'User Account',
      accessor: 'profiles',
      render: (row) => (
        <span className="font-medium text-[#171615] dark:text-[#F5F3F0]">
          {row.profiles?.email || 'Candidate'}
        </span>
      ),
    },
    {
      header: 'Type & Feature',
      accessor: 'transaction_type',
      render: (row) => (
        <span className="font-mono text-xs text-[#2F6B4F] dark:text-[#FF7028] font-medium">
          {row.transaction_type} ({row.feature || 'SYSTEM'})
        </span>
      ),
    },
    {
      header: 'Credits Delta',
      accessor: 'credits',
      render: (row) => (
        <span className={`font-mono text-xs font-bold ${row.credits >= 0 ? 'text-emerald-600' : 'text-[#66615C] dark:text-[#B2ADA7]'}`}>
          {row.credits > 0 ? `+${row.credits}` : row.credits} cr
        </span>
      ),
    },
    {
      header: 'Balance After',
      accessor: 'balance_after',
      render: (row) => <span className="font-mono text-xs text-[#171615] dark:text-[#F5F3F0]">{row.balance_after} cr</span>,
    },
    {
      header: 'Timestamp',
      accessor: 'created_at',
      render: (row) => (
        <span className="font-mono text-xs text-[#66615C] dark:text-[#B2ADA7]">
          {new Date(row.created_at).toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#171615] dark:text-[#F5F3F0] tracking-tight">
          Payments & Subscription Ledger
        </h2>
        <p className="text-xs text-[#66615C] dark:text-[#B2ADA7]">
          Monitors internal credit allocations, plan purchases, and merchant gateway connectivity.
        </p>
      </div>

      {/* Integration-Ready Gateway Banner */}
      <div className="p-5 rounded-xl bg-[#111111] text-white border border-white/10 shadow-md relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D8E8DC]/70 dark:bg-[#FF7028]/20 border border-[#2F6B4F]/30 dark:border-[#FF7028]/30 flex items-center justify-center text-[#2F6B4F] dark:text-[#FFD078] flex-shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">Payment Gateway Status: Integration-Ready</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Ready for Stripe / Razorpay
                </span>
              </div>
              <p className="text-xs text-[#858079] dark:text-[#79736D] mt-1 max-w-2xl leading-relaxed">
                NavAI uses an internal database-authoritative credit ledger (`user_subscriptions` and `credit_transactions`).
                No external third-party merchant processor (Stripe or Razorpay webhook) is bound in this environment.
                No fake revenue, fake cards, or fabricated transactions are generated.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Internal Credit Purchase Ledger */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F5F3F0]">
            Plan Purchases & Credit Grants
          </h3>
          <span className="text-xs font-mono text-[#66615C] dark:text-[#B2ADA7]">
            {pagination.total} transaction records
          </span>
        </div>

        <DataTable
          columns={columns}
          data={transactions}
          isLoading={isLoading}
          emptyTitle="No external payment transactions"
          emptyDescription="Plan purchases and merchant transactions will appear here once an external payment gateway is connected."
          pagination={pagination}
          onPageChange={(newPage) => setPagination((p) => ({ ...p, page: newPage }))}
        />
      </div>
    </div>
  );
};
