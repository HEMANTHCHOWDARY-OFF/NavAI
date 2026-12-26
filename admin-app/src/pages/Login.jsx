import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ThemeToggle } from '../contexts/ThemeContext';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, isAuthenticated, isAccessDenied } = useAdminAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (isAuthenticated && !isAccessDenied) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, isAccessDenied, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F7] dark:bg-transparent text-[#171615] dark:text-[#F0EEEC] flex items-center justify-center p-4 selection:bg-[#D8E8DC] selection:text-[#17221B] dark:selection:bg-[#F0584D]/35 dark:selection:text-white font-sans relative transition-colors">
      {/* Top-right Theme Toggle */}
      <div className="fixed top-5 right-5 z-20">
        <ThemeToggle showLabel />
      </div>

      <div className="w-full max-w-md bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-8 shadow-[0_12px_40px_rgba(23,34,27,0.06)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.6)] relative overflow-hidden">
        {/* Decorative Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#2F6B4F] via-[#3d8b66] to-[#E7B65A] dark:from-[#F0584D] dark:via-[#F47167] dark:to-[#E5E3E1]" />

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#D8E8DC]/70 dark:bg-[#17171A] border border-[#2F6B4F]/20 dark:border-[#F0584D]/30 flex items-center justify-center mb-3 shadow-sm">
            <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.25" strokeLinejoin="round" className="opacity-40 dark:stroke-white dark:opacity-60" />
              <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" className="dark:stroke-[#F0584D]" />
              <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.15" className="dark:fill-[#F0584D]" />
              <polygon points="4,9.5 16,16 4,22.5" fill="#D8E8DC" fillOpacity="0.5" className="dark:fill-[#F47167]/20" />
              <circle cx="16" cy="16" r="2.2" fill="#E7B65A" className="dark:fill-[#E5E3E1]" />
            </svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#171615] dark:text-[#F0EEEC]">
            Nav<span className="text-[#2F6B4F] dark:text-[#F0584D]">AI</span> Mission Control
          </h1>
          <p className="text-xs text-[#66615C] dark:text-[#B5B3B0] mt-1">
            Platform Administration & Security Gateway
          </p>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Authorization Failure</p>
              <p className="mt-0.5 opacity-90">{errorMsg}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#171615] dark:text-[#F0EEEC] mb-1.5 uppercase tracking-wider">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#858079] dark:text-[#8A8885]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@navai.com"
                className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-[#DDE3DD] dark:border-white/10 bg-[#FAF9F7] dark:bg-[#17171A] text-[#171615] dark:text-[#F0EEEC] placeholder-[#858079] dark:placeholder-[#8A8885] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/40 dark:focus:ring-[#F0584D]/40 focus:border-[#2F6B4F] dark:focus:border-[#F0584D] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#171615] dark:text-[#F0EEEC] mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#858079] dark:text-[#8A8885]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-[#DDE3DD] dark:border-white/10 bg-[#FAF9F7] dark:bg-[#17171A] text-[#171615] dark:text-[#F0EEEC] placeholder-[#858079] dark:placeholder-[#8A8885] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/40 dark:focus:ring-[#F0584D]/40 focus:border-[#2F6B4F] dark:focus:border-[#F0584D] transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-2.5 px-4 rounded-xl bg-[#2F6B4F] hover:bg-[#23533c] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] dark:hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            {isSubmitting ? (
              <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <>
                <span>Authenticate Session</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#DDE3DD] dark:border-white/10 text-center">
          <p className="text-[11px] text-[#858079] dark:text-[#8A8885] flex items-center justify-center gap-1.5">
            <Lock className="w-3 h-3" />
            <span>Encrypted bearer token authorization with Supabase Auth & Cloudflare WAF</span>
          </p>
        </div>
      </div>
    </div>
  );
};
