import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NAVAI_FAQS } from '../../config/faqConfig';

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const handleToggle = (index) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-16 relative bg-transparent font-['Inter',sans-serif] border-t border-[#DDE3DD] dark:border-white/10"
    >
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <span className="text-xs font-mono tracking-widest text-[#2F6B4F] dark:text-[#F0584D] uppercase font-semibold block mb-3">
            FAQ
          </span>
          <h2
            id="faq-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#17221B] dark:text-[#F0EEEC] leading-tight"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#667168] dark:text-[#B5B3B0] leading-relaxed">
            Everything you need to know about getting started with NavAI.
          </p>
        </div>

        {/* Clean Accordion List */}
        <div className="rounded-2xl border border-[#DDE3DD] dark:border-white/10 bg-[#FFFFFF] dark:bg-[#0D0C0B] divide-y divide-[#DDE3DD] dark:divide-white/10 overflow-hidden shadow-[0_4px_24px_rgba(23,34,27,0.03)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
          {NAVAI_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-button-${idx}`;

            return (
              <div
                key={item.q}
                className={`transition-colors duration-200 ${
                  isOpen
                    ? 'bg-[#FAF9F7]/80 dark:bg-[#131316]'
                    : 'hover:bg-[#FAF9F7]/50 dark:hover:bg-white/[0.02]'
                }`}
              >
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => handleToggle(idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2F6B4F] dark:focus-visible:ring-[#F0584D] cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-medium text-[#17221B] dark:text-[#F0EEEC] leading-snug">
                    {item.q}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border transition-colors duration-200 ${
                      isOpen
                        ? 'bg-[#2F6B4F] dark:bg-[#DC443C] border-[#2F6B4F] dark:border-[#F0584D] text-white'
                        : 'bg-[#F7F8F3] dark:bg-[#17171A] border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#B5B3B0]'
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-7 pb-5 pt-0.5">
                        <p className="text-sm text-[#667168] dark:text-[#B5B3B0] leading-relaxed">
                          {item.a}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
