import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ThemeToggle } from '../contexts/ThemeContext';
import { subscribeToSystemSettings } from '../services/systemSettingsService';
import AuthShowcasePanel from './AuthShowcasePanel';
import AppAmbientBackground from './AppAmbientBackground';

const MAX_NAME_LENGTH = 40;
const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_LENGTH = 72;

const Register = () => {

  const { signUpWithSupabase, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    terms: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [registrationOpen, setRegistrationOpen] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToSystemSettings((settings) => {
      if (settings?.registrationOpen) {
        setRegistrationOpen(settings.registrationOpen.enabled);
      }
    });
    return unsubscribe;
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    if (error) setError('');
  };

  const handleGoogleLogin = async () => {
    if (!registrationOpen) {
      setError('New registrations are currently paused by the platform administrator.');
      return;
    }
    try {
      setIsLoading(true);
      setError('');
      await loginWithGoogle();
    } catch (err) {
      console.error('Google signup error:', err);
      setError(err.message || 'Failed to sign up with Google');
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    if (!formData.fullName.trim() || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields');
      return false;
    }
    if (formData.fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters long');
      return false;
    }
    if (formData.fullName.trim().length > MAX_NAME_LENGTH) {
      setError(`Full name must be ${MAX_NAME_LENGTH} characters or fewer`);
      return false;
    }
    if (formData.email.length > MAX_EMAIL_LENGTH) {
      setError(`Email must be ${MAX_EMAIL_LENGTH} characters or fewer`);
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return false;
    }
    if (formData.password.length > MAX_PASSWORD_LENGTH) {
      setError(`Password must be ${MAX_PASSWORD_LENGTH} characters or fewer`);
      return false;
    }
    const hasUpperCase = /[A-Z]/.test(formData.password);
    const hasLowerCase = /[a-z]/.test(formData.password);
    const hasNumbers = /\d/.test(formData.password);
    if (!hasUpperCase || !hasLowerCase || !hasNumbers) {
      setError('Password must contain at least one uppercase letter, one lowercase letter, and one number');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (!formData.terms) {
      setError('Please accept the Terms of Service and Privacy Policy');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!registrationOpen) {
      setError('New registrations are currently paused by the platform administrator.');
      return;
    }
    if (!validateForm()) return;

    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const data = await signUpWithSupabase({
        email: formData.email,
        password: formData.password,
        name: formData.fullName.trim(),
        role: 'Job Seeker'
      });

      if (data?.session) {
        navigate('/', { state: { justLoggedIn: true } });
      } else {
        setSuccessMessage('Account created successfully! Check your email to confirm your account or log in.');
        setTimeout(() => navigate('/login'), 3500);
      }
    } catch (sbError) {
      setError(sbError.message || 'An error occurred during registration');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8F3] dark:bg-[#060606] text-[#17221B] dark:text-[#F0EEEC] px-4 sm:px-6 py-5 sm:py-6 relative overflow-x-hidden selection:bg-[#D8E8DC] dark:selection:bg-[#F0584D]/30 selection:text-[#17221B] dark:selection:text-white font-['Inter',sans-serif]">
      <AppAmbientBackground />
      {/* Background ambient accents */}
      <div className="dark:hidden absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#D8E8DC]/60 blur-3xl pointer-events-none" />
      <div className="dark:hidden absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-[#E7B65A]/15 blur-3xl pointer-events-none" />

      <div className="max-w-5xl w-full relative z-10">
        {/* Top Back Navigation (Mobile & Desktop) */}
        <div className="mb-3 sm:mb-4 flex items-center justify-between max-w-md mx-auto lg:max-w-none">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full text-xs font-medium text-[#667168] dark:text-[#B5B3B0] hover:text-[#17221B] dark:hover:text-[#F0EEEC] bg-[#FFFFFF]/80 lg:bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B4F] dark:focus-visible:ring-[#F0584D]"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="lg:bg-[#FFFFFF] lg:dark:bg-[#0E0E10] lg:rounded-3xl lg:shadow-[0_20px_50px_rgba(23,34,27,0.05)] lg:dark:shadow-[0_25px_60px_rgba(0,0,0,0.8)] lg:border lg:border-[#DDE3DD] lg:dark:border-white/10 lg:overflow-hidden">
          <div className="flex flex-col lg:flex-row items-stretch">
            
            {/* Form Side */}
            <div className="flex-1 w-full py-1 sm:py-2 lg:p-8 xl:p-9 max-w-md mx-auto lg:max-w-none">
              <div className="mb-4 sm:mb-5">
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
                  <h2 className="text-xl sm:text-2xl font-bold text-[#17221B] dark:text-[#F0EEEC] mb-1 tracking-tight">Create your account</h2>
                  <p className="text-[#667168] dark:text-[#969491] text-xs sm:text-sm leading-relaxed">
                    Join NavAI and start creating with intelligent tools.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                {!registrationOpen && (
                  <div className="bg-amber-50 dark:bg-[#17171A] border border-amber-200 dark:border-[#F0584D]/30 text-amber-800 dark:text-[#E5E3E1] px-4 py-3 rounded-xl text-xs font-medium">
                    Public candidate registration is currently paused by the administrator. Existing accounts can still sign in.
                  </div>
                )}

                {error && (
                  <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-400 px-4 py-3 rounded-xl text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{error}</span>
                      {(error.toLowerCase().includes('rate limit') || error.toLowerCase().includes('already registered')) && (
                        <button
                          type="button"
                          onClick={() => navigate('/login')}
                          className="text-xs font-semibold bg-rose-100 hover:bg-rose-200 text-rose-800 px-2.5 py-1 rounded-lg transition-colors"
                        >
                          Go to Login
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {successMessage && (
                  <div className="bg-[#D8E8DC] dark:bg-[#17171A] border border-[#2F6B4F]/30 dark:border-[#F0584D]/30 text-[#2F6B4F] dark:text-[#E5E3E1] px-4 py-3 rounded-xl text-xs font-medium">
                    {successMessage}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-mono text-[#667168] dark:text-[#969491] uppercase tracking-wider mb-1.5">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    placeholder="Alex Morgan"
                    value={formData.fullName}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={MAX_NAME_LENGTH}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#FFFFFF] lg:bg-[#F7F8F3] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-xl focus:border-[#2F6B4F] dark:focus:border-[#F0584D] focus:ring-1 focus:ring-[#2F6B4F] dark:focus:ring-[#F0584D] outline-none transition-all text-[#17221B] dark:text-[#F0EEEC] placeholder-[#8C968E] text-sm shadow-sm lg:shadow-none dark:shadow-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#667168] dark:text-[#969491] uppercase tracking-wider mb-1.5">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="name@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    maxLength={MAX_EMAIL_LENGTH}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#FFFFFF] lg:bg-[#F7F8F3] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-xl focus:border-[#2F6B4F] dark:focus:border-[#F0584D] focus:ring-1 focus:ring-[#2F6B4F] dark:focus:ring-[#F0584D] outline-none transition-all text-[#17221B] dark:text-[#F0EEEC] placeholder-[#8C968E] text-sm shadow-sm lg:shadow-none dark:shadow-none"
                  />
                </div>

                {/* Password Field with Toggle */}
                <div>
                  <label className="block text-xs font-mono text-[#667168] dark:text-[#969491] uppercase tracking-wider mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      minLength={8}
                      maxLength={MAX_PASSWORD_LENGTH}
                      required
                      className="w-full px-3.5 py-2.5 pr-11 bg-[#FFFFFF] lg:bg-[#F7F8F3] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-xl focus:border-[#2F6B4F] dark:focus:border-[#F0584D] focus:ring-1 focus:ring-[#2F6B4F] dark:focus:ring-[#F0584D] outline-none transition-all text-[#17221B] dark:text-[#F0EEEC] placeholder-[#8C968E] text-sm shadow-sm lg:shadow-none dark:shadow-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667168] dark:text-[#969491] hover:text-[#17221B] dark:hover:text-[#F0EEEC] focus:outline-none p-1 rounded-md"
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

                {/* Confirm Password Field with Toggle */}
                <div>
                  <label className="block text-xs font-mono text-[#667168] dark:text-[#969491] uppercase tracking-wider mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      minLength={8}
                      maxLength={MAX_PASSWORD_LENGTH}
                      required
                      className="w-full px-3.5 py-2.5 pr-11 bg-[#FFFFFF] lg:bg-[#F7F8F3] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-xl focus:border-[#2F6B4F] dark:focus:border-[#F0584D] focus:ring-1 focus:ring-[#2F6B4F] dark:focus:ring-[#F0584D] outline-none transition-all text-[#17221B] dark:text-[#F0EEEC] placeholder-[#8C968E] text-sm shadow-sm lg:shadow-none dark:shadow-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667168] dark:text-[#969491] hover:text-[#17221B] dark:hover:text-[#F0EEEC] focus:outline-none p-1 rounded-md"
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? (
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

                <div className="flex items-center pt-1">
                  <input
                    type="checkbox"
                    name="terms"
                    checked={formData.terms}
                    onChange={handleChange}
                    required
                    className="h-4 w-4 text-[#2F6B4F] dark:accent-[#F0584D] accent-[#2F6B4F] rounded border-[#DDE3DD] dark:border-white/10"
                  />
                  <label className="ml-2 block text-xs text-[#667168] dark:text-[#969491]">
                    I accept the <Link to="/terms" className="text-[#2F6B4F] dark:text-[#F0584D] font-semibold underline underline-offset-2">Terms of Service</Link> and <Link to="/privacy" className="text-[#2F6B4F] dark:text-[#F0584D] font-semibold underline underline-offset-2">Privacy Policy</Link>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] hover:bg-[#25563e] dark:hover:opacity-95 text-[#F7F8F3] py-3 px-4 rounded-xl font-medium tracking-tight transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_16px_rgba(47,107,79,0.25)] dark:shadow-[0_4px_20px_rgba(236,76,69,0.35)] flex items-center justify-center space-x-2 mt-1.5"
                >
                  {isLoading ? 'Creating Account...' : 'Create Account →'}
                </button>

                <div className="text-center mt-3">
                  <button
                    onClick={() => navigate('/login')}
                    type="button"
                    className="text-xs text-[#667168] dark:text-[#969491] hover:text-[#17221B] dark:hover:text-[#F0EEEC] transition-colors py-1"
                  >
                    Already have an account? <span className="text-[#2F6B4F] dark:text-[#F0584D] font-semibold underline underline-offset-4">Sign in</span>
                  </button>
                </div>
              </form>

              <div className="mt-4 pt-4 border-t border-[#DDE3DD] dark:border-white/10 space-y-2">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="w-full min-h-[42px] flex items-center justify-center bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-xl py-2.5 px-4 hover:bg-[#F7F8F3] dark:hover:bg-white/5 transition-all text-xs font-medium text-[#17221B] dark:text-[#F0EEEC]"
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

            {/* Right Side Showcase */}
            <AuthShowcasePanel mode="register" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
