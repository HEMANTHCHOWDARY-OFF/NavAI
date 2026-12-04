import React, { useState } from 'react';
import { ThemeToggle } from '../contexts/ThemeContext';

const MaintenanceScreen = ({ notice, onRetry }) => {
  const [checking, setChecking] = useState(false);

  const handleRetry = async () => {
    if (!onRetry) {
      window.location.reload();
      return;
    }
    setChecking(true);
    try {
      await onRetry();
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F7] dark:bg-[#050505] text-[#171615] dark:text-[#F5F3F0] flex items-center justify-center p-4 font-['Inter',sans-serif] relative transition-colors">
      <div className="fixed top-5 right-5 z-20">
        <ThemeToggle showLabel />
      </div>

      <div className="w-full max-w-lg bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-8 shadow-[0_12px_40px_rgba(23,34,27,0.06)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.6)] text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#2F6B4F] via-[#3d8b66] to-[#E7B65A] dark:from-[#FF7028] dark:via-[#FF9B32] dark:to-[#FFD078]" />

        <div className="w-14 h-14 rounded-2xl bg-[#D8E8DC]/70 dark:bg-[#171514] border border-[#2F6B4F]/20 dark:border-[#FF7028]/30 flex items-center justify-center mx-auto mb-5">
          <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.25" strokeLinejoin="round" className="opacity-40 dark:stroke-white dark:opacity-60" />
            <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" className="dark:stroke-[#FF7028]" />
            <circle cx="16" cy="16" r="2.2" fill="#E7B65A" className="dark:fill-[#FFD078]" />
          </svg>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-amber-50 dark:bg-[#171514] text-amber-800 dark:text-[#FFD078] border border-amber-200 dark:border-[#FF7028]/30 mb-4">
          <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-[#FF7028] animate-pulse" />
          Scheduled Maintenance
        </span>

        <h1 className="text-2xl font-bold tracking-tight text-[#171615] dark:text-[#F5F3F0] mb-3">
          Nav<span className="text-[#2F6B4F] dark:text-[#FF7028]">AI</span> is Temporarily Paused
        </h1>

        <p className="text-sm text-[#66615C] dark:text-[#B2ADA7] leading-relaxed mb-6">
          {notice || 'NavAI is briefly undergoing scheduled maintenance. Please check back in a few minutes.'}
        </p>

        <button
          type="button"
          onClick={handleRetry}
          disabled={checking}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#23533c] dark:bg-[#FF7028] dark:hover:bg-[#FF9B32] text-white text-xs font-semibold transition-all disabled:opacity-50"
        >
          {checking ? 'Checking Status...' : 'Check Status Again'}
        </button>
      </div>
    </div>
  );
};

export default MaintenanceScreen;
