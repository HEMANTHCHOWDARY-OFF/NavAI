import React from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { useSidebar } from '../contexts/SidebarContext.jsx';

const SidebarNavigation = ({ isOpen, toggleSidebar, activeSection, setActiveSection, mobileOnly = false }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const { isCollapsed, toggleCollapse } = useSidebar();

  const handleSectionClick = (section) => {
    setActiveSection(section);
    if (isOpen && toggleSidebar) {
      toggleSidebar();
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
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
        } ${mobileOnly ? 'md:hidden' : 'md:translate-x-0'} w-72 max-w-[85vw] ${isCollapsed ? 'md:w-16' : 'md:w-64'}`}
      >
        <div className={`flex flex-col h-full ${isCollapsed ? 'p-2 sm:p-3' : 'p-5'}`}>
          {/* Header Area: Logo + ChatGPT-style Collapse Toggle + Mobile Close */}
          <div className={`flex items-center mb-8 px-1 ${isCollapsed ? 'justify-center flex-col gap-3' : 'justify-between'}`}>
            <div
              className={`flex items-center space-x-2.5 cursor-pointer ${isCollapsed ? 'justify-center' : ''}`}
              onClick={() => handleSectionClick('home')}
              title={isCollapsed ? "NavAI Home" : undefined}
            >
              <svg viewBox="0 0 32 32" className="w-6 h-6 flex-shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.25" strokeLinejoin="round" className="opacity-40 dark:stroke-white dark:opacity-60" />
                <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" className="dark:stroke-[#F0584D]" />
                <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.12" className="dark:fill-[#F0584D]" />
                <polygon points="4,9.5 16,16 4,22.5" fill="#D8E8DC" fillOpacity="0.45" className="dark:fill-[#F47167]/20" />
                <circle cx="16" cy="16" r="2.2" fill="#E7B65A" className="dark:fill-[#E5E3E1]" />
              </svg>
              {!isCollapsed && (
                <span className="text-sm font-bold text-[#17221B] dark:text-[#F0EEEC] tracking-tight">
                  Nav<span className="text-[#2F6B4F] dark:text-[#F0584D]">AI</span>
                </span>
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
                /* Expand Icon (panel with arrow pointing right) */
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18" />
                  <path d="M13 15l3-3-3-3" />
                </svg>
              ) : (
                /* Collapse Icon (panel with arrow pointing left) */
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18" />
                  <path d="M14 9l-3 3 3 3" />
                </svg>
              )}
            </button>
          </div>

          {/* Navigation Items (Icon Rail when collapsed) */}
          <nav className="space-y-1.5 flex-1 overflow-y-auto no-scrollbar">
            {/* Home Dashboard */}
            <div
              className={`flex items-center rounded-xl cursor-pointer transition-all text-xs font-medium ${
                isCollapsed ? 'justify-center p-2.5' : 'space-x-3 p-3'
              } ${
                activeSection === 'home'
                  ? 'bg-[#D8E8DC] dark:bg-[#17171A] text-[#2F6B4F] dark:text-[#E5E3E1] border border-[#2F6B4F]/20 dark:border-[#F0584D]/30 font-semibold shadow-sm'
                  : 'text-[#667168] dark:text-[#969491] hover:bg-[#F7F8F3] dark:hover:bg-white/5 hover:text-[#17221B] dark:hover:text-[#F0EEEC]'
              }`}
              onClick={() => handleSectionClick('home')}
              title="Home Dashboard"
            >
              <svg className={`w-4 h-4 flex-shrink-0 ${activeSection === 'home' ? 'text-[#2F6B4F] dark:text-[#F0584D]' : 'text-[#667168] dark:text-[#969491]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              {!isCollapsed && <span>Home</span>}
            </div>

            {/* Profile */}
            <div
              className={`flex items-center rounded-xl cursor-pointer transition-all text-xs font-medium ${
                isCollapsed ? 'justify-center p-2.5' : 'space-x-3 p-3'
              } ${
                activeSection === 'profile'
                  ? 'bg-[#D8E8DC] dark:bg-[#17171A] text-[#2F6B4F] dark:text-[#E5E3E1] border border-[#2F6B4F]/20 dark:border-[#F0584D]/30 font-semibold shadow-sm'
                  : 'text-[#667168] dark:text-[#969491] hover:bg-[#F7F8F3] dark:hover:bg-white/5 hover:text-[#17221B] dark:hover:text-[#F0EEEC]'
              }`}
              onClick={() => handleSectionClick('profile')}
              title="Profile"
            >
              <svg className={`w-4 h-4 flex-shrink-0 ${activeSection === 'profile' ? 'text-[#2F6B4F] dark:text-[#F0584D]' : 'text-[#667168] dark:text-[#969491]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A9 9 0 1118.88 6.196 9 9 0 015.12 17.804z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {!isCollapsed && <span>Profile</span>}
            </div>

            {/* Pricing & Billing */}
            <div
              className={`flex items-center rounded-xl cursor-pointer transition-all text-xs font-medium ${
                isCollapsed ? 'justify-center p-2.5' : 'space-x-3 p-3'
              } ${
                activeSection === 'pricing' || activeSection === 'billing'
                  ? 'bg-[#D8E8DC] dark:bg-[#17171A] text-[#2F6B4F] dark:text-[#E5E3E1] border border-[#2F6B4F]/20 dark:border-[#F0584D]/30 font-semibold shadow-sm'
                  : 'text-[#667168] dark:text-[#969491] hover:bg-[#F7F8F3] dark:hover:bg-white/5 hover:text-[#17221B] dark:hover:text-[#F0EEEC]'
              }`}
              onClick={() => handleSectionClick('pricing')}
              title="Pricing & Billing"
            >
              <svg className={`w-4 h-4 flex-shrink-0 ${activeSection === 'pricing' || activeSection === 'billing' ? 'text-[#2F6B4F] dark:text-[#F0584D]' : 'text-[#667168] dark:text-[#969491]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              {!isCollapsed && <span>Pricing & Billing</span>}
            </div>

            {/* Help / FAQ */}
            <div
              className={`flex items-center rounded-xl cursor-pointer transition-all text-xs font-medium ${
                isCollapsed ? 'justify-center p-2.5' : 'space-x-3 p-3'
              } ${
                activeSection === 'help'
                  ? 'bg-[#D8E8DC] dark:bg-[#17171A] text-[#2F6B4F] dark:text-[#E5E3E1] border border-[#2F6B4F]/20 dark:border-[#F0584D]/30 font-semibold shadow-sm'
                  : 'text-[#667168] dark:text-[#969491] hover:bg-[#F7F8F3] dark:hover:bg-white/5 hover:text-[#17221B] dark:hover:text-[#F0EEEC]'
              }`}
              onClick={() => handleSectionClick('help')}
              title="Help & FAQ"
            >
              <svg className={`w-4 h-4 flex-shrink-0 ${activeSection === 'help' ? 'text-[#2F6B4F] dark:text-[#F0584D]' : 'text-[#667168] dark:text-[#969491]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {!isCollapsed && <span>Help / FAQ</span>}
            </div>

            {/* Support & Feedback */}
            <div
              className={`flex items-center rounded-xl cursor-pointer transition-all text-xs font-medium ${
                isCollapsed ? 'justify-center p-2.5' : 'space-x-3 p-3'
              } ${
                activeSection === 'support'
                  ? 'bg-[#D8E8DC] dark:bg-[#17171A] text-[#2F6B4F] dark:text-[#E5E3E1] border border-[#2F6B4F]/20 dark:border-[#F0584D]/30 font-semibold shadow-sm'
                  : 'text-[#667168] dark:text-[#969491] hover:bg-[#F7F8F3] dark:hover:bg-white/5 hover:text-[#17221B] dark:hover:text-[#F0EEEC]'
              }`}
              onClick={() => handleSectionClick('support')}
              title="Support & Feedback"
            >
              <svg className={`w-4 h-4 flex-shrink-0 ${activeSection === 'support' ? 'text-[#2F6B4F] dark:text-[#F0584D]' : 'text-[#667168] dark:text-[#969491]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
              {!isCollapsed && <span>Support & Feedback</span>}
            </div>
          </nav>

          {/* Logout Button - Bottom */}
          <div className="pt-4 border-t border-[#DDE3DD] dark:border-white/10">
            <div
              className={`flex items-center rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer transition-colors border border-[#DDE3DD] dark:border-white/10 hover:border-rose-200 dark:hover:border-rose-800 ${
                isCollapsed ? 'justify-center p-2.5' : 'space-x-3 p-2.5'
              }`}
              onClick={handleLogout}
              title={user?.isDemo ? "Exit Demo" : "Logout"}
            >
              <svg className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              {!isCollapsed && (
                <span className="font-semibold text-rose-600 dark:text-rose-400 text-xs">
                  {user?.isDemo ? 'Exit Demo' : 'Logout'}
                </span>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default SidebarNavigation;
