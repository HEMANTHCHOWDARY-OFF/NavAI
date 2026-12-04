import React from 'react';

const VARIANT_MAP = {
  active: 'bg-[#D8E8DC]/70 text-[#2F6B4F] dark:bg-emerald-950/40 dark:text-emerald-300 border-[#2F6B4F]/20 dark:border-emerald-800',
  completed: 'bg-[#D8E8DC]/70 text-[#2F6B4F] dark:bg-emerald-950/40 dark:text-emerald-300 border-[#2F6B4F]/20 dark:border-emerald-800',
  success: 'bg-[#D8E8DC]/70 text-[#2F6B4F] dark:bg-emerald-950/40 dark:text-emerald-300 border-[#2F6B4F]/20 dark:border-emerald-800',

  suspended: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  failed: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  error: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  denied: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800',

  pending: 'bg-amber-50 text-amber-700 dark:bg-[#171514] dark:text-[#FFD078] border-amber-200 dark:border-[#FF7028]/30',
  processing: 'bg-amber-50 text-amber-700 dark:bg-[#171514] dark:text-[#FFD078] border-amber-200 dark:border-[#FF7028]/30',
  in_progress: 'bg-[#D8E8DC]/50 text-[#2F6B4F] dark:bg-[#171514] dark:text-[#FF9B32] border-[#2F6B4F]/20 dark:border-[#FF7028]/30',
  abandoned: 'bg-[#F2F0ED] text-[#66615C] dark:bg-[#171514] dark:text-[#B2ADA7] border-[#DDE3DD] dark:border-white/10',

  super_admin: 'bg-[#D8E8DC] text-[#2F6B4F] dark:bg-[#171514] dark:text-[#FFD078] border-[#2F6B4F]/30 dark:border-[#FF7028]/40',
  admin: 'bg-[#F2F0ED] text-[#171615] dark:bg-[#171514] dark:text-[#FF9B32] border-[#DDE3DD] dark:border-[#FF7028]/30',
  support_admin: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  analyst: 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  billing_admin: 'bg-amber-50 text-amber-700 dark:bg-[#171514] dark:text-[#FFD078] border-amber-200 dark:border-[#FF7028]/30',

  default: 'bg-[#F2F0ED] text-[#66615C] dark:bg-[#171514] dark:text-[#B2ADA7] border-[#DDE3DD] dark:border-white/10',
};

export const Badge = ({ children, variant = 'default', className = '' }) => {
  const norm = String(variant).toLowerCase();
  const styles = VARIANT_MAP[norm] || VARIANT_MAP.default;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles} ${className}`}
    >
      {children}
    </span>
  );
};
