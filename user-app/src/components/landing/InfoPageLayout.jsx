import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '../../contexts/ThemeContext.jsx';
import AppAmbientBackground from '../AppAmbientBackground.jsx';
import Footer from './Footer.jsx';

export const InfoPageLayout = ({ eyebrow, title, subtitle, lastUpdated, children }) => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [title]);

  const handleNavigateSection = (sectionId) => {
    navigate(`/#${sectionId}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F7] dark:bg-[#060606] text-[#17221B] dark:text-[#F0EEEC] font-['Inter',sans-serif] relative overflow-x-hidden">
      <AppAmbientBackground />
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#DDE3DD] dark:border-white/15 bg-[#FAF9F7]/90 dark:bg-[#060606]/88 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B4F] dark:focus-visible:ring-[#F0584D] rounded-lg"
          >
            <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z"
                stroke="#17221B"
                strokeWidth="1.5"
                strokeLinejoin="round"
                className="dark:stroke-[#F0EEEC]/50"
              />
              <path
                d="M16 3V16M16 16L28 22.5M16 16L4 22.5"
                stroke="#2F6B4F"
                strokeWidth="1.5"
                strokeLinecap="round"
                className="dark:stroke-[#F0584D]"
              />
              <circle cx="16" cy="16" r="2.2" fill="#E7B65A" />
            </svg>
            <span className="font-semibold tracking-[-0.04em] text-lg text-[#17221B] dark:text-[#F0EEEC]">
              Nav<span className="text-[#2F6B4F] dark:text-[#F0584D]">AI</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              to="/"
              className="text-xs sm:text-sm font-medium text-[#667168] dark:text-[#B5B3B0] hover:text-[#17221B] dark:hover:text-[#F0EEEC] px-3 py-1.5 rounded-full border border-[#DDE3DD] dark:border-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B4F] dark:focus-visible:ring-[#F0584D]"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="pb-8 mb-8 border-b border-[#DDE3DD] dark:border-white/10">
          {eyebrow && (
            <span className="text-xs font-mono uppercase tracking-widest text-[#2F6B4F] dark:text-[#F0584D] font-semibold block mb-2.5">
              {eyebrow}
            </span>
          )}
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#17221B] dark:text-[#F0EEEC] leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-3 text-sm sm:text-base text-[#667168] dark:text-[#B5B3B0] leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          )}
          {lastUpdated && (
            <p className="mt-4 text-xs font-mono text-[#667168] dark:text-[#969491]">
              Last updated: {lastUpdated}
            </p>
          )}
        </div>

        <div className="space-y-8 text-sm sm:text-base text-[#4A554E] dark:text-[#C5C3C0] leading-relaxed">
          {children}
        </div>
      </main>

      <Footer onNavigateSection={handleNavigateSection} />
    </div>
  );
};

export default InfoPageLayout;
