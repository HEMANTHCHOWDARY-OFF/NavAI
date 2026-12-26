import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import AIMentorAnimation from './AIMentorAnimation';

export const Hero = ({ onExploreClick }) => {
  const navigate = useNavigate();

  return (
    <section id="hero" className="relative min-h-screen w-full flex flex-col justify-between pt-28 pb-12 px-6 sm:px-10 lg:px-16 overflow-hidden">
      {/* Top / Main Hero Content Area - Asymmetric Editorial Layout */}
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10 my-auto">
        
        {/* Left Column: Big Editorial Typography */}
        <div className="lg:col-span-8 flex flex-col items-start pr-0 lg:pr-8">
          
          {/* Large Hero Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-[#17221B] font-['Inter',sans-serif] font-bold tracking-[-0.05em] leading-[0.92] select-none text-[clamp(3.4rem,7.5vw,7.8rem)] mb-8"
          >
            Master your next <br />
            <span className="inline-block relative">
              career move
              {/* Subtle accent underline dot */}
              <span className="absolute -bottom-1 right-0 w-2.5 h-2.5 rounded-full bg-[#E7B65A] dark:bg-[#F0584D]" />
            </span> <br />
            <span className="text-[#2F6B4F] dark:text-[#FF6B60] italic font-normal tracking-[-0.04em]">
              with Voice AI.
            </span>
          </motion.h1>

          {/* Supporting Statement & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl flex flex-col gap-6"
          >
            <p className="text-lg sm:text-xl text-[#667168] dark:text-[#D1CFCC] leading-relaxed font-normal tracking-[-0.015em]">
              One focused workspace for your career prep. Build ATS-ready resumes, screen them against job descriptions, follow interactive roadmaps, and practice spoken mock interviews with AI.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate('/register')}
                data-cursor="START"
                className="group relative inline-flex items-center justify-center px-7 py-3.5 text-sm sm:text-base font-medium tracking-tight text-[#F7F8F3] bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] hover:bg-[#25563e] dark:hover:opacity-95 rounded-full transition-all duration-300 shadow-[0_4px_20px_rgba(47,107,79,0.28)] dark:shadow-[0_6px_24px_rgba(0,0,0,0.38)] hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Build & Practice Free</span>
                <span className="ml-2 transform group-hover:translate-x-1 transition-transform duration-200">
                  →
                </span>
              </button>

              <button
                onClick={onExploreClick}
                data-cursor="EXPLORE"
                className="inline-flex items-center justify-center px-6 py-3.5 text-sm sm:text-base font-medium tracking-tight text-[#17221B] dark:text-[#F0EEEC] bg-transparent hover:bg-[#D8E8DC]/40 dark:hover:bg-white/5 border border-[#DDE3DD] dark:border-white/15 rounded-full transition-all duration-300 hover:border-[#2F6B4F]/40 dark:hover:border-[#F0584D]/40"
              >
                Explore features ↓
              </button>
            </div>
          </motion.div>
        </div>

        {/* Right Column / Animated AI Mentor Teaching Student — hidden on mobile, shown sm+ */}
        <div className="hidden sm:flex lg:col-span-4 relative h-[420px] sm:h-[480px] w-full mt-6 lg:mt-0 items-center justify-center">
          <AIMentorAnimation />
        </div>
      </div>

      {/* Bottom Editorial Scroll Cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="max-w-7xl mx-auto w-full flex items-center justify-between pt-8 border-t border-[#DDE3DD]/60 dark:border-white/15 text-[#667168] dark:text-[#C9C7C4] text-xs font-mono"
      >
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-[#2F6B4F] dark:bg-[#DC443C]" />
          <span>NAVAI VOICE + RESUME INTELLIGENCE // ONLINE</span>
        </div>

        <button
          onClick={onExploreClick}
          className="group flex items-center gap-2 text-[#17221B] dark:text-[#F0EEEC] hover:text-[#2F6B4F] dark:hover:text-[#F0584D] transition-colors focus:outline-none"
        >
          <span>Explore platform architecture</span>
          <span className="transform group-hover:translate-y-0.5 transition-transform duration-200">
            ↓
          </span>
        </button>

        <div className="hidden sm:block text-right">
          <span>PIPELINE: RESUME → SCREEN → ROADMAP → INTERVIEW</span>
        </div>
      </motion.div>
    </section>
  );
};
export default Hero;
