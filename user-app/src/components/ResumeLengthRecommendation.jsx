import React, { useState } from 'react';
import {
  RESUME_LENGTH_GUIDELINES,
  LENGTH_EXPLANATIONS,
  PREFERRED_LENGTH_OPTIONS,
} from '../utils/resumeLengthAdvisor';

const ResumeLengthRecommendation = ({
  recommendation,
  preferredLength,
  onPreferredLengthChange,
}) => {
  const [showDetails, setShowDetails] = useState(false);

  if (!recommendation) return null;

  const {
    categoryId,
    guideline,
    experienceAvailable,
    recommendedPages,
    estimatedPages,
    rawPages,
    reason,
    fitStatus,
    fitMessage,
  } = recommendation;

  const recommendedLabel = guideline
    ? guideline.recommendedLength
    : `${recommendedPages} Page${recommendedPages > 1 ? 's' : ''}`;

  return (
    <section
      aria-label="Resume Length Recommendation"
      className="bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-5 shadow-[0_2px_12px_rgba(23,34,27,0.02)]"
    >
      {/* Top Row: Personalized Recommendation + Preferred Length Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-1.5 sm:gap-2">
            <h2 className="text-[13px] sm:text-base font-semibold text-[#17221B] dark:text-[#F5F3F0] tracking-tight">
              Resume Length
            </h2>
            {guideline ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-medium bg-[#D8E8DC]/70 dark:bg-[#FF7028]/15 text-[#17221B] dark:text-[#FFD078] border border-[#2F6B4F]/20 dark:border-[#FF7028]/30">
                {guideline.category}: {recommendedLabel}
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-medium bg-[#F7F8F3] dark:bg-white/5 text-[#667168] dark:text-[#A0A8A2] border border-[#DDE3DD] dark:border-white/10">
                Select length
              </span>
            )}
            {rawPages > 0 && (
              <span className="hidden sm:inline text-xs text-[#667168] dark:text-[#A0A8A2]">
                Current draft: ~{estimatedPages} {estimatedPages === 1 ? 'page' : 'pages'}
              </span>
            )}
          </div>
          <p className="hidden sm:block text-xs sm:text-sm text-[#667168] dark:text-[#A0A8A2] leading-relaxed">
            {experienceAvailable
              ? reason
              : 'Experience details are not yet available. Choose your preferred resume length or add your experience below.'}
          </p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1 sm:flex-initial">
            <label
              htmlFor="preferred-resume-length"
              className="text-[11px] sm:text-xs font-medium text-[#667168] dark:text-[#A0A8A2] whitespace-nowrap"
            >
              Length
            </label>
            <select
              id="preferred-resume-length"
              value={preferredLength}
              onChange={(e) => onPreferredLengthChange(e.target.value)}
              className="w-full sm:w-auto px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg border border-[#DDE3DD] dark:border-white/15 bg-[#F7F8F3] dark:bg-[#1A1A1A] text-xs sm:text-sm font-medium text-[#17221B] dark:text-[#F5F3F0] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/40"
            >
              {PREFERRED_LENGTH_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === 'auto'
                    ? `Auto (${recommendedLabel})`
                    : opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowDetails((prev) => !prev)}
            className="px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold bg-[#2F6B4F] hover:bg-[#25563e] text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {showDetails ? 'Hide guide' : 'Guide'}
          </button>
        </div>
      </div>

      {/* Readability / Fit Notice */}
      {fitMessage && (
        <div
          role="status"
          className={`mt-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border ${
            fitStatus === 'exceeds_one_page' || fitStatus === 'exceeds_target'
              ? 'bg-[#FFFBEB] dark:bg-[#2A2210] border-[#E7B65A]/60 dark:border-[#E7B65A]/40 text-[#5C4310] dark:text-[#FDE68A]'
              : 'bg-[#F7F8F3] dark:bg-white/5 border-[#DDE3DD] dark:border-white/15 text-[#17221B] dark:text-[#E5DDD4]'
          }`}
        >
          {fitMessage}
        </div>
      )}

      {/* Guidelines Table & Why Length Matters */}
      {showDetails && (
        <div className="mt-4 pt-4 border-t border-[#DDE3DD] dark:border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Guidelines Table */}
          <div className="lg:col-span-7">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#667168] dark:text-[#A0A8A2] mb-2">
              Recommended Resume Length
            </h3>
            <div className="overflow-x-auto border border-[#DDE3DD] dark:border-white/10 rounded-xl">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#F7F8F3] dark:bg-white/5 border-b border-[#DDE3DD] dark:border-white/10">
                    <th className="py-2 px-3 font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                      Candidate Category
                    </th>
                    <th className="py-2 px-3 font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                      Recommended Length
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDE3DD] dark:divide-white/10">
                  {RESUME_LENGTH_GUIDELINES.map((row) => {
                    const isActive = row.id === categoryId;
                    return (
                      <tr
                        key={row.id}
                        className={
                          isActive
                            ? 'bg-[#D8E8DC]/40 dark:bg-[#FF7028]/15 font-medium text-[#17221B] dark:text-[#F5F2EE]'
                            : 'text-[#17221B] dark:text-[#E5E7EB]'
                        }
                      >
                        <td className="py-2 px-3">{row.category}</td>
                        <td className="py-2 px-3 text-[#2F6B4F] dark:text-[#FF9B32]">
                          {row.recommendedLength}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-[#667168] dark:text-[#A0A8A2]">
              These are recommendations, not mandatory restrictions.
            </p>
          </div>

          {/* Why Resume Length Matters */}
          <div className="lg:col-span-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#667168] dark:text-[#A0A8A2] mb-2">
              Why Resume Length Matters
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[#17221B] dark:text-[#D1D5DB] leading-relaxed list-disc pl-4">
              {LENGTH_EXPLANATIONS.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
};

export default ResumeLengthRecommendation;
