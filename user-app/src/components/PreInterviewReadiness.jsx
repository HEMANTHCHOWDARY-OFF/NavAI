import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  stopInterviewSpeech,
  getActiveInterviewVoiceInfo,
  INTERVIEW_VOICE_PROFILES,
  preloadInterviewVoices,
  unlockInterviewAudio,
} from '../utils/interviewVoiceSynthesis';

const CORE_PREPARATION_TIPS = [
  {
    id: 1,
    title: 'Quiet Environment',
    desc: 'Find a low-noise space so speech recognition captures your answers with high accuracy.',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 003-3V5a3 3 0 10-6 0v6a3 3 0 003 3z" />
      </svg>
    ),
  },
  {
    id: 2,
    title: 'Headphones Recommended',
    desc: 'Use earphones to prevent audio echo and experience natural, uninterrupted voice conversation.',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 18v-6a9 9 0 0118 0v6M3 18a3 3 0 003 3h1a3 3 0 003-3v-3a3 3 0 00-3-3H3v6zm18 0a3 3 0 01-3 3h-1a3 3 0 01-3-3v-3a3 3 0 013-3h1v6z" />
      </svg>
    ),
  },
  {
    id: 3,
    title: 'Speak Naturally & Clearly',
    desc: 'Explain your reasoning and problem-solving process step by step as in a real hiring loop.',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
  },
  {
    id: 4,
    title: 'Resume & STAR Alignment',
    desc: 'Be ready to discuss architectural trade-offs, technologies, and achievements from your resume.',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
];

const PreInterviewReadiness = ({
  configuration,
  resumeFileName,
  onStartInterview,
  onGoBack,
  isLoading = false,
}) => {
  const { interviewType, difficulty, voiceType, voiceSupport } = configuration;

  const [voiceDetails, setVoiceDetails] = useState({ displayName: '', isFallback: false });
  const [isRequestingPermissions, setIsRequestingPermissions] = useState(false);
  const voiceProfile = INTERVIEW_VOICE_PROFILES[voiceType] || INTERVIEW_VOICE_PROFILES.ryan;

  useEffect(() => {
    preloadInterviewVoices();
    const updateVoice = () => {
      const info = getActiveInterviewVoiceInfo(voiceType);
      setVoiceDetails({
        displayName: info.displayName,
        isFallback: info.isFallback,
      });
    };

    updateVoice();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = updateVoice;
    }

    return () => {
      stopInterviewSpeech();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [voiceType]);

  const handleConfirmStart = async () => {
    // Unlock browser audio & SpeechSynthesis synchronously within user click gesture
    unlockInterviewAudio();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        const primer = new SpeechSynthesisUtterance(' ');
        primer.volume = 0.01;
        window.speechSynthesis.speak(primer);
      } catch {}
    }
    stopInterviewSpeech();

    // Prompt for Camera & Microphone permissions upfront on the user's Start Interview click
    // so mobile browsers ask immediately instead of failing silently in a background useEffect.
    if (typeof window !== 'undefined' && window.isSecureContext && navigator?.mediaDevices?.getUserMedia) {
      setIsRequestingPermissions(true);
      try {
        try {
          const combined = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user' },
            audio: true,
          });
          combined.getTracks().forEach((t) => t.stop());
        } catch (bothErr) {
          console.warn('[PreInterviewReadiness] Combined media request note:', bothErr?.name || bothErr?.message);
          // Request audio & video independently so one blocked/missing device never blocks the other
          try {
            const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioOnly.getTracks().forEach((t) => t.stop());
          } catch (audErr) {
            console.warn('[PreInterviewReadiness] Audio permission note:', audErr?.name || audErr?.message);
          }
          try {
            const videoOnly = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
            videoOnly.getTracks().forEach((t) => t.stop());
          } catch (vidErr) {
            console.warn('[PreInterviewReadiness] Video permission note:', vidErr?.name || vidErr?.message);
          }
        }
      } finally {
        setIsRequestingPermissions(false);
      }
    }

    if (onStartInterview) {
      onStartInterview();
    }
  };

  const handleBackToConfig = () => {
    stopInterviewSpeech();
    if (onGoBack) {
      onGoBack();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-4xl mx-auto"
    >
      {/* Top Navigation */}
      <button
        type="button"
        onClick={handleBackToConfig}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6E62] dark:text-[#B5B3B0] hover:text-[#17221B] dark:hover:text-[#F0EEEC] mb-4 transition-colors"
      >
        <span>← Back to Configuration</span>
      </button>

      {/* Main Shorter Readiness Card */}
      <div className="bg-white dark:bg-[#101012] rounded-2xl p-6 sm:p-8 border border-[#DDE3DD] dark:border-white/10 shadow-sm dark:shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
        
        {/* Header Section (PRE-INTERVIEW READINESS // removed) */}
        <div className="border-b border-[#EEF2EE] dark:border-white/10 pb-4 mb-5">
          <h1 className="text-xl sm:text-2xl font-bold text-[#17221B] dark:text-[#F0EEEC] tracking-tight">
            You're Almost Ready for Your Interview
          </h1>
          <p className="text-xs sm:text-sm text-[#5C6E62] dark:text-[#8E9B91] mt-1">
            Review your session parameters and best practices before launching your interview.
          </p>
        </div>

        {/* Selected Configuration Summary Strip */}
        <div className="bg-[#F7F8F3] dark:bg-[#17171A] rounded-xl p-4 border border-[#E2E7E2] dark:border-white/10 mb-5">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#17221B] dark:text-[#F0EEEC]">
              Selected Configuration
            </span>
            <span className="text-[10px] font-semibold text-[#2F6B4F] dark:text-[#F47167] bg-[#EBF3ED] dark:bg-[#221615] px-2 py-0.5 rounded-full border border-[#CCE5D5] dark:border-[#F0584D]/30">
              Verified & Ready
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {/* Track */}
            <div className="bg-white dark:bg-[#101012] p-2.5 rounded-lg border border-[#DDE3DD] dark:border-white/10">
              <span className="text-[10px] text-[#667168] dark:text-[#8E9B91] block">Round</span>
              <span className="text-xs font-bold text-[#17221B] dark:text-[#F0EEEC] mt-0.5 block truncate">
                {interviewType}
              </span>
            </div>

            {/* Time-Based Session Format */}
            <div className="bg-white dark:bg-[#101012] p-2.5 rounded-lg border border-[#DDE3DD] dark:border-white/10">
              <span className="text-[10px] text-[#667168] dark:text-[#8E9B91] block">Format</span>
              <span className="text-xs font-bold text-[#17221B] dark:text-[#F0EEEC] mt-0.5 block truncate">
                15 Min Live
              </span>
            </div>

            {/* Difficulty */}
            <div className="bg-white dark:bg-[#101012] p-2.5 rounded-lg border border-[#DDE3DD] dark:border-white/10">
              <span className="text-[10px] text-[#667168] dark:text-[#8E9B91] block">Difficulty</span>
              <span className={`text-xs font-bold mt-0.5 block truncate ${
                difficulty === 'Low' || difficulty === 'Easy'
                  ? 'text-[#2F6B4F] dark:text-[#FF9188]'
                  : difficulty === 'Hard'
                  ? 'text-[#C45C53] dark:text-[#F0584D]'
                  : 'text-[#7A5915] dark:text-[#E5E3E1]'
              }`}>
                {difficulty}
              </span>
            </div>

            {/* Voice & Accent */}
            <div className="bg-white dark:bg-[#101012] p-2.5 rounded-lg border border-[#DDE3DD] dark:border-white/10">
              <span className="text-[10px] text-[#667168] dark:text-[#8E9B91] block">Interviewer</span>
              <span className="text-xs font-bold text-[#17221B] dark:text-[#F0EEEC] mt-0.5 block truncate">
                {voiceProfile.flag || '🇬🇧'} {voiceProfile.displayName || (voiceType === 'ava' || voiceType === 'emma' || voiceType === 'female' ? 'Ava' : 'Ryan')}
              </span>
            </div>

            {/* Resume Uploaded */}
            <div className="bg-white dark:bg-[#101012] p-2.5 rounded-lg border border-[#DDE3DD] dark:border-white/10">
              <span className="text-[10px] text-[#667168] dark:text-[#8E9B91] block">Resume</span>
              <span className="text-xs font-bold text-[#17221B] dark:text-[#F0EEEC] mt-0.5 block truncate" title={resumeFileName || 'General'}>
                {resumeFileName ? resumeFileName : 'General (No Resume)'}
              </span>
            </div>

            {/* Spoken Audio */}
            <div className="bg-white dark:bg-[#101012] p-2.5 rounded-lg border border-[#DDE3DD] dark:border-white/10">
              <span className="text-[10px] text-[#667168] dark:text-[#8E9B91] block">Audio Mode</span>
              <span className="text-xs font-bold text-[#17221B] dark:text-[#F0EEEC] mt-0.5 block truncate">
                {voiceSupport !== false ? '🎙 Voice-to-Voice' : '💬 Text-Only'}
              </span>
            </div>
          </div>
        </div>

        {/* Essential Interview Tips (Compact 2x2 Grid) */}
        <div className="mb-6">
          <h2 className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#17221B] dark:text-[#F0EEEC] mb-3">
            Essential Interview Tips
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CORE_PREPARATION_TIPS.map((tip) => (
              <div
                key={tip.id}
                className="p-3.5 rounded-xl bg-white dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/40 hover:dark:border-[#F0584D]/40 transition-colors flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-[#EBF3ED] dark:bg-[#221615] text-[#2F6B4F] dark:text-[#F0584D] flex items-center justify-center shrink-0 mt-0.5">
                  {tip.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-[#17221B] dark:text-[#F0EEEC] flex items-center gap-1.5">
                    <span>{tip.id}.</span> {tip.title}
                  </h3>
                  <p className="text-[11px] text-[#5C6E62] dark:text-[#B5B3B0] mt-0.5 leading-relaxed">
                    {tip.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons: Go Back & Launch */}
        <div className="border-t border-[#EEF2EE] dark:border-white/10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBackToConfig}
            disabled={isLoading}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold text-[#17221B] dark:text-[#F0EEEC] bg-white dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 hover:bg-[#F7F8F3] hover:dark:bg-[#1D1D21] transition-all text-center cursor-pointer"
          >
            ← Go Back to Options
          </button>

          <button
            type="button"
            onClick={handleConfirmStart}
            disabled={isLoading || isRequestingPermissions}
            className={`w-full sm:w-auto px-7 py-3 rounded-xl font-bold text-xs sm:text-sm tracking-tight flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isLoading || isRequestingPermissions
                ? 'bg-[#DDE3DD] dark:bg-[#1D1D21] text-[#667168] dark:text-[#8E9B91] cursor-wait'
                : 'bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] text-white hover:bg-[#25563e] dark:hover:opacity-95 shadow-sm dark:shadow-[0_4px_16px_rgba(236,76,69,0.3)] hover:scale-[1.01]'
            }`}
          >
            {isRequestingPermissions ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Requesting Camera &amp; Mic Access...</span>
              </>
            ) : isLoading ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Opening Interview Workspace...</span>
              </>
            ) : (
              <>
                <span>Start Interview in New Tab ({interviewType})</span>
                <span className="text-base leading-none">↗</span>
              </>
            )}
          </button>
        </div>

      </div>
    </motion.div>
  );
};

export default PreInterviewReadiness;
