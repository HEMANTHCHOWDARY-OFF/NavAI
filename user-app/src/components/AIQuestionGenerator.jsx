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
        className="fixed top-4 left-4 z-50 md:hidden bg-[#FFFFFF] text-[#2F6B4F] p-2 rounded-xl shadow-sm hover:bg-[#D8E8DC]/50 transition-colors border border-[#DDE3DD]"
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
