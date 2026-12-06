import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import AIInterviewSession from './AIInterviewSession';
import PreInterviewReadiness from './PreInterviewReadiness';
import AIInterviewEvaluation from './AIInterviewEvaluation';
import AIDisclaimer from './AIDisclaimer';
import ThinkingOrbPill from './ThinkingOrbPill';
import { useCredits } from '../contexts/CreditContext';
import { useSidebar } from '../contexts/SidebarContext';
import { useAuth } from '../contexts/AuthContext.jsx';
import {
  speakInterviewUtterance,
  stopInterviewSpeech,
  getActiveInterviewVoiceInfo,
  INTERVIEW_VOICE_PROFILES,
  preloadInterviewVoices,
  previewInterviewVoice,
} from '../utils/interviewVoiceSynthesis';
import {
  generateInterviewOpening,
  extractResumeText,
  PERSONA_SPECIFICATIONS,
} from '../utils/interviewQuestionEngine';
import { initializeInterviewSession } from '../utils/interviewOrchestrator.js';
import {
  validateResumeFile,
  validateResumeText,
  extractTextFromFile,
  RESUME_ERROR_MESSAGES,
} from '../utils/resumeValidator';

const AIInterviewMain = () => {
  const { isCollapsed } = useSidebar();
  const { consume, refreshCredits, openInsufficientModal, CREDIT_COSTS } = useCredits();
  const { user } = useAuth();
  
  // Step workflow:
  // 1: Overview
  // 2: Configuration
  // 3: Pre-Interview Readiness (Tips, hardware check, confirm)
  // 4: Active Interview Session
  // 5: Evaluation Report
  const [currentStep, setCurrentStep] = useState(1);

  const [selectedOptions, setSelectedOptions] = useState({
    interviewType: 'Technical', // 'Technical' | 'Behavioral' | 'Combined'
    difficulty: 'Medium',       // 'Low' | 'Medium' | 'Hard'
    voiceType: 'brian',         // 'brian' (US Male) | 'emma' (US Female)
    durationMinutes: 30,        // 15 | 30
    voiceSupport: true,
  });

  const [resumeFile, setResumeFile] = useState(null);
  const [resumeExtractedText, setResumeExtractedText] = useState('');
  const [resumeError, setResumeError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeInterview, setActiveInterview] = useState(null);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [previewState, setPreviewState] = useState({ voiceType: null, status: 'idle' }); // 'idle' | 'loading' | 'playing'
  const [voiceDisplayName, setVoiceDisplayName] = useState('');

  useEffect(() => {
    preloadInterviewVoices();
    const updateVoice = () => {
      const info = getActiveInterviewVoiceInfo(selectedOptions.voiceType || 'male');
      setVoiceDisplayName(info.displayName);
    };

    updateVoice();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = updateVoice;
    }

    return () => {
      stopInterviewSpeech();
      setPreviewState({ voiceType: null, status: 'idle' });
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [selectedOptions.voiceType]);

  const handlePreviewVoice = (type, e) => {
    if (e) e.stopPropagation();
    const targetType = type || selectedOptions.voiceType || 'india';

    // If currently previewing this voice, stop it
    if (previewState.voiceType === targetType && previewState.status !== 'idle') {
      stopInterviewSpeech();
      setPreviewState({ voiceType: null, status: 'idle' });
      return;
    }

    // Stop any other preview before starting this one
    stopInterviewSpeech();
    setPreviewState({ voiceType: targetType, status: 'loading' });

    previewInterviewVoice(targetType, {
      onLoading: () => {
        setPreviewState({ voiceType: targetType, status: 'loading' });
      },
      onStart: () => {
        setPreviewState({ voiceType: targetType, status: 'playing' });
      },
      onEnd: () => {
        setPreviewState({ voiceType: null, status: 'idle' });
      },
      onError: (err) => {
        console.warn('[NavAI Voice] Voice preview playback error:', err);
        setPreviewState({ voiceType: null, status: 'idle' });
      },
    });
  };

  const handleOptionChange = (option, value) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [option]: value,
    }));
  };

  const handleResumeChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset error initially
    setResumeError(null);

    // 1. Validate file format and size
    const fileCheck = validateResumeFile(file);
    if (!fileCheck.isValid) {
      setResumeError(fileCheck.message || fileCheck.error);
      setResumeFile(null);
      setResumeExtractedText('');
      e.target.value = '';
      return;
    }

    // 2. Extract text & validate content
    let text = '';
    try {
      text = await extractTextFromFile(file);
    } catch (err) {
      console.warn('[AIInterview] Resume text extraction warning:', err);
    }

    const textCheck = validateResumeText(text);
    if (!textCheck.isValid) {
      setResumeError(textCheck.message || textCheck.error);
      setResumeFile(null);
      setResumeExtractedText('');
      e.target.value = '';
      return;
    }

    // Valid resume
    setResumeFile(file);
    setResumeExtractedText(text);
    setResumeError(null);
  };

  const handleStartSetup = () => {
    setCurrentStep(2);
  };

  const handleBackToOverview = () => {
    stopInterviewSpeech();
    setPreviewState({ voiceType: null, status: 'idle' });
    setCurrentStep(1);
  };

  // All options (voice, interview type, difficulty) AND the uploaded resume must be selected to proceed
  const isReadyToContinue = Boolean(
    selectedOptions?.voiceType &&
    selectedOptions?.interviewType &&
    selectedOptions?.difficulty &&
    resumeFile &&
    !resumeError
  );

  const handleProceedToReadiness = () => {
    if (!isReadyToContinue) return;
    stopInterviewSpeech();
    setPreviewState({ voiceType: null, status: 'idle' });
    // Proceed to Pre-Interview Readiness screen without immediately deducting credits or starting questions
    setCurrentStep(3);
  };

  const handleBackToConfig = () => {
    stopInterviewSpeech();
    setCurrentStep(2);
  };

  // Listen for completed evaluation and navigation events from the standalone interview tab
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'navai_latest_interview_evaluation' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed?.evaluation) {
            setEvaluationResult(parsed.evaluation);
            setCurrentStep(5);
          }
        } catch (err) {
          console.warn('[AIInterviewMain] Error parsing synced evaluation:', err);
        }
      }
      if (e.key === 'navai_interview_retake_trigger' || e.key === 'navai_interview_return_trigger') {
        setEvaluationResult(null);
        setCurrentStep(2);
      }
    };

    const handleWindowMessage = (e) => {
      if (e.data?.type === 'NAVAI_INTERVIEW_COMPLETED' && e.data?.evaluation) {
        setEvaluationResult(e.data.evaluation);
        setCurrentStep(5);
      }
      if (e.data?.type === 'NAVAI_NAVIGATE_SECTION' && (e.data?.retake || e.data?.section === 'ai-interview')) {
        setEvaluationResult(null);
        setCurrentStep(2);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('message', handleWindowMessage);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('message', handleWindowMessage);
    };
  }, []);

  /**
   * Called when user confirms and clicks "Start Interview" on the readiness screen.
   * Opens the real-time AI interview and diagnostic report in a dedicated new tab.
   */
  const handleLaunchInterviewSession = async () => {
    stopInterviewSpeech();
    setIsLoading(true);

    try {
      const latest = await refreshCredits();
      const requiredCredits = CREDIT_COSTS?.AI_INTERVIEW || 100;
      if (latest && latest.credits_remaining < requiredCredits) {
        openInsufficientModal({
          feature: 'AI_INTERVIEW',
          required: requiredCredits,
          remaining: latest.credits_remaining,
          nextResetAt: latest.next_credit_reset_at,
          planType: latest.plan_type || 'FREE',
        });
        setIsLoading(false);
        return;
      }

      // 1. Strict Resume Validation Safeguard BEFORE opening tab
      if (!resumeFile) {
        setResumeError('Please attach a valid resume before starting the interview.');
        setIsLoading(false);
        setCurrentStep(2);
        return;
      }

      const fileCheck = validateResumeFile(resumeFile);
      if (!fileCheck.isValid) {
        setResumeError(fileCheck.message || fileCheck.error);
        setIsLoading(false);
        setCurrentStep(2);
        return;
      }

      const resumeSnippet = resumeExtractedText || (await extractTextFromFile(resumeFile));
      const textCheck = validateResumeText(resumeSnippet);
      if (!textCheck.isValid) {
        setResumeError(textCheck.message || textCheck.error);
        setIsLoading(false);
        setCurrentStep(2);
        return;
      }

      // 2. Prepare setup payload for standalone tab
      const setupData = {
        selectedOptions: {
          ...selectedOptions,
          durationMinutes: selectedOptions.durationMinutes || 30,
        },
        resumeFileName: resumeFile?.name || '',
        resumeSnippet: resumeSnippet || '',
        autoStart: true,
        timestamp: Date.now(),
      };

      try {
        sessionStorage.setItem('navai_active_interview_setup', JSON.stringify(setupData));
        localStorage.setItem('navai_active_interview_setup', JSON.stringify(setupData));
      } catch (e) {
        console.warn('[AIInterviewMain] Error caching setup payload:', e);
      }

      // 3. Open dedicated interview tab (interview and report take place in this new tab)
      const targetUrl = '/interview/session';
      const newTab = window.open(targetUrl, '_blank');
      if (newTab) {
        try {
          newTab.focus();
        } catch {}
      }

      // 4. Update parent dashboard state to indicate session active in new tab
      setCurrentStep(4);
    } catch (err) {
      console.error('Failed to launch interview session in new tab:', err);
      alert('Could not open interview tab. Please ensure popups are allowed for this site.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteInterviewWithEvaluation = (evaluationData) => {
    stopInterviewSpeech();
    setEvaluationResult(evaluationData);
    setCurrentStep(5);
  };

  const handleResetForNewInterview = () => {
    stopInterviewSpeech();
    setEvaluationResult(null);
    setActiveInterview(null);
    setCurrentStep(2);
  };

  const handleFullEndInterview = () => {
    stopInterviewSpeech();
    setEvaluationResult(null);
    setActiveInterview(null);
    setResumeFile(null);
    setResumeExtractedText('');
    setResumeError(null);
    setCurrentStep(1);
  };

  return (
    <main className={`flex-1 min-w-0 w-full overflow-x-hidden pt-3 md:pt-20 ml-0 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'} transition-all duration-300 ease-in-out bg-[#F7F8F3] dark:bg-[#050505] min-h-screen text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] pb-24`}>
      <div className="px-4 py-3 sm:p-6 md:p-10 max-w-6xl mx-auto">
        
        {/* Step 1: Welcome Overview */}
        {currentStep === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-5 sm:mb-8">
              <h1 className="text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight">AI Mock Interview</h1>
              <p className="text-xs md:text-sm text-[#667168] dark:text-[#8E9B91] mt-1 md:mt-0.5 leading-relaxed">
                Practice a realistic, professional voice-to-voice interview conducted by human-like AI hiring managers.
              </p>
            </div>

            {/* Intro Hero Card */}
            <div className="bg-[#FFFFFF] dark:bg-[#111111] rounded-2xl p-4 sm:p-8 border border-[#DDE3DD] dark:border-white/10 mb-6 shadow-sm dark:shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    
                  </div>
                  <h2 className="text-sm md:text-base font-semibold text-[#17221B] dark:text-[#F5F3F0] mb-1">Voice-to-Voice Mock Interview</h2>
                  <p className="text-xs md:text-sm text-[#667168] dark:text-[#B2ADA7] leading-relaxed">
                    Experience round-specific questions, difficulty-calibrated follow-ups, and post-interview scoring.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleStartSetup}
                  className="w-full sm:w-auto flex-shrink-0 bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] hover:bg-[#25563e] dark:hover:opacity-95 text-white px-5 py-2.5 rounded-xl font-semibold md:font-medium text-xs md:text-sm transition-all shadow-sm dark:shadow-[0_4px_16px_rgba(255,112,40,0.3)] text-center"
                >
                  Configure Interview →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-6 pt-6 border-t border-[#DDE3DD] dark:border-white/10">
                <div className="p-4 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10">
                  <span className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0] block mb-1">HR, Technical & Behavioral Tracks</span>
                  <p className="text-xs text-[#667168] dark:text-[#8E9B91]">
                    Genuinely distinct question sets for culture fit, software architecture, and STAR-based behavioral scenarios.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10">
                  <span className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0] block mb-1">Authentic US Tech Voices</span>
                  <p className="text-xs text-[#667168] dark:text-[#8E9B91]">
                    Select Brian (Male) or Emma (Female) with natural Silicon Valley tech lead cadence and conversational flow.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10">
                  <span className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0] block mb-1">Calibrated Diagnostic Feedback</span>
                  <p className="text-xs text-[#667168] dark:text-[#8E9B91]">
                    Review strengths, missing concepts, actionable tips, and round criteria scored directly from your spoken responses.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 2: Configuration */}
        {currentStep === 2 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full"
          >
            {/* Top Back Link */}
            <button
              type="button"
              onClick={handleBackToOverview}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#667168] dark:text-[#B2ADA7] hover:text-[#17221B] dark:hover:text-[#FF7028] mb-4 transition-colors"
            >
              <span>← Back to Overview</span>
            </button>

            {/* 2-Column Content Layout directly matching the reference UI */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* Left Column: Voice Selection & Pro Tip (8 cols) */}
              <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
                
                {/* Step 1 Title */}
                <div>
                  <div className="flex items-center gap-2.5 mb-1">
                    <span className="w-6 h-6 rounded-full bg-[#1B6344] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-2xs dark:shadow-[0_2px_10px_rgba(255,112,40,0.35)]">
                      1
                    </span>
                    <h2 className="text-sm sm:text-lg font-bold text-[#14221A] dark:text-[#F5F3F0]">
                      Select Interviewer Voice
                    </h2>
                  </div>
                  <p className="text-xs text-[#6B7280] dark:text-[#B2ADA7] ml-8">
                    Choose your preferred AI interviewer. Each voice comes with a unique style and accent.
                  </p>
                </div>

                {/* 2 Interviewer Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      key: 'brian',
                      name: 'Brian',
                      language: 'English (US)',
                      avatar: '/avatars/brian.jpg',
                      gender: 'Male',
                      genderSymbol: '♂',
                      age: '26 – 34',
                      accent: 'American Accent',
                      flag: '🇺🇸',
                      desc: 'A warm, confident, and conversational American tech interviewer with natural pacing, clear articulation, tech slang, and a relatable conversational style.',
                    },
                    {
                      key: 'emma',
                      name: 'Emma',
                      language: 'English (US)',
                      avatar: '/avatars/emma.jpg',
                      gender: 'Female',
                      genderSymbol: '♀',
                      age: '25 – 33',
                      accent: 'American Accent',
                      flag: '🇺🇸',
                      desc: 'A vibrant, articulate, and welcoming American tech interviewer with engaging phrasing, clear tone, modern tech slang, and supportive conversational cadence.',
                    },
                  ].map((voice) => {
                    const isSelected =
                      selectedOptions.voiceType === voice.key ||
                      (voice.key === 'brian' &&
                        (selectedOptions.voiceType === 'male' || selectedOptions.voiceType === 'brian' || selectedOptions.voiceType === 'arjun' || selectedOptions.voiceType === 'india')) ||
                      (voice.key === 'emma' &&
                        (selectedOptions.voiceType === 'female' || selectedOptions.voiceType === 'emma' || selectedOptions.voiceType === 'olivia' || selectedOptions.voiceType === 'uk'));

                    const isThisPreviewing = previewState.voiceType === voice.key;
                    const isThisLoading = isThisPreviewing && previewState.status === 'loading';
                    const isThisPlaying = isThisPreviewing && previewState.status === 'playing';

                    return (
                      <div
                        key={voice.key}
                        onClick={() => handleOptionChange('voiceType', voice.key)}
                        className={`relative cursor-pointer p-4 sm:p-5 rounded-2xl transition-all duration-200 flex flex-col justify-between ${
                          isSelected
                            ? 'border-2 border-[#208351] dark:border-[#FF7028] bg-white dark:bg-[#1C1613] shadow-[0_4px_16px_rgba(32,131,81,0.08)] dark:shadow-[0_0_24px_rgba(255,112,40,0.18)]'
                            : 'border border-[#E2E7E2] dark:border-white/10 bg-white dark:bg-[#111111] hover:border-[#208351]/40 hover:dark:border-[#FF7028]/40 hover:dark:bg-[#171514] hover:shadow-2xs'
                        }`}
                      >
                        {/* Top-right Selected Checkmark badge */}
                        {isSelected && (
                          <div className="absolute top-4 right-4 w-5 h-5 rounded-full bg-[#208351] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] text-white flex items-center justify-center text-xs font-bold shadow-2xs dark:shadow-[0_2px_8px_rgba(255,112,40,0.4)]">
                            ✓
                          </div>
                        )}

                        <div>
                          {/* Card Top Row: Avatar + Info */}
                          <div className="flex items-start gap-3.5 mb-3 pr-6">
                            <img
                              src={voice.avatar}
                              alt={voice.name}
                              className="w-14 h-14 rounded-full object-cover shrink-0 border border-gray-100 dark:border-white/10 shadow-2xs"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = voice.gender === 'Male'
                                  ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
                                  : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
                              }}
                            />
                            <div className="min-w-0">
                              <h3 className="text-sm sm:text-base font-bold text-[#14221A] dark:text-[#F5F3F0] leading-tight">
                                {voice.name}
                              </h3>
                              <span className="text-xs text-[#5C6E62] dark:text-[#B2ADA7] block mt-0.5 font-medium">
                                {voice.language}
                              </span>

                              {/* Badges Row */}
                              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F4F6F4] dark:bg-[#1E1B19] text-[#4A5950] dark:text-[#B2ADA7] border border-[#E0E5E0] dark:border-white/10">
                                  <span>{voice.genderSymbol}</span>
                                  <span>{voice.gender}</span>
                                </span>
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F4F6F4] dark:bg-[#1E1B19] text-[#4A5950] dark:text-[#B2ADA7] border border-[#E0E5E0] dark:border-white/10">
                                  <span>👥</span>
                                  <span>{voice.age}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F4F6F4] dark:bg-[#1E1B19] text-[#4A5950] dark:text-[#B2ADA7] border border-[#E0E5E0] dark:border-white/10">
                                  <span>🇺🇸</span>
                                  <span>{voice.accent}</span>
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Body Description */}
                          <p className="text-xs text-[#3E4F44] dark:text-[#B2ADA7] leading-relaxed mb-4 min-h-[58px]">
                            {voice.desc}
                          </p>
                        </div>

                        {/* Footer Row: Preview Button + Waveform + Duration */}
                        <div className="flex items-center justify-between pt-3 border-t border-[#EEF2EE] dark:border-white/10">
                          <button
                            type="button"
                            onClick={(e) => handlePreviewVoice(voice.key, e)}
                            disabled={isThisLoading}
                            title={`Preview sample for ${voice.name}`}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                              isThisPlaying
                                ? 'bg-rose-50 dark:bg-[#2E1410] text-rose-700 dark:text-[#FF7028] border-rose-300 dark:border-[#FF7028]/60 hover:bg-rose-100 dark:hover:bg-[#3D1A15]'
                                : isThisLoading
                                ? 'bg-amber-50 dark:bg-[#2A1B10] text-amber-700 dark:text-[#FF9B32] border-amber-300 dark:border-[#FF9B32]/40 cursor-wait'
                                : 'bg-white dark:bg-[#171514] hover:bg-[#F2F6F3] hover:dark:bg-[#231C18] text-[#14221A] dark:text-[#F5F3F0] border-gray-300 dark:border-white/15 hover:dark:border-[#FF7028]/40'
                            }`}
                          >
                            {isThisLoading ? (
                              <>
                                <svg className="animate-spin w-3 h-3 text-amber-600 dark:text-[#FF9B32]" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                <span>Loading...</span>
                              </>
                            ) : isThisPlaying ? (
                              <>
                                <span className="w-2 h-2 rounded-full bg-rose-600 dark:bg-[#FF7028] animate-pulse" />
                                <span>Stop Preview</span>
                              </>
                            ) : (
                              <>
                                <span>▶</span>
                                <span>Preview Voice</span>
                              </>
                            )}
                          </button>

                          <div className="flex items-center gap-2">
                            {/* Waveform graphic */}
                            <div className="flex items-center gap-[2.5px] h-5">
                              {[4, 8, 14, 18, 10, 15, 20, 16, 11, 17, 13, 7, 12, 5].map((h, i) => (
                                <span
                                  key={i}
                                  className={`w-[2.5px] rounded-full transition-all duration-200 ${
                                    isThisPlaying
                                      ? 'bg-[#208351] dark:bg-[#FF7028] animate-pulse'
                                      : isSelected
                                      ? 'bg-[#89CFA8] dark:bg-[#FF7028]/70'
                                      : 'bg-[#CBD5E1] dark:bg-white/15'
                                  }`}
                                  style={{
                                    height: isThisPlaying
                                      ? `${Math.max(4, (h * ((i % 3) + 1.2)) % 20)}px`
                                      : `${h}px`,
                                    animationDelay: `${i * 60}ms`,
                                  }}
                                />
                              ))}
                            </div>
                            <span className="text-[11px] font-mono text-gray-500 dark:text-[#79736D]">0:08</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pro Tip Box & Action Button */}
                <div className="bg-[#EEF7F1] dark:bg-[#1A1412] border border-[#CCE5D5] dark:border-[#FF7028]/30 dark:shadow-[0_0_20px_rgba(255,112,40,0.06)] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#D7EEDF] dark:bg-[#2A1A12] dark:border dark:border-[#FF7028]/30 text-[#1B6344] dark:text-[#FF7028] flex items-center justify-center shrink-0 shadow-2xs">
                      <svg className="w-4 h-4 text-[#1B6344] dark:text-[#FF7028]" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14H8a4 4 0 01-2.47-7.142A4 4 0 0110 5a4 4 0 014.47 1.858A4 4 0 0112 14z" />
                      </svg>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-[#155A37] dark:text-[#FF9B32] block">Pro Tip</span>
                      <p className="text-xs text-[#2A6546] dark:text-[#D5CDC6] leading-relaxed mt-0.5">
                        Brian uses an approachable Silicon Valley tech lead cadence with natural engineering slang. Emma offers vibrant, articulate phrasing with supportive and modern tech conversational flow.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleProceedToReadiness}
                      disabled={!isReadyToContinue}
                      className={`text-xs sm:text-sm font-semibold px-6 py-2.5 rounded-full flex items-center justify-center gap-2 whitespace-nowrap transition-all self-end sm:self-center shrink-0 ${
                        isReadyToContinue
                          ? 'bg-[#173F2B] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] hover:bg-[#112E20] dark:hover:opacity-95 text-white cursor-pointer shadow-sm dark:shadow-[0_4px_20px_rgba(255,112,40,0.35)] hover:scale-102'
                          : 'bg-[#DDE3DD] dark:bg-[#1E1B19] text-[#8E9B91] dark:text-[#79736D] dark:border dark:border-white/5 cursor-not-allowed shadow-none opacity-60'
                      }`}
                      title={
                        !isReadyToContinue
                          ? !resumeFile
                            ? 'Please attach your resume in Interview Settings to continue'
                            : 'Please complete all selections to continue'
                          : 'Continue to Interview Readiness Check'
                      }
                    >
                      <span>Continue to Interview Setup</span>
                      <span>→</span>
                    </button>

                    {!isReadyToContinue && (
                      <span className="text-[11px] font-medium text-amber-700 dark:text-[#FFD078] flex items-center gap-1 self-end sm:self-center">
                        <span>⚠️</span>
                        <span>
                          {!resumeFile
                            ? 'Please upload your resume to continue'
                            : 'Please complete all required selections'}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

              </div>

              {/* Right Column: Interview Settings (4 cols) - Moved down to align with voice cards and match Pro Tip bottom */}
              <div className="lg:col-span-4 flex flex-col pt-0 lg:pt-[54px]">
                <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 sm:p-6 border border-[#E2E7E2] dark:border-white/10 shadow-[0_2px_12px_rgba(20,34,26,0.02)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.6)] flex-1 flex flex-col justify-between">
                  
                  <div className="space-y-4">
                    {/* Settings Heading */}
                    <div className="flex items-center gap-2 pb-3 border-b border-[#EEF2EE] dark:border-white/10">
                      <svg className="w-4 h-4 text-[#374151] dark:text-[#FF7028]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <h3 className="text-sm sm:text-base font-bold text-[#14221A] dark:text-[#F5F3F0]">Interview Settings</h3>
                    </div>

                    {/* Setting 1: Language & Accent */}
                    <div>
                      <label className="block text-xs font-medium text-[#374151] dark:text-[#B2ADA7] mb-1.5">
                        Language & Accent
                      </label>
                      <div className="relative">
                        <select
                          value={
                            selectedOptions.voiceType === 'emma' ||
                            selectedOptions.voiceType === 'female'
                              ? 'emma'
                              : 'brian'
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            handleOptionChange('voiceType', val);
                          }}
                          className="w-full appearance-none bg-white dark:bg-[#171514] border border-[#E0E5E0] dark:border-white/10 hover:border-[#208351]/50 dark:hover:border-[#FF7028]/50 rounded-xl px-3.5 py-2.5 text-xs text-[#14221A] dark:text-[#F5F3F0] font-medium pr-8 focus:outline-none focus:ring-2 focus:ring-[#208351]/20 dark:focus:ring-[#FF7028]/20 transition-all cursor-pointer shadow-2xs"
                        >
                          <option value="brian" className="bg-white dark:bg-[#171514] text-[#14221A] dark:text-[#F5F3F0]">🇺🇸 English (US) • Brian (Male)</option>
                          <option value="emma" className="bg-white dark:bg-[#171514] text-[#14221A] dark:text-[#F5F3F0]">🇺🇸 English (US) • Emma (Female)</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#5C6E62] dark:text-[#B2ADA7]">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Setting 2: Interview Type */}
                    <div>
                      <label className="block text-xs font-medium text-[#374151] dark:text-[#B2ADA7] mb-1.5">
                        Interview Type
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'Technical', label: 'Technical' },
                          { id: 'Behavioral', label: 'Behavioral' },
                          { id: 'Combined', label: 'Combined' },
                        ].map((item) => {
                          const isSelected = selectedOptions.interviewType === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleOptionChange('interviewType', item.id)}
                              className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all text-center ${
                                isSelected
                                  ? 'bg-[#E3F2E9] dark:bg-[#2A180E] text-[#1E6B45] dark:text-[#FFD078] border border-[#9AD4B3] dark:border-[#FF7028]/50 shadow-2xs dark:shadow-[0_0_12px_rgba(255,112,40,0.18)]'
                                  : 'bg-white dark:bg-[#171514] text-[#526357] dark:text-[#B2ADA7] border border-[#E0E5E0] dark:border-white/10 hover:bg-gray-50 dark:hover:bg-[#1E1B19]'
                              }`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Setting 3: Target Duration */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-medium text-[#374151] dark:text-[#B2ADA7]">
                          Session Duration
                        </label>
                        <span className="text-[10px] font-mono text-[#526357] dark:text-[#B2ADA7]">
                          Strictly Clamped
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { label: '15 Minutes', value: 15 },
                          { label: '30 Minutes', value: 30 },
                        ].map((item) => {
                          const isSelected = (selectedOptions.durationMinutes || 30) === item.value;
                          return (
                            <button
                              key={item.value}
                              type="button"
                              onClick={() => handleOptionChange('durationMinutes', item.value)}
                              className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all text-center ${
                                isSelected
                                  ? 'bg-[#E3F2E9] dark:bg-[#2A180E] text-[#1E6B45] dark:text-[#FFD078] border border-[#9AD4B3] dark:border-[#FF7028]/50 shadow-2xs dark:shadow-[0_0_12px_rgba(255,112,40,0.18)]'
                                  : 'bg-white dark:bg-[#171514] text-[#526357] dark:text-[#B2ADA7] border border-[#E0E5E0] dark:border-white/10 hover:bg-gray-50 dark:hover:bg-[#1E1B19]'
                              }`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Setting 3: Difficulty Level */}
                    <div>
                      <label className="block text-xs font-medium text-[#374151] dark:text-[#B2ADA7] mb-1.5">
                        Difficulty Level
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: 'Easy', value: 'Low' },
                          { label: 'Medium', value: 'Medium' },
                          { label: 'Hard', value: 'Hard' },
                        ].map((item) => {
                          const isSelected = selectedOptions.difficulty === item.value;
                          return (
                            <button
                              key={item.value}
                              type="button"
                              onClick={() => handleOptionChange('difficulty', item.value)}
                              className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all text-center ${
                                isSelected
                                  ? 'bg-[#E3F2E9] dark:bg-[#2A180E] text-[#1E6B45] dark:text-[#FFD078] border border-[#9AD4B3] dark:border-[#FF7028]/50 shadow-2xs dark:shadow-[0_0_12px_rgba(255,112,40,0.18)]'
                                  : 'bg-white dark:bg-[#171514] text-[#526357] dark:text-[#B2ADA7] border border-[#E0E5E0] dark:border-white/10 hover:bg-gray-50 dark:hover:bg-[#1E1B19]'
                              }`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Setting 4: Enable Spoken Audio */}
                    <div className="pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#14221A] dark:text-[#F5F3F0]">
                          Enable Spoken Audio
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={selectedOptions.voiceSupport}
                          onClick={() => handleOptionChange('voiceSupport', !selectedOptions.voiceSupport)}
                          className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none p-0.5 ${
                            selectedOptions.voiceSupport
                              ? 'bg-[#1E824C] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] dark:shadow-[0_0_10px_rgba(255,112,40,0.4)]'
                              : 'bg-gray-300 dark:bg-gray-700'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                              selectedOptions.voiceSupport ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#5C6E62] dark:text-[#B2ADA7] mt-1.5">
                        <span className="shrink-0 text-xs">🎙</span>
                        <span>Use voice-to-voice dialogue for a more realistic experience.</span>
                      </div>
                    </div>
                  </div>

                  {/* Required Resume Attachment Row (Pinned cleanly at bottom) */}
                  <div className="pt-3 border-t border-[#EEF2EE] dark:border-white/10 mt-auto">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-[#14221A] dark:text-[#F5F3F0]">
                          Resume
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-rose-50 dark:bg-[#2E1515] text-rose-600 dark:text-[#FF7070] border border-rose-200 dark:border-rose-900/40">
                          Required *
                        </span>
                      </div>
                      <span className="text-[10px] text-[#7A8C81] dark:text-[#79736D] font-mono">PDF / DOCX</span>
                    </div>

                    {resumeFile ? (
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F0F5F1] dark:bg-[#2A180E] border border-[#9AD4B3] dark:border-[#FF7028]/40 text-xs">
                        <div className="flex items-center gap-2 truncate max-w-[170px] text-[#1E6B45] dark:text-[#FFD078] font-medium">
                          <span className="w-2 h-2 rounded-full bg-[#1E6B45] dark:bg-[#FF7028] shrink-0" />
                          <span className="truncate" title={resumeFile.name}>{resumeFile.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setResumeFile(null);
                            setResumeExtractedText('');
                            setResumeError(null);
                          }}
                          className="text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 text-[11px] font-semibold ml-2 transition-colors cursor-pointer"
                        >
                          ✕ Remove
                        </button>
                      </div>
                    ) : (
                      <div>
                        <input
                          type="file"
                          accept=".pdf,.docx,.doc,.txt"
                          onChange={handleResumeChange}
                          style={{ display: 'none' }}
                          id="resume-upload-settings"
                        />
                        <label
                          htmlFor="resume-upload-settings"
                          className="cursor-pointer flex items-center justify-center gap-2 w-full py-2.5 px-3 border border-dashed border-[#208351]/50 dark:border-[#FF7028]/40 hover:border-[#208351] dark:hover:border-[#FF7028] rounded-xl text-xs text-[#1E6B45] dark:text-[#FFD078] bg-[#F7FAF8] dark:bg-[#1C1613] hover:bg-[#EEF7F1] hover:dark:bg-[#251A14] transition-all shadow-2xs font-medium"
                        >
                          <span>📎</span>
                          <span>Attach Resume (Required)</span>
                        </label>
                      </div>
                    )}

                    {resumeError && (
                      <div className="mt-2 p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-[11px] text-rose-700 dark:text-rose-300 flex items-start gap-1.5 leading-snug">
                        <span className="shrink-0 text-xs mt-0.5">⚠️</span>
                        <span>{resumeError}</span>
                      </div>
                    )}
                  </div>

                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* Step 3: Pre-Interview Readiness Screen */}
        {currentStep === 3 && (
          <PreInterviewReadiness
            configuration={selectedOptions}
            resumeFileName={resumeFile?.name}
            onStartInterview={handleLaunchInterviewSession}
            onGoBack={handleBackToConfig}
            isLoading={isLoading}
          />
        )}

        {/* Step 4: Live Interview Session Active in New Tab */}
        {currentStep === 4 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-3xl mx-auto"
          >
            <div className="bg-white dark:bg-[#111111] rounded-2xl sm:rounded-3xl p-4 sm:p-10 border border-[#DDE3DD] dark:border-white/10 shadow-[0_8px_30px_rgba(23,34,27,0.04)] dark:shadow-none space-y-5 sm:space-y-6">
              
              {/* Header Badge */}
              <div className="flex items-center justify-between flex-wrap gap-3 pb-5 border-b border-[#EEF2EE] dark:border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1B6344] dark:text-[#FF7028]">
                    Live Workspace Active in New Tab
                  </span>
                </div>
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#EEF7F1] dark:bg-[#2A1A12] text-[#1B6344] dark:text-[#FF9B32] border border-[#CCE5D5] dark:border-[#FF7028]/30">
                  {selectedOptions.interviewType} Round • {selectedOptions.difficulty}
                </span>
              </div>

              {/* Main Illustration & Text */}
              <div className="text-center py-4 space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-[#EEF7F1] dark:bg-[#1C1613] border border-[#CCE5D5] dark:border-[#FF7028]/30 flex items-center justify-center text-3xl shadow-sm">
                  🎙️
                </div>
                <h2 className="text-base sm:text-2xl font-bold text-[#14221A] dark:text-[#F5F3F0] tracking-tight">
                  Your Interview is Live in the New Tab
                </h2>
                <p className="text-xs sm:text-sm text-[#5C6E62] dark:text-[#8E9B91] max-w-lg mx-auto leading-relaxed">
                  Your real-time voice interview with <strong className="text-[#14221A] dark:text-[#F5F3F0]">{(PERSONA_SPECIFICATIONS[selectedOptions.voiceType] || PERSONA_SPECIFICATIONS.brian)?.name || 'Brian'}</strong> and your final diagnostic performance report are hosted in your dedicated workspace tab without sidebar distractions.
                </p>
              </div>

              {/* Session Meta Card */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#E0E5E0] dark:border-white/10 text-xs">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#738278] dark:text-[#79736D] block">Interviewer</span>
                  <span className="font-semibold text-[#14221A] dark:text-[#F5F3F0]">{(PERSONA_SPECIFICATIONS[selectedOptions.voiceType] || PERSONA_SPECIFICATIONS.brian)?.name || 'Brian'}</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#738278] dark:text-[#79736D] block">Interview Track</span>
                  <span className="font-semibold text-[#14221A] dark:text-[#F5F3F0]">{selectedOptions.interviewType} ({selectedOptions.difficulty})</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#738278] dark:text-[#79736D] block">Resume Attached</span>
                  <span className="font-semibold text-[#14221A] dark:text-[#F5F3F0] truncate block" title={resumeFile?.name}>
                    {resumeFile?.name || 'General Interview'}
                  </span>
                </div>
              </div>

              {/* Helpful Tips */}
              <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-[#2A1E14] border border-amber-200 dark:border-[#FF9B32]/30 flex items-start gap-2.5 text-xs text-amber-900 dark:text-[#FFD078]">
                <span className="text-base leading-none">💡</span>
                <p className="leading-relaxed">
                  <strong>Tip:</strong> Keep this dashboard tab open. Complete your dialogue in the dedicated tab. Once concluded, your performance evaluation report will display right there and automatically synchronize here.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleBackToConfig}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold text-[#5C6E62] dark:text-[#B2ADA7] hover:text-[#17221B] dark:hover:text-[#F5F3F0] border border-[#DDE3DD] dark:border-white/10 hover:bg-[#F7F8F3] hover:dark:bg-[#1E1B19] transition-all cursor-pointer text-center"
                >
                  ← Return to Setup & Configuration
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const tab = window.open('/interview/session', '_blank');
                    if (tab) tab.focus();
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] text-white hover:bg-[#25563e] dark:hover:opacity-95 shadow-sm dark:shadow-[0_4px_16px_rgba(255,112,40,0.3)] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Switch to Interview Tab</span>
                  <span className="text-base leading-none">↗</span>
                </button>
              </div>

            </div>
          </motion.div>
        )}

        {/* Step 5: Post-Interview Evaluation Report */}
        {currentStep === 5 && evaluationResult && (
          <AIInterviewEvaluation
            evaluationData={evaluationResult}
            onRestartInterview={handleResetForNewInterview}
            onReturnToOverview={handleFullEndInterview}
          />
        )}

        {/* AI Disclaimer */}
        <AIDisclaimer className="mt-8" />

      </div>
    </main>
  );
};

export default AIInterviewMain;
