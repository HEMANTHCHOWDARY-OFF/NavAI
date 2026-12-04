import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Pagination = ({ page, totalPages, total, limit, onPageChange }) => {
  if (totalPages <= 1) return null;

  const startRecord = (page - 1) * limit + 1;
  const endRecord = Math.min(page * limit, total);

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-[#FFFFFF] dark:bg-[#111111] border-t border-[#DDE3DD] dark:border-white/10 rounded-b-2xl text-xs text-[#66615C] dark:text-[#B2ADA7]">
      <div>
        Showing <span className="font-semibold text-[#171615] dark:text-[#F5F3F0]">{startRecord}</span> to{' '}
        <span className="font-semibold text-[#171615] dark:text-[#F5F3F0]">{endRecord}</span> of{' '}
        <span className="font-semibold text-[#171615] dark:text-[#F5F3F0]">{total}</span> records
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="p-1.5 rounded-xl border border-[#DDE3DD] dark:border-white/10 hover:bg-[#F2F0ED] dark:hover:bg-[#171514] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          title="Previous Page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <span className="px-2 font-medium text-[#171615] dark:text-[#F5F3F0]">
          Page {page} of {totalPages}
        </span>

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="p-1.5 rounded-xl border border-[#DDE3DD] dark:border-white/10 hover:bg-[#F2F0ED] dark:hover:bg-[#171514] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          title="Next Page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
