import React from 'react';
import { Search, RefreshCw } from 'lucide-react';

export const FilterBar = ({
  search = '',
  onSearchChange,
  searchPlaceholder = 'Search records...',
  filters = [],
  onFilterChange,
  activeFilters = {},
  onRefresh,
  isLoading = false,
  extraActions = null,
}) => {
  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-4 bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-3 shadow-[0_4px_20px_rgba(23,34,27,0.03)] dark:shadow-none">
      <div className="flex flex-1 flex-wrap items-center gap-3">
        {onSearchChange && (
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#858079] dark:text-[#8A8885]" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-[#DDE3DD] dark:border-white/10 bg-[#FAF9F7] dark:bg-[#17171A] text-[#171615] dark:text-[#F0EEEC] placeholder-[#858079] dark:placeholder-[#8A8885] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/40 dark:focus:ring-[#F0584D]/40"
            />
          </div>
        )}

        {filters.map((f) => (
          <div key={f.key} className="flex items-center gap-1.5">
            <select
              value={activeFilters[f.key] || 'all'}
              onChange={(e) => onFilterChange(f.key, e.target.value)}
              className="text-xs rounded-xl border border-[#DDE3DD] dark:border-white/10 bg-[#FAF9F7] dark:bg-[#17171A] text-[#171615] dark:text-[#F0EEEC] py-1.5 px-3 focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/40 dark:focus:ring-[#F0584D]/40"
            >
              {f.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 self-end md:self-auto">
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="flex items-center gap-1.5 text-xs font-medium py-1.5 px-3 rounded-xl border border-[#DDE3DD] dark:border-white/10 text-[#66615C] dark:text-[#B5B3B0] hover:bg-[#F2F0ED] dark:hover:bg-[#17171A] hover:text-[#171615] dark:hover:text-[#F0EEEC] transition-colors disabled:opacity-50"
            title="Refresh Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#2F6B4F] dark:text-[#F0584D]' : ''}`} />
            <span>Refresh</span>
          </button>
        )}
        {extraActions}
      </div>
    </div>
  );
};
