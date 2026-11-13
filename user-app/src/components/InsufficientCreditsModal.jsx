import React from 'react';
import { useCredits } from '../contexts/CreditContext';

export const InsufficientCreditsModal = ({ onNavigateToPricing }) => {
  const {
    insufficientModal,
    closeInsufficientModal,
    formatTimeRemaining,
    purchase,
  } = useCredits();

  if (!insufficientModal.isOpen) return null;

  const isFreePlan = insufficientModal.planType === 'FREE';
  const resetTimeStr = insufficientModal.nextResetAt
    ? new Date(insufficientModal.nextResetAt).toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'in a few hours';

  const remainingCountdown = formatTimeRemaining(insufficientModal.nextResetAt);

  const handleUpgradeClick = () => {
    closeInsufficientModal();
    if (onNavigateToPricing) {
      onNavigateToPricing('pricing');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#17221B]/60 dark:bg-black/75 backdrop-blur-md animate-fadeIn">
      <div 
        className="bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-3xl max-w-lg w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-8 shadow-[0_20px_60px_rgba(23,34,27,0.15)] relative text-[#17221B] dark:text-[#F5F3F0] transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Decorative Amber Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-emerald-500 to-amber-400 dark:via-[#FF7028]" />

        {/* Close Button */}
        <button
          onClick={closeInsufficientModal}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F7F8F3] dark:bg-[#1A1A1A] hover:bg-[#D8E8DC] dark:hover:bg-[#252525] text-[#667168] dark:text-[#B2ADA7] hover:text-[#17221B] dark:hover:text-[#F5F3F0] flex items-center justify-center transition-colors cursor-pointer"
        >
          ✕
        </button>

        {/* Header Icon & Title */}
        <div className="flex items-center gap-3.5 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 flex items-center justify-center text-amber-600 dark:text-amber-400 flex-shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold block">
              Credit Limit Reached
            </span>
            <h3 className="text-xl font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight">
              Insufficient Credits
            </h3>
          </div>
        </div>

        {/* Main Explanation */}
        <p className="text-sm text-[#4A554E] dark:text-[#B2ADA7] leading-relaxed mb-6">
          You don't have enough credits for this action. Credits represent your server-verified entitlement to use NavAI's AI intelligence features.
        </p>

        {/* Balance Metric Comparison Card */}
        <div className="bg-[#F7F8F3] dark:bg-[#1A1A1A] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-4 mb-6 grid grid-cols-2 gap-4">
          <div className="border-r border-[#DDE3DD] dark:border-white/10 pr-2">
            <span className="text-xs text-[#667168] dark:text-[#8E9B91] font-medium block mb-1">Current Credits</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400">
                {insufficientModal.remaining}
              </span>
              <span className="text-xs font-mono text-[#667168] dark:text-[#8E9B91]">available</span>
            </div>
          </div>
          <div className="pl-2">
            <span className="text-xs text-[#667168] dark:text-[#8E9B91] font-medium block mb-1">Required for Action</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-[#17221B] dark:text-[#F5F3F0]">
                {insufficientModal.required}
              </span>
              <span className="text-xs font-mono text-[#667168] dark:text-[#8E9B91]">credits</span>
            </div>
          </div>
        </div>

        {/* Reset Information Banner */}
        <div className="bg-[#D8E8DC]/40 dark:bg-[#2A1A12] border border-[#2F6B4F]/20 dark:border-[#FF7028]/30 rounded-2xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <span className="w-5 h-5 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028] text-white flex items-center justify-center text-xs font-bold mt-0.5 flex-shrink-0">
              ⏱
            </span>
            <div className="text-xs text-[#17221B] dark:text-[#F5F3F0] leading-relaxed">
              <strong className="block font-semibold text-[#2F6B4F] dark:text-[#FF9B32] mb-0.5">
                Automatic Credit Restoration
              </strong>
              {isFreePlan ? (
                <span>
                  Your Free tier allowance restores automatically on{' '}
                  <strong className="font-semibold text-[#17221B] dark:text-white">{resetTimeStr}</strong>{' '}
                  ({remainingCountdown}). Free tier credits reset every 7 days.
                </span>
              ) : (
                <span>
                  Your next daily credit reset will occur on{' '}
                  <strong className="font-semibold text-[#17221B] dark:text-white">{resetTimeStr}</strong>{' '}
                  ({remainingCountdown}). Paid plans reset every 24 hours.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleUpgradeClick}
            className="flex-1 py-3 px-4 rounded-xl text-xs font-semibold text-white bg-[#2F6B4F] dark:bg-[#FF7028] hover:bg-[#25563e] dark:hover:bg-[#E55B17] shadow-sm hover:shadow transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Upgrade Plan for 500 Daily Credits</span>
            <span>→</span>
          </button>
          <button
            onClick={closeInsufficientModal}
            className="py-3 px-4 rounded-xl text-xs font-semibold text-[#4A554E] dark:text-[#B2ADA7] bg-[#F7F8F3] dark:bg-[#1A1A1A] hover:bg-[#D8E8DC]/60 dark:hover:bg-[#252525] border border-[#DDE3DD] dark:border-white/10 transition-all text-center cursor-pointer"
          >
            Wait for Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default InsufficientCreditsModal;
