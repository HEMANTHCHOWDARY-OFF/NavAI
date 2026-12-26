import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import {
  REFERRAL_SOURCES,
  CAREER_STAGES,
} from '../services/profileService';
import { ThemeToggle } from '../contexts/ThemeContext';
import AppAmbientBackground from './AppAmbientBackground';
import {
  Search,
  Camera,
  Briefcase,
  PlayCircle,
  Users,
  GraduationCap,
  GitBranch,
  Compass,
  Check,
  X,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';

const Onboarding = () => {
  const { user, saveOnboardingDetails } = useAuth();
  const navigate = useNavigate();

  // Multi-step progress (1 to 2)
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 2;

  // Form State
  const [referralSource, setReferralSource] = useState(user?.referral_source || user?.referralSource || '');
  const [careerStage, setCareerStage] = useState(user?.career_stage || user?.careerStage || '');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Referral icons mapping (clean Lucide vector icons)
  const referralIcons = {
    'Search engine': Search,
    'Instagram': Camera,
    'LinkedIn': Briefcase,
    'YouTube': PlayCircle,
    'Friend / colleague': Users,
    'College / university': GraduationCap,
    'GitHub': GitBranch,
    'Other': Compass,
  };

  // Validate current step before advancing
  const validateStep = (step) => {
    setError('');
    if (step === 1) {
      if (!referralSource) {
        setError('Please select how you heard about NavAI to proceed.');
        return false;
      }
    } else if (step === 2) {
      if (!careerStage) {
        setError('Please select what best describes your current career stage.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) return;
    if (currentStep < totalSteps) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setError('');
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  // Skip onboarding handler
  const handleSkip = () => {
    try {
      sessionStorage.setItem('navai_skip_onboarding', 'true');
    } catch {
      // ignore
    }
    navigate('/', { state: { justLoggedIn: true } });
  };

  // Final submission
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!validateStep(2)) return;

    setIsLoading(true);
    setError('');

    try {
      await saveOnboardingDetails({
        referral_source: referralSource || 'Other',
        career_stage: careerStage,
      });

      try {
        sessionStorage.removeItem('navai_skip_onboarding');
      } catch {
        // ignore
      }

      navigate('/', { state: { justLoggedIn: true } });
    } catch (err) {
      console.error('Error completing onboarding:', err);
      setError(err.message || 'Failed to save onboarding details. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-shell min-h-screen bg-[#F7F8F3] text-[#17221B] flex flex-col justify-between px-4 py-8 sm:py-12 relative overflow-hidden selection:bg-[#D8E8DC] selection:text-[#17221B] font-['Inter',sans-serif]">
      <AppAmbientBackground />
      {/* Background ambient accents */}
      <div className="dark:hidden absolute top-0 right-0 w-96 h-96 bg-[#D8E8DC]/60 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      <div className="dark:hidden absolute bottom-0 left-0 w-96 h-96 bg-[#E7B65A]/15 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

      {/* Top Header Bar */}
      <header className="max-w-3xl w-full mx-auto flex items-center justify-between z-10 mb-6">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-white border border-[#DDE3DD] shadow-sm flex items-center justify-center">
            <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.25" strokeLinejoin="round" />
              <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" />
              <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.15" />
              <circle cx="16" cy="16" r="2.2" fill="#E7B65A" />
            </svg>
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-[#17221B]">
              Nav<span className="text-[#2F6B4F]">AI</span>
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#2F6B4F] dark:text-[#F47167] ml-2 px-2.5 py-0.5 rounded-full bg-[#D8E8DC]/70 dark:bg-[#F0584D]/15 border border-[#2F6B4F]/20 dark:border-[#F0584D]/30">
              Setup
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            onClick={handleSkip}
            className="text-xs text-[#667168] dark:text-[#969491] hover:text-[#17221B] dark:hover:text-[#F0EEEC] font-medium transition-colors flex items-center gap-1"
          >
            <span>Skip for now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Card Container */}
      <main className="max-w-3xl w-full mx-auto bg-[#FFFFFF] rounded-3xl shadow-[0_20px_50px_rgba(23,34,27,0.05)] border border-[#DDE3DD] p-6 sm:p-10 relative z-10">
        
        {/* Progress Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-mono text-[#667168] mb-2">
            <span className="font-semibold text-[#2F6B4F]">
              STEP {currentStep} OF {totalSteps}
            </span>
            <span>
              {currentStep === 1 && 'Discovery'}
              {currentStep === 2 && 'Career Stage'}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-[#F7F8F3] dark:bg-[#101012] h-2 rounded-full overflow-hidden border border-[#DDE3DD] dark:border-white/10">
            <motion.div
              className="bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0584D] dark:to-[#C45C53] h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
            />
          </div>

          {/* Step Pill Indicators */}
          <div className="flex items-center justify-between mt-3 px-1">
            {[1, 2].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  if (s < currentStep) setCurrentStep(s);
                  else if (s === currentStep + 1 && validateStep(currentStep)) setCurrentStep(s);
                }}
                className={`flex items-center space-x-1.5 text-[11px] font-mono transition-colors ${
                  s === currentStep
                    ? 'text-[#2F6B4F] dark:text-[#F47167] font-bold'
                    : s < currentStep
                    ? 'text-[#17221B] dark:text-[#E5E3E1] hover:text-[#2F6B4F] dark:hover:text-[#F0584D]'
                    : 'text-[#8C968E] dark:text-[#8A8885] cursor-not-allowed'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                    s === currentStep
                      ? 'bg-[#2F6B4F] dark:bg-[#DC443C] text-white font-bold'
                      : s < currentStep
                      ? 'bg-[#D8E8DC] dark:bg-[#F0584D]/20 text-[#2F6B4F] dark:text-[#F47167]'
                      : 'bg-[#F7F8F3] dark:bg-[#101012] text-[#8C968E] dark:text-[#8A8885] border border-[#DDE3DD] dark:border-white/10'
                  }`}
                >
                  {s < currentStep ? <Check className="w-3 h-3" strokeWidth={2.5} /> : s}
                </span>
                <span className="hidden sm:inline">
                  {s === 1 && 'Source'}
                  {s === 2 && 'Stage'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-2xl text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="font-bold">Notice:</span>
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError('')}
              className="text-rose-500 hover:text-rose-800 p-1 ml-2 rounded-lg"
              aria-label="Dismiss error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Step Views with Animation */}
        <AnimatePresence mode="wait">
          {/* STEP 1: How did you hear about NavAI? */}
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F6B4F] dark:text-[#F47167] font-semibold block mb-1">
                  Discovery
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#17221B] tracking-tight">
                  How did you hear about NavAI?
                </h2>
                <p className="text-xs sm:text-sm text-[#667168] mt-1.5">
                  Help us understand how builders and professionals find our career platform.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {REFERRAL_SOURCES.map((source) => {
                  const isSelected = referralSource === source;
                  const IconComponent = referralIcons[source] || Compass;
                  return (
                    <button
                      key={source}
                      type="button"
                      onClick={() => {
                        setReferralSource(source);
                        setError('');
                      }}
                      className={`group relative flex flex-col items-center justify-center p-4 rounded-2xl border text-center transition-all ${
                        isSelected
                          ? 'border-[#2F6B4F] dark:border-[#F0584D] bg-[#D8E8DC]/50 dark:bg-[#F0584D]/10 text-[#17221B] dark:text-[#F0EEEC] ring-1 ring-[#2F6B4F] dark:ring-[#F0584D] shadow-sm font-semibold'
                          : 'border-[#DDE3DD] dark:border-white/10 bg-[#F7F8F3] dark:bg-[#101012] text-[#17221B] dark:text-[#F0EEEC] hover:border-[#2F6B4F]/40 dark:hover:border-[#F0584D]/40 hover:bg-white dark:hover:bg-[#17171A]'
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-[#2F6B4F] dark:bg-[#DC443C] text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                        </span>
                      )}
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 border transition-colors ${
                          isSelected
                            ? 'bg-[#2F6B4F] dark:bg-[#DC443C] border-transparent text-white'
                            : 'bg-white dark:bg-[#1A1918] border-[#DDE3DD] dark:border-white/10 text-[#2F6B4F] dark:text-[#F47167] group-hover:border-[#2F6B4F]/30'
                        }`}
                      >
                        <IconComponent className="w-4 h-4" strokeWidth={1.9} />
                      </div>
                      <span className="text-xs font-medium leading-tight">{source}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 2: What best describes you? */}
          {currentStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F6B4F] font-semibold block mb-1">
                  CAREER STAGE
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#17221B] tracking-tight">
                  What best describes you?
                </h2>
                <p className="text-xs sm:text-sm text-[#667168] mt-1.5">
                  Tell us where you are in your career journey.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 max-h-[380px] overflow-y-auto pr-1">
                {CAREER_STAGES.map((stage) => {
                  const isSelected = careerStage === stage.title;
                  return (
                    <div
                      key={stage.id}
                      onClick={() => {
                        setCareerStage(stage.title);
                        setError('');
                      }}
                      className={`cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all relative flex flex-col justify-between ${
                        isSelected
                          ? 'border-[#2F6B4F] dark:border-[#F0584D] bg-[#D8E8DC]/40 dark:bg-[#F0584D]/10 ring-2 ring-[#2F6B4F] dark:ring-[#F0584D] shadow-sm'
                          : 'border-[#DDE3DD] dark:border-white/10 bg-[#F7F8F3] dark:bg-[#101012] hover:border-[#2F6B4F]/40 dark:hover:border-[#F0584D]/40 hover:bg-white dark:hover:bg-[#17171A]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-[#17221B] dark:text-[#F0EEEC]">{stage.title}</span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                            isSelected
                              ? 'bg-[#2F6B4F] dark:bg-[#DC443C] text-white font-semibold'
                              : 'bg-white dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#A8A6A3]'
                          }`}
                        >
                          {stage.badge}
                        </span>
                      </div>
                      <p className="text-xs text-[#667168] dark:text-[#969491] leading-relaxed">
                        {stage.subtitle}
                      </p>
                      <div className="mt-3 flex items-center justify-end">
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                            isSelected
                              ? 'border-[#2F6B4F] dark:border-[#F0584D] bg-[#2F6B4F] dark:bg-[#DC443C] text-white'
                              : 'border-[#DDE3DD] dark:border-white/20 bg-white dark:bg-[#1A1918]'
                          }`}
                        >
                          {isSelected ? '✓' : ''}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Navigation Buttons */}
        <div className="mt-10 pt-6 border-t border-[#DDE3DD] flex items-center justify-between gap-4">
          <div>
            {currentStep > 1 && (
              <button
                type="button"
                onClick={handleBack}
                disabled={isLoading}
                className="px-5 py-2.5 rounded-xl border border-[#DDE3DD] bg-white hover:bg-[#F7F8F3] text-xs font-semibold text-[#17221B] transition-all disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {currentStep < totalSteps ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-7 py-3 rounded-xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] hover:bg-[#25563e] dark:hover:opacity-95 text-white text-xs font-semibold shadow-sm dark:shadow-[0_4px_20px_rgba(236,76,69,0.35)] transition-all flex items-center gap-2"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                className="px-8 py-3 rounded-xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] hover:bg-[#25563e] dark:hover:opacity-95 text-white text-xs font-semibold shadow-[0_4px_16px_rgba(47,107,79,0.25)] dark:shadow-[0_4px_20px_rgba(236,76,69,0.35)] transition-all flex items-center space-x-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Saving Profile...</span>
                  </>
                ) : (
                  <>
                    <span>Complete Profile & Get Started</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Footer minimal info */}
      <footer className="max-w-3xl w-full mx-auto text-center mt-6 text-[11px] font-mono text-[#8C968E] z-10">
        NavAI Career Architecture &bull; All profile preferences can be updated anytime from your Profile settings.
      </footer>
    </div>
  );
};

export default Onboarding;
