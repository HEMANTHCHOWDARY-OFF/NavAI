import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export const FinalCTA = ({ onNavigateSection }) => {
  const navigate = useNavigate();

  const handleExploreFeatures = () => {
    if (onNavigateSection) {
      onNavigateSection('features');
      return;
    }
    const el = document.getElementById('features');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="final-cta-section relative w-full py-24 sm:py-32 px-4 sm:px-10 lg:px-16 bg-[#2F6B4F] dark:bg-[#080706] border-t border-[#DDE3DD] dark:border-white/10 text-[#F7F8F3] overflow-hidden font-['Inter',sans-serif]"
    >
      {/* Subtle radial gradient & restrained geometric framing */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="hidden dark:block absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 85%, rgba(255, 112, 40, 0.22) 0%, rgba(166, 56, 18, 0.12) 38%, rgba(8, 7, 6, 0) 72%)',
          }}
        />
        <div
          className="dark:hidden absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 85%, rgba(216, 232, 220, 0.16) 0%, rgba(47, 107, 79, 0) 70%)',
          }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full border border-white/[0.07] dark:border-white/[0.06]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[820px] h-[820px] rounded-full border border-white/[0.04]" />
      </div>

      <div className="max-w-4xl mx-auto text-center relative z-10">
        <motion.h2
          id="final-cta-heading"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.035em] leading-[1.06] mb-6 text-[#F7F8F3] dark:text-[#F5F3F0]"
        >
          Your Next Career Move{' '}
          <span className="text-[#D8E8DC] dark:text-[#FF9B32]">Starts Here.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-base sm:text-lg text-[#D8E8DC] dark:text-[#B2ADA7] max-w-2xl mx-auto leading-relaxed mb-10"
        >
          Prepare smarter, practice confidently, and take the next step towards your career goals with NavAI.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.18 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4"
        >
          <button
            type="button"
            onClick={() => navigate('/register')}
            data-cursor="START"
            className="w-full sm:w-auto min-h-[48px] group inline-flex items-center justify-center px-8 py-3.5 text-sm sm:text-base font-semibold tracking-tight text-[#17221B] dark:text-white bg-[#F7F8F3] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] hover:bg-white dark:hover:opacity-95 rounded-full transition-all duration-200 shadow-[0_8px_24px_rgba(0,0,0,0.16)] dark:shadow-[0_8px_24px_rgba(255,112,40,0.28)] cursor-pointer"
          >
            <span>Get Started for Free</span>
            <span className="ml-2 transform group-hover:translate-x-1 transition-transform">
              →
            </span>
          </button>

          <button
            type="button"
            onClick={handleExploreFeatures}
            data-cursor="EXPLORE"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-7 py-3.5 text-sm sm:text-base font-medium tracking-tight text-[#F7F8F3] dark:text-[#F5F3F0] bg-transparent hover:bg-white/10 dark:hover:bg-white/5 border border-white/25 dark:border-white/15 rounded-full transition-colors duration-200 cursor-pointer"
          >
            Explore Features
          </button>
        </motion.div>

        <p className="mt-8 text-xs sm:text-sm text-[#D8E8DC]/85 dark:text-[#8E8880]">
          Start with the free plan. Explore the tools and find the right way to prepare.
        </p>
      </div>
    </section>
  );
};

export default FinalCTA;
