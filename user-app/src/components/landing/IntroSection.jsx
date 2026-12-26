import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export const IntroSection = () => {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, margin: '-80px' });

  const metrics = [
    {
      value: '4',
      label: 'Focused tools',
      detail: 'Builder, Screener, Roadmaps, Interview',
      accent: 'text-[#2F6B4F] dark:text-[#F0584D]',
    },
    {
      value: '95',
      label: 'Curated roadmaps',
      detail: '10 categories plus AI & custom trees',
      accent: 'text-[#17221B] dark:text-[#F0EEEC]',
    },
    {
      value: '₹0',
      label: 'Free to start',
      detail: '100 credits reset every 7 days',
      accent: 'text-[#2F6B4F] dark:text-[#F47167]',
    },
  ];

  return (
    <section
      id="intro"
      ref={containerRef}
      className="relative w-full py-20 sm:py-28 px-6 sm:px-10 lg:px-16 border-t border-[#DDE3DD] dark:border-white/10 bg-transparent overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          {/* Left: Editorial Statement */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#667168] dark:text-[#969491] mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E7B65A]" />
              Overview
            </span>
            <h2 className="text-[clamp(2.4rem,5.2vw,4.5rem)] font-bold text-[#17221B] dark:text-[#F0EEEC] font-['Inter',sans-serif] tracking-[-0.045em] leading-[0.98]">
              From blank page <br />
              <span className="text-[#2F6B4F] dark:text-[#F0584D] italic font-normal tracking-[-0.035em]">
                to signed offer.
              </span>
            </h2>
          </motion.div>

          {/* Right: Concise Narrative + Hairline Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col gap-8"
          >
            <p className="text-base sm:text-lg text-[#667168] dark:text-[#A8A6A3] leading-relaxed font-normal">
              Preparing for engineering, data, product, or design roles shouldn&apos;t mean juggling disconnected tools. NavAI brings ATS resume building, job description screening, 95 curated learning roadmaps, and spoken AI mock interviews into one calm workspace.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#DDE3DD] dark:border-white/10">
              {metrics.map((m) => (
                <div key={m.label}>
                  <span className={`text-2xl sm:text-3xl font-bold tracking-tight font-['Inter',sans-serif] block ${m.accent}`}>
                    {m.value}
                  </span>
                  <span className="text-xs font-semibold text-[#17221B] dark:text-[#F0EEEC] block mt-1">
                    {m.label}
                  </span>
                  <span className="text-[11px] text-[#667168] dark:text-[#969491] block mt-0.5">
                    {m.detail}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default IntroSection;
