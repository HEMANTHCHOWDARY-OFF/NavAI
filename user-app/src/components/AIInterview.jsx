import React, { useState } from 'react';
import AIInterviewSidebar from './AIInterviewSidebar.jsx';
import AIInterviewMain from './AIInterviewMain.jsx';

const AIInterview = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleNewInterview = () => {
    setResetKey((k) => k + 1);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F3] text-[#17221B] flex w-full min-w-0 overflow-x-hidden font-['Inter',sans-serif] selection:bg-[#D8E8DC] selection:text-[#17221B]">
      {/* Mobile Menu Toggle */}
      <button
        onClick={toggleSidebar}
        data-cursor="MENU"
        className="fixed top-1.5 left-3 z-40 md:hidden bg-[#FFFFFF] dark:bg-[#09090B] text-[#2F6B4F] dark:text-[#F0584D] p-2 rounded-xl shadow-xs hover:bg-[#D8E8DC]/50 transition-colors border border-[#DDE3DD] dark:border-white/10 touch-target flex items-center justify-center"
        aria-label="Open voice simulator menu"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* AI Interview Sidebar */}
      <AIInterviewSidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} onNewInterview={handleNewInterview} />

      {/* AI Interview Main Content */}
      <AIInterviewMain key={resetKey} />
    </div>
  );
};

export default AIInterview;
