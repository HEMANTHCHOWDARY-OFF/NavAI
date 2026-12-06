import React from 'react';
import { AlertTriangle, ArrowRight, Clock, X } from 'lucide-react';
import { useCredits } from '../contexts/CreditContext';

export const InsufficientCreditsModal = ({ onNavigateToPricing, onDismiss }) => {
  const {
    insufficientModal,
    closeInsufficientModal,
    formatTimeRemaining,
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

  const handleDismiss = () => {
    closeInsufficientModal();
    if (onDismiss) {
      onDismiss();
    }
  };

  const handleUpgradeClick = () => {
    closeInsufficientModal();
    if (onNavigateToPricing) {
      onNavigateToPricing('pricing');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17221B]/55 dark:bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={handleDismiss}
    >
      <div
        className="bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-3xl max-w-md w-full max-h-[92dvh] overflow-y-auto shadow-[0_24px_64px_rgba(23,34,27,0.16)] dark:shadow-none relative text-[#17221B] dark:text-[#F5F3F0] transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 sm:p-7">
          {/* Close Button */}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close"
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F7F8F3] dark:bg-[#1A1A1A] hover:bg-[#EAECE8] dark:hover:bg-[#252525] text-[#667168] dark:text-[#9CA3AF] hover:text-[#17221B] dark:hover:text-[#F5F3F0] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3.5 mb-4 pr-8">
            <div className="w-11 h-11 rounded-2xl bg-[#F7F8F3] dark:bg-[#1A1A1A] border border-[#DDE3DD] dark:border-white/10 flex items-center justify-center text-[#17221B] dark:text-[#F5F3F0] flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#667168] dark:text-[#9CA3AF] block">
                Credit Limit Reached
              </span>
              <h3 className="text-xl font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight">
                Insufficient Credits
              </h3>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-[#4A554E] dark:text-[#B2ADA7] leading-relaxed mb-5">
            You don&apos;t have enough credits for this action. Upgrade your plan for higher daily limits or wait for your next automatic reset.
          </p>

          {/* Balance Comparison */}
          <div className="bg-[#F7F8F3] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-4 mb-5 grid grid-cols-2 gap-4">
            <div className="border-r border-[#DDE3DD] dark:border-white/10 pr-3">
              <span className="text-xs text-[#667168] dark:text-[#9CA3AF] font-medium block mb-1">
                Available
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tabular-nums text-[#17221B] dark:text-[#F5F3F0]">
                  {insufficientModal.remaining}
                </span>
                <span className="text-xs text-[#667168] dark:text-[#9CA3AF]">credits</span>
              </div>
            </div>
            <div className="pl-2">
              <span className="text-xs text-[#667168] dark:text-[#9CA3AF] font-medium block mb-1">
                Required
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tabular-nums text-[#17221B] dark:text-[#F5F3F0]">
                  {insufficientModal.required}
                </span>
                <span className="text-xs text-[#667168] dark:text-[#9CA3AF]">credits</span>
              </div>
            </div>
          </div>

          {/* Reset Information */}
          <div className="bg-[#F7F8F3] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#9CA3AF] flex items-center justify-center flex-shrink-0 mt-0.5">
                <Clock className="w-4 h-4" />
              </div>
              <div className="text-xs text-[#4A554E] dark:text-[#B2ADA7] leading-relaxed">
                <strong className="block font-semibold text-[#17221B] dark:text-[#F5F3F0] mb-0.5">
                  Automatic Credit Restoration
                </strong>
                {isFreePlan ? (
                  <span>
                    Your Free tier allowance restores on{' '}
                    <strong className="font-semibold text-[#17221B] dark:text-white">{resetTimeStr}</strong>{' '}
                    ({remainingCountdown}). Free tier credits reset every 7 days.
                  </span>
                ) : (
                  <span>
                    Your next daily reset is on{' '}
                    <strong className="font-semibold text-[#17221B] dark:text-white">{resetTimeStr}</strong>{' '}
                    ({remainingCountdown}). Paid plans reset every 24 hours.
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleUpgradeClick}
              className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#2F6B4F] dark:bg-[#FF7028] hover:bg-[#25563e] dark:hover:bg-[#E55B17] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Upgrade for 500 Daily Credits</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="py-2.5 px-4 rounded-xl text-xs font-semibold text-[#4A554E] dark:text-[#B2ADA7] bg-[#F7F8F3] dark:bg-[#1A1A1A] hover:bg-[#EAECE8] dark:hover:bg-[#252525] border border-[#DDE3DD] dark:border-white/10 transition-colors cursor-pointer"
            >
              Wait for Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsufficientCreditsModal;
