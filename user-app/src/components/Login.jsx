import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ThemeToggle } from '../contexts/ThemeContext';
import AuthShowcasePanel from './AuthShowcasePanel';
import AccountAlreadyActive from './AccountAlreadyActive';

const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_LENGTH = 72;

const Login = () => {

  const {
    login,
    loginAsDemo,
    loginWithSupabase,
    loginWithGoogle,
    resetPassword,
    resendConfirmationEmail,
    blockedSessionInfo,
    retryBlockedLogin,
    clearBlockedSession,
  } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleDemoLogin = () => {
    loginAsDemo();
    navigate('/', { state: { justLoggedIn: true, isDemo: true } });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
    if (successMessage) setSuccessMessage('');
  };

  const handleResendConfirmation = async () => {
    if (!formData.email) {
      setError('Please enter your email address to resend confirmation');
      return;
    }
    try {
      setIsResending(true);
      setError('');
      await resendConfirmationEmail(formData.email);
      setSuccessMessage(`Confirmation email sent to ${formData.email}! Please check your inbox and spam folder.`);
    } catch (err) {
      setError(err.message || 'Failed to resend confirmation email');
    } finally {
      setIsResending(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email) {
      setError('Please enter your email address to reset your password');
      return;
    }
    try {
      setIsLoading(true);
      setError('');
      await resetPassword(formData.email);
      setSuccessMessage('Password reset link sent! Please check your email inbox.');
    } catch (err) {
      setError(err.message || 'Failed to send password reset email');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      setError('');
      await loginWithGoogle();
    } catch (err) {
      console.error('Google login error:', err);
      setError(err.message || 'Failed to sign in with Google');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.email.length > MAX_EMAIL_LENGTH) {
      setError(`Email must be ${MAX_EMAIL_LENGTH} characters or fewer`);
      return;
    }
    if (formData.password.length > MAX_PASSWORD_LENGTH) {
      setError(`Password must be ${MAX_PASSWORD_LENGTH} characters or fewer`);
      return;
    }
    setIsLoading(true);
    setError('');

    try {
      await loginWithSupabase({
        email: formData.email,
        password: formData.password,
      });
      navigate('/', { state: { justLoggedIn: true } });
    } catch (sbError) {
      if (sbError?.code === 'ACCOUNT_ALREADY_ACTIVE') {
        setError('');
      } else {
        setError(sbError.message || 'Invalid email or password');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (blockedSessionInfo) {
    return (
      <AccountAlreadyActive
        activeSession={blockedSessionInfo.activeSession}
        email={blockedSessionInfo.email || formData.email}
        onTryAgain={retryBlockedLogin}
        onBackToLogin={clearBlockedSession}
      />
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8F3] dark:bg-[#050505] text-[#17221B] dark:text-[#F5F3F0] px-4 sm:px-6 py-5 sm:py-6 relative overflow-x-hidden selection:bg-[#D8E8DC] dark:selection:bg-[#FF7028]/30 selection:text-[#17221B] dark:selection:text-white font-['Inter',sans-serif]">
      {/* Background ambient accents */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#D8E8DC]/60 dark:bg-[#FF7028]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-[#E7B65A]/15 dark:bg-[#A63812]/15 blur-3xl pointer-events-none" />

      <div className="max-w-5xl w-full relative z-10">
        {/* Top Back Navigation (Mobile & Desktop) */}
        <div className="mb-3 sm:mb-4 flex items-center justify-between max-w-md mx-auto lg:max-w-none">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full text-xs font-medium text-[#667168] dark:text-[#B2ADA7] hover:text-[#17221B] dark:hover:text-[#F5F3F0] bg-[#FFFFFF]/80 lg:bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B4F] dark:focus-visible:ring-[#FF7028]"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Combined Card on Desktop (lg+), Direct-on-Page on Mobile */}
        <div className="lg:bg-[#FFFFFF] lg:dark:bg-[#0E0E0E] lg:rounded-3xl lg:shadow-[0_20px_50px_rgba(23,34,27,0.05)] lg:dark:shadow-[0_25px_60px_rgba(0,0,0,0.8)] lg:border lg:border-[#DDE3DD] lg:dark:border-white/10 lg:overflow-hidden">
          <div className="flex flex-col lg:flex-row items-stretch">
            
            {/* Left Side - Login Form */}
            <div className="flex-1 py-1 sm:py-2 lg:p-8 xl:p-9 max-w-md mx-auto w-full lg:max-w-none">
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
                        <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" className="dark:stroke-[#FF7028]" />
                        <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.12" className="dark:fill-[#FF7028]" />
                        <polygon points="4,9.5 16,16 4,22.5" fill="#D8E8DC" fillOpacity="0.45" className="dark:fill-[#FF9B32]/20" />
                        <circle cx="16" cy="16" r="2.2" fill="#E7B65A" className="dark:fill-[#FFD078]" />
                      </svg>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#17221B] dark:text-[#F5F3F0]">
                      Nav<span className="text-[#2F6B4F] dark:text-[#FF7028]">AI</span>
                    </h1>
                  </div>
                  <ThemeToggle showLabel />
                </div>

                {/* Welcome Text */}
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0] mb-1 tracking-tight">Welcome back</h2>
                  <p className="text-[#667168] dark:text-[#8E8B85] text-xs sm:text-sm leading-relaxed">
                    Sign in to access your intelligent workspace and active agents.
                  </p>
                </div>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {error && (
                  <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-400 px-4 py-3 rounded-xl text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{error}</span>
                      {error.toLowerCase().includes('email not confirmed') && (
                        <button
                          type="button"
                          onClick={handleResendConfirmation}
                          disabled={isResending}
                          className="text-xs font-semibold bg-rose-100 hover:bg-rose-200 text-rose-800 px-2.5 py-1 rounded-lg transition-colors disabled:opacity-50"
                        >
                          {isResending ? 'Sending...' : 'Resend Email'}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {successMessage && (
                  <div className="bg-[#D8E8DC] dark:bg-[#171514] border border-[#2F6B4F]/30 dark:border-[#FF7028]/30 text-[#2F6B4F] dark:text-[#FFD078] px-4 py-3 rounded-xl text-xs font-medium">
                    {successMessage}
                  </div>
                )}

                {/* Email Field */}
                <div>
                  <label className="block text-xs font-mono text-[#667168] dark:text-[#8E8B85] uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="name@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    maxLength={MAX_EMAIL_LENGTH}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#FFFFFF] lg:bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl focus:border-[#2F6B4F] dark:focus:border-[#FF7028] focus:ring-1 focus:ring-[#2F6B4F] dark:focus:ring-[#FF7028] outline-none transition-all text-[#17221B] dark:text-[#F5F3F0] placeholder-[#8C968E] text-sm shadow-sm lg:shadow-none dark:shadow-none"
                  />
                </div>

                {/* Password Field */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-mono text-[#667168] dark:text-[#8E8B85] uppercase tracking-wider">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs text-[#2F6B4F] dark:text-[#FF7028] hover:underline transition-colors font-medium"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      maxLength={MAX_PASSWORD_LENGTH}
                      required
                      className="w-full px-3.5 py-2.5 pr-11 bg-[#FFFFFF] lg:bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl focus:border-[#2F6B4F] dark:focus:border-[#FF7028] focus:ring-1 focus:ring-[#2F6B4F] dark:focus:ring-[#FF7028] outline-none transition-all text-[#17221B] dark:text-[#F5F3F0] placeholder-[#8C968E] text-sm shadow-sm lg:shadow-none dark:shadow-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-[#F5F3F0] focus:outline-none p-1 rounded-md"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] hover:bg-[#25563e] dark:hover:opacity-95 text-[#F7F8F3] dark:text-white py-3 px-4 rounded-xl font-medium tracking-tight transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_16px_rgba(47,107,79,0.25)] dark:shadow-[0_4px_20px_rgba(255,112,40,0.35)] flex items-center justify-center space-x-2 mt-2"
                >
                  {isLoading ? <span>Signing in...</span> : <span>Sign In →</span>}
                </button>

                {/* Instant Demo View Access - No Auth Required */}
                <div className="relative my-3 pt-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#DDE3DD] dark:border-white/10"></div>
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-[#F7F8F3] lg:bg-[#FFFFFF] dark:bg-[#050505] lg:dark:bg-[#0E0E0E] px-2 text-[#667168] dark:text-[#8E8B85]">
                      or test directly
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDemoLogin}
                  disabled={isLoading}
                  className="w-full flex items-center justify-between py-3 px-4 rounded-xl font-medium text-xs sm:text-sm transition-all duration-200 border-2 border-dashed border-[#2F6B4F]/40 dark:border-[#FF7028]/40 hover:border-[#2F6B4F] dark:hover:border-[#FF7028] bg-[#FFFFFF] lg:bg-[#F7F8F3] hover:bg-[#D8E8DC]/40 dark:bg-white/5 dark:hover:bg-white/10 text-[#2F6B4F] dark:text-[#FF9B32] shadow-sm group cursor-pointer"
                  title="Explore NavAI workspace instantly without logging in"
                >
                  <div className="flex items-center space-x-2.5">
                    <svg className="w-4 h-4 text-[#2F6B4F] dark:text-[#FF7028] transition-transform group-hover:scale-110 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span className="font-semibold text-[#17221B] dark:text-white">Demo View</span>
                    <span className="text-[11px] text-[#667168] dark:text-[#8E8B85] hidden sm:inline">(No Auth Required)</span>
                  </div>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-[#2F6B4F]/10 dark:bg-[#FF7028]/20 text-[#2F6B4F] dark:text-[#FF9B32] font-semibold">
                    Instant Access &rarr;
                  </span>
                </button>

                {/* Create Account Navigation */}
                <div className="text-center mt-3">
                  <button
                    onClick={() => navigate('/register')}
                    type="button"
                    className="text-xs text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-[#F5F3F0] transition-colors py-1"
                  >
                    Don't have an account? <span className="text-[#2F6B4F] dark:text-[#FF7028] font-semibold underline underline-offset-4">Create one</span>
                  </button>
                </div>
              </form>

              {/* Social Login Options */}
              <div className="mt-4 pt-4 border-t border-[#DDE3DD] dark:border-white/10 space-y-2">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="w-full min-h-[42px] flex items-center justify-center bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl py-2.5 px-4 hover:bg-[#F7F8F3] dark:hover:bg-white/5 transition-all text-xs font-medium text-[#17221B] dark:text-[#F5F3F0]"
                >
                  <svg className="w-4 h-4 mr-2.5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </button>
              </div>
            </div>

            {/* Right Side - Editorial Workspace Showcase */}
            <AuthShowcasePanel mode="login" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
