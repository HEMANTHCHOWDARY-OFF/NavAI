import React from 'react';
import { useSidebar } from '../contexts/SidebarContext.jsx';

const ResumeBuilderSidebar = ({ isOpen, toggleSidebar, onNewChat }) => {
  const { isCollapsed, toggleCollapse } = useSidebar();

  const handleNewChat = () => {
    if (onNewChat) {
      onNewChat();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-[#17221B]/40 dark:bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen bg-[#FFFFFF] dark:bg-[#0A0A0A] shadow-[4px_0_24px_rgba(23,34,27,0.02)] dark:shadow-[4px_0_24px_rgba(0,0,0,0.6)] z-40 border-r border-[#DDE3DD] dark:border-white/10 transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 ${isCollapsed ? 'md:w-16' : 'md:w-64'} overflow-y-auto no-scrollbar`}
      >
        <div className={`h-full flex flex-col ${isCollapsed ? 'p-2 sm:p-3' : 'p-6'}`}>
          {/* Header Area: Logo + ChatGPT-style Collapse Toggle */}
          <div className={`flex items-center mb-6 ${isCollapsed ? 'justify-center flex-col gap-3' : 'justify-between'}`}>
            <div className={`flex items-center space-x-3 ${isCollapsed ? 'justify-center' : ''}`}>
              <div className="relative w-8 h-8 flex items-center justify-center">
                <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.25" strokeLinejoin="round" className="opacity-40 dark:stroke-white dark:opacity-60" />
                  <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" className="dark:stroke-[#FF7028]" />
                  <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.12" className="dark:fill-[#FF7028]" />
                  <polygon points="4,9.5 16,16 4,22.5" fill="#D8E8DC" fillOpacity="0.45" className="dark:fill-[#FF9B32]/20" />
                  <circle cx="16" cy="16" r="2.2" fill="#E7B65A" className="dark:fill-[#FFD078]" />
                </svg>
              </div>
              {!isCollapsed && (
                <h2 className="text-base font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight font-['Inter',sans-serif]">
                  Resume Studio
                </h2>
              )}
            </div>

            {/* Desktop Collapse / Expand Toggle Button (ChatGPT style) */}
            <button
              onClick={toggleCollapse}
              data-cursor="TOGGLE"
              title={isCollapsed ? "Open sidebar" : "Close sidebar"}
              className="hidden md:flex items-center justify-center p-1.5 rounded-lg text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-[#F5F3F0] hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors"
            >
              {isCollapsed ? (
                /* Expand Icon */
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18" />
                  <path d="M13 15l3-3-3-3" />
                </svg>
              ) : (
                /* Collapse Icon */
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18" />
                  <path d="M14 9l-3 3 3 3" />
                </svg>
              )}
            </button>
          </div>

          {/* New Session Button */}
          {isCollapsed ? (
            <button
              onClick={handleNewChat}
              data-cursor="NEW"
              title="New Resume Session"
              className="w-10 h-10 mx-auto rounded-xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] text-white flex items-center justify-center shadow-sm hover:opacity-95 transition-all mb-6"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          ) : (
            <button
              onClick={handleNewChat}
              data-cursor="NEW"
              className="w-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] hover:bg-[#25563e] dark:hover:opacity-95 text-[#F7F8F3] dark:text-white p-3 rounded-xl transition-all font-medium text-xs tracking-tight mb-6 shadow-[0_4px_16px_rgba(47,107,79,0.2)] dark:shadow-[0_4px_16px_rgba(255,112,40,0.3)] flex items-center justify-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>New Resume Session</span>
            </button>
          )}

          {/* ATS Standard Rules */}
          {isCollapsed ? (
            <div className="flex flex-col items-center gap-3 mt-2">
              <div
                title="100% ATS Parser Safe"
                className="w-10 h-10 rounded-xl bg-[#D8E8DC]/50 dark:bg-[#171514] border border-[#2F6B4F]/20 dark:border-white/10 flex items-center justify-center text-sm cursor-help"
              >
                🔒
              </div>
              <div
                title="Single Column Format"
                className="w-10 h-10 rounded-xl bg-[#D8E8DC]/30 dark:bg-[#171514] border border-[#2F6B4F]/20 dark:border-white/10 flex items-center justify-center text-xs font-mono font-bold text-[#2F6B4F] dark:text-[#FFD078] cursor-help"
              >
                ATS
              </div>
            </div>
          ) : (
            <div className="mb-6 bg-[#F7F8F3] dark:bg-[#171514] p-4 rounded-2xl border border-[#DDE3DD] dark:border-white/10 shadow-sm">
              <div className="flex items-center gap-1.5 mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028]" />
                <h3 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#2F6B4F] dark:text-[#FF7028]">
                  ATS Standard Rules
                </h3>
              </div>
              <ul className="text-[11px] text-[#667168] dark:text-[#8E8B85] space-y-2 list-disc list-inside leading-relaxed">
                <li><strong className="text-[#17221B] dark:text-[#F5F3F0]">Single column:</strong> Zero tables, text boxes, or floating icons.</li>
                <li><strong className="text-[#17221B] dark:text-[#F5F3F0]">Section Order:</strong> Summary → Skills → Experience → Projects → Education → Spoken Languages.</li>
                <li><strong className="text-[#17221B] dark:text-[#F5F3F0]">Hierarchy:</strong> Name 22pt, Headings 14pt, Titles 13pt, Body 12pt (Arial).</li>
                <li><strong className="text-[#17221B] dark:text-[#F5F3F0]">Bullets:</strong> Strong action verbs, no first person (&ldquo;I/my/we&rdquo;).</li>
                <li><strong className="text-[#17221B] dark:text-[#F5F3F0]">Clean Palette:</strong> Black text (#111111) with muted dark blue links.</li>
              </ul>
              <div className="mt-4 pt-3 border-t border-[#DDE3DD] dark:border-white/10 flex items-center gap-1.5 text-[10px] text-[#2F6B4F] dark:text-[#FFD078] font-mono">
                <span>🔒 100% ATS Parser Safe</span>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default ResumeBuilderSidebar;
