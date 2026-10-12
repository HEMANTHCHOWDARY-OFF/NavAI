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
import {
  speakInterviewUtterance,
  stopInterviewSpeech,
  getActiveInterviewVoiceInfo,
  INTERVIEW_VOICE_PROFILES,
  preloadInterviewVoices,
} from '../utils/interviewVoiceSynthesis';
import {
  generateInterviewOpening,
  extractResumeText,
} from '../utils/interviewQuestionEngine';

const AIInterviewMain = () => {
  const { isCollapsed } = useSidebar();
  const { consume } = useCredits();
  
  // Step workflow:
  // 1: Overview
  // 2: Configuration
  // 3: Pre-Interview Readiness (Tips, hardware check, confirm)
  // 4: Active Interview Session
  // 5: Evaluation Report
  const [currentStep, setCurrentStep] = useState(1);

  const [selectedOptions, setSelectedOptions] = useState({
    interviewType: 'HR', // 'HR' | 'Technical' | 'Behavioral'
    difficulty: 'Low',   // 'Low' | 'Medium' | 'Hard'
    voiceType: 'uk',     // 'uk' (Female en-GB) | 'india' (Male en-IN)
    voiceSupport: true,
  });

  const [resumeFile, setResumeFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeInterview, setActiveInterview] = useState(null);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [testingVoiceType, setTestingVoiceType] = useState(null);
  const [voiceDisplayName, setVoiceDisplayName] = useState('');

  useEffect(() => {
    preloadInterviewVoices();
    const updateVoice = () => {
      const info = getActiveInterviewVoiceInfo(selectedOptions.voiceType || 'uk');
      setVoiceDisplayName(info.displayName);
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
  }, [selectedOptions.voiceType]);

  const handleTestVoice = (type) => {
    const targetType = type || selectedOptions.voiceType || 'uk';
    if (testingVoiceType === targetType) {
      stopInterviewSpeech();
      setTestingVoiceType(null);
      return;
    }

    stopInterviewSpeech();
    setTestingVoiceType(targetType);

    const profile = INTERVIEW_VOICE_PROFILES[targetType] || INTERVIEW_VOICE_PROFILES.uk;
    speakInterviewUtterance(profile.sampleUtterance, {
      voiceType: targetType,
      onStart: () => setTestingVoiceType(targetType),
      onEnd: () => setTestingVoiceType(null),
      onError: () => setTestingVoiceType(null),
    });
  };

  const handleOptionChange = (option, value) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [option]: value,
    }));
  };

  const handleResumeChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setResumeFile(e.target.files[0]);
    }
  };

  const handleStartSetup = () => {
    setCurrentStep(2);
  };

  const handleBackToOverview = () => {
    stopInterviewSpeech();
    setTestingVoiceType(null);
    setCurrentStep(1);
  };

  const handleProceedToReadiness = () => {
    stopInterviewSpeech();
    setTestingVoiceType(null);
    // Proceed to Pre-Interview Readiness screen without immediately deducting credits or starting questions
    setCurrentStep(3);
  };

  const handleBackToConfig = () => {
    stopInterviewSpeech();
    setCurrentStep(2);
  };

  /**
   * Called only when user explicitly confirms and clicks "Start Interview" on the readiness screen
   */
  const handleLaunchInterviewSession = async () => {
    stopInterviewSpeech();
    setIsLoading(true);

    try {
      // 1. Server-authoritative credit deduction
      const deduction = await consume('AI_INTERVIEW', {
        interviewType: selectedOptions.interviewType,
        difficulty: selectedOptions.difficulty,
        fileName: resumeFile?.name || 'General Interview (No Resume)',
      });

      if (!deduction?.success) {
        setIsLoading(false);
        return;
      }

      // 2. Extract resume text context
      let resumeSnippet = '';
      if (resumeFile) {
        resumeSnippet = await extractResumeText(resumeFile);
      }

      // 3. Generate initial round-specific opening
      const opening = await generateInterviewOpening({
        round: selectedOptions.interviewType,
        difficulty: selectedOptions.difficulty,
        voiceType: selectedOptions.voiceType,
        resumeSnippet,
        resumeFileName: resumeFile?.name || '',
      });

      setActiveInterview({
        interviewId: `interview_${Date.now()}`,
        messages: [
          {
            role: 'ai',
            content: opening.conversationalResponse,
            responseType: opening.responseType,
            topicOrSkill: opening.topicOrSkill,
          },
        ],
        interviewType: selectedOptions.interviewType,
        difficulty: selectedOptions.difficulty,
        voiceType: selectedOptions.voiceType,
        voiceSupport: selectedOptions.voiceSupport,
        resumeContext: resumeSnippet,
        resumeFileName: resumeFile?.name,
      });

      // Advance to active interview session
      setCurrentStep(4);
    } catch (err) {
      console.error('Failed to launch interview session:', err);
      alert('Could not initialize interview engine. Please try again.');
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
    setCurrentStep(1);
  };

  return (
    <main className={`flex-1 pt-20 ml-0 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'} transition-all duration-300 ease-in-out bg-[#F7F8F3] dark:bg-[#050505] min-h-screen text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif]`}>
      <div className="p-6 md:p-10 max-w-6xl mx-auto">
        
        {/* Step 1: Welcome Overview */}
        {currentStep === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-[#17221B] tracking-tight">AI Mock Interview</h1>
              <p className="text-sm text-[#667168] mt-0.5">
                Practice a realistic, professional voice-to-voice interview conducted by human-like AI hiring managers.
              </p>
            </div>

            {/* Intro Hero Card */}
            <div className="bg-[#FFFFFF] rounded-2xl p-6 sm:p-8 border border-[#DDE3DD] mb-6 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#2F6B4F] animate-pulse" />
                    <span className="text-xs font-mono uppercase tracking-widest text-[#2F6B4F] font-bold">
                      REAL-WORLD MOCK SIMULATOR //
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-[#17221B] mb-1">Voice-to-Voice Mock Interview</h2>
                  <p className="text-sm text-[#667168]">
                    Experience round-specific questions, difficulty-calibrated follow-ups, and post-interview scoring.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleStartSetup}
                  className="flex-shrink-0 bg-[#2F6B4F] hover:bg-[#25563e] text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors shadow-sm"
                >
                  Configure Interview →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-6 pt-6 border-t border-[#DDE3DD]">
                <div className="p-4 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD]">
                  <span className="text-sm font-semibold text-[#17221B] block mb-1">HR, Technical & Behavioral Tracks</span>
                  <p className="text-xs text-[#667168]">
                    Genuinely distinct question sets for culture fit, software architecture, and STAR-based behavioral scenarios.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD]">
                  <span className="text-sm font-semibold text-[#17221B] block mb-1">Authentic Regional Voices</span>
                  <p className="text-xs text-[#667168]">
                    Select Indian English (Male interviewer) or British English (Female interviewer) with consistent tone throughout.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD]">
                  <span className="text-sm font-semibold text-[#17221B] block mb-1">Calibrated Diagnostic Feedback</span>
                  <p className="text-xs text-[#667168]">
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
            <button
              type="button"
              onClick={handleBackToOverview}
              className="flex items-center space-x-2 text-xs font-mono text-[#667168] hover:text-[#17221B] mb-6 transition-colors"
            >
              <span>← Back to Overview</span>
            </button>

            <div className="bg-[#FFFFFF] rounded-3xl p-6 sm:p-10 border border-[#DDE3DD] shadow-[0_4px_24px_rgba(23,34,27,0.03)] mb-6">
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                  <span className="text-xs font-mono tracking-widest text-[#2F6B4F] uppercase font-semibold block mb-1">
                    CONFIG //
                  </span>
                  <h2 className="text-2xl font-bold text-[#17221B] tracking-tight">Configure Interview Environment</h2>
                  <p className="text-xs text-[#667168] mt-1">
                    Choose your interview track, regional voice persona, and difficulty calibration.
                  </p>
                </div>
                <div className="flex-shrink-0 self-start md:self-center">
                  <ThinkingOrbPill
                    state={isLoading ? 'connecting' : 'listening'}
                    size={32}
                    text="Ready to configure"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Left: Resume Upload & Voice Selection */}
                <div className="space-y-6">
                  
                  {/* Resume Upload */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold">
                        1. Upload Resume (Optional)
                      </label>
                      <span className="text-[10px] text-[#667168] font-mono">PDF / DOCX / TXT</span>
                    </div>

                    <div className="border-2 border-dashed border-[#DDE3DD] rounded-2xl p-5 text-center hover:border-[#2F6B4F]/40 transition-colors bg-[#F7F8F3]">
                      {resumeFile ? (
                        <div className="flex items-center justify-center space-x-2 text-[#2F6B4F]">
                          <span className="w-2 h-2 rounded-full bg-[#2F6B4F]" />
                          <span className="font-medium truncate max-w-[200px] text-xs text-[#17221B]">{resumeFile.name}</span>
                          <button
                            type="button"
                            onClick={() => setResumeFile(null)}
                            className="text-rose-600 hover:text-rose-800 text-xs ml-2 font-semibold"
                          >
                            ✕ Remove
                          </button>
                        </div>
                      ) : (
                        <>
                          <p className="text-xs text-[#667168] mb-3">
                            Tailor interview questions to your actual projects, skills, and experience
                          </p>
                          <input
                            type="file"
                            accept=".pdf,.docx,.doc,.txt"
                            onChange={handleResumeChange}
                            style={{ display: 'none' }}
                            id="resume-upload"
                          />
                          <label htmlFor="resume-upload" className="cursor-pointer inline-block">
                            <span className="bg-[#FFFFFF] border border-[#DDE3DD] text-[#17221B] text-xs font-semibold py-2 px-4 rounded-full hover:border-[#2F6B4F] transition-colors shadow-2xs">
                              Select Resume File
                            </span>
                          </label>
                          <p className="text-[10px] text-[#667168] mt-2">
                            If no file is provided, general role-based questions will be generated.
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Voice & Accent Selection */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold">
                        Select Voice & Accent
                      </label>
                      <span className="text-[10px] font-mono text-[#667168]">
                        Consistent throughout session
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      
                      {/* English (UK) - Female */}
                      <div
                        onClick={() => handleOptionChange('voiceType', 'uk')}
                        className={`cursor-pointer px-3.5 py-3 rounded-xl border transition-all flex items-center justify-between ${
                          selectedOptions.voiceType === 'uk'
                            ? 'bg-[#D8E8DC]/50 border-[#2F6B4F] ring-1 ring-[#2F6B4F]/40 shadow-xs'
                            : 'bg-[#F7F8F3] border-[#DDE3DD] hover:border-[#2F6B4F]/40'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <span className="text-lg leading-none">🇬🇧</span>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-[#17221B] block truncate">English (UK)</span>
                            <span className="text-[10px] text-[#667168] block">Female • Charlotte</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOptionChange('voiceType', 'uk');
                              handleTestVoice('uk');
                            }}
                            title={testingVoiceType === 'uk' ? 'Stop voice sample' : 'Test UK voice'}
                            className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] transition-colors ${
                              testingVoiceType === 'uk'
                                ? 'bg-[#2F6B4F] text-white animate-pulse'
                                : 'text-[#2F6B4F] hover:bg-[#D8E8DC]'
                            }`}
                          >
                            {testingVoiceType === 'uk' ? '■' : '▶'}
                          </button>
                          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] border ${
                            selectedOptions.voiceType === 'uk'
                              ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                              : 'border-[#DDE3DD] bg-white'
                          }`}>
                            {selectedOptions.voiceType === 'uk' ? '✓' : ''}
                          </span>
                        </div>
                      </div>

                      {/* English (India) - Male */}
                      <div
                        onClick={() => handleOptionChange('voiceType', 'india')}
                        className={`cursor-pointer px-3.5 py-3 rounded-xl border transition-all flex items-center justify-between ${
                          selectedOptions.voiceType === 'india'
                            ? 'bg-[#D8E8DC]/50 border-[#2F6B4F] ring-1 ring-[#2F6B4F]/40 shadow-xs'
                            : 'bg-[#F7F8F3] border-[#DDE3DD] hover:border-[#2F6B4F]/40'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <span className="text-lg leading-none">🇮🇳</span>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-[#17221B] block truncate">English (India)</span>
                            <span className="text-[10px] text-[#667168] block">Male • Arjun</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOptionChange('voiceType', 'india');
                              handleTestVoice('india');
                            }}
                            title={testingVoiceType === 'india' ? 'Stop voice sample' : 'Test Indian voice'}
                            className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] transition-colors ${
                              testingVoiceType === 'india'
                                ? 'bg-[#2F6B4F] text-white animate-pulse'
                                : 'text-[#2F6B4F] hover:bg-[#D8E8DC]'
                            }`}
                          >
                            {testingVoiceType === 'india' ? '■' : '▶'}
                          </button>
                          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] border ${
                            selectedOptions.voiceType === 'india'
                              ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                              : 'border-[#DDE3DD] bg-white'
                          }`}>
                            {selectedOptions.voiceType === 'india' ? '✓' : ''}
                          </span>
                        </div>
                      </div>

                    </div>
                  </div>

                </div>

                {/* Right: Round Track & Spoken Audio Options */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold mb-2.5">
                      2. Select Interview Round Track
                    </label>
                    
                    <div className="space-y-2.5">
                      {[
                        {
                          id: 'HR',
                          title: 'HR Round',
                          desc: 'Culture Fit, Motivation & Communication',
                          details: 'Assesses career alignment, teamwork, adaptability, and self-awareness.',
                        },
                        {
                          id: 'Technical',
                          title: 'Technical Round',
                          desc: 'Engineering Architecture & Problem-Solving',
                          details: 'Delves into system design, technical trade-offs, debugging, and resume skills.',
                        },
                        {
                          id: 'Behavioral',
                          title: 'Behavioral Round',
                          desc: 'STAR-Based Situational Questions',
                          details: 'Evaluates past experiences using Situation, Task, Action, and Measurable Result.',
                        },
                      ].map((round) => (
                        <div
                          key={round.id}
                          onClick={() => handleOptionChange('interviewType', round.id)}
                          className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-start justify-between ${
                            selectedOptions.interviewType === round.id
                              ? 'bg-[#D8E8DC]/50 border-[#2F6B4F] ring-1 ring-[#2F6B4F]/40 shadow-xs'
                              : 'bg-[#F7F8F3] border-[#DDE3DD] hover:border-[#2F6B4F]/40'
                          }`}
                        >
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-bold text-[#17221B]">{round.title}</span>
                              <span className="text-[11px] text-[#2F6B4F] font-medium">({round.desc})</span>
                            </div>
                            <p className="text-[11px] text-[#667168] mt-1 leading-relaxed">
                              {round.details}
                            </p>
                          </div>

                          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] border mt-0.5 flex-shrink-0 ${
                            selectedOptions.interviewType === round.id
                              ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                              : 'border-[#DDE3DD] bg-white'
                          }`}>
                            {selectedOptions.interviewType === round.id ? '✓' : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Audio Toggle */}
                  <div className="p-3.5 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD] flex items-center justify-between">
                    <div className="flex items-center">
                      <input
                        id="voiceSupport"
                        type="checkbox"
                        checked={selectedOptions.voiceSupport}
                        onChange={(e) => handleOptionChange('voiceSupport', e.target.checked)}
                        className="h-4 w-4 text-[#2F6B4F] accent-[#2F6B4F] rounded border-[#DDE3DD] cursor-pointer"
                      />
                      <label htmlFor="voiceSupport" className="ml-2.5 block text-xs text-[#17221B] font-medium cursor-pointer">
                        Enable Spoken Audio (Voice-to-Voice dialogue)
                      </label>
                    </div>
                    <span className="text-[10px] font-mono text-[#667168]">
                      {selectedOptions.voiceSupport ? 'TTS + STT' : 'Text-Only'}
                    </span>
                  </div>
                </div>

              </div>

              {/* Section 3: Difficulty Level Selection */}
              <div className="mt-8 pt-6 border-t border-[#DDE3DD]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold">
                      3. Select Difficulty Level Calibration
                    </label>
                    <p className="text-xs text-[#667168] mt-0.5">
                      Difficulty dictates question complexity, expected reasoning depth, follow-ups, and evaluation standards.
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    selectedOptions.difficulty === 'Low'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : selectedOptions.difficulty === 'Hard'
                      ? 'bg-purple-50 text-purple-700 border-purple-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}>
                    Selected: {selectedOptions.difficulty}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  {/* Low */}
                  <div
                    onClick={() => handleOptionChange('difficulty', 'Low')}
                    className={`cursor-pointer p-4 rounded-2xl border transition-all text-left relative ${
                      selectedOptions.difficulty === 'Low'
                        ? 'bg-[#D8E8DC]/30 border-[#2F6B4F] ring-2 ring-[#2F6B4F]/20 shadow-sm'
                        : 'bg-[#F7F8F3] border-[#DDE3DD] hover:border-[#2F6B4F]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        Beginner Friendly
                      </span>
                      {selectedOptions.difficulty === 'Low' && (
                        <span className="w-5 h-5 rounded-full bg-[#2F6B4F] text-white flex items-center justify-center text-xs">
                          ✓
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[#17221B]">Low Difficulty</h3>
                    <p className="text-xs text-[#667168] mt-1.5 leading-relaxed">
                      Foundational concepts, clear and direct questions, and supportive follow-ups. Designed for students, freshers, and confidence building.
                    </p>
                  </div>

                  {/* Medium */}
                  <div
                    onClick={() => handleOptionChange('difficulty', 'Medium')}
                    className={`cursor-pointer p-4 rounded-2xl border transition-all text-left relative ${
                      selectedOptions.difficulty === 'Medium'
                        ? 'bg-[#D8E8DC]/30 border-[#2F6B4F] ring-2 ring-[#2F6B4F]/20 shadow-sm'
                        : 'bg-[#F7F8F3] border-[#DDE3DD] hover:border-[#2F6B4F]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                        Standard Industry
                      </span>
                      {selectedOptions.difficulty === 'Medium' && (
                        <span className="w-5 h-5 rounded-full bg-[#2F6B4F] text-white flex items-center justify-center text-xs">
                          ✓
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[#17221B]">Medium Difficulty</h3>
                    <p className="text-xs text-[#667168] mt-1.5 leading-relaxed">
                      Realistic workplace scenarios, practical implementation choices, design trade-offs, and balanced problem-solving depth.
                    </p>
                  </div>

                  {/* Hard */}
                  <div
                    onClick={() => handleOptionChange('difficulty', 'Hard')}
                    className={`cursor-pointer p-4 rounded-2xl border transition-all text-left relative ${
                      selectedOptions.difficulty === 'Hard'
                        ? 'bg-[#D8E8DC]/30 border-[#2F6B4F] ring-2 ring-[#2F6B4F]/20 shadow-sm'
                        : 'bg-[#F7F8F3] border-[#DDE3DD] hover:border-[#2F6B4F]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 text-purple-800 border border-purple-300">
                        Senior / Staff Level
                      </span>
                      {selectedOptions.difficulty === 'Hard' && (
                        <span className="w-5 h-5 rounded-full bg-[#2F6B4F] text-white flex items-center justify-center text-xs">
                          ✓
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[#17221B]">Hard Difficulty</h3>
                    <p className="text-xs text-[#667168] mt-1.5 leading-relaxed">
                      Complex multi-step scenarios, architectural scalability, edge cases, failure recovery, ambiguity handling, and deep trade-off inquiries.
                    </p>
                  </div>

                </div>
              </div>

              {/* Action Button: Proceed to Pre-Interview Readiness Check */}
              <div className="mt-8 pt-6 border-t border-[#DDE3DD] flex justify-center">
                <button
                  type="button"
                  onClick={handleProceedToReadiness}
                  disabled={!selectedOptions.interviewType}
                  className={`px-8 py-3.5 rounded-full font-bold text-xs sm:text-sm tracking-tight flex items-center space-x-2 transition-all shadow-[0_4px_16px_rgba(47,107,79,0.25)] hover:scale-102 ${
                    !selectedOptions.interviewType
                      ? 'bg-[#DDE3DD] text-[#667168] cursor-not-allowed'
                      : 'bg-[#2F6B4F] text-[#F7F8F3] hover:bg-[#25563e]'
                  }`}
                >
                  <span>Continue to Pre-Interview Readiness Check →</span>
                </button>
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

        {/* Step 4: Active Interview Session */}
        {currentStep === 4 && activeInterview && (
          <AIInterviewSession
            interviewData={activeInterview}
            onEndInterview={handleFullEndInterview}
            onCompleteWithEvaluation={handleCompleteInterviewWithEvaluation}
          />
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
