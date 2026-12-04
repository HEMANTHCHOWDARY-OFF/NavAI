import React from 'react';

export const StatCard = ({
  title,
  value,
  subtext,
  icon: Icon,
  badgeText,
  badgeVariant = 'default',
  isLoading = false,
  className = '',
}) => {
  return (
    <div
      className={`bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-5 shadow-[0_4px_20px_rgba(23,34,27,0.03)] dark:shadow-none hover:border-[#2F6B4F]/40 dark:hover:border-[#FF7028]/40 transition-all relative overflow-hidden ${className}`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#66615C] dark:text-[#B2ADA7]">
          {title}
        </span>
        {Icon && (
          <div className="w-8 h-8 rounded-xl bg-[#D8E8DC]/70 dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FF7028] border border-[#2F6B4F]/15 dark:border-[#FF7028]/25 flex items-center justify-center">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2">
        {isLoading ? (
          <div className="h-8 w-24 bg-[#F2F0ED] dark:bg-[#171514] rounded-lg animate-pulse" />
        ) : (
          <span className="text-2xl font-bold tracking-tight text-[#171615] dark:text-[#F5F3F0]">
            {value !== undefined && value !== null ? value : '—'}
          </span>
        )}
        {badgeText && !isLoading && (
          <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-[#D8E8DC] text-[#2F6B4F] dark:bg-emerald-950/40 dark:text-emerald-300 border border-[#2F6B4F]/20 dark:border-emerald-800">
            {badgeText}
          </span>
        )}
      </div>

      {subtext && (
        <p className="mt-2 text-xs text-[#66615C] dark:text-[#B2ADA7]">
          {subtext}
        </p>
      )}
    </div>
  );
};
