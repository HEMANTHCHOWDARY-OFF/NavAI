import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useCredits } from '../contexts/CreditContext.jsx';
import { ThemeToggle } from '../contexts/ThemeContext.jsx';
import PreInterviewReadiness from './PreInterviewReadiness.jsx';
import AIInterviewSession from './AIInterviewSession.jsx';
import AIInterviewEvaluation from './AIInterviewEvaluation.jsx';
import AIDisclaimer from './AIDisclaimer.jsx';
import { initializeInterviewSession } from '../utils/interviewOrchestrator.js';
import {
  normalizeInterviewType,
  getDefaultOpeningForType,
} from '../utils/interviewConductEngine.js';
import { PERSONA_SPECIFICATIONS, analyzeResume } from '../utils/interviewQuestionEngine.js';
import { stopInterviewSpeech } from '../utils/interviewVoiceSynthesis.js';
import InsufficientCreditsModal from './InsufficientCreditsModal.jsx';
import HeaderCreditPill from './HeaderCreditPill.jsx';
import AppAmbientBackground from './AppAmbientBackground.jsx';

/**
 * StandaloneInterviewWorkspacePage
 * Dedicated full-screen interview experience rendered in a new tab:
 * - NO sidebar navigation
 * - NO top dashboard navigation bar
 * - Just the live readiness check, interview, report, and theme changing toggle
 * - Safe tab closure and dashboard redirection on exit / retake
 */
const StandaloneInterviewWorkspacePage = () => {
  const { user, isLoading: authLoading } = useAuth();
  const { consume } = useCredits();

  // Load interview setup payload saved by the configuration step
  const [setupPayload, setSetupPayload] = useState(() => {
    try {
      const stored = sessionStorage.getItem('navai_active_interview_setup') ||
        localStorage.getItem('navai_active_interview_setup');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('[StandaloneInterview] Error reading setup payload:', e);
    }
    return {
      selectedOptions: {
        voiceType: 'ryan',
        interviewType: 'Technical',
        difficulty: 'Medium',
        voiceSupport: true,
      },
      resumeFileName: '',
      resumeSnippet: '',
      autoStart: false,
    };
  });

  // Workspace steps: 1 = Readiness Check / Connecting, 2 = Active Interview, 3 = Post-Interview Report
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [creditBlocked, setCreditBlocked] = useState(false);
  const [activeInterview, setActiveInterview] = useState(null);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const autoStartAttemptedRef = useRef(false);

  const selectedOptions = setupPayload.selectedOptions || {
    voiceType: 'ryan',
    interviewType: 'Technical',
    difficulty: 'Medium',
    voiceSupport: true,
  };
  const resumeFileName = setupPayload.resumeFileName || '';
  const resumeSnippet = setupPayload.resumeSnippet || '';

  // Synchronize document title
  useEffect(() => {
    const originalTitle = document.title;
    document.title = `NavAI — ${selectedOptions.interviewType} Interview (${selectedOptions.difficulty})`;
    return () => {
      document.title = originalTitle;
      stopInterviewSpeech();
    };
  }, [selectedOptions]);

  /**
   * Safe tab closer that closes this standalone tab and refocuses the AI Interview section on the dashboard
   */
  const handleCloseAndReturnToDashboard = (retake = false) => {
    stopInterviewSpeech();

    // 1. Ensure sessionStorage and localStorage have 'ai-interview' set for the dashboard
    try {
      sessionStorage.setItem('navai_active_section', 'ai-interview');
      localStorage.setItem('navai_active_section', 'ai-interview');
      localStorage.setItem('navai_interview_return_trigger', Date.now().toString());
      if (retake) {
        localStorage.setItem('navai_interview_retake_trigger', Date.now().toString());
      }
    } catch (e) {
      console.warn('[StandaloneInterview] Storage write error:', e);
    }

    // 2. Communicate with opener tab if alive
    if (window.opener && !window.opener.closed) {
      try {
        window.opener.postMessage(
          {
            type: 'NAVAI_NAVIGATE_SECTION',
            section: 'ai-interview',
            retake,
          },
          '*'
        );
        window.opener.focus();
      } catch (e) {
        console.warn('[StandaloneInterview] Opener focus error:', e);
      }
    }

    // 3. Attempt direct tab closure
    try {
      window.close();
    } catch (e) {
      console.warn('[StandaloneInterview] Window close error:', e);
    }

    // 4. Fallback if browser security prevents closing the tab
    setTimeout(() => {
      if (!window.closed) {
        window.location.href = '/app';
      }
    }, 300);
  };

  /**
   * Handle user choosing to upgrade plan when credits are exhausted
   */
  const handleNavigateToPricing = (section = 'pricing') => {
    stopInterviewSpeech();
    try {
      sessionStorage.setItem('navai_active_section', section);
      localStorage.setItem('navai_active_section', section);
      localStorage.setItem('navai_interview_return_trigger', Date.now().toString());
    } catch (e) {
      console.warn('[StandaloneInterview] Storage write error:', e);
    }

    if (window.opener && !window.opener.closed) {
      try {
        window.opener.postMessage(
          {
            type: 'NAVAI_NAVIGATE_SECTION',
            section,
          },
          '*'
        );
        window.opener.focus();
      } catch (e) {
        console.warn('[StandaloneInterview] Opener message error:', e);
      }
    }

    try {
      window.close();
    } catch {}

    setTimeout(() => {
      if (!window.closed) {
        window.location.href = '/app';
      }
    }, 300);
  };

  /**
   * Launch active interview session from the readiness screen
   */
  const handleLaunchInterviewSession = async () => {
    stopInterviewSpeech();
    setCreditBlocked(false);
    setIsLoading(true);

    try {
      // 1. Deduct server-authoritative credits
      const deduction = await consume('AI_INTERVIEW', {
        interviewType: selectedOptions.interviewType,
        difficulty: selectedOptions.difficulty,
        fileName: resumeFileName || 'General Mock Interview',
      });

      if (!deduction?.success) {
        setCreditBlocked(true);
        setIsLoading(false);
        return;
      }

      const normalizedInterviewType = normalizeInterviewType(selectedOptions.interviewType);
      const persona = PERSONA_SPECIFICATIONS[selectedOptions.voiceType] || PERSONA_SPECIFICATIONS.ryan || PERSONA_SPECIFICATIONS.brian || {};
      const personaName = persona.displayName || persona.name || (selectedOptions.voiceType === 'emma' || selectedOptions.voiceType === 'ava' || selectedOptions.voiceType === 'female' ? 'Emma' : 'Ryan');

      // 2. Instant type-matched opening ("Tell me about yourself", labeled "Introduction")
      const { openingText: openingResponse, topicOrSkill: openingTopic } = getDefaultOpeningForType({
        interviewType: normalizedInterviewType,
        personaName,
      });

      const initialActivityTime = new Date().toISOString();
      const provisionalSessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const provisionalSessionRecord = {
        id: provisionalSessionId,
        user_id: user?.id || null,
        interview_mode: normalizedInterviewType,
        difficulty: selectedOptions.difficulty,
        current_difficulty_level: selectedOptions.difficulty,
        session_state: 'ACTIVE_INTERVIEW',
        voice_type: selectedOptions.voiceType || 'ryan',
        last_candidate_activity_at: initialActivityTime,
        created_at: initialActivityTime,
        presence_check_count: 0,
        consecutive_strong_answers: 0,
        consecutive_weak_answers: 0,
        planned_questions: [],
        planned_question_count: 8,
        current_question_number: 1,
        covered_topics: ['Introduction'],
        evaluation_evidence: [],
      };

      setActiveInterview({
        interviewId: provisionalSessionId,
        sessionRecord: provisionalSessionRecord,
        planned_questions: [],
        planned_question_count: 8,
        messages: [
          {
            role: 'ai',
            content: openingResponse,
            responseType: 'primary_question',
            topicOrSkill: openingTopic || 'Introduction',
          },
        ],
        interviewType: normalizedInterviewType,
        difficulty: selectedOptions.difficulty,
        voiceType: selectedOptions.voiceType,
        voiceSupport: selectedOptions.voiceSupport,
        resumeContext: resumeSnippet,
        resumeAnalysis: null,
        resumeFileName,
      });

      // Advance immediately to Step 2 so the opening line speaks within <1.5s
      setCurrentStep(2);

      // 3. Hydrate resume analysis & question plan in the background (never block opening)
      (async () => {
        let resumeAnalysis = null;
        if (resumeSnippet && resumeSnippet.trim().length > 20) {
          try {
            resumeAnalysis = await analyzeResume(resumeSnippet);
          } catch (resErr) {
            console.warn('[StandaloneInterview] Background resume analysis warning:', resErr);
          }
        }
        try {
          const sessionRecord = await initializeInterviewSession({
            userId: user?.id,
            interviewMode: normalizedInterviewType,
            difficulty: selectedOptions.difficulty,
            voiceType: selectedOptions.voiceType,
            resumeText: resumeSnippet,
            resumeAnalysis,
            resumeFileName,
          });
          setActiveInterview((prev) =>
            prev
              ? {
                  ...prev,
                  interviewId: sessionRecord.id || prev.interviewId,
                  planned_questions: sessionRecord.planned_questions || prev.planned_questions,
                  planned_question_count: 8,
                  resumeAnalysis: resumeAnalysis || prev.resumeAnalysis,
                  sessionRecord: {
                    ...prev.sessionRecord,
                    id: sessionRecord.id || prev.sessionRecord.id,
                    planned_questions: sessionRecord.planned_questions || [],
                    planned_question_count: 8,
                    resume_analysis: resumeAnalysis || prev.sessionRecord.resume_analysis,
                  },
                }
              : prev
          );
        } catch (bgErr) {
          console.warn('[StandaloneInterview] Background session hydration warning:', bgErr);
        }
      })();
    } catch (err) {
      console.error('[StandaloneInterview] Launch failed:', err);
      alert('Could not initialize interview engine. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-start interview immediately if opened via "Start Interview" from configuration/readiness check
  useEffect(() => {
    if (authLoading) return;
    if (
      setupPayload.autoStart &&
      !autoStartAttemptedRef.current &&
      currentStep === 1 &&
      !activeInterview &&
      !isLoading
    ) {
      autoStartAttemptedRef.current = true;
      handleLaunchInterviewSession();
    }
  }, [authLoading, setupPayload, currentStep, activeInterview, isLoading]);

  const handleCompleteWithEvaluation = (evaluation) => {
    stopInterviewSpeech();
    setEvaluationResult(evaluation);
    setCurrentStep(3);

    // Synchronize latest report to localStorage and notify opener dashboard tab
    try {
      localStorage.setItem('navai_latest_interview_evaluation', JSON.stringify({
        evaluation,
        timestamp: Date.now(),
      }));
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage(
          {
            type: 'NAVAI_INTERVIEW_COMPLETED',
            evaluation,
          },
          '*'
        );
      }
    } catch (e) {
      console.warn('[StandaloneInterview] Evaluation sync error:', e);
    }
  };

  const persona = PERSONA_SPECIFICATIONS[selectedOptions.voiceType] || PERSONA_SPECIFICATIONS.ryan || PERSONA_SPECIFICATIONS.brian || {};
  const interviewerDisplayName = persona.displayName || persona.name || (selectedOptions.voiceType === 'ava' || selectedOptions.voiceType === 'emma' || selectedOptions.voiceType === 'female' ? 'Emma' : 'Ryan');

  // Step 2: Modern Real-Time AI Interview Interface (Full-Screen Viewport with 60/40 Split)
  if (currentStep === 2 && activeInterview) {
    return (
      <div className="fixed inset-0 z-30 w-full h-full min-h-screen flex flex-col overflow-hidden bg-[#F7F9FC] dark:bg-[#050505]">
        <AIInterviewSession
          interviewData={activeInterview}
          onEndInterview={() => handleCloseAndReturnToDashboard(false)}
          onCompleteWithEvaluation={handleCompleteWithEvaluation}
          onNavigateToPricing={handleNavigateToPricing}
        />
        <InsufficientCreditsModal onNavigateToPricing={handleNavigateToPricing} />
      </div>
    );
  }

  return (
    <div className="app-shell min-h-screen bg-[#F7F8F3] dark:bg-[#070709] text-[#17221B] dark:text-[#F5F2EE] font-['Inter',sans-serif] flex flex-col selection:bg-[#D8E8DC] dark:selection:bg-[#FF7028]/30 relative overflow-x-hidden">
      <AppAmbientBackground />
      
      {/* Minimal Standalone Header: Brand Mark, Status & Theme Changer */}
      <header className="w-full bg-[#FFFFFF]/90 dark:bg-[#121110]/90 backdrop-blur-md border-b border-[#DDE3DD] dark:border-white/[0.16] px-3 sm:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-2 sticky top-0 z-40 transition-colors">
        
        {/* Left: NavAI Logo & Live Session Indicator */}
        <div className="flex items-center space-x-3 min-w-0">
          <div className="flex items-center space-x-2 flex-shrink-0">
            <div className="relative w-6 h-6 flex items-center justify-center">
              <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.25" strokeLinejoin="round" className="opacity-40" />
                <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" />
                <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.12" />
                <circle cx="16" cy="16" r="2" fill="#E7B65A" />
              </svg>
            </div>
            <span className="text-sm font-bold tracking-tight text-[#17221B] dark:text-[#F5F3F0]">
              Nav<span className="text-[#2F6B4F] dark:text-[#FF7028]">AI</span>
            </span>
          </div>

          <div className="h-4 w-px bg-[#DDE3DD] dark:bg-white/10 hidden sm:block" />

          {/* Session Round & Voice Badges */}
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#EEF7F1] dark:bg-[#2A1A12] text-[#1B6344] dark:text-[#FF9B32] border border-[#CCE5D5] dark:border-[#FF7028]/30">
              {selectedOptions.interviewType} Round
            </span>
            <span className="text-xs font-mono text-[#667168] dark:text-[#8E9B91]">
              Interviewer: {interviewerDisplayName}
            </span>
          </div>
        </div>

        {/* Right: Credits, Theme Toggle & Exit Button */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <div className="hidden sm:block">
            <HeaderCreditPill onNavigateToPricing={handleNavigateToPricing} />
          </div>
          <ThemeToggle />

          <button
            type="button"
            onClick={() => handleCloseAndReturnToDashboard(false)}
            className="text-xs font-semibold px-3 sm:px-3.5 py-1.5 rounded-full bg-[#FFFFFF] dark:bg-[#1A1A1A] hover:bg-[#F7F8F3] dark:hover:bg-[#252525] text-[#667168] dark:text-[#B2ADA7] hover:text-[#17221B] dark:hover:text-[#F5F3F0] border border-[#DDE3DD] dark:border-white/10 transition-colors shadow-2xs cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            title="Exit standalone interview and return to dashboard"
          >
            <span className="sm:hidden">← Exit</span>
            <span className="hidden sm:inline">← Exit to Dashboard</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Area: Pure Interview & Report Content */}
      <main className="relative z-10 flex-1 p-4 sm:p-6 md:p-8 max-w-6xl w-full mx-auto flex flex-col justify-center">
        
        {/* Step 1: Pre-Interview Readiness Check or Auto-launching Loading State */}
        {currentStep === 1 && (
          <div className="w-full">
            {!creditBlocked && (isLoading || (setupPayload.autoStart && !activeInterview)) ? (
              <div className="bg-white dark:bg-[#111111] rounded-3xl p-8 sm:p-12 border border-[#DDE3DD] dark:border-white/10 shadow-sm max-w-xl mx-auto text-center flex flex-col items-center justify-center space-y-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border-4 border-[#2F6B4F]/20 dark:border-[#FF7028]/20 border-t-[#2F6B4F] dark:border-t-[#FF7028] animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center text-2xl">
                    🎙️
                  </div>
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0]">
                    Connecting to {interviewerDisplayName}...
                  </h2>
                  <p className="text-sm text-[#5C6E62] dark:text-[#8E9B91] mt-1.5 max-w-md mx-auto">
                    Calibrating {selectedOptions.interviewType} questions ({selectedOptions.difficulty} level) and activating voice synthesis engine.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono px-3.5 py-1.5 rounded-full bg-[#EEF7F1] dark:bg-[#2A1A12] text-[#1B6344] dark:text-[#FF9B32] border border-[#CCE5D5] dark:border-[#FF7028]/30">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Preparing Live AI Interview Session</span>
                </div>
              </div>
            ) : (
              <PreInterviewReadiness
                configuration={selectedOptions}
                resumeFileName={resumeFileName}
                onStartInterview={handleLaunchInterviewSession}
                onGoBack={() => handleCloseAndReturnToDashboard(false)}
                isLoading={isLoading}
              />
            )}
          </div>
        )}

        {/* Step 3: Post-Interview Evaluation Report */}
        {currentStep === 3 && evaluationResult && (
          <div className="w-full">
            <AIInterviewEvaluation
              evaluationData={evaluationResult}
              onRestartInterview={() => handleCloseAndReturnToDashboard(true)}
              onReturnToOverview={() => handleCloseAndReturnToDashboard(false)}
            />
          </div>
        )}

        <AIDisclaimer className="mt-8" />
      </main>

      {/* Server-authoritative Insufficient Credits Modal */}
      <InsufficientCreditsModal
        onNavigateToPricing={handleNavigateToPricing}
        onDismiss={() => {
          if (creditBlocked) {
            handleCloseAndReturnToDashboard(false);
          }
        }}
      />
    </div>
  );
};

export default StandaloneInterviewWorkspacePage;
