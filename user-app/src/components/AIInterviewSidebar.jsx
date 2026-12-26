import React from 'react';
import { useSidebar } from '../contexts/SidebarContext.jsx';

const AIInterviewSidebar = ({ isOpen, toggleSidebar, onNewInterview }) => {
  const { isCollapsed, toggleCollapse } = useSidebar();

  const handleNewInterview = () => {
    if (onNewInterview) {
      onNewInterview();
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

      {/* Sidebar Drawer */}
      <aside
        className={`fixed left-0 top-0 h-screen bg-[#FFFFFF] dark:bg-[#09090B] shadow-[4px_0_24px_rgba(23,34,27,0.02)] dark:shadow-[4px_0_24px_rgba(0,0,0,0.6)] z-50 border-r border-[#DDE3DD] dark:border-white/10 transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 w-72 max-w-[85vw] ${isCollapsed ? 'md:w-16' : 'md:w-64'}`}
      >
        <div className={`h-full flex flex-col ${isCollapsed ? 'px-2 py-5' : 'p-6'}`}>
          {/* Header Area: Logo + ChatGPT-style Collapse Toggle + Mobile Close */}
          <div className={`flex items-center mb-8 ${isCollapsed ? 'justify-center flex-col gap-3' : 'justify-between'}`}>
            <div className={`flex items-center space-x-3 ${isCollapsed ? 'justify-center' : ''}`}>
              <div className="relative w-8 h-8 flex items-center justify-center">
                <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.25" strokeLinejoin="round" className="opacity-40 dark:stroke-white dark:opacity-60" />
                  <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" className="dark:stroke-[#F0584D]" />
                  <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.12" className="dark:fill-[#F0584D]" />
                  <polygon points="4,9.5 16,16 4,22.5" fill="#D8E8DC" fillOpacity="0.45" className="dark:fill-[#F47167]/20" />
                  <circle cx="16" cy="16" r="2.2" fill="#E7B65A" className="dark:fill-[#E5E3E1]" />
                </svg>
              </div>
              {!isCollapsed && (
                <h2 className="text-base font-bold text-[#17221B] dark:text-[#F0EEEC] tracking-tight font-['Inter',sans-serif]">
                  Voice Simulator
                </h2>
              )}
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={toggleSidebar}
              className="md:hidden p-2 rounded-xl text-[#667168] dark:text-[#969491] hover:text-[#17221B] dark:hover:text-[#F0EEEC] hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors touch-target flex items-center justify-center"
              aria-label="Close sidebar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Desktop Collapse / Expand Toggle Button (ChatGPT style) */}
            <button
              onClick={toggleCollapse}
              data-cursor="TOGGLE"
              title={isCollapsed ? "Open sidebar" : "Close sidebar"}
              className="hidden md:flex items-center justify-center p-1.5 rounded-lg text-[#667168] dark:text-[#969491] hover:text-[#17221B] dark:hover:text-[#F0EEEC] hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors"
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

          {/* New Interview Button */}
          {isCollapsed ? (
            <button
              onClick={handleNewInterview}
              data-cursor="NEW"
              title="New Interview"
              className="w-10 h-10 mx-auto rounded-xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] text-[#F7F8F3] flex items-center justify-center shadow-sm hover:opacity-95 transition-all mb-8"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          ) : (
            <button
              onClick={handleNewInterview}
              data-cursor="NEW"
              className="w-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] hover:bg-[#25563e] dark:hover:opacity-95 text-[#F7F8F3] p-3 rounded-xl transition-all font-medium text-xs tracking-tight mb-8 flex items-center justify-center space-x-2 shadow-[0_4px_16px_rgba(47,107,79,0.2)] dark:shadow-[0_4px_16px_rgba(236,76,69,0.3)]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>New Interview</span>
            </button>
          )}

          {/* Instructions / How it Works */}
          {!isCollapsed && (
            <div className="flex-1 overflow-y-auto no-scrollbar">
              <h3 className="text-xs font-mono font-bold text-[#2F6B4F] dark:text-[#F0584D] uppercase tracking-wider mb-4">
                Simulation Flow
              </h3>

              <div className="space-y-6 relative">
                {/* Stepper connecting line */}
                <div className="absolute left-[15px] top-2 bottom-3 w-0.5 bg-[#DDE3DD] dark:bg-white/10 pointer-events-none" />

                {/* Step 1 */}
                <div
                  className="relative flex items-start space-x-4"
                  title="Step 1: Track & Difficulty (HR, Tech, or Behavioral)"
                >
                  <div className="z-10 w-8 h-8 rounded-full bg-[#FFFFFF] dark:bg-[#101012] border-2 border-[#2F6B4F] dark:border-[#F0584D] flex items-center justify-center flex-shrink-0 shadow-sm text-xs font-bold text-[#2F6B4F] dark:text-[#F0584D]">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#17221B] dark:text-[#F0EEEC] text-xs">Track & Difficulty</h4>
                    <p className="text-[11px] text-[#667168] dark:text-[#969491] mt-0.5 leading-relaxed">HR, Tech, or Behavioral tracks across Low, Med, and Hard levels.</p>
                  </div>
                </div>

                {/* Step 2 */}
                <div
                  className="relative flex items-start space-x-4"
                  title="Step 2: Readiness Check (Mic test & tips)"
                >
                  <div className="z-10 w-8 h-8 rounded-full bg-[#FFFFFF] dark:bg-[#101012] border-2 border-[#2F6B4F] dark:border-[#F0584D] flex items-center justify-center flex-shrink-0 shadow-sm text-xs font-bold text-[#2F6B4F] dark:text-[#F0584D]">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#17221B] dark:text-[#F0EEEC] text-xs">Readiness Check</h4>
                    <p className="text-[11px] text-[#667168] dark:text-[#969491] mt-0.5 leading-relaxed">Preparation tips, live mic volume test, and voice greeting check.</p>
                  </div>
                </div>

                {/* Step 3 */}
                <div
                  className="relative flex items-start space-x-4"
                  title="Step 3: Voice Dialogue (Turn-taking conversational audio)"
                >
                  <div className="z-10 w-8 h-8 rounded-full bg-[#FFFFFF] dark:bg-[#101012] border-2 border-[#2F6B4F] dark:border-[#F0584D] flex items-center justify-center flex-shrink-0 shadow-sm text-xs font-bold text-[#2F6B4F] dark:text-[#F0584D]">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#17221B] dark:text-[#F0EEEC] text-xs">Voice Dialogue</h4>
                    <p className="text-[11px] text-[#667168] dark:text-[#969491] mt-0.5 leading-relaxed">Ryan (UK Male) or Ava (US Female) with natural conversational dialogue.</p>
                  </div>
                </div>

                {/* Step 4 */}
                <div
                  className="relative flex items-start space-x-4"
                  title="Step 4: Diagnostic Report (Round scoring & critique)"
                >
                  <div className="z-10 w-8 h-8 rounded-full bg-[#FFFFFF] dark:bg-[#101012] border-2 border-[#2F6B4F] dark:border-[#F0584D] flex items-center justify-center flex-shrink-0 shadow-sm text-xs font-bold text-[#2F6B4F] dark:text-[#F0584D]">
                    4
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#17221B] dark:text-[#F0EEEC] text-xs">Diagnostic Report</h4>
                    <p className="text-[11px] text-[#667168] dark:text-[#969491] mt-0.5 leading-relaxed">Round-specific scoring, strengths, and actionable answer critique.</p>
                  </div>
                </div>
              </div>

              {/* Audio Protocol */}
              <div className="mt-8 bg-[#D8E8DC]/50 dark:bg-[#17171A] p-4 rounded-2xl border border-[#2F6B4F]/20 dark:border-white/10">
                <span className="text-[10px] font-mono font-bold text-[#2F6B4F] dark:text-[#F0584D] uppercase block mb-1">
                  AUDIO PROTOCOL
                </span>
                <p className="text-xs text-[#2F6B4F] dark:text-[#E5E3E1] leading-relaxed">
                  Realistic regional voice synthesis enforced throughout session. Use headphones for clean echo cancellation during dialogue.
                </p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default AIInterviewSidebar;
