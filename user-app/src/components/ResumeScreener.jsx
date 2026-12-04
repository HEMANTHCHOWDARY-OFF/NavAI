import React, { useState } from 'react';
import ResumeScreenerSidebar from './ResumeScreenerSidebar.jsx';
import ResumeScreenerMain from './ResumeScreenerMain.jsx';

const ResumeScreener = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleNewScreening = () => {
    setResetKey((k) => k + 1);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F3] text-[#17221B] flex w-full min-w-0 overflow-x-hidden font-['Inter',sans-serif] selection:bg-[#D8E8DC] selection:text-[#17221B]">
      {/* Mobile Menu Toggle */}
      <button
        onClick={toggleSidebar}
        data-cursor="MENU"
        className="fixed top-1.5 left-3 z-40 md:hidden bg-[#FFFFFF] dark:bg-[#0A0A0A] text-[#2F6B4F] dark:text-[#FF7028] p-2 rounded-xl shadow-xs hover:bg-[#D8E8DC]/50 transition-colors border border-[#DDE3DD] dark:border-white/10 touch-target flex items-center justify-center"
        aria-label="Open screener menu"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Resume Screener Sidebar */}
      <ResumeScreenerSidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} onNewScreening={handleNewScreening} />

      {/* Resume Screener Main Content */}
      <ResumeScreenerMain key={resetKey} />
    </div>
  );
};

export default ResumeScreener;
