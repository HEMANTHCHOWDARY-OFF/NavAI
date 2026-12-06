import React, { useState } from 'react';
import InfoPageLayout from '../landing/InfoPageLayout.jsx';
import { NAVAI_FAQS } from '../../config/faqConfig.js';

export const FAQPage = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <InfoPageLayout
      eyebrow="Resources"
      title="Frequently Asked Questions"
      subtitle="Answers about NavAI tools, credits, plans, privacy, and support."
    >
      <div className="rounded-2xl border border-[#DDE3DD] dark:border-white/10 bg-[#FFFFFF] dark:bg-[#0D0C0B] divide-y divide-[#DDE3DD] dark:divide-white/10 overflow-hidden">
        {NAVAI_FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
                className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-[#FAF9F7]/60 dark:hover:bg-white/[0.02] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2F6B4F] dark:focus-visible:ring-[#FF7028]"
              >
                <span className="text-sm sm:text-base font-medium text-[#17221B] dark:text-[#F5F3F0]">
                  {item.q}
                </span>
                <span className="text-xs font-mono text-[#667168] dark:text-[#B2ADA7] flex-shrink-0">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
              {isOpen && (
                <div className="px-5 sm:px-6 pb-5">
                  <p className="text-sm text-[#667168] dark:text-[#B2ADA7] leading-relaxed">
                    {item.a}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </InfoPageLayout>
  );
};

export default FAQPage;
