import React, { useState, useEffect } from 'react';
import { useCredits } from '../contexts/CreditContext';
import { useAuth } from '../contexts/AuthContext';
import { FREE_BASE_CREDITS, PAID_BASE_CREDITS } from '../config/creditConfig';
import { creditService } from '../services/creditService';

export const AdminCreditInspectorModal = () => {
  const { user } = useAuth();
  const {
    creditData,
    planType,
    subscriptionStatus,
    credits,
    creditLimit,
    nextResetAt,
    subscriptionExpiresAt,
    totalCreditsConsumed,
    formatTimeRemaining,
    refreshCredits,
    fetchLedger,
    ledger,
    isAdminInspectorOpen,
    setIsAdminInspectorOpen,
  } = useCredits();

  const [isLoadingLedger, setIsLoadingLedger] = useState(false);

  useEffect(() => {
    if (isAdminInspectorOpen && user?.id) {
      setIsLoadingLedger(true);
      fetchLedger(50).finally(() => setIsLoadingLedger(false));
    }
  }, [isAdminInspectorOpen, user?.id]);

  if (!isAdminInspectorOpen) return null;

  // Developer Simulation Helpers for quick verification
  const handleSimulateReset = async () => {
    if (!user?.id) return;
    const key = `navai_server_credits_state_${user.id}`;
    const raw = localStorage.getItem(key);
    if (raw) {
      const state = JSON.parse(raw);
      // Wind clock back to force reset
      state.next_credit_reset_at = new Date(Date.now() - 1000).toISOString();
      localStorage.setItem(key, JSON.stringify(state));
      await refreshCredits();
      await fetchLedger(50);
    }
  };

  const handleSimulateExpiration = async () => {
    if (!user?.id) return;
    const key = `navai_server_credits_state_${user.id}`;
    const raw = localStorage.getItem(key);
    if (raw) {
      const state = JSON.parse(raw);
      // Wind expiration back to past
      state.subscription_expires_at = new Date(Date.now() - 1000).toISOString();
      localStorage.setItem(key, JSON.stringify(state));
      await refreshCredits();
      await fetchLedger(50);
    }
  };

  const handleSetZeroCredits = async () => {
    if (!user?.id) return;
    const key = `navai_server_credits_state_${user.id}`;
    const raw = localStorage.getItem(key);
    if (raw) {
      const state = JSON.parse(raw);
      state.credits_remaining = 0;
      localStorage.setItem(key, JSON.stringify(state));
      await refreshCredits();
      await fetchLedger(50);
    }
  };

  const handleGrantCredits = async (amount) => {
    if (!user?.id) return;
    const key = `navai_server_credits_state_${user.id}`;
    const raw = localStorage.getItem(key);
    if (raw) {
      const state = JSON.parse(raw);
      state.credits_remaining = Math.min(state.credit_limit, state.credits_remaining + amount);
      localStorage.setItem(key, JSON.stringify(state));
      await refreshCredits();
      await fetchLedger(50);
    }
  };

  const handleResetTo100 = async () => {
    if (!user?.id) return;
    creditService.resetCreditsToFree(user.id);
    await refreshCredits();
    await fetchLedger(50);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#17221B]/70 backdrop-blur-md">
      <div 
        className="bg-[#FFFFFF] border border-[#DDE3DD] rounded-3xl max-w-4xl w-full p-5 sm:p-8 shadow-[0_24px_70px_rgba(23,34,27,0.2)] max-h-[92vh] max-h-[92dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-5 border-b border-[#DDE3DD]">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#17221B] text-emerald-400 flex items-center justify-center font-mono font-bold text-sm shadow-sm">
              &lt;/&gt;
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-[#17221B] tracking-tight">
                  Developer & Admin Credit State Inspector
                </h3>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-300">
                  CTRL+SHIFT+C
                </span>
              </div>
              <p className="text-xs text-[#667168]">
                Real-time server-side state, atomic balance tracking, and immutable usage ledger.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsAdminInspectorOpen(false)}
            className="w-8 h-8 rounded-full bg-[#F7F8F3] hover:bg-[#D8E8DC] text-[#667168] hover:text-[#17221B] flex items-center justify-center transition-colors text-sm"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto py-5 space-y-6 flex-1 pr-2 no-scrollbar">
          
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl p-4">
              <span className="text-[11px] font-mono text-[#667168] block mb-1">PLAN TIER</span>
              <span className="text-base font-bold font-mono text-[#17221B] block">
                {planType}
              </span>
              <span className="text-[10px] font-mono text-[#2F6B4F] uppercase font-semibold">
                Status: {subscriptionStatus}
              </span>
            </div>

            <div className="bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl p-4">
              <span className="text-[11px] font-mono text-[#667168] block mb-1">CREDITS REMAINING</span>
              <span className="text-xl font-bold font-mono text-[#2F6B4F] block">
                {credits} <span className="text-xs text-[#667168]">/ {creditLimit}</span>
              </span>
              <span className="text-[10px] text-[#667168]">
                Lifetime: {totalCreditsConsumed} consumed
              </span>
            </div>

            <div className="bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl p-4">
              <span className="text-[11px] font-mono text-[#667168] block mb-1">NEXT CREDIT RESET</span>
              <span className="text-xs font-bold font-mono text-[#17221B] block truncate" title={nextResetAt}>
                {formatTimeRemaining(nextResetAt)}
              </span>
              <span className="text-[10px] text-[#667168] block truncate">
                {nextResetAt ? new Date(nextResetAt).toLocaleTimeString() : 'N/A'}
              </span>
            </div>

            <div className="bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl p-4">
              <span className="text-[11px] font-mono text-[#667168] block mb-1">PLAN EXPIRES</span>
              <span className="text-xs font-bold font-mono text-[#17221B] block truncate" title={subscriptionExpiresAt}>
                {subscriptionExpiresAt ? formatTimeRemaining(subscriptionExpiresAt) : 'Ongoing (Free)'}
              </span>
              <span className="text-[10px] text-[#667168] block truncate">
                {subscriptionExpiresAt ? new Date(subscriptionExpiresAt).toLocaleDateString() : 'Never'}
              </span>
            </div>
          </div>

          {/* User Context */}
          <div className="bg-[#D8E8DC]/30 border border-[#2F6B4F]/20 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
            <div>
              <span className="font-semibold text-[#17221B]">Target User: </span>
              <span className="font-mono text-[#2F6B4F]">{user?.email || 'Guest'}</span>
              <span className="text-[#667168] ml-2">ID: {user?.id}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  refreshCredits();
                  fetchLedger(50);
                }}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#DDE3DD] text-[11px] font-medium hover:bg-[#D8E8DC] transition-colors"
              >
                ↻ Sync Server
              </button>
            </div>
          </div>

          {/* Developer Testing Controls */}
          <div className="bg-[#17221B] text-white rounded-2xl p-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-bold block mb-2">
              ⚡ Edge-Case Testing & Verification Controls
            </span>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                onClick={handleSimulateReset}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-white font-mono transition-colors"
              >
                Simulate Reset Due
              </button>
              <button
                onClick={handleSimulateExpiration}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-white font-mono transition-colors"
              >
                Simulate Paid Expiration
              </button>
              <button
                onClick={handleSetZeroCredits}
                className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 font-mono transition-colors"
              >
                Set Balance to 0
              </button>
              <button
                onClick={() => handleGrantCredits(50)}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 font-mono transition-colors"
              >
                +50 Credits
              </button>
              <button
                onClick={handleResetTo100}
                className="px-3 py-1.5 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-300 font-mono transition-colors"
              >
                Reset to 100 (Free Base)
              </button>
            </div>
          </div>

          {/* Transaction Ledger Table */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-[#17221B] tracking-tight">
                Credit Transaction Ledger (Audit History)
              </h4>
              <span className="text-[11px] font-mono text-[#667168]">
                {ledger.length} entries recorded
              </span>
            </div>

            <div className="border border-[#DDE3DD] rounded-2xl overflow-hidden bg-[#FFFFFF]">
              <div className="max-h-60 overflow-x-auto overflow-y-auto">
                <table className="w-full min-w-[480px] text-left text-xs">
                  <thead className="bg-[#F7F8F3] text-[#667168] font-mono text-[10px] uppercase border-b border-[#DDE3DD] sticky top-0">
                    <tr>
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Feature</th>
                      <th className="py-2.5 px-3 text-right">Delta</th>
                      <th className="py-2.5 px-3 text-right">Before → After</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDE3DD]">
                    {ledger.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-[#667168] italic font-mono text-xs">
                          {isLoadingLedger ? 'Loading ledger...' : 'No credit transactions found yet.'}
                        </td>
                      </tr>
                    ) : (
                      ledger.map((tx) => {
                        const isDeduction = tx.credits < 0;
                        return (
                          <tr key={tx.id} className="hover:bg-[#F7F8F3]/60 transition-colors">
                            <td className="py-2 px-3 font-mono text-[11px] text-[#667168]">
                              {new Date(tx.created_at).toLocaleString([], {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                                second: '2-digit',
                              })}
                            </td>
                            <td className="py-2 px-3">
                              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                                tx.transaction_type === 'FEATURE_USAGE'
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                  : tx.transaction_type === 'PERIOD_RESET'
                                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                  : tx.transaction_type === 'PLAN_PURCHASE'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-zinc-100 text-zinc-700'
                              }`}>
                                {tx.transaction_type}
                              </span>
                            </td>
                            <td className="py-2 px-3 font-mono text-[11px] text-[#17221B]">
                              {tx.feature || 'SYSTEM'}
                            </td>
                            <td className={`py-2 px-3 text-right font-mono font-bold text-[11px] ${
                              isDeduction ? 'text-rose-600' : 'text-emerald-600'
                            }`}>
                              {isDeduction ? tx.credits : `+${tx.credits}`}
                            </td>
                            <td className="py-2 px-3 text-right font-mono text-[11px] text-[#667168]">
                              {tx.balance_before} → <strong className="text-[#17221B]">{tx.balance_after}</strong>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#DDE3DD] flex justify-between items-center text-xs">
          <span className="text-[#667168] font-mono text-[11px]">
            Server Source of Truth: PostgreSQL RLS + Row Lock FOR UPDATE
          </span>
          <button
            onClick={() => setIsAdminInspectorOpen(false)}
            className="py-2 px-4 rounded-xl text-xs font-semibold text-[#17221B] bg-[#F7F8F3] hover:bg-[#D8E8DC] border border-[#DDE3DD] transition-all"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminCreditInspectorModal;
