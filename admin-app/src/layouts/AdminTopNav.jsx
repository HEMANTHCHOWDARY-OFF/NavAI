import React, { useEffect, useState } from 'react';
import { Shield, ChevronRight, Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { ThemeToggle } from '../contexts/ThemeContext';
import { adminApi } from '../services/api';

const PATH_TITLES = {
  '/': 'Overview Dashboard',
  '/users': 'User Management & Accounts',
  '/login-analytics': 'Login & Session Analytics',
  '/ai-monitoring': 'AI Provider Usage & Latency Monitoring',
  '/payments': 'Payments & Transaction Ledger',
  '/analytics': 'Platform Analytics & Aggregated Reports',
  '/support': 'Support Desk & User Feedback',
  '/audit-logs': 'Audit Logs & Security Ledger',
  '/roles': 'Administrator Roles & RBAC',
  '/settings': 'Global System Settings',
};

export const AdminTopNav = ({ openMobile }) => {
  const location = useLocation();
  const currentTitle = PATH_TITLES[location.pathname] || 'Administration';
  const [workerOnline, setWorkerOnline] = useState(null);

  useEffect(() => {
    let mounted = true;
    const onStatus = (e) => {
      if (mounted && typeof e?.detail?.available === 'boolean') {
        setWorkerOnline(e.detail.available);
      }
    };
    window.addEventListener('navai_admin_worker_status', onStatus);

    if (typeof adminApi.workerAvailable === 'boolean') {
      setWorkerOnline(adminApi.workerAvailable);
    } else {
      adminApi.checkWorkerHealth().then((ok) => {
        if (mounted && adminApi.workerAvailable === null) {
          setWorkerOnline(ok);
        } else if (mounted && typeof adminApi.workerAvailable === 'boolean') {
          setWorkerOnline(adminApi.workerAvailable);
        }
      });
    }
    return () => {
      mounted = false;
      window.removeEventListener('navai_admin_worker_status', onStatus);
    };
  }, [location.pathname]);

  return (
    <header className="h-16 bg-[#FFFFFF]/95 dark:bg-[#0A0A0A]/95 backdrop-blur-xl border-b border-[#DDE3DD] dark:border-white/10 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 transition-colors shadow-[0_4px_20px_rgba(23,34,27,0.03)] dark:shadow-none">
      {/* Left: Mobile Menu + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        {openMobile && (
          <button
            onClick={openMobile}
            className="md:hidden p-2 rounded-xl text-[#2F6B4F] dark:text-[#FF7028] bg-[#F7F8F3] dark:bg-white/5 hover:bg-[#D8E8DC]/50 dark:hover:bg-white/10 border border-[#DDE3DD] dark:border-white/10 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}
        <span className="hidden sm:inline text-xs font-semibold text-[#858079] dark:text-[#79736D] uppercase tracking-wider">
          NavAI Admin
        </span>
        <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-[#858079] dark:text-[#79736D]" />
        <h1 className="text-sm font-bold text-[#171615] dark:text-[#F5F3F0] truncate">
          {currentTitle}
        </h1>
      </div>

      {/* Right: Operational Status + User-App Theme Toggle Pill */}
      <div className="flex items-center gap-2.5 flex-shrink-0">
        {/* Live API / Supabase Connection Pill */}
        <div
          className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-medium ${
            workerOnline === false
              ? 'bg-amber-50 dark:bg-[#171514] text-amber-800 dark:text-[#FFD078] border-amber-200 dark:border-[#FF7028]/30'
              : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full animate-pulse ${
              workerOnline === false ? 'bg-amber-500 dark:bg-[#FF7028]' : 'bg-emerald-500'
            }`}
          />
          <span>{workerOnline === false ? 'Direct Supabase Mode' : 'Worker API Active'}</span>
        </div>

        {/* Security Tier Indicator */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D8E8DC]/60 dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FFD078] border border-[#2F6B4F]/20 dark:border-[#FF7028]/30 text-[11px] font-medium">
          <Shield className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF7028]" />
          <span>RLS & Token Guard</span>
        </div>

        {/* Theme Toggle Pill (Exact match with User App) */}
        <ThemeToggle />
      </div>
    </header>
  );
};
