import React from 'react';
import { FolderKanban, BookOpen, Sparkles, Plus } from 'lucide-react';
import { useSidebar } from '../contexts/SidebarContext.jsx';
import { ROADMAP_CATEGORIES } from '../data/roadmapLibrary/index.js';

const RoadmapSidebar = ({
  isOpen,
  toggleSidebar,
  viewMode, // 'my-roadmaps' | 'library' | 'editor'
  onChangeView,
  activeRoadmap,
  stats,
  saveStatus = 'saved', // 'idle' | 'saving' | 'saved' | 'failed' | 'conflict'
  onRetrySave,
  onOpenAICreate,
  onOpenCreateBlank,
}) => {
  const { isCollapsed, toggleCollapse } = useSidebar();

  const navItems = [
    { id: 'library', label: 'Explore Roadmaps', icon: BookOpen, onClick: () => onChangeView?.('library') },
    { id: 'my-roadmaps', label: 'My Roadmaps', icon: FolderKanban, onClick: () => onChangeView?.('my-roadmaps') },
    { id: 'create-ai', label: 'Create with AI', icon: Sparkles, onClick: () => onChangeView?.('create-ai'), accent: true },
    { id: 'custom-roadmap', label: 'Custom Roadmaps', icon: Plus, onClick: () => onChangeView?.('custom-roadmap') },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-[#17221B]/40 dark:bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-screen bg-[#FFFFFF] dark:bg-[#09090B] shadow-[4px_0_24px_rgba(23,34,27,0.02)] dark:shadow-[4px_0_24px_rgba(0,0,0,0.6)] z-50 border-r border-[#DDE3DD] dark:border-white/10 transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 w-72 max-w-[85vw] ${isCollapsed ? 'md:w-16' : 'md:w-64'}`}
      >
        <div className={`h-full flex flex-col ${isCollapsed ? 'px-2 py-5' : 'p-6'}`}>
          {/* Header */}
          <div className={`flex items-center mb-6 ${isCollapsed ? 'justify-center flex-col gap-3' : 'justify-between'}`}>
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
                <h2 className="text-base font-bold text-[#17221B] dark:text-[#F0EEEC] tracking-tight">
                  Roadmap Studio
                </h2>
              )}
            </div>

            <button
              onClick={toggleSidebar}
              className="md:hidden p-2 rounded-xl text-[#667168] dark:text-[#969491] hover:text-[#17221B] dark:hover:text-[#F0EEEC]"
              aria-label="Close sidebar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <button
              onClick={toggleCollapse}
              title={isCollapsed ? 'Open sidebar' : 'Close sidebar'}
              className="hidden md:flex items-center justify-center p-1.5 rounded-lg text-[#667168] dark:text-[#969491] hover:text-[#17221B] dark:hover:text-[#F0EEEC] hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M9 3v18" />
                <path d={isCollapsed ? 'M13 15l3-3-3-3' : 'M14 9l-3 3 3 3'} />
              </svg>
            </button>
          </div>

          {/* Navigation */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = viewMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    item.onClick();
                    if (isOpen) toggleSidebar();
                  }}
                  title={item.label}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center p-2.5' : 'gap-2.5 px-3 py-2.5'
                  } rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#D8E8DC]/70 dark:bg-[#F0584D]/15 text-[#2F6B4F] dark:text-[#F47167] border border-[#2F6B4F]/20 dark:border-[#F0584D]/30'
                      : item.accent
                        ? 'text-[#2F6B4F] dark:text-[#F47167] hover:bg-[#D8E8DC]/45 dark:hover:bg-[#F0584D]/10 border border-transparent'
                        : 'text-[#667168] dark:text-[#A8A6A3] hover:bg-[#F7F8F3] dark:hover:bg-white/5 hover:text-[#17221B] dark:hover:text-white border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>

          {/* Roadmap Flow Stepper */}
          {!isCollapsed && (
            <div className="flex-1 overflow-y-auto no-scrollbar mt-7 pt-5 border-t border-[#DDE3DD]/70 dark:border-white/10">
              <h3 className="text-xs font-mono font-bold text-[#2F6B4F] dark:text-[#F0584D] uppercase tracking-wider mb-4">
                Roadmap Flow
              </h3>

              <div className="space-y-5 relative">
                {/* Stepper connecting line */}
                <div className="absolute left-[15px] top-2 bottom-3 w-0.5 bg-[#DDE3DD] dark:bg-white/10 pointer-events-none" />

                {/* Step 1 */}
                <div className="relative flex items-start space-x-3.5">
                  <div className="z-10 w-8 h-8 rounded-full bg-[#FFFFFF] dark:bg-[#101012] border-2 border-[#2F6B4F] dark:border-[#F0584D] flex items-center justify-center flex-shrink-0 shadow-sm text-xs font-bold text-[#2F6B4F] dark:text-[#F0584D]">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#17221B] dark:text-[#F0EEEC] text-xs">Explore Roadmaps</h4>
                    <p className="text-[11px] text-[#667168] dark:text-[#969491] mt-0.5 leading-relaxed">
                      Browse curated paths across {ROADMAP_CATEGORIES.length} fields or preview any graph.
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="relative flex items-start space-x-3.5">
                  <div className="z-10 w-8 h-8 rounded-full bg-[#FFFFFF] dark:bg-[#101012] border-2 border-[#2F6B4F] dark:border-[#F0584D] flex items-center justify-center flex-shrink-0 shadow-sm text-xs font-bold text-[#2F6B4F] dark:text-[#F0584D]">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#17221B] dark:text-[#F0EEEC] text-xs">Save or Create</h4>
                    <p className="text-[11px] text-[#667168] dark:text-[#969491] mt-0.5 leading-relaxed">
                      Add templates to My Roadmaps, generate with AI, or build custom.
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="relative flex items-start space-x-3.5">
                  <div className="z-10 w-8 h-8 rounded-full bg-[#FFFFFF] dark:bg-[#101012] border-2 border-[#2F6B4F] dark:border-[#F0584D] flex items-center justify-center flex-shrink-0 shadow-sm text-xs font-bold text-[#2F6B4F] dark:text-[#F0584D]">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#17221B] dark:text-[#F0EEEC] text-xs">Master Topics</h4>
                    <p className="text-[11px] text-[#667168] dark:text-[#969491] mt-0.5 leading-relaxed">
                      Work through Tier 1–3 concepts, hands-on practice, and notes.
                    </p>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="relative flex items-start space-x-3.5">
                  <div className="z-10 w-8 h-8 rounded-full bg-[#FFFFFF] dark:bg-[#101012] border-2 border-[#2F6B4F] dark:border-[#F0584D] flex items-center justify-center flex-shrink-0 shadow-sm text-xs font-bold text-[#2F6B4F] dark:text-[#F0584D]">
                    4
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#17221B] dark:text-[#F0EEEC] text-xs">Track Progress</h4>
                    <p className="text-[11px] text-[#667168] dark:text-[#969491] mt-0.5 leading-relaxed">
                      Mark topics done and monitor your mastery across roadmaps.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default RoadmapSidebar;
