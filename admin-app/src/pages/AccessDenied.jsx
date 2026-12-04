import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, LogOut } from 'lucide-react';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ThemeToggle } from '../contexts/ThemeContext';

export const AccessDenied = () => {
  const { user, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F7] dark:bg-[#050505] text-[#171615] dark:text-[#F5F3F0] flex items-center justify-center p-4 font-sans relative transition-colors">
      <div className="fixed top-5 right-5 z-20">
        <ThemeToggle showLabel />
      </div>

      <div className="w-full max-w-lg bg-[#FFFFFF] dark:bg-[#111111] border border-rose-200 dark:border-rose-900/50 rounded-2xl p-8 shadow-2xl text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-rose-600" />

        <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/80 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h1 className="text-xl font-bold text-[#171615] dark:text-[#F5F3F0] mb-2">
          Access Denied (403 Forbidden)
        </h1>
        <p className="text-xs text-[#66615C] dark:text-[#B2ADA7] mb-6 leading-relaxed">
          The authenticated identity{' '}
          <span className="text-[#171615] dark:text-[#F5F3F0] font-mono font-medium">{user?.email}</span> is
          a registered platform account, but has not been granted an active administrator role in the NavAI security matrix.
        </p>

        <div className="p-4 rounded-xl bg-[#FAF9F7] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-left text-xs space-y-2 mb-6">
          <p className="font-semibold text-[#171615] dark:text-[#F5F3F0]">Security Notice:</p>
          <p className="text-[#66615C] dark:text-[#B2ADA7]">
            • Privileged endpoints and dashboard access require explicit provisioning by a{' '}
            <span className="text-[#2F6B4F] dark:text-[#FFD078] font-mono">super_admin</span>.
          </p>
          <p className="text-[#66615C] dark:text-[#B2ADA7]">
            • Public registration or self-elevation cannot grant administrative access.
          </p>
          <p className="text-[#66615C] dark:text-[#B2ADA7]">
            • This access attempt has been logged in the security ledger.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={handleLogout}
            className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-md"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Current Account</span>
          </button>
        </div>
      </div>
    </div>
  );
};
