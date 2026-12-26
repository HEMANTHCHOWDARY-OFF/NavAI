import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useUIStateStore } from '../stores/uiStateStore.js';
import SidebarNavigation from './SidebarNavigation.jsx';
import MainContent from './MainContent.jsx';
import ResumeBuilder from './ResumeBuilder.jsx';
import ResumeScreener from './ResumeScreener.jsx';
import AIInterview from './AIInterview.jsx';
import Roadmap from './Roadmap.jsx';
import PageLoadingSkeleton from './PageLoadingSkeleton.jsx';
import { ThemeToggle } from '../contexts/ThemeContext.jsx';
import { useSidebar } from '../contexts/SidebarContext.jsx';
import HeaderCreditPill from './HeaderCreditPill.jsx';
import InsufficientCreditsModal from './InsufficientCreditsModal.jsx';
import AdminCreditInspectorModal from './AdminCreditInspectorModal.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import AppAmbientBackground from './AppAmbientBackground.jsx';

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isCollapsed } = useSidebar();
  const activeSection = useUIStateStore((s) => s.activeSection);
  const visitedSections = useUIStateStore((s) => s.visitedSections);
  const setActiveSection = useUIStateStore((s) => s.setActiveSection);
  const saveScrollPosition = useUIStateStore((s) => s.saveScrollPosition);
  const getScrollPosition = useUIStateStore((s) => s.getScrollPosition);
  const [isLoading, setIsLoading] = useState(false);
  const { logout, user } = useAuth();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = () => {
    logout();
  };

  const handleNavigation = useCallback((section, { replaceHistory = false } = {}) => {
    try {
      sessionStorage.setItem('navai_active_section', section);
      localStorage.setItem('navai_active_section', section);
    } catch {}

    if (section === activeSection) return;

    // Preserve current section's scroll position before switching
    saveScrollPosition(activeSection, window.scrollY || 0);
    setActiveSection(section);
    setIsLoading(false);

    // Sync URL query param so browser Back/Forward navigation works across sections
    try {
      const url = new URL(window.location.href);
      if (section === 'home') {
        url.searchParams.delete('section');
      } else {
        url.searchParams.set('section', section);
      }
      if (replaceHistory) {
        window.history.replaceState({ navaiSection: section }, '', url.toString());
      } else {
        window.history.pushState({ navaiSection: section }, '', url.toString());
      }
    } catch {}
  }, [activeSection, saveScrollPosition, setActiveSection]);

  // Restore saved scroll position when active section changes
  useEffect(() => {
    const savedY = getScrollPosition(activeSection);
    const raf = requestAnimationFrame(() => {
      window.scrollTo(0, savedY);
    });
    return () => cancelAnimationFrame(raf);
  }, [activeSection, getScrollPosition]);

  // Handle browser Back/Forward navigation (popstate)
  useEffect(() => {
    const handlePopState = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const urlSection = params.get('section') || 'home';
        if (urlSection !== activeSection) {
          saveScrollPosition(activeSection, window.scrollY || 0);
          setActiveSection(urlSection);
        }
      } catch {}
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeSection, saveScrollPosition, setActiveSection]);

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
    <div className="app-shell min-h-screen bg-[#F7F8F3] text-[#17221B] flex selection:bg-[#D8E8DC] selection:text-[#17221B] font-['Inter',sans-serif] relative overflow-x-hidden">
      <AppAmbientBackground />

      {/* Mobile Top App Bar (< md) */}
      <header className="fixed top-0 left-0 right-0 z-30 h-14 bg-[#FFFFFF]/95 dark:bg-[#0F0F11]/90 backdrop-blur-xl border-b border-[#DDE3DD] dark:border-white/[0.16] px-3 sm:px-4 flex items-center justify-between md:hidden">
        <div className="flex items-center gap-2">
          {/* Mobile Menu Hamburger Toggle (Home, Profile, Pricing, Help) */}
          {!['resume-builder', 'resume-screener', 'ai-interview', 'roadmap'].includes(activeSection) && (
            <button
              onClick={toggleSidebar}
              data-cursor="MENU"
              className="p-2 rounded-xl text-[#2F6B4F] dark:text-[#F0584D] bg-[#F7F8F3] dark:bg-white/5 hover:bg-[#D8E8DC]/50 transition-colors border border-[#DDE3DD] dark:border-white/10 touch-target flex items-center justify-center"
              aria-label="Open sidebar menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}

          {/* Logo & Brand Name */}
          <div
            className={`flex items-center space-x-2 cursor-pointer group transition-all ${
              ['resume-builder', 'resume-screener', 'ai-interview', 'roadmap'].includes(activeSection)
                ? 'pl-12 md:pl-0'
                : ''
            }`}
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
            <span className="text-sm font-bold tracking-tight text-[#17221B] dark:text-[#F0EEEC] font-['Inter',sans-serif]">
              Nav<span className="text-[#2F6B4F] dark:text-[#F0584D]">AI</span>
            </span>
          </div>
        </div>

        {/* Right: Credits Pill + Minimal Theme Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {user?.isDemo && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/50 font-semibold">
              Demo
            </span>
          )}
          <HeaderCreditPill onNavigateToPricing={handleNavigation} />
          <ThemeToggle />
        </div>
      </header>

      {/* Desktop Top Floating Navigation Bar (>= md) - Exact Original Editorial Pill */}
      <header className={`hidden md:flex fixed top-4 left-0 ${isCollapsed ? 'md:left-16' : 'md:left-64'} right-0 z-30 justify-center px-3 lg:px-6 pointer-events-none transition-all duration-300 ease-in-out`}>
        <nav className="pointer-events-auto max-w-full flex items-center justify-between gap-2 lg:gap-5 px-3 lg:px-5 py-2 rounded-full bg-[#FFFFFF]/95 backdrop-blur-xl border border-[#DDE3DD] shadow-[0_8px_30px_rgba(23,34,27,0.06)]">
          
          {/* Left: Original Abstract Origami Logo and Name */}
          <div
            className="flex-shrink-0 flex items-center space-x-2 cursor-pointer group pr-2.5 lg:pr-3 border-r border-[#DDE3DD]"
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
          <div className="min-w-0 flex items-center space-x-1 overflow-x-auto no-scrollbar py-0.5">
            {[
              { id: 'home', label: 'Home' },
              { id: 'resume-builder', label: 'Resume Builder' },
              { id: 'resume-screener', label: 'Resume Screener' },
              { id: 'ai-interview', label: 'AI Interview' },
              { id: 'roadmap', label: 'Roadmap' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleNavigation(tab.id)}
                className={`whitespace-nowrap transition-all font-medium py-1.5 px-2.5 lg:px-3.5 rounded-full text-xs tracking-tight ${
                  activeSection === tab.id
                    ? 'bg-[#2F6B4F] text-white dark:text-[#060606] shadow-sm font-semibold'
                    : 'text-[#667168] hover:text-[#17221B] hover:bg-[#D8E8DC]/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Right: Credits Pill + Minimal Theme Toggle */}
          <div className="flex-shrink-0 flex items-center gap-1.5 lg:gap-2 pl-2 border-l border-[#DDE3DD]">
            {user?.isDemo && (
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 font-semibold shadow-xs">
                Demo Mode
              </span>
            )}
            <HeaderCreditPill onNavigateToPricing={handleNavigation} />
            <ThemeToggle />
          </div>
        </nav>
      </header>

      {/* Mobile Bottom Navigation Bar (< md) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/95 dark:bg-[#0F0F11]/90 backdrop-blur-xl border-t border-[#DDE3DD] dark:border-white/[0.16] px-1 py-1 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_-8px_28px_rgba(0,0,0,0.6)]"
        style={{ paddingBottom: 'calc(0.375rem + env(safe-area-inset-bottom, 0px))' }}
      >
        {[
          {
            id: 'home',
            label: 'Home',
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            ),
          },
          {
            id: 'resume-builder',
            label: 'Resume',
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            ),
          },
          {
            id: 'resume-screener',
            label: 'Screener',
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            ),
          },
          {
            id: 'ai-interview',
            label: 'Interview',
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            ),
          },
          {
            id: 'roadmap',
            label: 'Roadmap',
            icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            ),
          },
        ].map((tab) => {
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleNavigation(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all touch-target text-center ${
                isActive
                  ? 'text-[#2F6B4F] dark:text-[#F0584D] font-semibold'
                  : 'text-[#667168] dark:text-[#969491] hover:text-[#17221B] dark:hover:text-white'
              }`}
            >
              <div className={`p-1 rounded-lg ${isActive ? 'bg-[#D8E8DC]/60 dark:bg-[#17171A]' : ''}`}>
                {tab.icon}
              </div>
              <span className="text-[10px] tracking-tight mt-0.5 leading-none">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Insufficient Credits Global Modal */}
      <InsufficientCreditsModal onNavigateToPricing={handleNavigation} />

      {/* Admin / Developer Credit State Inspector (Dev Only: Ctrl+Shift+C) */}
      {import.meta.env.DEV && <AdminCreditInspectorModal />}

      {/* Loading Animation or Content */}
      <div className="relative z-10 w-full min-w-0 flex-1 pt-14 md:pt-0 pb-24 md:pb-0">
        {!isLoading && !['resume-builder', 'resume-screener', 'ai-interview', 'roadmap'].includes(activeSection) && (
          <SidebarNavigation
            isOpen={sidebarOpen}
            toggleSidebar={toggleSidebar}
            activeSection={activeSection}
            setActiveSection={handleNavigation}
          />
        )}
        {isLoading ? (
          <PageLoadingSkeleton variant="workspace" />
        ) : (
          <>
            {visitedSections.includes('resume-builder') && (
              <div className={activeSection === 'resume-builder' ? 'block' : 'hidden'}>
                <ErrorBoundary onReset={() => handleNavigation('home')}>
                  <ResumeBuilder />
                </ErrorBoundary>
              </div>
            )}
            {visitedSections.includes('resume-screener') && (
              <div className={activeSection === 'resume-screener' ? 'block' : 'hidden'}>
                <ErrorBoundary onReset={() => handleNavigation('home')}>
                  <ResumeScreener />
                </ErrorBoundary>
              </div>
            )}
            {visitedSections.includes('ai-interview') && (
              <div className={activeSection === 'ai-interview' ? 'block' : 'hidden'}>
                <ErrorBoundary onReset={() => handleNavigation('home')}>
                  <AIInterview />
                </ErrorBoundary>
              </div>
            )}
            {visitedSections.includes('roadmap') && (
              <div className={activeSection === 'roadmap' ? 'block' : 'hidden'}>
                <ErrorBoundary onReset={() => handleNavigation('home')}>
                  <Roadmap />
                </ErrorBoundary>
              </div>
            )}
            {(!['resume-builder', 'resume-screener', 'ai-interview', 'roadmap'].includes(activeSection) ||
              visitedSections.some((s) => !['resume-builder', 'resume-screener', 'ai-interview', 'roadmap'].includes(s))) && (
              <div className={!['resume-builder', 'resume-screener', 'ai-interview', 'roadmap'].includes(activeSection) ? 'block' : 'hidden'}>
                <ErrorBoundary onReset={() => handleNavigation('home')}>
                  <MainContent
                    onNavigateToAIInterview={() => handleNavigation('ai-interview')}
                    activeSection={activeSection}
                    onNavigateSection={handleNavigation}
                  />
                </ErrorBoundary>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AppLayout;
