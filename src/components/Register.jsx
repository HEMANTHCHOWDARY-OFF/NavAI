import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ThemeToggle } from '../contexts/ThemeContext';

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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    if (error) setError('');
  };

  const handleGoogleLogin = async () => {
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
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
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
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8F3] dark:bg-[#050505] text-[#17221B] dark:text-[#F5F3F0] px-6 py-12 relative overflow-hidden selection:bg-[#D8E8DC] dark:selection:bg-[#FF7028]/30 selection:text-[#17221B] dark:selection:text-white font-['Inter',sans-serif]">
      {/* Top right Theme Toggle */}
      <div className="fixed top-5 right-6 z-30">
        <ThemeToggle showLabel />
      </div>

      {/* Background ambient accents */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#D8E8DC]/60 dark:bg-[#FF7028]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-[#E7B65A]/15 dark:bg-[#A63812]/15 blur-3xl pointer-events-none" />

      <div className="max-w-5xl w-full relative z-10">
        <div className="bg-[#FFFFFF] dark:bg-[#0E0E0E] rounded-3xl shadow-[0_20px_50px_rgba(23,34,27,0.05)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.8)] border border-[#DDE3DD] dark:border-white/10 overflow-hidden">
          <div className="flex flex-col lg:flex-row items-center">
            
            {/* Form Side */}
            <div className="flex-1 w-full p-8 lg:p-12">
              <div className="mb-8">
                <div
                  className="flex items-center space-x-3 mb-5 cursor-pointer group"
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

                <div>
                  <h2 className="text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0] mb-2 tracking-tight">Create your account</h2>
                  <p className="text-[#667168] dark:text-[#8E8B85] text-sm leading-relaxed">
                    Join NavAI and start creating with intelligent tools.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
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
                  <div className="bg-[#D8E8DC] dark:bg-[#171514] border border-[#2F6B4F]/30 dark:border-[#FF7028]/30 text-[#2F6B4F] dark:text-[#FFD078] px-4 py-3 rounded-xl text-xs font-medium">
                    {successMessage}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-mono text-[#667168] dark:text-[#8E8B85] uppercase tracking-wider mb-1.5">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    placeholder="Alex Morgan"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl focus:border-[#2F6B4F] dark:focus:border-[#FF7028] focus:ring-1 focus:ring-[#2F6B4F] dark:focus:ring-[#FF7028] outline-none transition-all text-[#17221B] dark:text-[#F5F3F0] placeholder-[#8C968E] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#667168] dark:text-[#8E8B85] uppercase tracking-wider mb-1.5">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="name@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl focus:border-[#2F6B4F] dark:focus:border-[#FF7028] focus:ring-1 focus:ring-[#2F6B4F] dark:focus:ring-[#FF7028] outline-none transition-all text-[#17221B] dark:text-[#F5F3F0] placeholder-[#8C968E] text-sm"
                  />
                </div>

                {/* Password Field with Toggle */}
                <div>
                  <label className="block text-xs font-mono text-[#667168] dark:text-[#8E8B85] uppercase tracking-wider mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 pr-12 bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl focus:border-[#2F6B4F] dark:focus:border-[#FF7028] focus:ring-1 focus:ring-[#2F6B4F] dark:focus:ring-[#FF7028] outline-none transition-all text-[#17221B] dark:text-[#F5F3F0] placeholder-[#8C968E] text-sm"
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

                {/* Confirm Password Field with Toggle */}
                <div>
                  <label className="block text-xs font-mono text-[#667168] dark:text-[#8E8B85] uppercase tracking-wider mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 pr-12 bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl focus:border-[#2F6B4F] dark:focus:border-[#FF7028] focus:ring-1 focus:ring-[#2F6B4F] dark:focus:ring-[#FF7028] outline-none transition-all text-[#17221B] dark:text-[#F5F3F0] placeholder-[#8C968E] text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-[#F5F3F0] focus:outline-none p-1 rounded-md"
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
                    className="h-4 w-4 text-[#2F6B4F] dark:accent-[#FF7028] accent-[#2F6B4F] rounded border-[#DDE3DD] dark:border-white/10"
                  />
                  <label className="ml-2 block text-xs text-[#667168] dark:text-[#8E8B85]">
                    I accept the <span className="text-[#2F6B4F] dark:text-[#FF7028] font-semibold underline underline-offset-2">Terms of Service</span> and <span className="text-[#2F6B4F] dark:text-[#FF7028] font-semibold underline underline-offset-2">Privacy Policy</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] hover:bg-[#25563e] dark:hover:opacity-95 text-[#F7F8F3] dark:text-white py-3.5 px-4 rounded-xl font-medium tracking-tight transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_16px_rgba(47,107,79,0.25)] dark:shadow-[0_4px_20px_rgba(255,112,40,0.35)] flex items-center justify-center space-x-2 mt-2"
                >
                  {isLoading ? 'Creating Account...' : 'Create Account →'}
                </button>

                <div className="text-center mt-5">
                  <button
                    onClick={() => navigate('/login')}
                    type="button"
                    className="text-xs text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-[#F5F3F0] transition-colors"
                  >
                    Already have an account? <span className="text-[#2F6B4F] dark:text-[#FF7028] font-semibold underline underline-offset-4">Sign in</span>
                  </button>
                </div>
              </form>

              <div className="mt-8 pt-6 border-t border-[#DDE3DD] dark:border-white/10 space-y-2.5">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-xl py-2.5 px-4 hover:bg-[#F7F8F3] dark:hover:bg-white/5 transition-all text-xs font-medium text-[#17221B] dark:text-[#F5F3F0]"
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
            <div className="hidden lg:flex flex-col justify-between bg-[#F7F8F3]/60 dark:bg-[#0A0A0A] border-l border-[#DDE3DD] dark:border-white/10 p-10 w-96 self-stretch">
              <div>
                <h3 className="text-xl font-bold text-[#17221B] dark:text-[#F5F3F0] leading-tight mb-3">
                  Join a new standard of human and machine collaboration.
                </h3>
                <p className="text-xs text-[#667168] dark:text-[#8E8B85] leading-relaxed mb-6">
                  Get instant access to ATS-grade resume engineering, autonomous interview simulation, and deep research co-workers.
                </p>

                <div className="p-4 rounded-2xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#17221B] dark:text-[#E8E6E3]">Setup Time:</span>
                    <span className="font-mono text-[#2F6B4F] dark:text-[#FF9B32] font-bold">&lt; 30 seconds</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#17221B] dark:text-[#E8E6E3]">Free Tier:</span>
                    <span className="font-mono text-[#2F6B4F] dark:text-[#FF9B32] font-bold">Included</span>
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-[#DDE3DD] dark:border-white/10 text-[11px] text-[#667168] dark:text-[#7A756D]">
                © 2026 NavAI Technologies Inc.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
