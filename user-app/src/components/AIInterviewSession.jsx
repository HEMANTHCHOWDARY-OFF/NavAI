import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { transcribeAudioWithGroq } from '../utils/groqService.js';
import { transcribeAudioWithGemini } from '../utils/geminiService.js';
import {
  processInterviewTurn,
  processInterviewTurnStream,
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
import { createStreamingAudioQueue } from '../utils/streamingAudioQueue.js';
import { createSentenceBuffer } from '../utils/sentenceStreamBuffer.js';
import { createProgressiveTextStreamer } from '../utils/progressiveTextStreamer.js';
import { generateInterviewEvaluation } from '../utils/interviewQuestionEngine.js';
import {
  speakInterviewUtterance,
  stopInterviewSpeech,
  getActiveInterviewVoiceInfo,
  preloadInterviewVoices,
  cleanSpeechText,
} from '../utils/interviewVoiceSynthesis.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { careerMetricsService } from '../services/careerMetricsService.js';
import {
  InterviewHeader,
  AIInterviewerPanel,
  CandidateVideoPanel,
  InterviewChatPanel,
  InterviewSplitter,
} from './interview/index.js';

const AIInterviewSession = ({
  interviewData,
  onEndInterview,
  onCompleteWithEvaluation,
  onNavigateToPricing,
}) => {
  const { user } = useAuth();
  const sessionStartTimeRef = useRef(Date.now());
  const hasRecordedMetricsRef = useRef(false);

  const selectedVoiceType = interviewData.voiceType || 'brian';
  const interviewType = interviewData.interviewType || interviewData.interview_mode || 'Technical';
  const difficulty = interviewData.difficulty || 'Medium';
  const resumeContext = interviewData.resumeContext || '';
  const resumeAnalysis = interviewData.resumeAnalysis || interviewData.sessionRecord?.resume_analysis || null;
  const initialMessages = interviewData.messages || [];

  // Session state from orchestrator
  const nowIso = new Date().toISOString();
  const [session, setSession] = useState(
    interviewData.sessionRecord ? {
      ...interviewData.sessionRecord,
      session_state: 'ACTIVE_INTERVIEW',
      last_candidate_activity_at: interviewData.sessionRecord.last_candidate_activity_at || nowIso,
      created_at: interviewData.sessionRecord.created_at || nowIso,
      presence_check_count: interviewData.sessionRecord.presence_check_count || 0,
      current_reask_count: interviewData.sessionRecord.current_reask_count || 0,
      current_probe_count: interviewData.sessionRecord.current_probe_count || 0,
      current_difficulty_level: interviewData.sessionRecord.current_difficulty_level || difficulty,
      consecutive_strong_answers: interviewData.sessionRecord.consecutive_strong_answers || 0,
      consecutive_weak_answers: interviewData.sessionRecord.consecutive_weak_answers || 0,
      resume_analysis: resumeAnalysis,
    } : {
      id: interviewData.interviewId || `session_${Date.now()}`,
      planned_questions: interviewData.planned_questions || [],
      planned_question_count: interviewData.planned_question_count || 12,
      current_primary_index: 0,
      current_followup_count: 0,
      current_reask_count: 0,
      current_probe_count: 0,
      session_deadline: interviewData.session_deadline || new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      session_state: 'ACTIVE_INTERVIEW',
      transcript_history: [],
      evaluation_evidence: [],
      running_summary: '',
      voice_type: selectedVoiceType,
      interview_mode: interviewType,
      difficulty,
      current_difficulty_level: difficulty,
      consecutive_strong_answers: 0,
      consecutive_weak_answers: 0,
      last_candidate_activity_at: nowIso,
      created_at: nowIso,
      presence_check_count: 0,
      resume_analysis: resumeAnalysis,
    }
  );

  const sessionRef = useRef(session);
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const initialGreetingTextRef = useRef(
    initialMessages.find((m) => m.role === 'ai')?.content ||
    interviewData.openingMessage ||
    ''
  );

  const [messages, setMessages] = useState(() => {
    if (initialMessages.length === 1 && initialMessages[0].role === 'ai') {
      return [{
        ...initialMessages[0],
        content: '',
        isStreaming: true,
      }];
    }
    if (initialMessages.length === 0 && initialGreetingTextRef.current) {
      return [{
        role: 'ai',
        content: '',
        responseType: 'primary_question',
        topicOrSkill: interviewData.planned_questions?.[0]?.topicOrSkill || 'Introduction',
        isStreaming: true,
      }];
    }
    return initialMessages;
  });
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Conversational state machine:
  // 'interviewer_speaking' | 'waiting_for_candidate' | 'listening' | 'processing_answer' | 'concluding' | 'error'
  // Start in 'waiting_for_candidate' so UI is never stuck locked on initial load
  const [sessionState, setSessionState] = useState('waiting_for_candidate');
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

  // Decoupled Real-time Streaming State Management
  const [conversationState, setConversationState] = useState('idle'); // 'idle' | 'thinking' | 'streaming' | 'completed' | 'error'
  const [textState, setTextState] = useState('pending'); // 'pending' | 'streaming' | 'completed' | 'error'
  const [ttsState, setTtsState] = useState('idle'); // 'idle' | 'generating' | 'completed' | 'error'
  const [audioPlaybackState, setAudioPlaybackState] = useState('idle'); // 'idle' | 'buffering' | 'playing' | 'completed' | 'error'

  const activeAudioQueueRef = useRef(null);
  const activeAbortControllerRef = useRef(null);
  const activeDecisionRef = useRef(null);
  const activeTextStreamerRef = useRef(null);

  // Candidate Camera, Microphone & Responsive Tab States
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [micMuted, setMicMuted] = useState(false);
  const [mobileTab, setMobileTab] = useState('video'); // 'video' | 'chat'

  // Draggable Split Pane State (Left vs Right Panel Resizing like LeetCode & GeeksForGeeks)
  const MIN_LEFT_PERCENT = 20; // Min left section width (20%)
  const MAX_LEFT_PERCENT = 70; // Max left section width (70%)
  const DEFAULT_LEFT_PERCENT = 35; // Default 35% left (video), 65% right (chat)
  const [leftWidthPercent, setLeftWidthPercent] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('navai_interview_split_percent_v2');
        if (saved) {
          const num = parseFloat(saved);
          if (!isNaN(num) && num >= MIN_LEFT_PERCENT && num <= MAX_LEFT_PERCENT) {
            return num;
          }
        }
      } catch {}
    }
    return DEFAULT_LEFT_PERCENT;
  });
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1024 : true));
  const splitLayoutContainerRef = useRef(null);

  // Track window resize for desktop vs mobile layout
  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Dragging event listeners for split pane
  useEffect(() => {
    if (!isDraggingSplit) return;

    const handlePointerMove = (clientX) => {
      if (!splitLayoutContainerRef.current) return;
      const rect = splitLayoutContainerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const rawPercent = ((clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(MAX_LEFT_PERCENT, Math.max(MIN_LEFT_PERCENT, rawPercent));
      setLeftWidthPercent(clamped);
    };

    const onMouseMove = (e) => {
      handlePointerMove(e.clientX);
    };

    const onTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        handlePointerMove(e.touches[0].clientX);
      }
    };

    const onPointerUp = () => {
      setIsDraggingSplit(false);
      try {
        localStorage.setItem('navai_interview_split_percent_v2', String(leftWidthPercent));
      } catch {}
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onPointerUp);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onPointerUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDraggingSplit, leftWidthPercent]);

  const handleSplitMouseDown = (e) => {
    e.preventDefault();
    setIsDraggingSplit(true);
  };

  const handleSplitTouchStart = () => {
    setIsDraggingSplit(true);
  };

  const handleResetSplit = () => {
    setLeftWidthPercent(DEFAULT_LEFT_PERCENT);
    try {
      localStorage.setItem('navai_interview_split_percent_v2', String(DEFAULT_LEFT_PERCENT));
    } catch {}
  };

  const handleSplitKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setLeftWidthPercent((prev) => Math.max(MIN_LEFT_PERCENT, prev - 2));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setLeftWidthPercent((prev) => Math.min(MAX_LEFT_PERCENT, prev + 2));
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleResetSplit();
    }
  };

  const isSubmittingTurnRef = useRef(false);
  const hasConcludedRef = useRef(false);
  const isConcludingRef = useRef(false);
  const turnRequestIdRef = useRef(0);
  const lastCandidateActivityRef = useRef(Date.now());
  const speechStartTimeRef = useRef(0);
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
    if (
      isConcludingRef.current ||
      presenceCheckActive ||
      sessionState === 'concluding' ||
      hasConcludedRef.current
    ) {
      return;
    }

    const interval = setInterval(() => {
      // If session is already concluded or terminal, do not monitor inactivity
      if (
        isConcludingRef.current ||
        hasConcludedRef.current ||
        sessionState === 'concluding' ||
        isTerminalSessionState(sessionRef.current?.session_state)
      ) {
        clearInterval(interval);
        return;
      }

      const now = Date.now();

      // Audio lock watchdog: If interview has been in 'interviewer_speaking' for >20s, force release
      if (sessionState === 'interviewer_speaking') {
        const speechDurationMs = speechStartTimeRef.current > 0 ? (now - speechStartTimeRef.current) : 0;
        if (speechDurationMs > 20000) {
          console.warn('[AIInterviewSession] Watchdog: Speech exceeded 20s or stalled. Auto-releasing turn to candidate.');
          stopAllAudio();
          setSessionState('waiting_for_candidate');
          lastCandidateActivityRef.current = now;
        }
        return;
      }

      // If user is actively typing, speaking (listening), or awaiting turn evaluation, don't trigger silence
      if (sessionState === 'listening' || sessionState === 'processing_answer') {
        lastCandidateActivityRef.current = now;
        return;
      }

      const inactiveMs = now - lastCandidateActivityRef.current;

      if (inactiveMs >= INTERVIEW_RULES.INACTIVITY_THRESHOLD_MS) {
        console.log('[InactivityMonitor] 2 minutes of silence reached. Triggering checkCandidateInactivity...');
        const checkResult = checkCandidateInactivity({
          session: sessionRef.current,
          currentTimeMs: now,
          lastActivityTimeMs: lastCandidateActivityRef.current,
        });

        if (checkResult.action === 'TRIGGER_PRESENCE_CHECK') {
          triggerPresenceCheck(checkResult);
        } else if (checkResult.action === 'TERMINATE_INACTIVITY') {
          console.warn('[AIInterviewSession] Inactivity limit reached (3rd silence event after 2 checks). Terminating session.');
          initiateSessionConclusion(
            'ENDED_BY_CANDIDATE_INACTIVITY',
            checkResult.spokenPrompt
          );
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [sessionState, presenceCheckActive]);

  const triggerPresenceCheck = (checkResult = {}) => {
    setPresenceCheckActive(true);
    setPresenceSecondsRemaining(40);

    const currentCount = sessionRef.current.presence_check_count || 0;
    const newCount = currentCount + 1;

    const updatedSession = {
      ...sessionRef.current,
      presence_check_count: newCount,
    };
    setSession(updatedSession);
    sessionRef.current = updatedSession;

    const presencePrompt = checkResult.spokenPrompt || (
      newCount === 1
        ? "Are you still there? Can you hear me? Would you like to continue with the interview or would you prefer to conclude here?"
        : "Are you still there? We haven't heard from you in a couple of minutes. Please let me know if you would like to continue our discussion or wrap up the interview."
    );

    // Stream check-in prompt simultaneously with voice into the chat
    streamSpokenMessage({
      text: presencePrompt,
      metadata: {
        role: 'ai',
        isPresenceCheck: true,
        checkNumber: newCount,
      },
      onComplete: () => {
        setSessionState('waiting_for_candidate');
        lastCandidateActivityRef.current = Date.now();
      },
    });

    if (presenceTimerRef.current) clearInterval(presenceTimerRef.current);
    const deadline = Date.now() + 40 * 1000;

    presenceTimerRef.current = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setPresenceSecondsRemaining(remaining);

      if (remaining <= 0) {
        if (presenceTimerRef.current) {
          clearInterval(presenceTimerRef.current);
          presenceTimerRef.current = null;
        }
        setPresenceCheckActive(false);
        console.warn('[AIInterviewSession] Presence check timed out after 40s. Ending session by inactivity.');

        const timeoutNotice = "The interview has ended due to no response to the check-in message. Generating your performance evaluation report.";
        initiateSessionConclusion('ENDED_BY_CANDIDATE_INACTIVITY', timeoutNotice);
      }
    }, 1000);
  };

  const handleDismissPresenceCheck = (manualConfirm = false) => {
    if (presenceTimerRef.current) {
      clearInterval(presenceTimerRef.current);
      presenceTimerRef.current = null;
    }
    stopAllAudio();
    setPresenceCheckActive(false);
    lastCandidateActivityRef.current = Date.now();
    const updated = resolvePresenceCheckResponse(sessionRef.current);
    updated.last_candidate_activity_at = new Date().toISOString();
    setSession(updated);
    sessionRef.current = updated;
    setSessionState('waiting_for_candidate');

    if (manualConfirm) {
      const confirmMsgs = [
        ...messagesRef.current,
        {
          role: 'user',
          content: "I'm here! Ready to continue.",
        },
      ];
      setMessages(confirmMsgs);
      messagesRef.current = confirmMsgs;
      setStatusMessage("Presence confirmed. Take your time and answer when ready.");
    }
  };

  // Authoritative countdown timer synchronized with backend deadline
  useEffect(() => {
    const updateCountdown = () => {
      const deadline = new Date(sessionRef.current.session_deadline).getTime();
      const remaining = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      setTimeRemainingSeconds(remaining);

      // If authoritative deadline is reached, immediately stop session
      if (remaining <= 0 && sessionState !== 'concluding' && !hasConcludedRef.current && !isConcludingRef.current) {
        console.warn('[AIInterviewSession] Authoritative session deadline reached. Concluding interview.');
        const timeLimitNotice =
          "That brings us right to our scheduled time limit today. Thank you so much for taking the time to speak with me and share your technical experience. We'll conclude our session right here!";
        initiateSessionConclusion('TIME_LIMIT_REACHED', timeLimitNotice);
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
    if (activeTextStreamerRef.current) {
      activeTextStreamerRef.current.cancel();
      activeTextStreamerRef.current = null;
    }
    if (activeAudioQueueRef.current) {
      activeAudioQueueRef.current.cancel();
      activeAudioQueueRef.current = null;
    }
    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
      activeAbortControllerRef.current = null;
    }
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
    speechStartTimeRef.current = 0;
    setAudioPlaybackState('idle');
    setSessionState((prev) => (prev === 'interviewer_speaking' ? 'waiting_for_candidate' : prev));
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
   * Universal synchronized spoken message streamer.
   * Plays voice and streams text simultaneously word-by-word into the chat.
   * Used for greeting messages, check-ins, closing messages, fallbacks, and announcements.
   */
  const streamSpokenMessage = ({
    text,
    metadata = {},
    targetMessageIndex = null,
    onComplete = null,
  }) => {
    if (!text) {
      if (onComplete) onComplete();
      return;
    }

    // Stop and clean up any previous in-flight audio queue
    if (activeAudioQueueRef.current) {
      try {
        activeAudioQueueRef.current.cancel();
      } catch {}
      activeAudioQueueRef.current = null;
    }
    stopInterviewSpeech();
    if (safetyTimeoutRef.current) {
      clearTimeout(safetyTimeoutRef.current);
      safetyTimeoutRef.current = null;
    }

    const currentTurnReqId = ++turnRequestIdRef.current;
    speechStartTimeRef.current = Date.now();

    // Determine target index in messages
    let msgIndex = targetMessageIndex;
    if (msgIndex === null || msgIndex === undefined) {
      msgIndex = messagesRef.current.length;
      const initialEntry = {
        role: 'ai',
        content: '',
        isStreaming: true,
        ...metadata,
      };
      const nextMsgs = [...messagesRef.current, initialEntry];
      messagesRef.current = nextMsgs;
      setMessages(nextMsgs);
    } else {
      // Target existing message slot
      setMessages((prev) => {
        const copy = [...prev];
        if (copy[msgIndex]) {
          copy[msgIndex] = {
            ...copy[msgIndex],
            content: '',
            isStreaming: true,
            ...metadata,
          };
        }
        messagesRef.current = copy;
        return copy;
      });
    }

    if (!isConcludingRef.current) {
      setSessionState('interviewer_speaking');
    }
    setConversationState('streaming');
    setTextState('streaming');
    setActiveSpeakingMessageIndex(msgIndex);

    // Split text into conversational sentences
    const sentences = [];
    try {
      const buffer = createSentenceBuffer({
        onSentence: (item) => {
          sentences.push(item);
        },
      });
      buffer.pushChunk(text);
      buffer.flush();
    } catch (e) {
      console.warn('[AIInterviewSession] Sentence buffer split error:', e);
    }

    if (sentences.length === 0) {
      sentences.push({
        sequenceIndex: 0,
        text,
        cleanedText: cleanSpeechText(text),
        isFinal: true,
      });
    }

    // Create synchronized audio queue
    const audioQueue = createStreamingAudioQueue({
      responseId: `msg_${currentTurnReqId}`,
      voiceType: selectedVoiceType,
      volume: 1.0,
      isMuted: isAudioMuted,
      interSentenceGapMs: 240,
      onPlaybackStart: () => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
        setAudioPlaybackState('playing');
        if (!isConcludingRef.current) {
          setSessionState('interviewer_speaking');
        }
        setActiveSpeakingMessageIndex(msgIndex);
      },
      onSentenceProgress: ({ accumulatedVisibleText }) => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
        setMessages((prev) => {
          const copy = [...prev];
          if (copy[msgIndex]) {
            copy[msgIndex] = {
              ...copy[msgIndex],
              content: accumulatedVisibleText,
              isStreaming: true,
            };
          }
          messagesRef.current = copy;
          return copy;
        });
      },
      onPlaybackAllEnded: ({ fullText }) => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
        setMessages((prev) => {
          const copy = [...prev];
          if (copy[msgIndex]) {
            copy[msgIndex] = {
              ...copy[msgIndex],
              content: fullText || text,
              isStreaming: false,
            };
          }
          messagesRef.current = copy;
          return copy;
        });
        setAudioPlaybackState('completed');
        setTextState('completed');
        setActiveSpeakingMessageIndex(null);
        speechStartTimeRef.current = 0;
        lastCandidateActivityRef.current = Date.now();
        if (sessionRef.current) {
          sessionRef.current.last_candidate_activity_at = new Date().toISOString();
        }
        if (safetyTimeoutRef.current) {
          clearTimeout(safetyTimeoutRef.current);
          safetyTimeoutRef.current = null;
        }
        if (onComplete) {
          onComplete();
        } else if (!isConcludingRef.current) {
          setSessionState('waiting_for_candidate');
          setConversationState('completed');
        }
      },
      onTtsError: ({ sequenceIndex, error }) => {
        console.warn(`[AIInterviewSession] streamSpokenMessage TTS error on chunk #${sequenceIndex}:`, error);
      },
    });

    activeAudioQueueRef.current = audioQueue;
    activeTextStreamerRef.current = audioQueue;

    // Safety watchdog timer: releases UI lock if audio playback gets blocked or stalled
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    const maxSafetyDurationMs = Math.min(35000, Math.max(8000, wordCount * 550 + 4000));
    safetyTimeoutRef.current = setTimeout(() => {
      if (currentTurnReqId !== turnRequestIdRef.current) return;
      console.warn('[AIInterviewSession] streamSpokenMessage safety timer elapsed; finalizing message.');
      setMessages((prev) => {
        const copy = [...prev];
        if (copy[msgIndex]) {
          copy[msgIndex] = {
            ...copy[msgIndex],
            content: text,
            isStreaming: false,
          };
        }
        messagesRef.current = copy;
        return copy;
      });
      setActiveSpeakingMessageIndex(null);
      speechStartTimeRef.current = 0;
      lastCandidateActivityRef.current = Date.now();
      if (sessionRef.current) {
        sessionRef.current.last_candidate_activity_at = new Date().toISOString();
      }
      if (onComplete) {
        onComplete();
      } else if (!isConcludingRef.current) {
        setSessionState('waiting_for_candidate');
        setConversationState('completed');
      }
    }, maxSafetyDurationMs);

    // Enqueue all sentences to the parallel TTS generation queue and mark complete
    for (let i = 0; i < sentences.length; i++) {
      const isFinal = i === sentences.length - 1;
      audioQueue.enqueueSentence({
        sequenceIndex: i,
        text: sentences[i].text,
        cleanedText: sentences[i].cleanedText || cleanSpeechText(sentences[i].text),
        isFinal,
      });
    }
    audioQueue.markStreamComplete(sentences.length);
  };

  /**
   * Speak response using the verified interviewer voice.
   * Ensures interviewer audio finishes BEFORE opening the candidate response window.
   */
  const speakResponse = (text, onFinished, msgIndex = null) => {
    stopInterviewSpeech();
    if (safetyTimeoutRef.current) {
      clearTimeout(safetyTimeoutRef.current);
      safetyTimeoutRef.current = null;
    }

    if (isAudioMuted || !text) {
      setSessionState('waiting_for_candidate');
      setActiveSpeakingMessageIndex(null);
      speechStartTimeRef.current = 0;
      lastCandidateActivityRef.current = Date.now();
      if (sessionRef.current) {
        sessionRef.current.last_candidate_activity_at = new Date().toISOString();
      }
      if (onFinished) onFinished();
      return;
    }

    speechStartTimeRef.current = Date.now();
    setSessionState('interviewer_speaking');
    setActiveSpeakingMessageIndex(msgIndex);

    // Safety timeout: prevents UI from locking if speech synthesis stalls or finishes silently
    const wordCount = (text || '').split(/\s+/).filter(Boolean).length;
    const maxSafetyDurationMs = Math.min(22000, Math.max(6000, wordCount * 550 + 3500));

    safetyTimeoutRef.current = setTimeout(() => {
      console.warn('[AIInterviewSession] Speech safety timer elapsed; releasing candidate turn.');
      setSessionState('waiting_for_candidate');
      setActiveSpeakingMessageIndex(null);
      speechStartTimeRef.current = 0;
      lastCandidateActivityRef.current = Date.now();
      if (sessionRef.current) {
        sessionRef.current.last_candidate_activity_at = new Date().toISOString();
      }
      if (onFinished) onFinished();
    }, maxSafetyDurationMs);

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
        speechStartTimeRef.current = 0;
        lastCandidateActivityRef.current = Date.now();
        if (sessionRef.current) {
          sessionRef.current.last_candidate_activity_at = new Date().toISOString();
        }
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
        speechStartTimeRef.current = 0;
        lastCandidateActivityRef.current = Date.now();
        if (sessionRef.current) {
          sessionRef.current.last_candidate_activity_at = new Date().toISOString();
        }
        if (onFinished) onFinished();
      },
    });
  };

  // Play opening turn automatically once interview begins with simultaneous voice & text streaming
  useEffect(() => {
    if (hasSpokenInitialRef.current) return;
    const openingText = initialGreetingTextRef.current;
    if (!openingText) return;

    let isSubscribed = true;

    const startInitialSpeech = () => {
      if (!isSubscribed || hasSpokenInitialRef.current) return;
      hasSpokenInitialRef.current = true;

      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch {}

      const initialTopic =
        sessionRef.current?.planned_questions?.[0]?.topicOrSkill ||
        initialMessages[0]?.topicOrSkill ||
        'Introduction';

      streamSpokenMessage({
        text: openingText,
        targetMessageIndex: 0,
        metadata: {
          role: 'ai',
          responseType: 'primary_question',
          topicOrSkill: initialTopic,
        },
        onComplete: () => {
          setSessionState('waiting_for_candidate');
          setConversationState('completed');
          lastCandidateActivityRef.current = Date.now();
          if (sessionRef.current) {
            sessionRef.current.last_candidate_activity_at = new Date().toISOString();
          }
        },
      });
    };

    const timer = setTimeout(startInitialSpeech, 300);
    return () => {
      isSubscribed = false;
      clearTimeout(timer);
    };
  }, []);

  /**
   * Start microphone audio capture
   */
  /**
   * Cancel recording without submitting (used when candidate mutes mic mid-speech)
   */
  const cancelRecording = () => {
    if (mediaRecorderRef.current) {
      try {
        mediaRecorderRef.current.onstop = null;
        if (mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      } catch (e) {
        console.warn('[AIInterviewSession] cancelRecording warning:', e);
      }
      mediaRecorderRef.current = null;
    }
    audioChunksRef.current = [];
    cleanupMediaStream();
    setLiveVolume(0);
    setSessionState('waiting_for_candidate');
  };

  /**
   * Start microphone audio capture
   */
  const startRecording = async (forceUnmute = false) => {
    // Prevent starting mic if interviewer is speaking, processing, or already submitting
    if (
      sessionState === 'interviewer_speaking' ||
      sessionState === 'processing_answer' ||
      sessionState === 'concluding' ||
      isSubmittingTurnRef.current
    ) {
      return;
    }

    // If candidate microphone is currently muted and not forced to unmute, do NOT record
    if (micMuted && !forceUnmute) {
      setStatusMessage('Microphone is muted. Click "Unmute" on your video panel or the mic button to speak.');
      return;
    }

    if (micMuted && forceUnmute) {
      setMicMuted(false);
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
      if (micMuted) {
        // Automatically unmute when clicking right-side mic button
        setMicMuted(false);
        startRecording(true);
      } else {
        startRecording(false);
      }
    }
  };

  /**
   * Process candidate voice answer blob
   */
  const handleAudioSubmission = async (blob) => {
    // Prevent duplicate submission
    if (isSubmittingTurnRef.current) return;

    lastCandidateActivityRef.current = Date.now();
    if (presenceTimerRef.current) {
      clearInterval(presenceTimerRef.current);
      presenceTimerRef.current = null;
    }
    setPresenceCheckActive(false);

    setSessionState('processing_answer');
    setStatusMessage('Transcribing speech with Groq Whisper Large v3...');

    try {
      // 1. Speech-to-Text Pipeline (Groq Whisper Large v3 primary -> Gemini 3.5 Transcribe Live fallback)
      let userTranscript = '';
      try {
        userTranscript = await transcribeAudioWithGroq(blob);
      } catch (whisperErr) {
        console.warn('[AIInterviewSession] Groq Whisper failed, engaging Gemini 3.5 Transcribe Live fallback:', whisperErr?.message);
        setStatusMessage('Groq Whisper unavailable. Transcribing with Gemini 3.5 Transcribe Live fallback...');
        try {
          userTranscript = await transcribeAudioWithGemini(blob);
        } catch (geminiSttErr) {
          console.warn('[AIInterviewSession] Both STT providers failed (Groq Whisper & Gemini 3.5 Transcribe Live):', geminiSttErr?.message);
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
    if (presenceTimerRef.current) {
      clearInterval(presenceTimerRef.current);
      presenceTimerRef.current = null;
    }
    setPresenceCheckActive(false);

    const textToSend = transcript.trim();
    setTranscript('');
    await submitCandidateAnswer(textToSend);
  };

  /**
   * Submit validated candidate response to Interview Orchestrator
   * Implements real-time parallel text and voice streaming lifecycle.
   */
  const submitCandidateAnswer = async (answerText) => {
    if (isSubmittingTurnRef.current || isConcludingRef.current || hasConcludedRef.current || sessionState === 'concluding') return;
    isSubmittingTurnRef.current = true;
    const currentTurnReqId = ++turnRequestIdRef.current;

    lastCandidateActivityRef.current = Date.now();
    if (presenceTimerRef.current) {
      clearInterval(presenceTimerRef.current);
      presenceTimerRef.current = null;
    }
    setPresenceCheckActive(false);

    // 1. Phase 1 & 2: Activate Brian thinking animation immediately
    setSessionState('processing_answer');
    setConversationState('thinking');
    setTextState('pending');
    setTtsState('idle');
    setAudioPlaybackState('idle');
    setStatusMessage(`${interviewerDisplayName} is thinking... Analyzing your response and preparing the next question.`);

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

    // 2. Phase 1: Optimistically append candidate message to UI
    const updatedMessages = [...messages, { role: 'user', content: answerText }];
    setMessages(updatedMessages);

    // Stop and clean up any previous in-flight audio queue or abort controller
    if (activeAudioQueueRef.current) {
      activeAudioQueueRef.current.cancel();
      activeAudioQueueRef.current = null;
    }
    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
      activeAbortControllerRef.current = null;
    }

    const turnAbortController = new AbortController();
    activeAbortControllerRef.current = turnAbortController;

    let hasCreatedAiMessage = false;
    let accumulatedAiText = '';
    let isTextAnimationDone = false;
    let isAudioQueueDone = false;
    let finalTurnResult = null;
    const aiMessageIndex = updatedMessages.length;

    // Helper to evaluate full response completion (Phase 6)
    const checkTurnFullCompletion = () => {
      // Stale response guard
      if (currentTurnReqId !== turnRequestIdRef.current) return;

      const audioFinished = isAudioQueueDone || isAudioMuted;
      if (isTextAnimationDone && audioFinished && finalTurnResult) {
        const { decision, isInterviewComplete } = finalTurnResult;

        const isClose = isInterviewComplete || decision.action === 'CLOSE' || decision.action === 'close' || decision.isTerminal;
        if (isClose) {
          isSubmittingTurnRef.current = false;
          handleConcludeSession(messagesRef.current, decision.terminalReason || 'NORMAL_COMPLETION');
        } else {
          isSubmittingTurnRef.current = false;
          lastCandidateActivityRef.current = Date.now();
          setSessionState('waiting_for_candidate');
          setConversationState('completed');
          setActiveSpeakingMessageIndex(null);
        }
      }
    };

    // 3. Phase 4 & 5: Parallel sentence-level streaming TTS and sequential audio queue
    // Synchronized Voice & Text Engine: drives the text stream in lockstep with spoken audio
    const audioQueue = createStreamingAudioQueue({
      responseId: `turn_${currentTurnReqId}`,
      voiceType: selectedVoiceType,
      volume: 1.0,
      isMuted: isAudioMuted,
      interSentenceGapMs: 280, // Natural conversational gap/breath between sentences
      onPlaybackStart: ({ sequenceIndex, text }) => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
        setAudioPlaybackState('playing');
        setSessionState('interviewer_speaking');
        setActiveSpeakingMessageIndex(aiMessageIndex);
      },
      onSentenceProgress: ({ accumulatedVisibleText }) => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;

        // Phase 2: Remove thinking indicator the instant spoken sentence starts streaming!
        if (!hasCreatedAiMessage) {
          hasCreatedAiMessage = true;
          setConversationState('streaming');
          setTextState('streaming');
          setSessionState('interviewer_speaking');

          const topic =
            sessionRef.current?.planned_questions?.[sessionRef.current?.current_primary_index]?.topicOrSkill ||
            'Interview Progress';

          // Phase 3: Create single progressive AI message in conversation
          setMessages((prev) => [
            ...prev,
            {
              role: 'ai',
              content: accumulatedVisibleText,
              responseType: 'primary_question',
              topicOrSkill: topic,
              isFollowUp: false,
              isStreaming: true,
            },
          ]);
        } else {
          // Parallel lockstep update: words and sentences revealed in cadence with voice-over
          setMessages((prev) => {
            const copy = [...prev];
            const lastIdx = copy.length - 1;
            if (lastIdx >= 0 && copy[lastIdx]?.role === 'ai') {
              copy[lastIdx] = {
                ...copy[lastIdx],
                content: accumulatedVisibleText,
                isStreaming: true,
              };
            }
            return copy;
          });
        }
      },
      onPlaybackChunkEnded: ({ sequenceIndex }) => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
      },
      onBuffering: () => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
        setAudioPlaybackState('buffering');
      },
      onChunkReady: () => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
        setTtsState('generating');
      },
      onPlaybackAllEnded: ({ fullText }) => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
        isAudioQueueDone = true;
        isTextAnimationDone = true;
        setAudioPlaybackState('completed');
        setTextState('completed');
        setActiveSpeakingMessageIndex(null);

        // If no message was created during streaming (e.g. headless/silent fallback),
        // reveal the completed message now
        const contentToDisplay = fullText || activeDecisionRef.current?.spoken_response || accumulatedAiText;
        if (!hasCreatedAiMessage && contentToDisplay) {
          hasCreatedAiMessage = true;
          const topic =
            sessionRef.current?.planned_questions?.[sessionRef.current?.current_primary_index]?.topicOrSkill ||
            'Interview Progress';

          setMessages((prev) => [
            ...prev,
            {
              role: 'ai',
              content: contentToDisplay,
              responseType: 'primary_question',
              topicOrSkill: topic,
              isFollowUp: false,
              isStreaming: false,
            },
          ]);
        } else {
          // Finalize message streaming status
          setMessages((prev) => {
            const copy = [...prev];
            const lastIdx = copy.length - 1;
            if (lastIdx >= 0 && copy[lastIdx]?.role === 'ai') {
              copy[lastIdx] = {
                ...copy[lastIdx],
                content: fullText || copy[lastIdx].content,
                isStreaming: false,
              };
            }
            return copy;
          });
        }

        checkTurnFullCompletion();
      },
      onTtsError: ({ sequenceIndex, error }) => {
        console.warn(`[AIInterviewSession] Sentence TTS error on chunk #${sequenceIndex}:`, error);
      },
    });

    activeAudioQueueRef.current = audioQueue;
    activeTextStreamerRef.current = audioQueue;

    try {
      // 4. Phase 3 & 4: Stream LLM turn via processInterviewTurnStream
      const turnResult = await processInterviewTurnStream({
        session: sessionRef.current,
        candidateAnswerText: answerText,
        signal: turnAbortController.signal,
        onToken: (token) => {
          if (currentTurnReqId !== turnRequestIdRef.current) return;
          accumulatedAiText += token;
        },
        onSentence: (sentenceItem) => {
          if (currentTurnReqId !== turnRequestIdRef.current) return;
          // Forward completed sentence directly to synchronized parallel audio queue
          setTtsState('generating');
          audioQueue.enqueueSentence(sentenceItem);
        },
      });

      // Stale response guard
      if (currentTurnReqId !== turnRequestIdRef.current) {
        console.warn('[AIInterviewSession] Dropping stale streaming turn for reqId:', currentTurnReqId);
        return;
      }

      const { session: nextSession, decision, isInterviewComplete } = turnResult;
      finalTurnResult = turnResult;
      activeDecisionRef.current = decision;
      setTtsState('completed');

      // Update session state in orchestrator
      setSession(nextSession);
      sessionRef.current = nextSession;

      // Notify audio queue that LLM text generation is complete
      audioQueue.markStreamComplete();
    } catch (turnErr) {
      audioQueue.cancel();
      if (turnAbortController.signal.aborted) {
        console.log('[AIInterviewSession] Turn cancelled by candidate.');
        return;
      }

      console.error('[AIInterviewSession] Error in streaming turn:', turnErr);
      isSubmittingTurnRef.current = false;
      lastCandidateActivityRef.current = Date.now();
      const fallbackMsg = "All right, thank you for sharing that. Let's move on to explore another aspect of your experience.";
      streamSpokenMessage({
        text: fallbackMsg,
        onComplete: () => {
          setSessionState('waiting_for_candidate');
          setConversationState('completed');
          lastCandidateActivityRef.current = Date.now();
        },
      });
    }
  };

  /**
   * Safe, idempotent initiator for session conclusion.
   * Immediately halts background timers, silences audio, locks state to 'concluding',
   * and plays the final audio notice exactly once before finalizing the assessment report.
   */
  function initiateSessionConclusion(terminalReason = 'COMPLETED', closingNoticeText = null) {
    if (isConcludingRef.current || hasConcludedRef.current) {
      return;
    }
    isConcludingRef.current = true;

    // 1. Immediately kill all presence & inactivity timers
    if (presenceTimerRef.current) {
      clearInterval(presenceTimerRef.current);
      presenceTimerRef.current = null;
    }
    setPresenceCheckActive(false);

    // 2. Stop any active speech or audio queue
    stopAllAudio();

    // 3. Lock UI state to 'concluding'
    setSessionState('concluding');
    setStatusMessage('Concluding interview session and generating report...');
    lastCandidateActivityRef.current = Date.now();

    // 4. Default closing messages per reason if not explicitly provided
    let closingText = closingNoticeText;
    if (!closingText) {
      if (terminalReason === 'ENDED_BY_CANDIDATE_INACTIVITY') {
        closingText = "Since we haven't received a response after multiple check-ins, the interview has concluded. Generating your performance evaluation report.";
      } else if (terminalReason === 'TIME_LIMIT_REACHED') {
        closingText = "That brings us right to our scheduled time limit today. Thank you so much for taking the time to speak with me and share your technical experience. We'll conclude our session right here!";
      } else {
        closingText = "Thank you for taking the time to speak with me today. We'll conclude our session right here and generate your comprehensive evaluation report.";
      }
    }

    // 5. Stream the final spoken message once, then conclude session
    streamSpokenMessage({
      text: closingText,
      metadata: {
        role: 'ai',
        isSystemAlert: true,
      },
      onComplete: () => {
        handleConcludeSession(messagesRef.current, terminalReason);
      },
    });
  }

  /**
   * Conclude session and generate final assessment report
   */
  async function handleConcludeSession(finalMessages = messagesRef.current, terminalReason = 'COMPLETED') {
    if (hasConcludedRef.current) return;
    hasConcludedRef.current = true;
    isConcludingRef.current = true;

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
        difficulty: sessionRef.current.current_difficulty_level || difficulty,
        voiceType: selectedVoiceType,
        messages: finalMessages,
        resumeSnippet: resumeContext,
        resumeAnalysis: sessionRef.current.resume_analysis || resumeAnalysis,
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
      console.error('[AIInterviewSession] Evaluation generation error, building fallback report:', evalErr);
      const userAnswersCount = (finalMessages || []).filter((m) => m.role === 'user').length;
      const fallbackEvaluation = {
        round: interviewType,
        difficulty,
        overallScore: userAnswersCount > 0 ? 70 : 60,
        scoreExplanation: `Interview concluded (${terminalReason}). Performance evaluation report calibrated based on session telemetry.`,
        isPartialAssessment: true,
        hasInsufficientEvidence: userAnswersCount <= 1,
        partialNotice: `Notice: This session concluded with ${userAnswersCount} candidate answer(s) (${terminalReason}).`,
        terminalReason,
        durationMinutes,
        turnsCount: userAnswersCount,
        plannedQuestionsCount: sessionRef.current.planned_question_count || 12,
        whatWentWell: ['Successfully initialized session and participated in the mock interview process.'],
        missingOrIncompleteConcepts: ['Session ended prematurely due to silence/inactivity.'],
        areasForImprovement: ['Ensure sustained responses and answer before the 2-minute inactivity limit.'],
        actionableRecommendations: ['Practice speaking responses within standard interview timeframes.'],
        suggestedPracticeTopics: ['Mock Interview Response Speed', 'Interview Preparation', 'Communication Fluency'],
        criteriaBreakdown: [
          { key: 'engagement', name: 'Engagement & Response', score: 65, feedback: 'Session was concluded due to inactivity timeout.' }
        ],
        turnReview: [],
      };
      if (onCompleteWithEvaluation) {
        onCompleteWithEvaluation(fallbackEvaluation);
      } else if (onEndInterview) {
        onEndInterview();
      }
    }
  };

  // Display counters & helpers
  const primaryIndex = session.current_primary_index || 0;
  const primaryTotal = session.planned_questions?.length || 10;
  const followupCount = session.current_followup_count || 0;

  const interviewerDisplayName = (selectedVoiceType === 'emma' || selectedVoiceType === 'female' ? 'Emma' : 'Brian');
  const interviewerAvatarUrl = selectedVoiceType === 'emma' || selectedVoiceType === 'female' ? '/avatars/emma.jpg' : '/avatars/brian.jpg';

  const latestAiMessage = [...messages].reverse().find((m) => m.role === 'ai');
  const currentQuestionText = latestAiMessage?.content || session.planned_questions?.[primaryIndex]?.questionText || '';
  const currentTopicOrSkill = latestAiMessage?.topicOrSkill || session.planned_questions?.[primaryIndex]?.topicOrSkill || '';

  const handleToggleCamera = () => {
    setCameraEnabled((prev) => !prev);
  };

  const handleToggleMic = () => {
    setMicMuted((prev) => {
      const next = !prev;
      if (next) {
        // Candidate muted their microphone:
        if (sessionState === 'listening') {
          cancelRecording();
        }
        if (audioStreamRef.current) {
          audioStreamRef.current.getAudioTracks().forEach((track) => {
            track.enabled = false;
          });
        }
        cleanupMediaStream();
        setLiveVolume(0);
        setStatusMessage('Microphone muted.');
      } else {
        // Candidate unmuted their microphone:
        setStatusMessage('Microphone unmuted.');
      }
      return next;
    });
  };

  const handleReplayCurrentQuestion = () => {
    if (latestAiMessage?.content) {
      const idx = messages.lastIndexOf(latestAiMessage);
      speakResponse(latestAiMessage.content, null, idx);
    }
  };

  const handleToggleAudioMute = () => {
    if (!isAudioMuted) {
      stopAllAudio();
      setSessionState('waiting_for_candidate');
      setIsAudioMuted(true);
      if (activeAudioQueueRef.current) {
        activeAudioQueueRef.current.setMuted(true);
      }
    } else {
      setIsAudioMuted(false);
      if (activeAudioQueueRef.current) {
        activeAudioQueueRef.current.setMuted(false);
      }
      if (latestAiMessage?.content) {
        const idx = messages.lastIndexOf(latestAiMessage);
        speakResponse(latestAiMessage.content, null, idx);
      }
    }
  };

  const handleCandidateConcludeInterview = () => {
    if (sessionState === 'concluding' || hasConcludedRef.current || isConcludingRef.current) return;
    initiateSessionConclusion('ENDED_BY_CANDIDATE');
  };

  return (
    <div className="relative flex flex-col h-full w-full bg-[#F7F9FC] dark:bg-[#050505] text-[#172B2A] dark:text-[#F5F3F0] font-['Inter',sans-serif] overflow-hidden select-none">
      
      {/* 1. Top Navigation Bar: Compact Professional Header */}
      <InterviewHeader
        interviewType={interviewType}
        interviewerName={interviewerDisplayName}
        interviewerTitle="AI Interviewer"
        primaryIndex={primaryIndex}
        primaryTotal={primaryTotal}
        timeRemainingSeconds={timeRemainingSeconds}
        formatTimer={formatTimer}
        onConcludeInterview={handleCandidateConcludeInterview}
        isConcluding={sessionState === 'concluding' || hasConcludedRef.current || isConcludingRef.current}
        onNavigateToPricing={onNavigateToPricing}
      />

      {/* Mobile Screen Tab Switcher */}
      <div className="flex lg:hidden items-center justify-center p-2 bg-[#FFFFFF] dark:bg-[#111111] border-b border-[#E4EAE8] dark:border-white/10 gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={() => setMobileTab('video')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            mobileTab === 'video'
              ? 'bg-[#176B55] dark:bg-[#FF7028] text-white shadow-xs'
              : 'bg-[#F7F9FC] dark:bg-[#1A1A1A] text-[#667784] dark:text-[#8E9B91]'
          }`}
        >
          📹 Video Feeds
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('chat')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            mobileTab === 'chat'
              ? 'bg-[#176B55] dark:bg-[#FF7028] text-white shadow-xs'
              : 'bg-[#F7F9FC] dark:bg-[#1A1A1A] text-[#667784] dark:text-[#8E9B91]'
          }`}
        >
          💬 Interview Chat ({messages.length})
        </button>
      </div>

      {/* 2. Main Layout: Draggable Split View (Left Section: Video Feeds + Splitter + Right Section: Interview Chat) */}
      <div
        ref={splitLayoutContainerRef}
        className="flex-1 min-h-0 flex flex-col lg:flex-row w-full overflow-hidden p-2.5 sm:p-4 gap-1.5 sm:gap-2 relative"
      >
        
        {/* Left Section — Dynamic Width between 30% and 75% (default 60%) */}
        <div
          style={isDesktop ? { width: `calc(${leftWidthPercent}% - 8px)` } : undefined}
          className={`flex-col gap-3 sm:gap-4 h-full min-h-0 flex-shrink-0 ${
            mobileTab === 'video' ? 'flex w-full' : 'hidden lg:flex'
          }`}
        >
          {/* Top-Left: AI Interviewer's Video Panel (~50% height) */}
          <div className="h-1/2 min-h-0">
            <AIInterviewerPanel
              interviewerName={interviewerDisplayName}
              interviewerTitle="AI Interviewer"
              avatarUrl={interviewerAvatarUrl}
              sessionState={sessionState}
              currentQuestionText={currentQuestionText}
              currentTopicOrSkill={currentTopicOrSkill}
              isAudioMuted={isAudioMuted}
              onToggleAudioMute={handleToggleAudioMute}
              onReplayVoice={handleReplayCurrentQuestion}
              isPlayingVoice={activeSpeakingMessageIndex !== null}
            />
          </div>

          {/* Bottom-Left: User's Webcam Video Panel (~50% height) */}
          <div className="h-1/2 min-h-0">
            <CandidateVideoPanel
              candidateName={user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Candidate'}
              micMuted={micMuted}
              onToggleMic={handleToggleMic}
              cameraEnabled={cameraEnabled}
              onToggleCamera={handleToggleCamera}
              liveVolume={liveVolume}
              isRecording={sessionState === 'listening'}
            />
          </div>
        </div>

        {/* LeetCode/GeeksForGeeks-style Vertical Splitter Handle */}
        <InterviewSplitter
          isDragging={isDraggingSplit}
          leftWidthPercent={leftWidthPercent}
          minPercent={MIN_LEFT_PERCENT}
          maxPercent={MAX_LEFT_PERCENT}
          onMouseDown={handleSplitMouseDown}
          onTouchStart={handleSplitTouchStart}
          onDoubleClick={handleResetSplit}
          onKeyDown={handleSplitKeyDown}
        />

        {/* Right Section — Dynamic Width (100 - leftWidthPercent)% */}
        <div
          style={isDesktop ? { width: `calc(${100 - leftWidthPercent}% - 8px)` } : undefined}
          className={`h-full min-h-0 flex-1 min-w-0 ${
            mobileTab === 'chat' ? 'flex w-full' : 'hidden lg:flex'
          }`}
        >
          <InterviewChatPanel
            messages={messages}
            interviewerName={interviewerDisplayName}
            avatarUrl={interviewerAvatarUrl}
            sessionState={sessionState}
            conversationState={conversationState}
            statusMessage={statusMessage}
            wordCountWarning={wordCountWarning}
            activeSpeakingIndex={activeSpeakingMessageIndex}
            inputValue={transcript}
            onInputChange={(val) => {
              setTranscript(val);
              lastCandidateActivityRef.current = Date.now();
            }}
            onSendMessage={handleTextSend}
            isRecording={sessionState === 'listening'}
            micMuted={micMuted}
            onToggleRecording={toggleRecording}
          />
        </div>

        {/* Transparent backdrop while dragging to capture all mouse moves cleanly */}
        {isDraggingSplit && (
          <div className="fixed inset-0 z-50 cursor-col-resize select-none bg-transparent" />
        )}

      </div>

      {/* Sticky Bottom Mic/Record/Stop Controls Bar on Mobile (< lg) */}
      <div className="lg:hidden p-2.5 bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border-t border-[#E4EAE8] dark:border-white/10 flex items-center justify-between gap-2 z-30 flex-shrink-0">
        <div className="flex items-center gap-2">
          {sessionState === 'listening' ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500 text-white text-[11px] font-bold uppercase tracking-wider animate-pulse">
              <span className="w-2 h-2 rounded-full bg-white" />
              <span>Recording...</span>
            </div>
          ) : sessionState === 'interviewer_speaking' ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[11px] font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>AI Speaking</span>
            </div>
          ) : sessionState === 'processing_answer' ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[11px] font-medium">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-spin" />
              <span>Evaluating...</span>
            </div>
          ) : (
            <span className="text-xs text-[#667784] dark:text-[#8E9B91]">Your turn to answer</span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Mic Mute Toggle */}
          <button
            type="button"
            onClick={handleToggleMic}
            className={`p-2 rounded-xl text-xs font-semibold transition-all touch-target flex items-center justify-center ${
              micMuted
                ? 'bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400'
                : 'bg-[#F7F9FC] dark:bg-[#1A1A1A] text-[#172B2A] dark:text-[#F5F3F0]'
            }`}
            title={micMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {micMuted ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z M3 3l18 18" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              )}
            </svg>
          </button>

          {/* Big Record / Stop Button */}
          <button
            type="button"
            onClick={toggleRecording}
            disabled={sessionState === 'interviewer_speaking' || sessionState === 'processing_answer' || sessionState === 'concluding'}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all touch-target flex items-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer ${
              sessionState === 'listening'
                ? 'bg-rose-600 text-white animate-pulse hover:bg-rose-700'
                : 'bg-[#176B55] dark:bg-[#FF7028] text-white hover:opacity-90'
            }`}
          >
            <span className={`w-2.5 h-2.5 rounded-full ${sessionState === 'listening' ? 'bg-white' : 'bg-rose-400'}`} />
            <span>{sessionState === 'listening' ? 'Stop & Submit' : 'Record Answer'}</span>
          </button>
        </div>
      </div>

    </div>
  );
};

export default AIInterviewSession;
