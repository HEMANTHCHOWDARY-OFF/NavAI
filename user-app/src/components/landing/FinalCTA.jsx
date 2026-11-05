import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export const FinalCTA = () => {
  const navigate = useNavigate();

  return (
    <section className="final-cta-section relative w-full py-28 sm:py-36 px-6 sm:px-10 lg:px-16 bg-[#2F6B4F] dark:bg-gradient-to-b dark:from-[#0E0C0B] dark:to-[#050505] dark:border-t dark:border-white/10 text-[#F7F8F3] overflow-hidden">
      {/* Ambient background rings and glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-[500px] h-[500px] rounded-full bg-[#3d8363]/40 dark:bg-[#FF7028]/15 blur-[120px]" />
        <div className="absolute -bottom-24 -left-24 w-[500px] h-[500px] rounded-full bg-[#1b4331]/60 dark:bg-[#A63812]/20 blur-[130px]" />
        
        {/* Subtle geometric circles */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-white/10 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[850px] rounded-full border border-white/[0.05] pointer-events-none" />
      </div>

      <div className="max-w-5xl mx-auto text-center relative z-10">
        {/* Large Dramatic Headline */}
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.04em] leading-[0.98] font-['Inter',sans-serif] mb-8 text-[#F7F8F3] dark:text-[#F5F3F0]"
        >
          Ready to land your <br />
          <span className="text-[#D8E8DC] dark:text-[#FFD078] italic font-normal">
            dream offer?
          </span>
        </motion.h2>

        {/* Supporting Copy */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="text-lg sm:text-xl text-[#D8E8DC] dark:text-[#A39E93] max-w-2xl mx-auto leading-relaxed mb-12"
        >
          Build ATS-optimized resumes that beat applicant tracking systems, diagnose gaps against target job descriptions, and rehearse spoken interviews with full-duplex Voice AI.
        </motion.p>

        {/* Contrast Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="flex flex-wrap items-center justify-center gap-4"
        >
          <button
            onClick={() => navigate('/register')}
            data-cursor="START"
            className="group inline-flex items-center justify-center px-8 py-4 text-base font-semibold tracking-tight text-[#17221B] dark:text-white bg-[#F7F8F3] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] hover:bg-[#FFFFFF] dark:hover:opacity-95 rounded-full transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.18)] dark:shadow-[0_8px_30px_rgba(255,112,40,0.35)] hover:scale-105 active:scale-100"
          >
            <span>Start Preparing Free</span>
            <span className="ml-2 transform group-hover:translate-x-1 transition-transform">
              →
            </span>
          </button>

          <button
            onClick={() => navigate('/login')}
            data-cursor="ENTER"
            className="inline-flex items-center justify-center px-7 py-4 text-base font-medium tracking-tight text-[#F7F8F3] dark:text-[#E8E6E3] bg-transparent hover:bg-white/10 dark:hover:bg-white/5 border border-white/20 dark:border-white/10 rounded-full transition-all duration-300"
          >
            Sign in to existing account
          </button>
        </motion.div>

        {/* Bottom fine print */}
        <div className="mt-12 text-xs font-mono text-[#D8E8DC]/70 dark:text-[#7A756D]">
          Free tier available · No credit card required · Instant ATS export
        </div>
      </div>
    </section>
  );
};
export default FinalCTA;
