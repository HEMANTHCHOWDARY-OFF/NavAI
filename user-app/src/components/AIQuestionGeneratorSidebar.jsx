import React from 'react';
import { useSidebar } from '../contexts/SidebarContext.jsx';

const AIQuestionGeneratorSidebar = ({
  isOpen,
  toggleSidebar,
  onNewQuestionSet,
  currentStep = 1,
  savedGenerations = [],
  activeGenerationId = null,
  onSelectSavedGeneration,
  onDeleteSavedGeneration,
}) => {
  const { isCollapsed, toggleCollapse } = useSidebar();

  const handleNewQuestionSet = () => {
    if (onNewQuestionSet) {
      onNewQuestionSet();
    }
  };

  const steps = [
    {
      num: 1,
      title: 'Choose Source',
      desc: 'Target role or uploaded resume.',
    },
    {
      num: 2,
      title: 'Calibrate Depth',
      desc: 'Select format, difficulty, and count.',
    },
    {
      num: 3,
      title: 'Practice & Export',
      desc: 'Check results or export PDF / CSV.',
    },
  ];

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
        className={`fixed left-0 top-0 h-screen bg-[#FFFFFF] dark:bg-[#0A0A0A] shadow-[4px_0_24px_rgba(23,34,27,0.02)] dark:shadow-[4px_0_24px_rgba(0,0,0,0.6)] z-50 border-r border-[#DDE3DD] dark:border-white/10 transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 w-72 max-w-[85vw] ${isCollapsed ? 'md:w-16' : 'md:w-64'}`}
      >
        <div className={`h-full flex flex-col ${isCollapsed ? 'px-2 py-5' : 'p-6'}`}>
          {/* Header Area: Logo + Collapse Toggle + Mobile Close */}
          <div className={`flex items-center mb-8 ${isCollapsed ? 'justify-center flex-col gap-3' : 'justify-between'}`}>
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
                  Question Lab
                </h2>
              )}
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={toggleSidebar}
              className="md:hidden p-2 rounded-xl text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-[#F5F3F0] hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors touch-target flex items-center justify-center"
              aria-label="Close sidebar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Desktop Collapse / Expand Toggle Button */}
            <button
              onClick={toggleCollapse}
              data-cursor="TOGGLE"
              title={isCollapsed ? 'Open sidebar' : 'Close sidebar'}
              className="hidden md:flex items-center justify-center p-1.5 rounded-lg text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-[#F5F3F0] hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors"
            >
              {isCollapsed ? (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18" />
                  <path d="M13 15l3-3-3-3" />
                </svg>
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18" />
                  <path d="M14 9l-3 3 3 3" />
                </svg>
              )}
            </button>
          </div>

          {/* New Question Bank Button */}
          {isCollapsed ? (
            <button
              onClick={handleNewQuestionSet}
              data-cursor="NEW"
              title="New Question Bank"
              className="w-10 h-10 mx-auto rounded-xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] text-[#F7F8F3] dark:text-white flex items-center justify-center shadow-sm hover:opacity-95 transition-all mb-8"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          ) : (
            <button
              onClick={handleNewQuestionSet}
              data-cursor="NEW"
              className="w-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] hover:bg-[#25563e] dark:hover:opacity-95 text-[#F7F8F3] dark:text-white p-3 rounded-xl transition-all font-medium text-xs tracking-tight mb-6 flex items-center justify-center space-x-2 shadow-[0_4px_16px_rgba(47,107,79,0.2)] dark:shadow-[0_4px_16px_rgba(255,112,40,0.3)]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>New Question Bank</span>
            </button>
          )}

          {/* Workflow Steps + Saved Question Banks */}
          {!isCollapsed && (
            <div className="flex-1 overflow-y-auto no-scrollbar space-y-6">
              <div>
                <h3 className="text-xs font-mono font-bold text-[#2F6B4F] dark:text-[#FF7028] uppercase tracking-wider mb-4">
                  Synthesis Mode
                </h3>

                <div className="space-y-5 relative">
                  <div className="absolute left-[15px] top-2 bottom-3 w-0.5 bg-[#DDE3DD] dark:bg-white/10 pointer-events-none" />

                  {steps.map((s) => {
                    const isCompleted = currentStep > s.num;
                    const isActive = currentStep === s.num;
                    return (
                      <div key={s.num} className="relative flex items-start space-x-3.5" title={`Step ${s.num}: ${s.title}`}>
                        <div
                          className={`z-10 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm text-xs font-bold border-2 transition-colors ${
                            isCompleted
                              ? 'bg-[#2F6B4F] dark:bg-[#FF7028] border-[#2F6B4F] dark:border-[#FF7028] text-white'
                              : isActive
                                ? 'bg-[#FFFFFF] dark:bg-[#111111] border-[#2F6B4F] dark:border-[#FF7028] text-[#2F6B4F] dark:text-[#FF7028]'
                                : 'bg-[#FFFFFF] dark:bg-[#111111] border-[#DDE3DD] dark:border-white/20 text-[#8C968E]'
                          }`}
                        >
                          {isCompleted ? '✓' : s.num}
                        </div>
                        <div>
                          <h4
                            className={`font-semibold text-xs ${
                              isActive || isCompleted
                                ? 'text-[#17221B] dark:text-[#F5F3F0]'
                                : 'text-[#667168] dark:text-[#8E8B85]'
                            }`}
                          >
                            {s.title}
                          </h4>
                          <p className="text-[11px] text-[#667168] dark:text-[#8E8B85] mt-0.5 leading-relaxed">
                            {s.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Saved Question Banks */}
              {savedGenerations.length > 0 && (
                <div className="pt-4 border-t border-[#DDE3DD] dark:border-white/10">
                  <h3 className="text-[10px] font-mono font-bold text-[#667168] dark:text-[#8E8B85] uppercase tracking-wider mb-2.5">
                    Saved Banks ({savedGenerations.length})
                  </h3>
                  <div className="space-y-1.5">
                    {savedGenerations.map((gen) => {
                      const isSelected = activeGenerationId === gen.id;
                      return (
                        <div
                          key={gen.id}
                          className={`group flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl border text-xs transition-colors ${
                            isSelected
                              ? 'bg-[#D8E8DC]/60 dark:bg-[#FF7028]/15 border-[#2F6B4F]/40 dark:border-[#FF7028]/40 text-[#17221B] dark:text-[#F5F3F0] font-semibold'
                              : 'bg-[#F7F8F3] dark:bg-[#171514] border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-[#F5F3F0] hover:border-[#2F6B4F]/40'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectSavedGeneration && onSelectSavedGeneration(gen.id)}
                            className="flex-1 text-left truncate"
                            title={gen.job_role || 'Saved Question Bank'}
                          >
                            <span className="block truncate">{gen.job_role || 'Question Bank'}</span>
                            <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85]">
                              {gen.question_count} questions
                            </span>
                          </button>
                          {onDeleteSavedGeneration && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteSavedGeneration(gen.id);
                              }}
                              title="Delete question bank"
                              className="p-1 rounded-lg text-[#667168] hover:text-rose-600 opacity-70 group-hover:opacity-100 transition-opacity"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Pro Tip */}
              <div className="bg-[#D8E8DC]/50 dark:bg-[#171514] p-4 rounded-2xl border border-[#2F6B4F]/20 dark:border-white/10">
                <span className="text-[10px] font-mono font-bold text-[#2F6B4F] dark:text-[#FF7028] uppercase block mb-1">
                  SYNTHESIS TIP
                </span>
                <p className="text-xs text-[#2F6B4F] dark:text-[#A39E93] leading-relaxed">
                  Add specific instructions like &quot;Focus on Spring Boot JWT &amp; Distributed Systems&quot; for tailored questions.
                </p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default AIQuestionGeneratorSidebar;
