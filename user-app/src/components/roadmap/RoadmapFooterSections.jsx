import React, { useState } from 'react';
import { ChevronDown, Compass, HelpCircle } from 'lucide-react';

const RoadmapFooterSections = ({ related = [], faq = [], onSelectRelated }) => {
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  if (!related.length && !faq.length) return null;

  return (
    <div className="space-y-6 pt-2">
      {related.length > 0 && (
        <section className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 p-5 sm:p-6 shadow-[0_4px_20px_rgba(23,34,27,0.03)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.45)] space-y-3">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#2F6B4F] dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-[#17221B] dark:text-[#F5F3F0]">
              Related Roadmaps
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {related.map((item, idx) => (
              <button
                key={item.id || item.slug || idx}
                type="button"
                onClick={() => onSelectRelated?.(item)}
                className="px-3.5 py-2 rounded-xl bg-[#D8E8DC]/55 dark:bg-[#14281E] border border-[#2F6B4F]/25 dark:border-emerald-500/30 text-xs font-semibold text-[#17221B] dark:text-emerald-200 hover:bg-[#2F6B4F] hover:text-white dark:hover:bg-emerald-600 transition-colors"
              >
                {item.title}
                {item.category && (
                  <span className="ml-1.5 text-[10px] opacity-70 font-normal">· {item.category}</span>
                )}
              </button>
            ))}
          </div>
        </section>
      )}

      {faq.length > 0 && (
        <section className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 p-5 sm:p-6 shadow-[0_4px_20px_rgba(23,34,27,0.03)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.45)] space-y-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#2F6B4F] dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-[#17221B] dark:text-[#F5F3F0]">
              Frequently Asked Questions
            </h3>
          </div>
          <div className="divide-y divide-[#DDE3DD] dark:divide-white/10">
            {faq.map((entry, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx} className="py-2.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0] py-1"
                  >
                    <span>{entry.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#667168] flex-shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-1.5 text-xs text-[#667168] dark:text-[#A39E93] leading-relaxed">
                      {entry.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default RoadmapFooterSections;
