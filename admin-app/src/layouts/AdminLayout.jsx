import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { AdminTopNav } from './AdminTopNav';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { useAdminUiStore } from '../stores/adminUiStore';

export const AdminLayout = () => {
  const isCollapsed = useAdminUiStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useAdminUiStore((s) => s.setSidebarCollapsed);
  const saveScrollPosition = useAdminUiStore((s) => s.saveScrollPosition);
  const getScrollPosition = useAdminUiStore((s) => s.getScrollPosition);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { isAuthenticated, isAccessDenied, isLoading } = useAdminAuth();
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);

  useEffect(() => {
    const prevPath = prevPathRef.current;
    const nextPath = location.pathname;
    if (prevPath !== nextPath) {
      saveScrollPosition(prevPath, window.scrollY || 0);
      prevPathRef.current = nextPath;
      const savedY = getScrollPosition(nextPath);
      const raf = requestAnimationFrame(() => {
        window.scrollTo(0, savedY);
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [location.pathname, saveScrollPosition, getScrollPosition]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] dark:bg-[#050505] flex items-center justify-center font-sans transition-colors">
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 border-2 border-[#2F6B4F] dark:border-[#FF7028] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-xs font-mono text-[#66615C] dark:text-[#B2ADA7]">
            Verifying Mission Control Authorization...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isAccessDenied) {
    return <Navigate to="/access-denied" replace />;
  }

  return (
    <div className="min-h-screen bg-[#FAF9F7] dark:bg-[#050505] text-[#171615] dark:text-[#F5F3F0] flex flex-col font-sans selection:bg-[#D8E8DC] selection:text-[#17221B] dark:selection:bg-[#FF7028]/35 dark:selection:text-white transition-colors">
      <AdminSidebar
        isCollapsed={isCollapsed}
        toggleCollapsed={() => setSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileOpen}
        closeMobile={() => setIsMobileOpen(false)}
      />

      <div
        className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${
          isCollapsed ? 'md:ml-16' : 'md:ml-64'
        }`}
      >
        <AdminTopNav
          isCollapsed={isCollapsed}
          toggleCollapsed={() => setSidebarCollapsed((prev) => !prev)}
          openMobile={() => setIsMobileOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
