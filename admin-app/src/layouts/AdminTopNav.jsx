import React from 'react';
import { Sun, Moon, Shield, Activity, ChevronRight } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAdminAuth } from '../contexts/AdminAuthContext';

const PATH_TITLES = {
  '/': 'Overview Dashboard',
  '/users': 'User Management & Accounts',
  '/login-analytics': 'Login & Session Analytics',
  '/resumes': 'Resume Document Repository',
  '/screenings': 'Deep Resume Screenings',
  '/interviews': 'AI Mock Interview Sessions',
  '/question-generator': 'Interview Question Generator Telemetry',
  '/ai-monitoring': 'AI Provider Usage & Latency Monitoring',
  '/payments': 'Payments & Transaction Ledger',
  '/analytics': 'Platform Analytics & Aggregated Reports',
  '/support': 'Support Desk & User Feedback',
  '/audit-logs': 'Audit Logs & Security Ledger',
  '/roles': 'Administrator Roles & RBAC',
  '/settings': 'Global System Settings',
};

export const AdminTopNav = ({ isCollapsed, toggleCollapsed }) => {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const { adminRole } = useAdminAuth();

  const currentTitle = PATH_TITLES[location.pathname] || 'Administration';

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between sticky top-0 z-30 transition-colors shadow-sm">
      {/* Left: Breadcrumb */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          NavAI Admin
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <h1 className="text-sm font-bold text-slate-900 dark:text-white">
          {currentTitle}
        </h1>
      </div>

      {/* Right: Operational Status + Theme Toggle */}
      <div className="flex items-center gap-3">
        {/* Worker API Health Pill */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Worker API Active</span>
        </div>

        {/* Security Tier Indicator */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-[11px] font-medium">
          <Shield className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>RLS & Token Guard</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
