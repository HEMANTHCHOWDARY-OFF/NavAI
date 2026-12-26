import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ThemeToggle } from '../contexts/ThemeContext';
import AuthShowcasePanel from './AuthShowcasePanel';
import AppAmbientBackground from './AppAmbientBackground';

const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 72;

const PasswordToggleIcon = ({ visible }) => (
  visible ? (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  )
);

const ResetPassword = () => {
  const {
    authEvent,
    session,
    isLoading: authLoading,
    updatePassword,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Detect if user arrived via a Supabase recovery link or holds a recovery/active session
  const hasRecoveryParams =
    location.hash.includes('type=recovery') ||
    location.search.includes('type=recovery') ||
    location.search.includes('code=');
  const canUpdatePassword = authEvent === 'PASSWORD_RECOVERY' || !!session || hasRecoveryParams;

  useEffect(() => {
    if (location.hash.includes('error_description=')) {
      const params = new URLSearchParams(location.hash.replace(/^#/, ''));
      const desc = params.get('error_description');
      if (desc) {
        setError(desc.replace(/\+/g, ' '));
      }
    }
  }, [location.hash]);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (newPassword.length > MAX_PASSWORD_LENGTH) {
      setError(`Password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      await updatePassword(newPassword);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to update password. The reset link may have expired.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8F3] dark:bg-[#060606] text-[#17221B] dark:text-[#F0EEEC] px-4 sm:px-6 py-5 sm:py-6 relative overflow-x-hidden selection:bg-[#D8E8DC] dark:selection:bg-[#F0584D]/30 selection:text-[#17221B] dark:selection:text-white font-['Inter',sans-serif]">
      <AppAmbientBackground />
      {/* Background ambient accents */}
      <div className="dark:hidden absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#D8E8DC]/60 blur-3xl pointer-events-none" />
      <div className="dark:hidden absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-[#E7B65A]/15 blur-3xl pointer-events-none" />

      <div className="max-w-5xl w-full relative z-10">
        {/* Top Back Navigation */}
        <div className="mb-3 sm:mb-4 flex items-center justify-between max-w-md mx-auto lg:max-w-none">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full text-xs font-medium text-[#667168] dark:text-[#B5B3B0] hover:text-[#17221B] dark:hover:text-[#F0EEEC] bg-[#FFFFFF]/80 lg:bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B4F] dark:focus-visible:ring-[#F0584D]"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Sign In</span>
          </Link>
        </div>

        {/* Combined Card on Desktop (lg+), Direct-on-Page on Mobile */}
        <div className="lg:bg-[#FFFFFF] lg:dark:bg-[#0E0E10] lg:rounded-3xl lg:shadow-[0_20px_50px_rgba(23,34,27,0.05)] lg:dark:shadow-[0_25px_60px_rgba(0,0,0,0.8)] lg:border lg:border-[#DDE3DD] lg:dark:border-white/10 lg:overflow-hidden">
          <div className="flex flex-col lg:flex-row items-stretch">

            {/* Left Side - Update Password Form */}
            <div className="flex-1 py-1 sm:py-2 lg:p-8 xl:p-9 max-w-md mx-auto w-full lg:max-w-none flex flex-col justify-center">
              {/* App Brand Header */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-3.5">
                  <div
                    className="flex items-center space-x-3 cursor-pointer group"
                    onClick={() => navigate('/')}
                  >
                    <div className="relative w-9 h-9 flex items-center justify-center">
                      <svg viewBox="0 0 32 32" className="w-8 h-8 transform group-hover:rotate-12 transition-transform duration-500 ease-out" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.25" strokeLinejoin="round" className="opacity-40 dark:stroke-white dark:opacity-60" />
                        <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" className="dark:stroke-[#F0584D]" />
                        <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.12" className="dark:fill-[#F0584D]" />
                        <polygon points="4,9.5 16,16 4,22.5" fill="#D8E8DC" fillOpacity="0.45" className="dark:fill-[#F47167]/20" />
                        <circle cx="16" cy="16" r="2.2" fill="#E7B65A" className="dark:fill-[#E5E3E1]" />
                      </svg>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#17221B] dark:text-[#F0EEEC]">
                      Nav<span className="text-[#2F6B4F] dark:text-[#F0584D]">AI</span>
                    </h1>
                  </div>
                  <ThemeToggle showLabel />
                </div>

                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#17221B] dark:text-[#F0EEEC] mb-1 tracking-tight">
                    Update your password
                  </h2>
                  <p className="text-[#667168] dark:text-[#969491] text-xs sm:text-sm leading-relaxed">
                    {canUpdatePassword
                      ? 'Enter a new password to continue to your account.'
                      : 'This reset link is invalid or has expired.'}
                  </p>
                </div>
              </div>

              {error && (
                <div className="mb-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-400 px-4 py-3 rounded-xl text-xs font-medium">
                  {error}
                </div>
              )}

              {authLoading && hasRecoveryParams ? (
                <div className="py-8 text-center text-xs text-[#667168] dark:text-[#969491]">
                  Verifying reset link...
                </div>
              ) : canUpdatePassword ? (
                <form onSubmit={handleUpdatePassword} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-mono text-[#667168] dark:text-[#969491] uppercase tracking-wider mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        name="newPassword"
                        placeholder="Minimum 6 characters"
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          if (error) setError('');
                        }}
                        minLength={MIN_PASSWORD_LENGTH}
                        maxLength={MAX_PASSWORD_LENGTH}
                        required
                        autoComplete="new-password"
                        className="w-full px-3.5 py-2.5 pr-11 bg-[#FFFFFF] lg:bg-[#F7F8F3] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-xl focus:border-[#2F6B4F] dark:focus:border-[#F0584D] focus:ring-1 focus:ring-[#2F6B4F] dark:focus:ring-[#F0584D] outline-none transition-all text-[#17221B] dark:text-[#F0EEEC] placeholder-[#8C968E] text-sm shadow-sm lg:shadow-none dark:shadow-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667168] dark:text-[#969491] hover:text-[#17221B] dark:hover:text-[#F0EEEC] focus:outline-none p-1 rounded-md"
                        tabIndex={-1}
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      >
                        <PasswordToggleIcon visible={showNewPassword} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-[#667168] dark:text-[#969491] uppercase tracking-wider mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        placeholder="Re-enter your new password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          if (error) setError('');
                        }}
                        minLength={MIN_PASSWORD_LENGTH}
                        maxLength={MAX_PASSWORD_LENGTH}
                        required
                        autoComplete="new-password"
                        className="w-full px-3.5 py-2.5 pr-11 bg-[#FFFFFF] lg:bg-[#F7F8F3] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-xl focus:border-[#2F6B4F] dark:focus:border-[#F0584D] focus:ring-1 focus:ring-[#2F6B4F] dark:focus:ring-[#F0584D] outline-none transition-all text-[#17221B] dark:text-[#F0EEEC] placeholder-[#8C968E] text-sm shadow-sm lg:shadow-none dark:shadow-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667168] dark:text-[#969491] hover:text-[#17221B] dark:hover:text-[#F0EEEC] focus:outline-none p-1 rounded-md"
                        tabIndex={-1}
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        <PasswordToggleIcon visible={showConfirmPassword} />
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] hover:bg-[#25563e] dark:hover:opacity-95 text-[#F7F8F3] py-3 px-4 rounded-xl font-medium tracking-tight transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_16px_rgba(47,107,79,0.25)] dark:shadow-[0_4px_20px_rgba(236,76,69,0.35)] flex items-center justify-center mt-2"
                  >
                    {isSubmitting ? <span>Updating password...</span> : <span>Update Password & Continue →</span>}
                  </button>
                </form>
              ) : (
                <div className="space-y-3.5">
                  <p className="text-xs text-[#667168] dark:text-[#969491] leading-relaxed">
                    Go back to the Sign In page, enter your email address, and click <span className="font-medium text-[#17221B] dark:text-[#F0EEEC]">Forgot password?</span> to receive a new link.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="w-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] hover:bg-[#25563e] dark:hover:opacity-95 text-[#F7F8F3] py-3 px-4 rounded-xl font-medium tracking-tight transition-all duration-200 shadow-[0_4px_16px_rgba(47,107,79,0.25)] dark:shadow-[0_4px_20px_rgba(236,76,69,0.35)] flex items-center justify-center"
                  >
                    <span>Back to Sign In →</span>
                  </button>
                </div>
              )}
            </div>

            {/* Right Side - Editorial Workspace Showcase */}
            <AuthShowcasePanel mode="login" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
