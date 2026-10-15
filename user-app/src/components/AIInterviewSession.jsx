import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { transcribeAudioWithGroq } from '../utils/groqService.js';
import { transcribeAudioWithGemini } from '../utils/geminiService.js';
import {
  processInterviewTurn,
  initializeInterviewSession,
  countWords,
  boundWords,
  INTERVIEW_RULES,
  checkCandidateInactivity,
  handlePresenceTimeout,
  resolvePresenceCheckResponse,
  isTerminalSessionState,
  transitionSessionState,
  endSessionByCandidate,
  endSessionByInactivity,
  endSessionByTimeLimit,
} from '../utils/interviewOrchestrator.js';
import { generateInterviewEvaluation } from '../utils/interviewQuestionEngine.js';
import {
  speakInterviewUtterance,
  stopInterviewSpeech,
  getActiveInterviewVoiceInfo,
  preloadInterviewVoices,
} from '../utils/interviewVoiceSynthesis.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { careerMetricsService } from '../services/careerMetricsService.js';

const AIInterviewSession = ({
  interviewData,
  onEndInterview,
  onCompleteWithEvaluation,
}) => {
  const { user } = useAuth();
  const sessionStartTimeRef = useRef(Date.now());
  const hasRecordedMetricsRef = useRef(false);

  const selectedVoiceType = interviewData.voiceType || 'brian';
  const interviewType = interviewData.interviewType || interviewData.interview_mode || 'Technical';
  const difficulty = interviewData.difficulty || 'Medium';
  const resumeContext = interviewData.resumeContext || '';
  const initialMessages = interviewData.messages || [];

  // Session state from orchestrator
  const [session, setSession] = useState(
    interviewData.sessionRecord || {
      id: interviewData.interviewId || `session_${Date.now()}`,
      planned_questions: interviewData.planned_questions || [],
      planned_question_count: interviewData.planned_question_count || 12,
      current_primary_index: 0,
      current_followup_count: 0,
      session_deadline: interviewData.session_deadline || new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      session_state: 'ACTIVE_INTERVIEW',
      transcript_history: [],
      evaluation_evidence: [],
      running_summary: '',
      voice_type: selectedVoiceType,
      interview_mode: interviewType,
      difficulty,
    }
  );

  const sessionRef = useRef(session);
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const [messages, setMessages] = useState(initialMessages);

  // Conversational state machine:
  // 'interviewer_speaking' | 'waiting_for_candidate' | 'listening' | 'processing_answer' | 'concluding' | 'error'
  const [sessionState, setSessionState] = useState('interviewer_speaking');
  const [isAudioMuted, setIsAudioMuted] = useState(interviewData.voiceSupport === false);
  const [transcript, setTranscript] = useState('');
  const [voiceInfo, setVoiceInfo] = useState({ displayName: '', isFallback: false, fallbackReason: null });
  const [liveVolume, setLiveVolume] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [activeSpeakingMessageIndex, setActiveSpeakingMessageIndex] = useState(null);
  const [wordCountWarning, setWordCountWarning] = useState(null);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(null);
  const [presenceCheckActive, setPresenceCheckActive] = useState(false);
  const [presenceSecondsRemaining, setPresenceSecondsRemaining] = useState(30);

  const isSubmittingTurnRef = useRef(false);
  const hasConcludedRef = useRef(false);
  const turnRequestIdRef = useRef(0);
  const lastCandidateActivityRef = useRef(Date.now());
  const presenceTimerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const hasSpokenInitialRef = useRef(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioStreamRef = useRef(null);
  const audioContextRef = useRef(null);
  const animFrameRef = useRef(null);
  const safetyTimeoutRef = useRef(null);

  // Candidate silence & Inactivity monitoring (120s trigger -> 30s response window)
  useEffect(() => {
    if (sessionState !== 'waiting_for_candidate' || presenceCheckActive || sessionState === 'concluding') {
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const inactiveMs = now - lastCandidateActivityRef.current;

      if (inactiveMs >= INTERVIEW_RULES.INACTIVITY_THRESHOLD_MS) {
        const checkResult = checkCandidateInactivity({
          session: sessionRef.current,
          currentTimeMs: now,
        });

        if (checkResult.action === 'TRIGGER_PRESENCE_CHECK') {
          triggerPresenceCheck();
        } else if (checkResult.action === 'TERMINATE_INACTIVITY') {
          console.warn('[AIInterviewSession] Candidate inactivity threshold exceeded. Terminating session.');
          handleConcludeSession(messages, 'ENDED_BY_CANDIDATE_INACTIVITY');
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [sessionState, presenceCheckActive, messages]);

  const triggerPresenceCheck = () => {
    setPresenceCheckActive(true);
    setPresenceSecondsRemaining(30);

    const updatedSession = {
      ...sessionRef.current,
      presence_check_count: (sessionRef.current.presence_check_count || 0) + 1,
    };
    setSession(updatedSession);
    sessionRef.current = updatedSession;

    const presencePrompt = "Are you still there? Can you hear me? Would you like to continue with the interview?";
    speakResponse(presencePrompt, null, null);

    if (presenceTimerRef.current) clearInterval(presenceTimerRef.current);
    const deadline = Date.now() + 30 * 1000;

    presenceTimerRef.current = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setPresenceSecondsRemaining(remaining);

      if (remaining <= 0) {
        if (presenceTimerRef.current) {
          clearInterval(presenceTimerRef.current);
          presenceTimerRef.current = null;
        }
        setPresenceCheckActive(false);
        console.warn('[AIInterviewSession] Presence check timed out after 30s. Ending session by inactivity.');
        handleConcludeSession(messages, 'ENDED_BY_CANDIDATE_INACTIVITY');
      }
    }, 1000);
  };

  const handleDismissPresenceCheck = () => {
    if (presenceTimerRef.current) {
      clearInterval(presenceTimerRef.current);
      presenceTimerRef.current = null;
    }
    setPresenceCheckActive(false);
    lastCandidateActivityRef.current = Date.now();
    const updated = resolvePresenceCheckResponse(sessionRef.current);
    setSession(updated);
    sessionRef.current = updated;
  };

  // Authoritative countdown timer synchronized with backend deadline
  useEffect(() => {
    const updateCountdown = () => {
      const deadline = new Date(sessionRef.current.session_deadline).getTime();
      const remaining = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      setTimeRemainingSeconds(remaining);

      // If authoritative deadline is reached, immediately stop session
      if (remaining <= 0 && sessionState !== 'concluding') {
        console.warn('[AIInterviewSession] Authoritative session deadline reached. Concluding interview.');
        handleConcludeSession(messages, 'TIME_LIMIT_REACHED');
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [sessionState]);

  // Format seconds to MM:SS
  const formatTimer = (totalSecs) => {
    if (totalSecs === null || isNaN(totalSecs)) return '30:00';
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Auto-scroll chat on updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sessionState]);

  // Dedicated unmount cleanup
  useEffect(() => {
    return () => {
      stopAllAudio();
      cleanupMediaStream();
    };
  }, []);

  // Preload interview voices
  useEffect(() => {
    preloadInterviewVoices();
    const updateVoice = () => {
      const info = getActiveInterviewVoiceInfo(selectedVoiceType);
      setVoiceInfo(info);
    };

    updateVoice();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = updateVoice;
    }

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [selectedVoiceType]);

  const stopAllAudio = () => {
    stopInterviewSpeech();
    if (safetyTimeoutRef.current) {
      clearTimeout(safetyTimeoutRef.current);
      safetyTimeoutRef.current = null;
    }
    if (presenceTimerRef.current) {
      clearInterval(presenceTimerRef.current);
      presenceTimerRef.current = null;
    }
    setActiveSpeakingMessageIndex(null);
  };

  const cleanupMediaStream = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
      audioStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setLiveVolume(0);
  };

  /**
   * Speak response using the verified interviewer voice.
   * Ensures interviewer audio finishes BEFORE opening the candidate response window.
   */
  const speakResponse = (text, onFinished, msgIndex = null) => {
    if (safetyTimeoutRef.current) {
      clearTimeout(safetyTimeoutRef.current);
      safetyTimeoutRef.current = null;
    }

    if (isAudioMuted || !text) {
      setSessionState('waiting_for_candidate');
      setActiveSpeakingMessageIndex(null);
      if (onFinished) onFinished();
      return;
    }

    // Safety timeout: prevents UI from locking if speech synthesis stalls
    const wordCount = (text || '').split(/\s+/).filter(Boolean).length;
    const maxSafetyDurationMs = Math.max(7000, wordCount * 550 + 4000);

    safetyTimeoutRef.current = setTimeout(() => {
      console.warn('[AIInterviewSession] Speech safety timer elapsed; releasing candidate turn.');
      setSessionState('waiting_for_candidate');
      setActiveSpeakingMessageIndex(null);
      if (onFinished) onFinished();
    }, maxSafetyDurationMs);

    stopAllAudio();
    setSessionState('interviewer_speaking');
    setActiveSpeakingMessageIndex(msgIndex);

    speakInterviewUtterance(text, {
      voiceType: selectedVoiceType,
      onStart: () => {
        setSessionState('interviewer_speaking');
        setActiveSpeakingMessageIndex(msgIndex);
      },
      onEnd: () => {
        if (safetyTimeoutRef.current) {
          clearTimeout(safetyTimeoutRef.current);
          safetyTimeoutRef.current = null;
        }
        setSessionState('waiting_for_candidate');
        setActiveSpeakingMessageIndex(null);
        if (onFinished) onFinished();
      },
      onError: (err) => {
        console.warn('[AIInterviewSession] TTS error, defaulting to candidate turn:', err);
        if (safetyTimeoutRef.current) {
          clearTimeout(safetyTimeoutRef.current);
          safetyTimeoutRef.current = null;
        }
        setSessionState('waiting_for_candidate');
        setActiveSpeakingMessageIndex(null);
        if (onFinished) onFinished();
      },
    });
  };

  // Play opening turn automatically once interview begins
  useEffect(() => {
    if (hasSpokenInitialRef.current) return;
    const firstAiMsg = messages.find((m) => m.role === 'ai');
    if (!firstAiMsg?.content) return;

    let isSubscribed = true;

    const startInitialSpeech = () => {
      if (!isSubscribed || hasSpokenInitialRef.current) return;
      hasSpokenInitialRef.current = true;

      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch {}

      speakResponse(firstAiMsg.content, null, 0);
    };

    const timer = setTimeout(startInitialSpeech, 300);
    return () => {
      isSubscribed = false;
      clearTimeout(timer);
    };
  }, [messages]);

  /**
   * Start microphone audio capture
   */
  const startRecording = async () => {
    // Prevent starting mic if interviewer is speaking, processing, or already submitting
    if (
      sessionState === 'interviewer_speaking' ||
      sessionState === 'processing_answer' ||
      sessionState === 'concluding' ||
      isSubmittingTurnRef.current
    ) {
      return;
    }

    try {
      cleanupMediaStream();
      setStatusMessage('');
      setWordCountWarning(null);
      lastCandidateActivityRef.current = Date.now();
      if (presenceCheckActive) handleDismissPresenceCheck();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;

      // Audio volume meter
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const trackVolume = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        setLiveVolume(Math.min(100, Math.round((avg / 128) * 100)));
        animFrameRef.current = requestAnimationFrame(trackVolume);
      };
      trackVolume();

      // MediaRecorder initialization
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        cleanupMediaStream();
        handleAudioSubmission(audioBlob);
      };

      mediaRecorder.start();
      setSessionState('listening');
    } catch (err) {
      console.error('[AIInterviewSession] Microphone capture error:', err);
      setSessionState('waiting_for_candidate');
      lastCandidateActivityRef.current = Date.now();
      setStatusMessage('Microphone access was denied or is unavailable. You can smoothly type your response below.');
    }
  };

  /**
   * Stop microphone audio capture
   */
  const stopRecording = () => {
    if (mediaRecorderRef.current && sessionState === 'listening') {
      lastCandidateActivityRef.current = Date.now();
      mediaRecorderRef.current.stop();
      setSessionState('processing_answer');
    }
  };

  const toggleRecording = () => {
    if (sessionState === 'listening') {
      stopRecording();
    } else if (sessionState === 'waiting_for_candidate') {
      startRecording();
    }
  };

  /**
   * Process candidate voice answer blob
   */
  const handleAudioSubmission = async (blob) => {
    // Prevent duplicate submission
    if (isSubmittingTurnRef.current) return;

    lastCandidateActivityRef.current = Date.now();
    if (presenceCheckActive) handleDismissPresenceCheck();

    setSessionState('processing_answer');
    setStatusMessage('Transcribing speech with Groq Whisper Large v3...');

    try {
      // 1. Speech-to-Text Pipeline (Groq Whisper primary -> Gemini STT fallback)
      let userTranscript = '';
      try {
        userTranscript = await transcribeAudioWithGroq(blob);
      } catch (whisperErr) {
        console.warn('[AIInterviewSession] Groq Whisper failed, trying Gemini STT:', whisperErr?.message);
        try {
          userTranscript = await transcribeAudioWithGemini(blob);
        } catch (geminiSttErr) {
          console.warn('[AIInterviewSession] Both STT providers failed:', geminiSttErr?.message);
          setSessionState('waiting_for_candidate');
          lastCandidateActivityRef.current = Date.now();
          setStatusMessage('Transcription was temporarily interrupted. Please type your response below to continue.');
          return;
        }
      }

      // 2. Safeguard against empty or silent transcript
      if (!userTranscript || !userTranscript.trim() || userTranscript.trim().length < 3) {
        setSessionState('waiting_for_candidate');
        lastCandidateActivityRef.current = Date.now();
        setStatusMessage("We couldn't hear an audible response. Please try speaking again or type your answer.");
        return;
      }

      await submitCandidateAnswer(userTranscript.trim());
    } catch (err) {
      console.error('[AIInterviewSession] Audio processing error:', err);
      setSessionState('waiting_for_candidate');
      lastCandidateActivityRef.current = Date.now();
      setStatusMessage('Failed to transcribe audio. You can smoothly type your response instead.');
    }
  };

  /**
   * Process candidate typed text answer
   */
  const handleTextSend = async () => {
    if (
      !transcript.trim() ||
      sessionState === 'processing_answer' ||
      sessionState === 'interviewer_speaking' ||
      isSubmittingTurnRef.current
    ) {
      return;
    }

    lastCandidateActivityRef.current = Date.now();
    if (presenceCheckActive) handleDismissPresenceCheck();

    const textToSend = transcript.trim();
    setTranscript('');
    await submitCandidateAnswer(textToSend);
  };

  /**
   * Submit validated candidate response to Interview Orchestrator
   */
  const submitCandidateAnswer = async (answerText) => {
    if (isSubmittingTurnRef.current) return;
    isSubmittingTurnRef.current = true;
    const currentTurnReqId = ++turnRequestIdRef.current;

    lastCandidateActivityRef.current = Date.now();
    if (presenceCheckActive) handleDismissPresenceCheck();

    setSessionState('processing_answer');
    setStatusMessage('Interviewer is evaluating your response...');

    // 1. Check word count and enforce 250-word maximum
    const rawWordCount = countWords(answerText);
    let boundedAnswer = answerText;
    if (rawWordCount > INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS) {
      const boundRes = boundWords(answerText, INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS);
      boundedAnswer = boundRes.text;
      setWordCountWarning(
        `Note: Your answer contained ${rawWordCount} words. In accordance with the 250-word limit, the core points were bounded for interviewer reasoning.`
      );
    } else {
      setWordCountWarning(null);
    }

    // 2. Optimistically append candidate message to UI
    const updatedMessages = [...messages, { role: 'user', content: answerText }];
    setMessages(updatedMessages);

    try {
      // 3. Process turn through authoritative backend orchestrator
      const { session: nextSession, decision, isInterviewComplete } = await processInterviewTurn({
        session: sessionRef.current,
        candidateAnswerText: answerText,
      });

      // Stale response guard: Ignore result if a newer turn was dispatched
      if (currentTurnReqId !== turnRequestIdRef.current) {
        console.warn('[AIInterviewSession] Dropping stale turn response for reqId:', currentTurnReqId);
        return;
      }

      // Update session state
      setSession(nextSession);
      sessionRef.current = nextSession;

      // 4. Append interviewer response
      const nextMessages = [
        ...updatedMessages,
        {
          role: 'ai',
          content: decision.spoken_response,
          responseType: decision.action === 'FOLLOW_UP' ? 'followup' : 'primary_question',
          topicOrSkill: nextSession.planned_questions[nextSession.current_primary_index]?.topicOrSkill || 'Interview Progress',
          isFollowUp: decision.action === 'FOLLOW_UP',
        },
      ];
      setMessages(nextMessages);

      const newAiIndex = nextMessages.length - 1;

      // 5. Speak interviewer response
      if (isInterviewComplete || decision.action === 'CLOSE') {
        speakResponse(
          decision.spoken_response,
          () => {
            isSubmittingTurnRef.current = false;
            handleConcludeSession(nextMessages, decision.terminalReason || 'NORMAL_COMPLETION');
          },
          newAiIndex
        );
      } else {
        speakResponse(
          decision.spoken_response,
          () => {
            isSubmittingTurnRef.current = false;
            lastCandidateActivityRef.current = Date.now();
            setSessionState('waiting_for_candidate');
          },
          newAiIndex
        );
      }
    } catch (turnErr) {
      console.error('[AIInterviewSession] Error processing turn:', turnErr);
      isSubmittingTurnRef.current = false;
      lastCandidateActivityRef.current = Date.now();
      const fallbackMsg = "All right, thank you for sharing that. Let's move on to explore another aspect of your experience.";
      const fallbackIndex = updatedMessages.length;
      setMessages((prev) => [...prev, { role: 'ai', content: fallbackMsg }]);
      speakResponse(fallbackMsg, () => {
        setSessionState('waiting_for_candidate');
        lastCandidateActivityRef.current = Date.now();
      }, fallbackIndex);
    }
  };

  /**
   * Conclude session and generate final assessment report
   */
  const handleConcludeSession = async (finalMessages = messages, terminalReason = 'COMPLETED') => {
    if (hasConcludedRef.current) return;
    hasConcludedRef.current = true;

    stopAllAudio();
    cleanupMediaStream();
    setSessionState('concluding');
    setStatusMessage('Generating your comprehensive performance evaluation report...');

    // Authoritative state machine transition
    let targetTerminalState = 'COMPLETED';
    if (terminalReason === 'ENDED_BY_CANDIDATE') {
      targetTerminalState = 'ENDED_BY_CANDIDATE';
      endSessionByCandidate({ session: sessionRef.current, reason: terminalReason });
    } else if (terminalReason === 'ENDED_BY_CANDIDATE_INACTIVITY') {
      targetTerminalState = 'ENDED_BY_CANDIDATE_INACTIVITY';
      endSessionByInactivity({ session: sessionRef.current, reason: terminalReason });
    } else if (terminalReason === 'TIME_LIMIT_REACHED') {
      targetTerminalState = 'TIME_LIMIT_REACHED';
      endSessionByTimeLimit({ session: sessionRef.current, reason: terminalReason });
    } else if (terminalReason === 'FAILED') {
      targetTerminalState = 'FAILED';
    }

    const updatedSession = transitionSessionState(sessionRef.current, targetTerminalState, terminalReason);
    setSession(updatedSession);
    sessionRef.current = updatedSession;

    const durationMinutes = Math.max(1, (Date.now() - sessionStartTimeRef.current) / 60000);

    // Record career metrics
    if (!hasRecordedMetricsRef.current) {
      hasRecordedMetricsRef.current = true;
      careerMetricsService.recordVoiceSession(user?.id, {
        durationMinutes,
        interviewType,
        difficulty,
      });
    }

    try {
      const evaluation = await generateInterviewEvaluation({
        round: interviewType,
        difficulty,
        voiceType: selectedVoiceType,
        messages: finalMessages,
        resumeSnippet: resumeContext,
        durationMinutes,
        terminalReason,
        evaluationEvidence: sessionRef.current.evaluation_evidence,
        runningSummary: sessionRef.current.running_summary,
        plannedQuestionsCount: sessionRef.current.planned_question_count || 12,
      });

      // Persist final assessment, terminal reason, and completed timestamp to DB with strict user authorization
      if (sessionRef.current?.id && user?.id) {
        try {
          await supabase
            .from('interview_sessions')
            .update({
              final_assessment: evaluation,
              assessment_status: 'completed',
              completed_at: updatedSession.completed_at || new Date().toISOString(),
              session_state: targetTerminalState,
              terminal_reason: terminalReason,
            })
            .eq('id', sessionRef.current.id)
            .eq('user_id', user.id);
        } catch (dbErr) {
          console.warn('[AIInterviewSession] Failed to persist final assessment to DB:', dbErr.message);
        }
      }

      if (onCompleteWithEvaluation) {
        onCompleteWithEvaluation(evaluation);
      } else if (onEndInterview) {
        onEndInterview();
      }
    } catch (evalErr) {
      console.error('[AIInterviewSession] Evaluation generation error:', evalErr);
      if (onEndInterview) {
        onEndInterview();
      }
    }
  };

  // Display counters
  const primaryIndex = session.current_primary_index || 0;
  const primaryTotal = session.planned_questions?.length || 12;
  const followupCount = session.current_followup_count || 0;

  return (
    <div className="relative flex flex-col h-[calc(100vh-140px)] w-full mx-auto bg-[#FFFFFF] rounded-3xl shadow-[0_8px_30px_rgba(23,34,27,0.04)] border border-[#DDE3DD] overflow-hidden text-[#17221B]">
      
      {/* Presence Check Inactivity Warning Modal */}
      {presenceCheckActive && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-3xl p-6 border border-amber-300 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 mx-auto flex items-center justify-center text-2xl animate-bounce">
              ⏱
            </div>
            <div>
              <h3 className="text-base font-bold text-[#17221B]">
                Are you still there?
              </h3>
              <p className="text-xs text-[#667168] mt-1 leading-relaxed">
                We haven't detected candidate activity for over 2 minutes. Please confirm you're still here to keep your interview active.
              </p>
            </div>
            <div className="text-xs font-mono font-bold text-amber-800 bg-amber-50 py-2 px-3 rounded-xl border border-amber-200">
              Session terminates in: {presenceSecondsRemaining}s
            </div>
            <button
              type="button"
              onClick={handleDismissPresenceCheck}
              className="w-full py-3 px-5 rounded-2xl font-bold text-xs bg-[#2F6B4F] text-white hover:bg-[#25563e] transition-all shadow-md cursor-pointer"
            >
              I'm Here — Continue Interview
            </button>
          </div>
        </div>
      )}

      {/* Session Top Bar */}
      <div className="bg-[#F7F8F3] border-b border-[#DDE3DD] px-5 sm:px-6 py-3.5 flex flex-wrap gap-3 justify-between items-center">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#D8E8DC] border border-[#2F6B4F]/20 flex items-center justify-center flex-shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2F6B4F] animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-2">
              <h2 className="text-sm font-bold text-[#17221B] tracking-tight truncate">
                {interviewType} Interview
              </h2>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                difficulty === 'Low'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : difficulty === 'Hard'
                  ? 'bg-purple-50 text-purple-700 border-purple-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}>
                {difficulty}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-white border border-[#DDE3DD] text-[#2F6B4F] flex items-center gap-1 shadow-2xs">
                <span>🇺🇸</span>
                <span>{selectedVoiceType === 'emma' || selectedVoiceType === 'female' ? 'Emma (US Female)' : 'Brian (US Male)'}</span>
              </span>

              {/* Primary Question Counter (Independent of duration) */}
              <span className="text-[10px] font-mono text-[#17221B] font-bold bg-[#FFFFFF] px-2.5 py-0.5 rounded-md border border-[#DDE3DD] shadow-2xs">
                Question {Math.min(primaryIndex + 1, primaryTotal)} of {primaryTotal}
              </span>

              {/* Separate Follow-Up Badge */}
              {followupCount > 0 && (
                <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                  <span>↳</span>
                  <span>Follow-up {followupCount} of 3</span>
                </span>
              )}
            </div>
            <p className="text-[11px] font-mono text-[#667168] mt-0.5 truncate">
              Interviewer: {voiceInfo.displayName || (selectedVoiceType === 'female' ? 'Emma' : 'Brian')}
            </p>
          </div>
        </div>

        {/* Right Controls: Synchronized Countdown Timer, Voice Toggle & Conclude */}
        <div className="flex items-center space-x-2">
          {/* Synchronized Timer */}
          <div className={`px-3 py-1 rounded-full text-xs font-mono font-bold flex items-center gap-1.5 border shadow-2xs ${
            timeRemainingSeconds !== null && timeRemainingSeconds < 180
              ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
              : 'bg-white text-[#17221B] border-[#DDE3DD]'
          }`}>
            <span>⏱</span>
            <span>{formatTimer(timeRemainingSeconds)}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!isAudioMuted) {
                stopAllAudio();
                setSessionState('waiting_for_candidate');
                setIsAudioMuted(true);
              } else {
                setIsAudioMuted(false);
                const lastAiIndex = messages.map((m, i) => (m.role === 'ai' ? i : -1)).filter((i) => i >= 0).pop();
                if (typeof lastAiIndex === 'number' && messages[lastAiIndex]?.content) {
                  speakResponse(messages[lastAiIndex].content, null, lastAiIndex);
                }
              }
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors flex items-center gap-1.5 ${
              isAudioMuted
                ? 'bg-[#F7F8F3] text-[#667168] border-[#DDE3DD] hover:bg-[#D8E8DC]/40'
                : 'bg-[#D8E8DC] text-[#2F6B4F] border-[#2F6B4F]/30 shadow-2xs'
            }`}
            title={isAudioMuted ? 'Unmute interviewer voice' : 'Mute interviewer voice'}
          >
            <span>{isAudioMuted ? '🔇 Audio Muted' : '🔊 Voice Active'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleConcludeSession(messages, 'ENDED_BY_CANDIDATE')}
            disabled={sessionState === 'concluding' || hasConcludedRef.current}
            className="bg-white hover:bg-rose-50 text-rose-700 border border-[#DDE3DD] hover:border-rose-200 px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            {sessionState === 'concluding' ? 'Evaluating...' : 'Conclude Interview'}
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#F7F8F3]/60">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] sm:max-w-[78%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-[#2F6B4F] text-[#F7F8F3] rounded-br-none shadow-sm'
                  : 'bg-[#FFFFFF] text-[#17221B] rounded-bl-none border border-[#DDE3DD] shadow-sm'
              }`}
            >
              <div className="text-[10px] font-mono opacity-70 mb-1 flex items-center justify-between">
                <span>{msg.role === 'user' ? 'You (Candidate)' : `NavAI Interviewer (${selectedVoiceType === 'female' ? 'Emma' : 'Brian'})`}</span>
                {msg.isFollowUp && (
                  <span className="text-[9px] uppercase tracking-wider text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded">
                    Follow-Up Question
                  </span>
                )}
                {msg.topicOrSkill && !msg.isFollowUp && (
                  <span className="text-[9px] uppercase tracking-wider">{msg.topicOrSkill}</span>
                )}
              </div>
              <p className="whitespace-pre-wrap">{msg.content}</p>

              {/* Interviewer Audio Replay & Control Toolbar */}
              {msg.role === 'ai' && (
                <div className="mt-2.5 pt-2 border-t border-[#DDE3DD]/70 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (activeSpeakingMessageIndex === index) {
                        stopAllAudio();
                        setSessionState('waiting_for_candidate');
                      } else {
                        speakResponse(msg.content, null, index);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all border ${
                      activeSpeakingMessageIndex === index
                        ? 'bg-[#2F6B4F] text-white border-[#2F6B4F] shadow-xs'
                        : 'bg-[#F7F8F3] hover:bg-[#D8E8DC] text-[#2F6B4F] border-[#DDE3DD] hover:border-[#2F6B4F]/40'
                    }`}
                    title={activeSpeakingMessageIndex === index ? 'Stop voice playback' : 'Play interviewer question audio'}
                  >
                    {activeSpeakingMessageIndex === index ? (
                      <>
                        <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                        <span>Speaking... (Click to stop)</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                        </svg>
                        <span>Replay Voice</span>
                      </>
                    )}
                  </button>
                  <span className="text-[10px] font-mono text-[#667168]">
                    {selectedVoiceType === 'female' ? '🇺🇸 Emma' : '🇺🇸 Brian'}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Word count warning banner if answer was bounded */}
        {wordCountWarning && (
          <div className="flex justify-center">
            <div className="bg-amber-50 text-amber-900 border border-amber-200 text-xs px-3.5 py-1.5 rounded-xl shadow-2xs flex items-center gap-2">
              <span>⚠️</span>
              <span>{wordCountWarning}</span>
            </div>
          </div>
        )}

        {/* Processing Indicator */}
        {(sessionState === 'processing_answer' || sessionState === 'concluding') && (
          <div className="flex justify-start">
            <div className="bg-[#FFFFFF] p-3.5 rounded-2xl rounded-bl-none border border-[#DDE3DD] shadow-sm flex items-center space-x-2 text-xs text-[#667168]">
              <span className="font-mono">{statusMessage || 'Analyzing response telemetry...'}</span>
              <span className="w-2 h-2 rounded-full bg-[#2F6B4F] animate-pulse" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input & Voice Controls */}
      <div className="p-4 sm:p-5 bg-[#FFFFFF] border-t border-[#DDE3DD]">
        
        {/* Dynamic Status / Visualizer Bar */}
        <div className="mb-3 min-h-[22px] flex flex-col sm:flex-row justify-center items-center text-xs font-mono gap-2">
          {sessionState === 'interviewer_speaking' && (
            <div className="flex flex-wrap items-center justify-center gap-2.5 text-[#2F6B4F]">
              <div className="flex items-center space-x-2">
                <span className="animate-pulse font-semibold">Interviewer Speaking...</span>
                <div className="flex space-x-1 items-end h-4">
                  <div className="h-2 w-1 bg-[#2F6B4F] animate-pulse" />
                  <div className="h-4 w-1 bg-[#2F6B4F] animate-pulse delay-75" />
                  <div className="h-3 w-1 bg-[#2F6B4F] animate-pulse delay-150" />
                  <div className="h-2 w-1 bg-[#2F6B4F] animate-pulse delay-100" />
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setSessionState('waiting_for_candidate');
                }}
                className="text-[11px] font-semibold text-[#2F6B4F] bg-[#D8E8DC]/80 hover:bg-[#D8E8DC] px-2.5 py-0.5 rounded-full border border-[#2F6B4F]/30 transition-all shadow-2xs hover:scale-102 flex items-center gap-1"
                title="Interrupt audio and start your answer immediately"
              >
                <span>Ready to answer ⏩</span>
              </button>
            </div>
          )}

          {sessionState === 'listening' && (
            <div className="flex items-center space-x-3 text-rose-600">
              <span className="animate-pulse font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 bg-rose-600 rounded-full animate-ping" />
                Listening... (Speak your answer)
              </span>
              {/* Mic Input Level Meter */}
              <div className="w-24 h-2 bg-[#DDE3DD] rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-600 transition-all duration-75 rounded-full"
                  style={{ width: `${Math.max(6, liveVolume)}%` }}
                />
              </div>
              <button
                type="button"
                onClick={stopRecording}
                className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200 hover:bg-rose-100 transition-colors"
              >
                Finish & Send Answer ✓
              </button>
            </div>
          )}

          {sessionState === 'waiting_for_candidate' && !statusMessage && (
            <span className="text-[#667168]">
              Your turn: Press the microphone to speak, or type your answer below (Max 250 words).
            </span>
          )}

          {statusMessage && sessionState !== 'listening' && sessionState !== 'interviewer_speaking' && (
            <span className="text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 text-[11px]">
              {statusMessage}
            </span>
          )}
        </div>

        {/* Text Area & Voice Input Controls */}
        <div className="flex items-end space-x-3">
          <div className="flex-1 relative">
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={
                sessionState === 'interviewer_speaking'
                  ? 'Listening to interviewer question...'
                  : sessionState === 'listening'
                  ? 'Recording in progress... (Click red mic or "Finish" when done)'
                  : 'Type your answer here or press microphone to speak (Max 250 words)...'
              }
              className="w-full p-3.5 pr-14 rounded-2xl bg-[#F7F8F3] text-[#17221B] border border-[#DDE3DD] focus:border-[#2F6B4F] outline-none resize-none h-20 text-xs sm:text-sm"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleTextSend();
                }
              }}
              disabled={sessionState === 'listening' || sessionState === 'processing_answer' || sessionState === 'concluding'}
            />

            {/* Microphone Toggle Button */}
            <button
              type="button"
              onClick={toggleRecording}
              disabled={sessionState === 'interviewer_speaking' || sessionState === 'processing_answer' || sessionState === 'concluding'}
              className={`absolute right-3 bottom-3 p-2.5 rounded-xl transition-all shadow-2xs ${
                sessionState === 'listening'
                  ? 'bg-rose-600 text-white animate-pulse'
                  : sessionState === 'interviewer_speaking' || sessionState === 'processing_answer'
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                  : 'bg-[#FFFFFF] text-[#17221B] border border-[#DDE3DD] hover:border-[#2F6B4F]'
              }`}
              title={
                sessionState === 'interviewer_speaking'
                  ? 'Please wait for interviewer to finish speaking'
                  : sessionState === 'listening'
                  ? 'Stop & Submit Voice Answer'
                  : 'Start Microphone Answer'
              }
            >
              {sessionState === 'listening' ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.66 9 5v6c0 1.66 1.34 3 3 3z" />
                  <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                </svg>
              )}
            </button>
          </div>

          {/* Send Button */}
          <button
            type="button"
            onClick={handleTextSend}
            disabled={!transcript.trim() || sessionState === 'processing_answer' || sessionState === 'listening' || sessionState === 'concluding' || sessionState === 'interviewer_speaking'}
            className={`p-3.5 rounded-2xl font-bold transition-all shadow-sm ${
              !transcript.trim() || sessionState === 'processing_answer' || sessionState === 'listening' || sessionState === 'concluding' || sessionState === 'interviewer_speaking'
                ? 'bg-[#DDE3DD] text-[#667168] cursor-not-allowed'
                : 'bg-[#2F6B4F] text-white hover:bg-[#25563e]'
            }`}
            title="Send answer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>

      </div>
    </div>
  );
};

export default AIInterviewSession;
