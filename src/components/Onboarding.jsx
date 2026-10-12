import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import {
  REFERRAL_SOURCES,
  CAREER_STAGES,
  CAREER_GOALS,
  POPULAR_TARGET_ROLES,
  EXPERIENCE_LEVELS,
} from '../services/profileService';
import { ThemeToggle } from '../contexts/ThemeContext';

const Onboarding = () => {
  const { user, saveOnboardingDetails } = useAuth();
  const navigate = useNavigate();

  // Multi-step progress (1 to 5)
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  // Form State
  const [referralSource, setReferralSource] = useState(user?.referral_source || user?.referralSource || '');
  const [careerStage, setCareerStage] = useState(user?.career_stage || user?.careerStage || '');
  const [careerGoals, setCareerGoals] = useState(
    Array.isArray(user?.career_goals) && user.career_goals.length > 0
      ? user.career_goals
      : (Array.isArray(user?.careerGoals) && user.careerGoals.length > 0
        ? user.careerGoals
        : (user?.primaryGoal ? [user.primaryGoal] : []))
  );
  const [targetRole, setTargetRole] = useState(user?.target_role || user?.targetRole || '');
  const [customRole, setCustomRole] = useState('');
  const [isCustomRoleActive, setIsCustomRoleActive] = useState(false);
  const [searchRoleQuery, setSearchRoleQuery] = useState('');
  const [experienceLevel, setExperienceLevel] = useState(user?.experience_level || user?.experienceLevel || '');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Referral icons mapping
  const referralIcons = {
    'Search engine': '🔍',
    'Instagram': '📸',
    'LinkedIn': '💼',
    'YouTube': '📺',
    'Friend / colleague': '👥',
    'College / university': '🎓',
    'GitHub': '🐙',
    'Other': '✨',
  };

  // Career Goal toggle helper
  const handleGoalToggle = (goal) => {
    setError('');
    setCareerGoals((prev) => {
      if (prev.includes(goal)) {
        return prev.filter((item) => item !== goal);
      } else {
        return [...prev, goal];
      }
    });
  };

  // Filtered target roles
  const filteredRoles = POPULAR_TARGET_ROLES.filter((r) =>
    r.toLowerCase().includes(searchRoleQuery.toLowerCase().trim())
  );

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
    } else if (step === 3) {
      if (!careerGoals || careerGoals.length === 0) {
        setError('Please select at least one career goal.');
        return false;
      }
    } else if (step === 4) {
      const activeRole = isCustomRoleActive ? customRole.trim() : targetRole.trim();
      if (!activeRole || activeRole.length < 2) {
        setError('Please select or specify your target role.');
        return false;
      }
    } else if (step === 5) {
      if (!experienceLevel) {
        setError('Please select your professional experience level.');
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
    if (!validateStep(5)) return;

    const finalTargetRole = isCustomRoleActive ? customRole.trim() : targetRole.trim();

    setIsLoading(true);
    setError('');

    try {
      await saveOnboardingDetails({
        referral_source: referralSource || 'Other',
        career_stage: careerStage,
        career_goals: careerGoals,
        target_role: finalTargetRole,
        experience_level: experienceLevel,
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
    <div className="min-h-screen bg-[#F7F8F3] text-[#17221B] flex flex-col justify-between px-4 py-8 sm:py-12 relative overflow-hidden selection:bg-[#D8E8DC] selection:text-[#17221B] font-['Inter',sans-serif]">
      {/* Background ambient accents */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#D8E8DC]/60 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#E7B65A]/15 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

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
            <span className="text-[10px] font-mono text-[#667168] ml-2 px-2 py-0.5 rounded-full bg-[#D8E8DC] border border-[#2F6B4F]/20">
              FIRST-TIME SETUP
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            onClick={handleSkip}
            className="text-xs text-[#667168] hover:text-[#17221B] font-medium transition-colors flex items-center space-x-1"
          >
            <span>Skip for now</span>
            <span>&rarr;</span>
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
              {currentStep === 3 && 'Career Goals'}
              {currentStep === 4 && 'Target Role'}
              {currentStep === 5 && 'Experience'}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-[#F7F8F3] h-2 rounded-full overflow-hidden border border-[#DDE3DD]">
            <motion.div
              className="bg-[#2F6B4F] h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
            />
          </div>

          {/* Step Pill Indicators */}
          <div className="flex items-center justify-between mt-3 px-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  if (s < currentStep) setCurrentStep(s);
                  else if (s === currentStep + 1 && validateStep(currentStep)) setCurrentStep(s);
                }}
                className={`flex items-center space-x-1 text-[11px] font-mono transition-colors ${
                  s === currentStep
                    ? 'text-[#2F6B4F] font-bold'
                    : s < currentStep
                    ? 'text-[#17221B] hover:text-[#2F6B4F]'
                    : 'text-[#8C968E] cursor-not-allowed'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                    s === currentStep
                      ? 'bg-[#2F6B4F] text-white font-bold'
                      : s < currentStep
                      ? 'bg-[#D8E8DC] text-[#2F6B4F]'
                      : 'bg-[#F7F8F3] text-[#8C968E] border border-[#DDE3DD]'
                  }`}
                >
                  {s < currentStep ? '✓' : s}
                </span>
                <span className="hidden sm:inline">
                  {s === 1 && 'Source'}
                  {s === 2 && 'Stage'}
                  {s === 3 && 'Goals'}
                  {s === 4 && 'Role'}
                  {s === 5 && 'Level'}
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
              className="text-rose-500 hover:text-rose-800 text-xs font-bold ml-2 p-1"
            >
              ✕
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
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F6B4F] font-semibold block mb-1">
                  ACQUISITION // ANALYTICS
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
                  return (
                    <button
                      key={source}
                      type="button"
                      onClick={() => {
                        setReferralSource(source);
                        setError('');
                      }}
                      className={`flex flex-col items-center justify-center p-4 rounded-2xl border text-center transition-all ${
                        isSelected
                          ? 'border-[#2F6B4F] bg-[#D8E8DC]/50 text-[#17221B] ring-2 ring-[#2F6B4F] shadow-sm font-semibold'
                          : 'border-[#DDE3DD] bg-[#F7F8F3] text-[#17221B] hover:border-[#2F6B4F]/40 hover:bg-white'
                      }`}
                    >
                      <span className="text-2xl mb-2">{referralIcons[source] || '✨'}</span>
                      <span className="text-xs font-medium leading-tight">{source}</span>
                      {isSelected && (
                        <span className="mt-2 text-[10px] font-mono text-[#2F6B4F] font-bold">
                          ✓ Selected
                        </span>
                      )}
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
                          ? 'border-[#2F6B4F] bg-[#D8E8DC]/40 ring-2 ring-[#2F6B4F] shadow-sm'
                          : 'border-[#DDE3DD] bg-[#F7F8F3] hover:border-[#2F6B4F]/40 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-[#17221B]">{stage.title}</span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                            isSelected
                              ? 'bg-[#2F6B4F] text-white font-semibold'
                              : 'bg-white border border-[#DDE3DD] text-[#667168]'
                          }`}
                        >
                          {stage.badge}
                        </span>
                      </div>
                      <p className="text-xs text-[#667168] leading-relaxed">
                        {stage.subtitle}
                      </p>
                      <div className="mt-3 flex items-center justify-end">
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                            isSelected
                              ? 'border-[#2F6B4F] bg-[#2F6B4F] text-white'
                              : 'border-[#DDE3DD] bg-white'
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

          {/* STEP 3: What are you currently looking for? */}
          {currentStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F6B4F] font-semibold block mb-1">
                    CAREER GOALS
                  </span>
                  {careerGoals.length > 0 && (
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-[#D8E8DC] text-[#2F6B4F] font-semibold border border-[#2F6B4F]/20">
                      {careerGoals.length} SELECTED
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#17221B] tracking-tight">
                  What are you currently looking for?
                </h2>
                <p className="text-xs sm:text-sm text-[#667168] mt-1.5">
                  Select everything that applies.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {CAREER_GOALS.map((goal) => {
                  const isSelected = careerGoals.includes(goal);
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => handleGoalToggle(goal)}
                      className={`text-left p-3.5 rounded-2xl border transition-all flex items-start space-x-3 ${
                        isSelected
                          ? 'border-[#2F6B4F] bg-[#D8E8DC]/50 text-[#17221B] ring-1 ring-[#2F6B4F]'
                          : 'border-[#DDE3DD] bg-[#F7F8F3] text-[#17221B] hover:border-[#2F6B4F]/40 hover:bg-white'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 mt-0.5 rounded-md flex-shrink-0 border flex items-center justify-center text-[10px] font-bold ${
                          isSelected
                            ? 'bg-[#2F6B4F] border-[#2F6B4F] text-white'
                            : 'bg-white border-[#DDE3DD] text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span className="text-xs font-medium leading-snug">{goal}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 4: What is your target role? */}
          {currentStep === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F6B4F] font-semibold block mb-1">
                  ROLE SPECIALIZATION
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#17221B] tracking-tight">
                  What is your target role?
                </h2>
                <p className="text-xs sm:text-sm text-[#667168] mt-1.5">
                  Select from common titles or enter your custom dream position.
                </p>
              </div>

              {/* Search Combobox Input */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search role (e.g. Backend Developer, Data Scientist)..."
                  value={searchRoleQuery}
                  onChange={(e) => setSearchRoleQuery(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl text-xs text-[#17221B] placeholder-[#8C968E] focus:outline-none focus:border-[#2F6B4F] focus:ring-1 focus:ring-[#2F6B4F] transition-all"
                />
                {searchRoleQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchRoleQuery('')}
                    className="absolute right-3.5 top-3 text-[#8C968E] hover:text-[#17221B] text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Roles Chips / Grid */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase text-[#667168] font-semibold">
                  Popular Roles
                </span>
                <div className="flex flex-wrap gap-2 max-h-[180px] overflow-y-auto pr-1">
                  {filteredRoles.map((role) => {
                    const isSelected = !isCustomRoleActive && targetRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setTargetRole(role);
                          setIsCustomRoleActive(false);
                          setError('');
                        }}
                        className={`text-xs px-3.5 py-2 rounded-xl border transition-all ${
                          isSelected
                            ? 'border-[#2F6B4F] bg-[#2F6B4F] text-white font-semibold shadow-sm'
                            : 'border-[#DDE3DD] bg-[#F7F8F3] text-[#17221B] hover:border-[#2F6B4F]/40 hover:bg-white'
                        }`}
                      >
                        {role}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Role Option */}
              <div className="pt-2 border-t border-[#DDE3DD]">
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomRoleActive(!isCustomRoleActive);
                    setError('');
                  }}
                  className={`flex items-center space-x-2 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
                    isCustomRoleActive
                      ? 'bg-[#D8E8DC] border-[#2F6B4F] text-[#2F6B4F]'
                      : 'bg-[#F7F8F3] border-[#DDE3DD] text-[#667168] hover:text-[#17221B]'
                  }`}
                >
                  <span>✏️ Other / Enter manually</span>
                </button>

                {isCustomRoleActive && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-3"
                  >
                    <input
                      type="text"
                      placeholder="Type custom target role (e.g. Distributed Systems Engineer)"
                      value={customRole}
                      onChange={(e) => {
                        setCustomRole(e.target.value);
                        setError('');
                      }}
                      className="w-full px-4 py-3 bg-[#FFFFFF] border-2 border-[#2F6B4F] rounded-2xl text-xs text-[#17221B] focus:outline-none placeholder-[#8C968E]"
                      autoFocus
                    />
                  </motion.div>
                )}
              </div>

              {/* Currently Selected Pill */}
              <div className="p-3 bg-[#F7F8F3] rounded-xl border border-[#DDE3DD] flex items-center justify-between text-xs">
                <span className="text-[#667168] font-mono text-[11px]">Selected Target Role:</span>
                <span className="font-bold text-[#2F6B4F]">
                  {isCustomRoleActive
                    ? (customRole.trim() || 'Please type custom role above')
                    : (targetRole || 'None selected')}
                </span>
              </div>
            </motion.div>
          )}

          {/* STEP 5: Professional Experience */}
          {currentStep === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F6B4F] font-semibold block mb-1">
                  SENIORITY // BACKGROUND
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#17221B] tracking-tight">
                  How much professional experience do you have?
                </h2>
                <p className="text-xs sm:text-sm text-[#667168] mt-1.5">
                  Calibrate realistic interview difficulty and ATS keyword density.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {EXPERIENCE_LEVELS.map((level) => {
                  const isSelected = experienceLevel === level.id;
                  return (
                    <div
                      key={level.id}
                      onClick={() => {
                        setExperienceLevel(level.id);
                        setError('');
                      }}
                      className={`cursor-pointer p-4 rounded-2xl border transition-all flex items-center justify-between ${
                        isSelected
                          ? 'border-[#2F6B4F] bg-[#D8E8DC]/50 ring-2 ring-[#2F6B4F] shadow-sm'
                          : 'border-[#DDE3DD] bg-[#F7F8F3] hover:border-[#2F6B4F]/40 hover:bg-white'
                      }`}
                    >
                      <div>
                        <h4 className="text-sm font-bold text-[#17221B]">{level.label}</h4>
                        <p className="text-[11px] text-[#667168] mt-0.5">{level.desc}</p>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold ${
                          isSelected
                            ? 'bg-[#2F6B4F] border-[#2F6B4F] text-white'
                            : 'bg-white border-[#DDE3DD] text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Onboarding Summary Box */}
              <div className="p-4 rounded-2xl bg-[#D8E8DC]/30 border border-[#2F6B4F]/20 text-xs space-y-1">
                <span className="font-mono text-[10px] text-[#2F6B4F] font-bold uppercase tracking-wider block">
                  Profile Configuration Summary
                </span>
                <div className="grid grid-cols-2 gap-2 text-[#17221B] pt-1">
                  <div>
                    <span className="text-[#667168] block text-[10px]">Career Stage:</span>
                    <span className="font-semibold">{careerStage || '—'}</span>
                  </div>
                  <div>
                    <span className="text-[#667168] block text-[10px]">Target Role:</span>
                    <span className="font-semibold">
                      {isCustomRoleActive ? customRole : (targetRole || '—')}
                    </span>
                  </div>
                </div>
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
                className="px-5 py-2.5 rounded-xl border border-[#DDE3DD] bg-white hover:bg-[#F7F8F3] text-xs font-semibold text-[#17221B] transition-all disabled:opacity-50"
              >
                &larr; Back
              </button>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {currentStep < totalSteps ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-7 py-3 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all flex items-center space-x-2"
              >
                <span>Continue</span>
                <span>&rarr;</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                className="px-8 py-3 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-[0_4px_16px_rgba(47,107,79,0.25)] transition-all flex items-center space-x-2 disabled:opacity-50"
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
                    <span>&rarr;</span>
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
