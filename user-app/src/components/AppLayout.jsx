import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import SidebarNavigation from './SidebarNavigation.jsx';
import MainContent from './MainContent.jsx';
import ResumeBuilder from './ResumeBuilder.jsx';
import ResumeScreener from './ResumeScreener.jsx';
import AIInterview from './AIInterview.jsx';
import AIQuestionGenerator from './AIQuestionGenerator.jsx';
import LottieLoadingAnimation from './LottieLoadingAnimation.jsx';
import { ThemeToggle } from '../contexts/ThemeContext.jsx';
import { useSidebar } from '../contexts/SidebarContext.jsx';
import HeaderCreditPill from './HeaderCreditPill.jsx';
import InsufficientCreditsModal from './InsufficientCreditsModal.jsx';
import AdminCreditInspectorModal from './AdminCreditInspectorModal.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isCollapsed } = useSidebar();
  const [activeSection, setActiveSection] = useState(() => {
    try {
      return sessionStorage.getItem('navai_active_section') || 'home';
    } catch {
      return 'home';
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const { logout, user } = useAuth();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = () => {
    logout();
  };

  const handleNavigation = (section) => {
    try {
      sessionStorage.setItem('navai_active_section', section);
      localStorage.setItem('navai_active_section', section);
    } catch {}

    if (section === activeSection) return;

    setIsLoading(false);

    const loadingTimeout = setTimeout(() => {
      setIsLoading(true);
    }, 2000);

    setTimeout(() => {
      clearTimeout(loadingTimeout);
      setActiveSection(section);
      setIsLoading(false);
    }, 500);
  };

  // Synchronize when standalone interview workspace tab sends messages or closes
  useEffect(() => {
    const handleStorage = (e) => {
      if ((e.key === 'navai_active_section' && e.newValue) || e.key === 'navai_interview_return_trigger' || e.key === 'navai_interview_retake_trigger') {
        setActiveSection(sessionStorage.getItem('navai_active_section') || 'ai-interview');
      }
    };

    const handleMessage = (e) => {
      if (e.data?.type === 'NAVAI_NAVIGATE_SECTION' && e.data.section) {
        handleNavigation(e.data.section);
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('message', handleMessage);

    // Also check on window focus
    const handleFocus = () => {
      const pendingSection = sessionStorage.getItem('navai_active_section') || localStorage.getItem('navai_active_section');
      if (pendingSection && pendingSection !== activeSection) {
        setActiveSection(pendingSection);
      }
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('focus', handleFocus);
    };
  }, [activeSection]);

  return (
    <div className="min-h-screen bg-[#F7F8F3] text-[#17221B] flex selection:bg-[#D8E8DC] selection:text-[#17221B] font-['Inter',sans-serif] relative overflow-x-hidden">

      {/* Mobile Menu Toggle */}
      <button
        onClick={toggleSidebar}
        data-cursor="MENU"
        className="fixed top-3.5 left-4 z-50 md:hidden bg-[#FFFFFF] text-[#2F6B4F] p-2 rounded-xl shadow-sm hover:bg-[#D8E8DC]/50 transition-colors border border-[#DDE3DD]"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Top Floating Navigation Bar - Editorial Pill matching Landing Page */}
      <header className={`fixed top-4 left-0 ${isCollapsed ? 'md:left-16' : 'md:left-64'} right-0 z-30 flex justify-center px-4 sm:px-6 pointer-events-none transition-all duration-300 ease-in-out`}>
        <nav className="pointer-events-auto flex items-center justify-between gap-3 sm:gap-6 px-4 sm:px-5 py-2 rounded-full bg-[#FFFFFF]/95 backdrop-blur-xl border border-[#DDE3DD] shadow-[0_8px_30px_rgba(23,34,27,0.06)]">
          
          {/* Left: Original Abstract Origami Logo and Name */}
          <div
            className="flex items-center space-x-2.5 cursor-pointer group pr-3 border-r border-[#DDE3DD]"
            onClick={() => handleNavigation('home')}
            data-cursor="HOME"
          >
            <div className="relative w-6 h-6 flex items-center justify-center">
              <svg viewBox="0 0 32 32" className="w-5 h-5 transform group-hover:rotate-12 transition-transform duration-500 ease-out" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.25" strokeLinejoin="round" className="opacity-40 group-hover:opacity-100 transition-opacity" />
                <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" />
                <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.12" />
                <polygon points="4,9.5 16,16 4,22.5" fill="#D8E8DC" fillOpacity="0.45" />
                <circle cx="16" cy="16" r="2" fill="#E7B65A" />
              </svg>
            </div>
            <span className="text-sm font-bold tracking-tight text-[#17221B] font-['Inter',sans-serif]">
              Nav<span className="text-[#2F6B4F]">AI</span>
            </span>
          </div>

          {/* Center: Clean Navigation Tabs */}
          <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar py-0.5">
            {[
              { id: 'home', label: 'Home' },
              { id: 'resume-builder', label: 'Resume Builder' },
              { id: 'resume-screener', label: 'Resume Screener' },
              { id: 'ai-interview', label: 'AI Interview' },
              { id: 'generate-questions', label: 'Questions' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleNavigation(tab.id)}
                className={`whitespace-nowrap transition-all font-medium py-1.5 px-3.5 rounded-full text-xs tracking-tight ${
                  activeSection === tab.id
                    ? 'bg-[#2F6B4F] text-white shadow-sm font-semibold'
                    : 'text-[#667168] hover:text-[#17221B] hover:bg-[#D8E8DC]/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Right: Credits Pill + Minimal Theme Toggle */}
          <div className="flex items-center gap-2 pl-2 border-l border-[#DDE3DD]">
            <HeaderCreditPill onNavigateToPricing={handleNavigation} />
            <ThemeToggle />
          </div>
        </nav>
      </header>

      {/* Insufficient Credits Global Modal */}
      <InsufficientCreditsModal onNavigateToPricing={handleNavigation} />

      {/* Admin / Developer Credit State Inspector (Ctrl+Shift+C) */}
      <AdminCreditInspectorModal />

      {/* Loading Animation or Content */}
      <div className="relative z-10 w-full">
        {isLoading ? (
          <LottieLoadingAnimation />
        ) : (
          <ErrorBoundary key={activeSection} onReset={() => setActiveSection('home')}>
            {activeSection === 'resume-builder' ? (
              <ResumeBuilder />
            ) : activeSection === 'resume-screener' ? (
              <ResumeScreener />
            ) : activeSection === 'ai-interview' ? (
              <AIInterview />
            ) : activeSection === 'generate-questions' ? (
              <AIQuestionGenerator />
            ) : (
              <>
                <SidebarNavigation
                  isOpen={sidebarOpen}
                  toggleSidebar={toggleSidebar}
                  activeSection={activeSection}
                  setActiveSection={handleNavigation}
                />
                <MainContent
                  onNavigateToAIInterview={() => handleNavigation('ai-interview')}
                  activeSection={activeSection}
                  onNavigateSection={handleNavigation}
                />
              </>
            )}
          </ErrorBoundary>
        )}
      </div>
    </div>
  );
};

export default AppLayout;
