import React, { useState, useRef, useEffect } from 'react';
import { useCredits } from '../contexts/CreditContext';

export const HeaderCreditPill = ({ onNavigateToPricing }) => {
  const {
    credits,
    creditLimit,
    planType,
    planDetails,
    nextResetAt,
    subscriptionExpiresAt,
    formatTimeRemaining,
    isLoading,
    isError,
    creditError,
    refreshCredits,
    setIsAdminInspectorOpen,
  } = useCredits();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isFreePlan = planType === 'FREE';
  const isBalanceReady = !isLoading && credits !== null && creditLimit !== null;
  const percentage = isBalanceReady ? Math.min(100, Math.max(0, Math.round((credits / creditLimit) * 100))) : 0;
  const nextResetCountdown = formatTimeRemaining(nextResetAt);
  const expirationCountdown = subscriptionExpiresAt ? formatTimeRemaining(subscriptionExpiresAt) : null;

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      {/* Editorial Pill Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        data-cursor="CREDITS"
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F7F8F3] dark:bg-[#1E1C1A] hover:bg-[#D8E8DC]/60 dark:hover:bg-[#26262B] border border-[#DDE3DD] dark:border-white/[0.18] transition-all text-xs group"
        title="View NavAI Credit Balance & Reset Timer"
      >
        {/* Diamond / Sparkle Icon */}
        <div className="w-4 h-4 rounded-full bg-[#D8E8DC] dark:bg-[#F0584D]/20 text-[#2F6B4F] dark:text-[#F47167] flex items-center justify-center text-[10px] font-bold group-hover:scale-110 transition-transform">
          ✦
        </div>

        {/* Balance Display */}
        <span className="font-mono font-bold text-[#17221B] dark:text-[#F0EEEC] text-[11px] tracking-tight">
          {isBalanceReady ? (
            <>
              {credits}
              <span className="text-[#667168] dark:text-[#A39B93] font-normal">/{creditLimit}</span>
            </>
          ) : isError ? (
            <span
              className="text-rose-600 dark:text-rose-400"
              title={creditError?.message || 'Failed to sync credits from server'}
            >
              Sync error
            </span>
          ) : (
            '...'
          )}
        </span>

        {/* Tier Badge */}
        <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-full font-bold ${
          planType === 'FREE'
            ? 'bg-[#E5E9E5] dark:bg-white/10 text-[#4A554E] dark:text-[#D1C9C0]'
            : 'bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] text-white shadow-xs'
        }`}>
          {planDetails.name.split(' ')[0]}
        </span>
      </button>

      {/* Floating Dropdown Card */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-[#FFFFFF] dark:bg-[#17171A] rounded-2xl shadow-[0_16px_40px_rgba(23,34,27,0.12)] dark:shadow-[0_22px_54px_rgba(0,0,0,0.8)] border border-[#DDE3DD] dark:border-white/[0.18] p-4 z-50 text-xs text-[#17221B] dark:text-[#F0EEEC] animate-fadeIn">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#DDE3DD] mb-3">
            <div>
              <span className="text-[10px] font-mono text-[#667168] uppercase font-bold block">
                ACTIVE ENTITLEMENT
              </span>
              <strong className="text-sm font-bold text-[#17221B]">
                {planDetails.name}
              </strong>
            </div>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
              isFreePlan
                ? 'bg-[#F7F8F3] text-[#667168] border-[#DDE3DD]'
                : 'bg-emerald-50 text-[#2F6B4F] border-emerald-200'
            }`}>
              {isFreePlan ? 'FREE' : 'ACTIVE PASS'}
            </span>
          </div>

          {/* Credits Bar */}
          <div className="mb-4">
            <div className="flex justify-between items-baseline mb-1">
              <span className="text-[#667168] font-medium text-[11px]">Usage Allowance</span>
              <span className="font-mono font-bold text-[#17221B]">
                {isBalanceReady ? `${credits} / ${creditLimit} credits` : isError ? 'Sync failed' : 'Loading...'}
              </span>
            </div>
            {isError && (
              <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
                <span className="truncate">{creditError?.message || 'Unable to load credits'}</span>
                <button
                  type="button"
                  onClick={() => refreshCredits()}
                  className="font-bold underline shrink-0 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}
            <div className="w-full h-2 rounded-full bg-[#E5E9E5] dark:bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  percentage > 50
                    ? 'bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606]'
                    : percentage > 20
                    ? 'bg-amber-500 dark:bg-amber-400'
                    : 'bg-rose-500 dark:bg-rose-400'
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>

          {/* Timers & Cycles */}
          <div className="space-y-2 bg-[#F7F8F3] rounded-xl p-3 mb-4 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-[#667168]">Next Credit Reset:</span>
              <span className="font-mono font-bold text-[#2F6B4F]">
                {nextResetCountdown}
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#667168]">
              <span>Reset Cadence:</span>
              <span className="font-medium text-[#17221B]">
                {isFreePlan ? 'Every 7 days (100 max)' : 'Every 24 hours (500 max)'}
              </span>
            </div>

            {expirationCountdown && (
              <div className="flex items-center justify-between pt-1 border-t border-[#DDE3DD]/60">
                <span className="text-[#667168]">Plan Expires:</span>
                <span className="font-mono font-bold text-amber-700">
                  {expirationCountdown}
                </span>
              </div>
            )}
          </div>

          {/* Action Links */}
          <div className="space-y-2">
            <button
              onClick={() => {
                setIsOpen(false);
                if (onNavigateToPricing) onNavigateToPricing('pricing');
              }}
              className="w-full py-2 px-3 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white font-semibold text-center transition-all shadow-xs"
            >
              {isFreePlan ? 'Upgrade to Starter (₹39)' : 'Manage Subscriptions'}
            </button>
            {import.meta.env.DEV && (
              <button
                onClick={() => {
                  setIsOpen(false);
                  setIsAdminInspectorOpen(true);
                }}
                className="w-full py-1.5 px-3 rounded-lg text-[10px] font-mono text-[#667168] hover:text-[#17221B] hover:bg-[#F7F8F3] transition-colors text-center"
              >
                Developer State Inspector (Ctrl+Shift+C)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default HeaderCreditPill;
