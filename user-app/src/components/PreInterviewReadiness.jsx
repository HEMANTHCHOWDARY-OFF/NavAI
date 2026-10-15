import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  speakInterviewUtterance,
  stopInterviewSpeech,
  getActiveInterviewVoiceInfo,
  INTERVIEW_VOICE_PROFILES,
  preloadInterviewVoices,
} from '../utils/interviewVoiceSynthesis';

const PREPARATION_TIPS = [
  {
    id: 1,
    title: 'Choose a quiet environment',
    desc: 'Find a noise-free place to minimize background noise and help the AI understand your answers accurately.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 003-3V5a3 3 0 10-6 0v6a3 3 0 003 3z" />
      </svg>
    ),
  },
  {
    id: 2,
    title: 'Use headphones or earphones',
    desc: 'Recommended for clearer audio, reduced echo, and a better voice-to-voice experience.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 18v-6a9 9 0 0118 0v6M3 18a3 3 0 003 3h1a3 3 0 003-3v-3a3 3 0 00-3-3H3v6zm18 0a3 3 0 01-3 3h-1a3 3 0 01-3-3v-3a3 3 0 013-3h1v6z" />
      </svg>
    ),
  },
  {
    id: 3,
    title: 'Check your microphone',
    desc: 'Make sure your microphone is working and your browser has permission to access it.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    id: 4,
    title: 'Speak naturally and clearly',
    desc: 'Answer as if you were speaking to a real interviewer. You do not need to memorize your answers.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
  },
  {
    id: 5,
    title: 'Keep your resume in mind',
    desc: 'Be prepared to discuss your projects, technical skills, experience, achievements, and decisions mentioned in your resume.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    id: 6,
    title: 'Take your time',
    desc: 'Listen carefully to each question, think before responding, and explain your reasoning.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    id: 7,
    title: 'Stay in the interview',
    desc: 'Avoid switching tabs or interrupting the conversation while answering, especially when audio recording is active.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 8,
    title: 'Be yourself',
    desc: 'The goal is to assess your current skills, identify improvement areas, and help you build confidence.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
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

  // Microphone testing states
  const [micStatus, setMicStatus] = useState('idle'); // 'idle' | 'requesting' | 'active' | 'denied' | 'error'
  const [micVolume, setMicVolume] = useState(0);
  const [micErrorMessage, setMicErrorMessage] = useState('');
  const audioContextRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const animFrameRef = useRef(null);

  // Voice sample testing states
  const [isPlayingVoiceSample, setIsPlayingVoiceSample] = useState(false);
  const [isVoiceSampleLoading, setIsVoiceSampleLoading] = useState(false);
  const [voiceDetails, setVoiceDetails] = useState({ displayName: '', isFallback: false, fallbackReason: null });

  const voiceProfile = INTERVIEW_VOICE_PROFILES[voiceType] || INTERVIEW_VOICE_PROFILES.india;

  // Load verified voice info on mount or change
  useEffect(() => {
    preloadInterviewVoices();
    const updateVoice = () => {
      const info = getActiveInterviewVoiceInfo(voiceType);
      setVoiceDetails({
        displayName: info.displayName,
        isFallback: info.isFallback,
        fallbackReason: info.fallbackReason,
      });
    };

    updateVoice();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = updateVoice;
    }

    return () => {
      stopInterviewSpeech();
      cleanupMic();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [voiceType]);

  const cleanupMic = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setMicVolume(0);
  };

  const handleTestMicrophone = async () => {
    if (micStatus === 'active') {
      cleanupMic();
      setMicStatus('idle');
      return;
    }

    cleanupMic();
    setMicStatus('requesting');
    setMicErrorMessage('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const checkVolume = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        const normalized = Math.min(100, Math.round((average / 128) * 100));
        setMicVolume(normalized);
        animFrameRef.current = requestAnimationFrame(checkVolume);
      };

      checkVolume();
      setMicStatus('active');
    } catch (err) {
      console.warn('Microphone test error:', err);
      cleanupMic();
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setMicStatus('denied');
        setMicErrorMessage('Microphone access was denied. Please allow microphone permission in your browser address bar.');
      } else {
        setMicStatus('error');
        setMicErrorMessage(err.message || 'Microphone could not be accessed. Please check device connection.');
      }
    }
  };

  const handleTestVoiceSample = () => {
    if (isPlayingVoiceSample || isVoiceSampleLoading) {
      stopInterviewSpeech();
      setIsPlayingVoiceSample(false);
      setIsVoiceSampleLoading(false);
      return;
    }

    stopInterviewSpeech();
    setIsVoiceSampleLoading(true);

    const phrase = voiceProfile.previewPhrase || voiceProfile.sampleUtterance;
    speakInterviewUtterance(phrase, {
      voiceType,
      onStart: () => {
        setIsVoiceSampleLoading(false);
        setIsPlayingVoiceSample(true);
      },
      onEnd: () => {
        setIsVoiceSampleLoading(false);
        setIsPlayingVoiceSample(false);
      },
      onError: (err) => {
        console.warn('Voice preview playback error:', err);
        setIsVoiceSampleLoading(false);
        setIsPlayingVoiceSample(false);
      },
    });
  };

  const handleConfirmStart = () => {
    // Unlock browser SpeechSynthesis engine synchronously within user click gesture
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        // Micro-utterance within user activation window
        const primer = new SpeechSynthesisUtterance(' ');
        primer.volume = 0.01;
        window.speechSynthesis.speak(primer);
      } catch {}
    }
    stopInterviewSpeech();
    cleanupMic();
    if (onStartInterview) {
      onStartInterview();
    }
  };

  const handleBackToConfig = () => {
    stopInterviewSpeech();
    cleanupMic();
    if (onGoBack) {
      onGoBack();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-5xl mx-auto"
    >
      {/* Top Breadcrumb / Return */}
      <button
        onClick={handleBackToConfig}
        className="flex items-center space-x-2 text-xs font-mono text-[#667168] hover:text-[#17221B] mb-5 transition-colors"
      >
        <span>← Back to Configuration</span>
      </button>

      {/* Main Readiness Container */}
      <div className="bg-[#FFFFFF] rounded-3xl p-6 sm:p-10 border border-[#DDE3DD] shadow-[0_8px_32px_rgba(23,34,27,0.04)]">
        
        {/* Title Section */}
        <div className="border-b border-[#DDE3DD] pb-6 mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2F6B4F] animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-[#2F6B4F] font-bold">
              PRE-INTERVIEW READINESS //
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17221B] tracking-tight">
            You're Almost Ready for Your Interview
          </h1>
          <p className="text-sm text-[#667168] mt-1.5 max-w-2xl">
            Take a moment to prepare for a smooth and realistic interview experience.
          </p>
        </div>

        {/* Selected Configuration Summary Card */}
        <div className="bg-[#F7F8F3] rounded-2xl p-5 border border-[#DDE3DD] mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider font-bold text-[#17221B]">
              Selected Interview Configuration
            </h2>
            <span className="text-[11px] font-medium text-[#2F6B4F] bg-[#D8E8DC] px-2.5 py-0.5 rounded-full border border-[#2F6B4F]/20">
              Verified & Locked
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* Round */}
            <div className="bg-white p-3 rounded-xl border border-[#DDE3DD]">
              <span className="text-[10px] font-mono uppercase text-[#667168] block">Interview Round</span>
              <span className="text-xs sm:text-sm font-bold text-[#17221B] mt-0.5 block truncate">
                {interviewType} Round
              </span>
            </div>

            {/* Target Duration */}
            <div className="bg-white p-3 rounded-xl border border-[#DDE3DD]">
              <span className="text-[10px] font-mono uppercase text-[#667168] block">Duration</span>
              <span className="text-xs sm:text-sm font-bold text-[#17221B] mt-0.5 block truncate">
                ⏱ {configuration.durationMinutes || 30} Mins
              </span>
            </div>

            {/* Difficulty */}
            <div className="bg-white p-3 rounded-xl border border-[#DDE3DD]">
              <span className="text-[10px] font-mono uppercase text-[#667168] block">Difficulty Level</span>
              <span className={`text-xs sm:text-sm font-bold mt-0.5 inline-flex items-center gap-1 ${
                difficulty === 'Low'
                  ? 'text-emerald-700'
                  : difficulty === 'Hard'
                  ? 'text-purple-700'
                  : 'text-amber-800'
              }`}>
                {difficulty}
              </span>
            </div>

            {/* Voice & Language */}
            <div className="bg-white p-3 rounded-xl border border-[#DDE3DD]">
              <span className="text-[10px] font-mono uppercase text-[#667168] block">Voice & Accent</span>
              <span className="text-xs sm:text-sm font-bold text-[#17221B] mt-0.5 block truncate">
                {voiceProfile.flag} {voiceProfile.displayName} • {voiceProfile.language}
              </span>
            </div>

            {/* Resume Uploaded */}
            <div className="bg-white p-3 rounded-xl border border-[#DDE3DD]">
              <span className="text-[10px] font-mono uppercase text-[#667168] block">Resume Context</span>
              <span className="text-xs sm:text-sm font-bold text-[#17221B] mt-0.5 block truncate" title={resumeFileName || 'General Questions'}>
                {resumeFileName ? resumeFileName : 'General (No Resume)'}
              </span>
            </div>

            {/* Spoken Audio */}
            <div className="bg-white p-3 rounded-xl border border-[#DDE3DD]">
              <span className="text-[10px] font-mono uppercase text-[#667168] block">Spoken Audio</span>
              <span className="text-xs sm:text-sm font-bold text-[#17221B] mt-0.5 block">
                {voiceSupport !== false ? '🔊 Enabled' : '🔇 Disabled (Text-Only)'}
              </span>
            </div>
          </div>
        </div>

        {/* 8 Preparation Tips Grid */}
        <div className="mb-8">
          <h2 className="text-xs font-mono uppercase tracking-wider font-bold text-[#17221B] mb-4">
            Essential Interview Tips
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {PREPARATION_TIPS.map((tip) => (
              <div
                key={tip.id}
                className="p-4 rounded-2xl bg-white border border-[#DDE3DD] hover:border-[#2F6B4F]/40 transition-colors flex items-start gap-3.5"
              >
                <div className="w-9 h-9 rounded-xl bg-[#D8E8DC] text-[#2F6B4F] flex items-center justify-center flex-shrink-0 mt-0.5 shadow-2xs">
                  {tip.icon}
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#17221B] flex items-center gap-1.5">
                    <span>{tip.id}.</span> {tip.title}
                  </h3>
                  <p className="text-xs text-[#667168] mt-1 leading-relaxed">
                    {tip.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audio & Microphone Diagnostics Card */}
        <div className="bg-[#F7F8F3] rounded-2xl p-5 border border-[#DDE3DD] mb-8">
          <h2 className="text-xs font-mono uppercase tracking-wider font-bold text-[#17221B] mb-3">
            Hardware & Audio Diagnostics
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Microphone Test */}
            <div className="bg-white p-4 rounded-xl border border-[#DDE3DD] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-[#17221B] flex items-center gap-1.5">
                    <span>🎙️</span> Microphone Check
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                    micStatus === 'active'
                      ? 'bg-emerald-100 text-emerald-800 font-semibold'
                      : micStatus === 'denied' || micStatus === 'error'
                      ? 'bg-rose-100 text-rose-800 font-semibold'
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {micStatus === 'active'
                      ? 'Connected'
                      : micStatus === 'denied'
                      ? 'Permission Denied'
                      : micStatus === 'requesting'
                      ? 'Connecting...'
                      : 'Not Tested'}
                  </span>
                </div>
                <p className="text-xs text-[#667168] mb-3">
                  Test your input volume so the voice recognition engine captures your responses clearly.
                </p>

                {/* Live Volume Meter */}
                {micStatus === 'active' && (
                  <div className="mb-3 space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-[#667168]">
                      <span>Live Volume Level</span>
                      <span>{micVolume}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-[#DDE3DD] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#2F6B4F] transition-all duration-75 rounded-full"
                        style={{ width: `${Math.max(4, micVolume)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-emerald-700 font-medium">
                      ✓ Input detected! Speak a sentence to test sensitivity.
                    </p>
                  </div>
                )}

                {/* Error Banner */}
                {micErrorMessage && (
                  <div className="p-2.5 mb-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs">
                    {micErrorMessage}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleTestMicrophone}
                className={`w-full py-2 px-3 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-2 ${
                  micStatus === 'active'
                    ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                    : 'bg-[#FFFFFF] text-[#2F6B4F] border-[#2F6B4F]/30 hover:bg-[#D8E8DC]/40'
                }`}
              >
                {micStatus === 'active' ? 'Stop Microphone Test' : 'Test Microphone'}
              </button>
            </div>

            {/* Interviewer Voice Test */}
            <div className="bg-white p-4 rounded-xl border border-[#DDE3DD] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-[#17221B] flex items-center gap-1.5">
                    <span>🎧</span> Interviewer Voice Sample
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#D8E8DC] text-[#2F6B4F]">
                    {voiceProfile.displayName} • {voiceProfile.locale}
                  </span>
                </div>
                <p className="text-xs text-[#667168] mb-1.5">
                  Hear a greeting from your {voiceProfile.accent} interviewer ({voiceProfile.displayName}, {voiceProfile.displayGender || voiceProfile.gender}).
                </p>

                {/* Verified Voice Display / Fallback Note */}
                <div className="text-[11px] font-mono text-[#667168] bg-[#F7F8F3] p-2 rounded-lg border border-[#DDE3DD] mb-3 truncate">
                  <span className="font-semibold text-[#17221B]">Voice: </span>
                  {voiceDetails.displayName || `${voiceProfile.displayName} (${voiceProfile.locale})`}
                  {voiceDetails.isFallback && voiceDetails.fallbackReason && (
                    <span className="block text-amber-700 text-[10px] mt-0.5 whitespace-normal">
                      ℹ️ Note: {voiceDetails.fallbackReason}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleTestVoiceSample}
                disabled={voiceSupport === false || isVoiceSampleLoading}
                className={`w-full py-2 px-3 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-2 ${
                  voiceSupport === false
                    ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                    : isVoiceSampleLoading
                    ? 'bg-amber-50 text-amber-700 border-amber-200 cursor-wait'
                    : isPlayingVoiceSample
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-[#FFFFFF] text-[#2F6B4F] border-[#2F6B4F]/30 hover:bg-[#D8E8DC]/40'
                }`}
              >
                {isVoiceSampleLoading ? (
                  <>
                    <svg className="animate-spin w-3.5 h-3.5 text-amber-600" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Generating Sample...</span>
                  </>
                ) : isPlayingVoiceSample ? (
                  '■ Stop Voice Sample'
                ) : (
                  '▶ Play Sample Greeting'
                )}
              </button>
            </div>

          </div>
        </div>

        {/* Action Buttons: Go Back & Start Interview */}
        <div className="border-t border-[#DDE3DD] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBackToConfig}
            disabled={isLoading}
            className="w-full sm:w-auto px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-[#17221B] bg-white border border-[#DDE3DD] hover:bg-[#F7F8F3] hover:border-[#2F6B4F]/40 transition-all text-center"
          >
            ← Go Back to Options
          </button>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleConfirmStart}
              disabled={isLoading}
              className={`w-full sm:w-auto px-8 py-3.5 rounded-full font-bold text-xs sm:text-sm tracking-tight flex items-center justify-center space-x-2 transition-all ${
                isLoading
                  ? 'bg-[#DDE3DD] text-[#667168] cursor-wait'
                  : 'bg-[#2F6B4F] text-[#F7F8F3] hover:bg-[#25563e] shadow-[0_4px_16px_rgba(47,107,79,0.25)] hover:scale-102'
              }`}
            >
              {isLoading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Initializing Interview Engine...</span>
                </>
              ) : (
                <>
                  <span>Start Interview Now ({interviewType}) →</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </motion.div>
  );
};

export default PreInterviewReadiness;
