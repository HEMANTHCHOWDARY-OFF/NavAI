import React from 'react';
import { ShieldAlert, LogOut, ArrowLeft } from 'lucide-react';
import { useAdminAuth } from '../contexts/AdminAuthContext';

export const AccessDenied = () => {
  const { user, logout } = useAdminAuth();

  return (
    <div className="min-h-screen bg-[#070D1F] text-slate-100 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-lg bg-[#0F172A] border border-rose-900/50 rounded-2xl p-8 shadow-2xl text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-rose-600" />

        <div className="w-14 h-14 rounded-2xl bg-rose-950/60 border border-rose-800/80 text-rose-400 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h1 className="text-xl font-bold text-white mb-2">Access Denied (403 Forbidden)</h1>
        <p className="text-xs text-slate-400 mb-6 leading-relaxed">
          The authenticated identity <span className="text-white font-mono font-medium">{user?.email}</span> is
          a registered platform account, but has not been granted an active administrator role in the NavAI security matrix.
        </p>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-left text-xs space-y-2 mb-6">
          <p className="font-semibold text-slate-300">Security Notice:</p>
          <p className="text-slate-400">
            • Privileged endpoints and dashboard access require explicit provisioning by a <span className="text-purple-400 font-mono">super_admin</span>.
          </p>
          <p className="text-slate-400">
            • Public registration or self-elevation cannot grant administrative access.
          </p>
          <p className="text-slate-400">
            • This access attempt has been logged in the security ledger.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={logout}
            className="py-2 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-md"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Current Account</span>
          </button>
        </div>
      </div>
    </div>
  );
};
