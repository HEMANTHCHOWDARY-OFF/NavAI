import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export const IntroSection = () => {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, margin: '-100px' });

  return (
    <section
      id="intro"
      ref={containerRef}
      className="relative w-full py-28 sm:py-36 px-6 sm:px-10 lg:px-16 border-t border-[#DDE3DD] bg-transparent overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Editorial Section Indicator */}
        <div className="flex items-center gap-3 mb-12">
          <span className="text-xs font-mono tracking-widest text-[#2F6B4F] uppercase font-semibold">
            00 // THE CAREER ACCELERATOR
          </span>
          <div className="h-px bg-[#DDE3DD] flex-grow max-w-[120px]" />
        </div>

        {/* Oversized Editorial Heading */}
        <div className="mb-14">
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-[clamp(2.75rem,6.8vw,6.5rem)] font-bold text-[#17221B] font-['Inter',sans-serif] tracking-[-0.045em] leading-[0.96] max-w-5xl"
          >
            From blank page <br />
            <span className="text-[#667168] font-normal">
              to signed offer.
            </span>
          </motion.h2>
        </div>

        {/* Supporting Paragraph & Metrics Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end pt-6 border-t border-[#DDE3DD]/70">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <p className="text-xl sm:text-2xl text-[#17221B] leading-relaxed font-normal tracking-[-0.02em]">
              Landing top engineering, product, and leadership roles shouldn't require guesswork. NavAI unites ATS-compliant resume architecture, deep job description screening, and real-time voice-to-voice interview simulations into one high-converting preparation pipeline.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#DDE3DD] shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
              <span className="text-[11px] font-mono text-[#667168] uppercase block mb-1">
                Interview Callbacks
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-[#2F6B4F] tracking-tight">
                3.6x
              </span>
              <p className="text-[11px] text-[#667168] mt-1">With quantified XYZ bullet points</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#DDE3DD] shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
              <span className="text-[11px] font-mono text-[#667168] uppercase block mb-1">
                Voice AI Latency
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-[#17221B] tracking-tight">
                &lt;300ms
              </span>
              <p className="text-[11px] text-[#667168] mt-1">Ultra-responsive mock conversational turns</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#DDE3DD] shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
              <span className="text-[11px] font-mono text-[#667168] uppercase block mb-1">
                ATS Pass Rate
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-[#E7B65A] tracking-tight">
                98.4%
              </span>
              <p className="text-[11px] text-[#667168] mt-1">Workday, Greenhouse & Lever compliant</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
export default IntroSection;
