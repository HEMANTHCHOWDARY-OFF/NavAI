import React, { useState } from 'react';
import AIQuestionGeneratorSidebar from './AIQuestionGeneratorSidebar.jsx';
import AIQuestionGeneratorMain from './AIQuestionGeneratorMain.jsx';

const AIQuestionGenerator = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F3] text-[#17221B] flex w-full font-['Inter',sans-serif] selection:bg-[#D8E8DC] selection:text-[#17221B]">
      {/* Mobile Menu Toggle */}
      <button
        onClick={toggleSidebar}
        data-cursor="MENU"
        className="fixed top-2.5 left-3 z-40 md:hidden bg-[#FFFFFF] dark:bg-[#0A0A0A] text-[#2F6B4F] dark:text-[#FF7028] p-2 rounded-xl shadow-xs hover:bg-[#D8E8DC]/50 transition-colors border border-[#DDE3DD] dark:border-white/10 touch-target flex items-center justify-center"
        aria-label="Open question lab menu"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* AI Question Generator Sidebar */}
      <AIQuestionGeneratorSidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* AI Question Generator Main Content */}
      <AIQuestionGeneratorMain />
    </div>
  );
};

export default AIQuestionGenerator;
