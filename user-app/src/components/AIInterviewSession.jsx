import React, { useState, useEffect, useRef } from 'react';
import { transcribeAudioWithGroq } from '../utils/groqService.js';
import { transcribeAudioWithGemini } from '../utils/geminiService.js';
import {
  countWords,
  boundWords,
  INTERVIEW_RULES,
  checkCandidateInactivity,
  resolvePresenceCheckResponse,
  isTerminalSessionState,
  transitionSessionState,
  endSessionByCandidate,
  endSessionByInactivity,
} from '../utils/interviewOrchestrator.js';
import {
  runInterviewTurn,
  createWorkerLLM,
  normalizeInterviewType,
  extractNameFromResume,
  TERMINAL,
} from '../utils/interviewConductEngine.js';
import {
  parseResumeDeterministically,
  mergeResumeProfiles,
  buildInterviewTopicBlueprint,
} from '../utils/resumeInterviewBlueprint.js';
import { createStreamingAudioQueue } from '../utils/streamingAudioQueue.js';
import { createSentenceBuffer } from '../utils/sentenceStreamBuffer.js';
import {
  generateDiagnosticReport,
  computeDeterministicReportMetrics,
  buildDeterministicFallbackReport,
} from '../utils/interviewReportEngine.js';
import {
  speakInterviewUtterance,
  stopInterviewSpeech,
  getActiveInterviewVoiceInfo,
  preloadInterviewVoices,
  cleanSpeechText,
  unlockInterviewAudio,
} from '../utils/interviewVoiceSynthesis.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { careerMetricsService } from '../services/careerMetricsService.js';
import { supabase } from '../utils/supabaseClient.js';
import { AI_ROUTES, findMissingRoutes } from '../../../shared/aiRoutes.js';
import { gatewayGet } from '../utils/aiClient.js';
import {
  InterviewHeader,
  AIInterviewerPanel,
  CandidateVideoPanel,
  InterviewChatPanel,
  InterviewSplitter,
} from './interview/index.js';

// AI gateway routes sourced from the shared route manifest (shared/aiRoutes.js).
const JUDGE_ENDPOINT = import.meta.env?.VITE_INTERVIEW_JUDGE_ENDPOINT || AI_ROUTES.INTERVIEW_JUDGE;
const SPEAKER_ENDPOINT = import.meta.env?.VITE_INTERVIEW_SPEAKER_ENDPOINT || AI_ROUTES.INTERVIEW_SPEAKER;

// Presence checks allowed before the interview is ended for inactivity.
const MAX_PRESENCE_CHECKS = 2;
const PRESENCE_WINDOW_SECONDS = 40;

const AIInterviewSession = ({
  interviewData,
  onEndInterview,
  onCompleteWithEvaluation,
  onNavigateToPricing,
}) => {
  const { user } = useAuth();
  const sessionStartTimeRef = useRef(Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const hasRecordedMetricsRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      if (isConcludingRef.current || hasConcludedRef.current) return;
      setElapsedSeconds(Math.floor((Date.now() - sessionStartTimeRef.current) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const selectedVoiceType = interviewData.voiceType || 'ryan';
  const interviewType = normalizeInterviewType(
    interviewData.interviewType ||
      interviewData.interview_mode ||
      interviewData.sessionRecord?.interview_mode ||
      'Technical'
  );
  const difficulty = interviewData.difficulty || 'Medium';
  const resumeContext = interviewData.resumeContext || '';
  const resumeAnalysis = interviewData.resumeAnalysis || interviewData.sessionRecord?.resume_analysis || null;
  const initialMessages = interviewData.messages || [];

  // ---------------------------------------------------------------------------
  // Session state (orchestrator-compatible + conduct tracking)
  // ---------------------------------------------------------------------------
  const nowIso = new Date().toISOString();
  const initialPendingQuestion =
    initialMessages.find((m) => m.role === 'ai')?.content ||
    interviewData.openingMessage ||
    'Tell me about yourself and your recent technical work.';
  const initialDetProfile = parseResumeDeterministically(resumeContext);
  const initialMergedProfile = mergeResumeProfiles(initialDetProfile, resumeAnalysis);
  const initialBlueprint = buildInterviewTopicBlueprint({
    resumeProfile: initialMergedProfile,
    interviewType,
    difficulty,
  });
  const initialCandidateName =
    interviewData.candidateName ||
    initialMergedProfile.candidateName ||
    extractNameFromResume(resumeContext) ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    '';
  const initialResumeSummary =
    interviewData.resumeSummary ||
    initialMergedProfile.summary ||
    (resumeContext ? resumeContext.trim().slice(0, 2600) : '');
  const initialSkillsStr = initialMergedProfile.skills.join(', ');
  const initialProjectsStr = initialMergedProfile.projects.map((p) => p.details || p.name).filter(Boolean).join(' | ');
  const initialExperienceStr = initialMergedProfile.experience.map((e) => e.details || e.label).filter(Boolean).join(' | ');
  const initialCertsStr = initialMergedProfile.certifications.join(' | ');
  const initialAchievementsStr = initialMergedProfile.achievements.join(' | ');
  const [session, setSession] = useState(
    interviewData.sessionRecord
      ? {
          ...interviewData.sessionRecord,
          voice_type: interviewData.sessionRecord.voice_type || selectedVoiceType,
          interview_mode: interviewType,
          session_state: 'ACTIVE_INTERVIEW',
          current_phase: interviewData.sessionRecord.current_phase || 'INTRODUCTION',
          pending_question: interviewData.sessionRecord.pending_question || initialPendingQuestion,
          intro_answered: Boolean(interviewData.sessionRecord.intro_answered),
          identity_mismatch_asked: Boolean(interviewData.sessionRecord.identity_mismatch_asked),
          identity_mismatch_resolved: Boolean(interviewData.sessionRecord.identity_mismatch_resolved),
          candidate_name: interviewData.sessionRecord.candidate_name || initialCandidateName,
          resume_summary: interviewData.sessionRecord.resume_summary || initialResumeSummary,
          resume_profile: initialMergedProfile,
          topic_blueprint: initialBlueprint,
          covered_blueprint_ids: interviewData.sessionRecord.covered_blueprint_ids || [],
          active_blueprint_id: interviewData.sessionRecord.active_blueprint_id || null,
          skills: initialSkillsStr,
          projects: initialProjectsStr,
          experience: initialExperienceStr,
          certifications: initialCertsStr,
          achievements: initialAchievementsStr,
          target_role:
            (interviewData.sessionRecord.target_role && interviewData.sessionRecord.target_role !== 'Software Engineer'
              ? interviewData.sessionRecord.target_role
              : '') ||
            initialMergedProfile.targetRole ||
            interviewData.targetRole ||
            interviewData.role ||
            'Software Engineer',
          last_candidate_activity_at: interviewData.sessionRecord.last_candidate_activity_at || nowIso,
          created_at: interviewData.sessionRecord.created_at || nowIso,
          presence_check_count: interviewData.sessionRecord.presence_check_count || 0,
          current_reask_count: interviewData.sessionRecord.current_reask_count || 0,
          current_probe_count: interviewData.sessionRecord.current_probe_count || 0,
          current_difficulty_level: interviewData.sessionRecord.current_difficulty_level || difficulty,
          consecutive_strong_answers: interviewData.sessionRecord.consecutive_strong_answers || 0,
          consecutive_weak_answers: interviewData.sessionRecord.consecutive_weak_answers || 0,
          consecutive_dont_knows: interviewData.sessionRecord.consecutive_dont_knows || 0,
          evaluation_evidence: interviewData.sessionRecord.evaluation_evidence || [],
          conduct: interviewData.sessionRecord.conduct || undefined,
          resume_analysis: resumeAnalysis,
        }
      : {
          id: interviewData.interviewId || `session_${Date.now()}`,
          planned_questions: interviewData.planned_questions || [],
          planned_question_count: 8,
          current_primary_index: 0,
          current_question_number: 1,
          current_phase: 'INTRODUCTION',
          pending_question: initialPendingQuestion,
          intro_answered: false,
          identity_mismatch_asked: false,
          identity_mismatch_resolved: false,
          candidate_name: initialCandidateName,
          resume_summary: initialResumeSummary,
          covered_topics: ['Introduction'],
          current_followup_count: 0,
          current_reask_count: 0,
          current_probe_count: 0,
          session_state: 'ACTIVE_INTERVIEW',
          transcript_history: [],
          evaluation_evidence: [],
          running_summary: '',
          voice_type: selectedVoiceType,
          interview_mode: interviewType,
          target_role:
            interviewData.targetRole || interviewData.role || resumeAnalysis?.targetRole || 'Software Engineer',
          difficulty,
          current_difficulty_level: difficulty,
          consecutive_strong_answers: 0,
          consecutive_weak_answers: 0,
          consecutive_dont_knows: 0,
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
    initialMessages.find((m) => m.role === 'ai')?.content || interviewData.openingMessage || ''
  );

  const [messages, setMessages] = useState(() => {
    if (initialMessages.length === 1 && initialMessages[0].role === 'ai') {
      return [{ ...initialMessages[0], content: '', isStreaming: true }];
    }
    if (initialMessages.length === 0 && initialGreetingTextRef.current) {
      return [
        {
          role: 'ai',
          content: '',
          responseType: 'primary_question',
          topicOrSkill: interviewData.planned_questions?.[0]?.topicOrSkill || 'Introduction',
          isStreaming: true,
        },
      ];
    }
    return initialMessages;
  });
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  /**
   * Single, synchronous way to mutate messages: keeps messagesRef and React state in lockstep
   * so conclusion logic never reads a stale transcript.
   */
  const updateMessages = (updater) => {
    const next = typeof updater === 'function' ? updater(messagesRef.current) : updater;
    messagesRef.current = next;
    setMessages(next);
    return next;
  };

  // Conversational state machine:
  // 'interviewer_speaking' | 'waiting_for_candidate' | 'listening' | 'processing_answer' | 'concluding' | 'error'
  const [sessionState, setSessionState] = useState('waiting_for_candidate');
  const [isAudioMuted, setIsAudioMuted] = useState(interviewData.voiceSupport === false);
  const [transcript, setTranscript] = useState('');
  const [voiceInfo, setVoiceInfo] = useState({ displayName: '', isFallback: false, fallbackReason: null });
  const [liveVolume, setLiveVolume] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [activeSpeakingMessageIndex, setActiveSpeakingMessageIndex] = useState(null);
  const [wordCountWarning, setWordCountWarning] = useState(null);
  const [recordingSecondsRemaining, setRecordingSecondsRemaining] = useState(null);
  const answerLimitTimerRef = useRef(null);
  const ttsUsageRef = useRef({ requests: 0, chars: 0, audioDurationMs: 0 });
  const lastTurnIdRef = useRef({ text: '', turnId: '' });
  const [presenceCheckActive, setPresenceCheckActive] = useState(false);
  const [presenceSecondsRemaining, setPresenceSecondsRemaining] = useState(PRESENCE_WINDOW_SECONDS);

  // Decoupled real-time streaming state
  const [conversationState, setConversationState] = useState('idle'); // 'idle' | 'thinking' | 'streaming' | 'completed' | 'error'
  const [textState, setTextState] = useState('pending'); // 'pending' | 'streaming' | 'completed' | 'error'
  const [ttsState, setTtsState] = useState('idle'); // 'idle' | 'generating' | 'completed' | 'error'
  const [audioPlaybackState, setAudioPlaybackState] = useState('idle'); // 'idle' | 'buffering' | 'playing' | 'completed' | 'error'

  const activeAudioQueueRef = useRef(null);
  const activeAbortControllerRef = useRef(null);
  const activeDecisionRef = useRef(null);
  const activeTextStreamerRef = useRef(null);
  const pendingActionRef = useRef('next_question');
  const pendingTopicRef = useRef('');

  // Dev startup check: verify required interview AI gateway routes exist on the Worker.
  const [missingGatewayRoutes, setMissingGatewayRoutes] = useState([]);
  const [turnErrorState, setTurnErrorState] = useState(null); // { message, retryText } | null
  useEffect(() => {
    if (!import.meta.env?.DEV) return;
    let cancelled = false;
    gatewayGet(`${AI_ROUTES.HEALTH}?manifest=1`)
      .then((data) => {
        if (cancelled) return;
        const missing = findMissingRoutes(data?.routes, [
          AI_ROUTES.INTERVIEW_JUDGE,
          AI_ROUTES.INTERVIEW_SPEAKER,
          AI_ROUTES.INTERVIEW_TURN,
        ]);
        if (missing.length > 0) {
          console.error('[AIInterviewSession] AI gateway routes missing:', missing);
          setMissingGatewayRoutes(missing);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('[AIInterviewSession] AI gateway health check failed:', err?.message || err);
        setMissingGatewayRoutes([`${AI_ROUTES.HEALTH}?manifest=1 (unreachable: ${err?.status || 'network'})`]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // LLM client (judge + speaker) created once per session
  const llmRef = useRef(null);
  if (!llmRef.current) {
    llmRef.current = createWorkerLLM({
      judgeEndpoint: JUDGE_ENDPOINT,
      speakerEndpoint: SPEAKER_ENDPOINT,
      getHeaders: async () => {
        try {
          const { data } = await supabase.auth.getSession();
          const token = data?.session?.access_token;
          return token ? { Authorization: `Bearer ${token}` } : {};
        } catch {
          return {};
        }
      },
    });
  }

  // Candidate camera, microphone & responsive tab states
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [micMuted, setMicMuted] = useState(false);
  const [mobileTab, setMobileTab] = useState('video'); // 'video' | 'chat'

  // Draggable split pane
  const MIN_LEFT_PERCENT = 20;
  const MAX_LEFT_PERCENT = 70;
  const DEFAULT_LEFT_PERCENT = 35;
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
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const splitLayoutContainerRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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

    const onMouseMove = (e) => handlePointerMove(e.clientX);
    const onTouchMove = (e) => {
      if (e.touches && e.touches[0]) handlePointerMove(e.touches[0].clientX);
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
  const handleSplitTouchStart = () => setIsDraggingSplit(true);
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
  const peakVolumeRef = useRef(0);
  const audioCtxRunningRef = useRef(false);
  const recordingStartTimeRef = useRef(0);
  const lastTtsEndedAtRef = useRef(0);
  const turnPerfRef = useRef(null);

  // Sync background-hydrated planned_questions / resumeAnalysis from standalone wrapper
  useEffect(() => {
    const incomingQuestions = interviewData.planned_questions;
    const incomingAnalysis = interviewData.resumeAnalysis;
    if (
      (Array.isArray(incomingQuestions) && incomingQuestions.length > 0 && sessionRef.current?.planned_questions?.length === 0) ||
      (incomingAnalysis && !sessionRef.current?.resume_analysis)
    ) {
      setSession((prev) => {
        const merged = mergeResumeProfiles(
          prev.resume_profile || parseResumeDeterministically(resumeContext),
          incomingAnalysis || prev.resume_analysis
        );
        const rebuiltBlueprint =
          !Array.isArray(prev.covered_blueprint_ids) || prev.covered_blueprint_ids.length === 0
            ? buildInterviewTopicBlueprint({
                resumeProfile: merged,
                interviewType,
                difficulty: prev.current_difficulty_level || difficulty,
              })
            : prev.topic_blueprint;
        const next = {
          ...prev,
          id: interviewData.interviewId || prev.id,
          planned_questions:
            Array.isArray(incomingQuestions) && incomingQuestions.length > 0
              ? incomingQuestions
              : prev.planned_questions,
          planned_question_count: interviewData.planned_question_count || prev.planned_question_count,
          resume_analysis: incomingAnalysis || prev.resume_analysis,
          resume_profile: merged,
          topic_blueprint: rebuiltBlueprint,
          resume_summary: merged.summary || prev.resume_summary || '',
          candidate_name: merged.candidateName || extractNameFromResume(resumeContext) || prev.candidate_name || '',
          target_role: merged.targetRole || prev.target_role || 'Software Engineer',
          skills: merged.skills.join(', '),
          projects: merged.projects.map((p) => p.details || p.name).filter(Boolean).join(' | '),
          experience: merged.experience.map((e) => e.details || e.label).filter(Boolean).join(' | '),
          certifications: merged.certifications.join(' | '),
          achievements: merged.achievements.join(' | '),
        };
        sessionRef.current = next;
        return next;
      });
    }
  }, [interviewData.interviewId, interviewData.planned_questions, interviewData.planned_question_count, interviewData.resumeAnalysis, resumeContext]);

  const interviewerDisplayName =
    selectedVoiceType === 'emma' || selectedVoiceType === 'ava' || selectedVoiceType === 'female'
      ? 'Emma'
      : 'Ryan';
  const interviewerAvatarUrl =
    selectedVoiceType === 'ava' || selectedVoiceType === 'emma' || selectedVoiceType === 'female'
      ? '/avatars/emma.jpg'
      : '/avatars/brian.jpg';

  // ---------------------------------------------------------------------------
  // Silence & inactivity monitoring (2 min silence -> check-in; escalate; then end)
  // ---------------------------------------------------------------------------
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

      // Audio lock watchdog: force-release only if the interviewer "speaks" for >45s without finishing
      if (sessionState === 'interviewer_speaking') {
        const speechDurationMs = speechStartTimeRef.current > 0 ? now - speechStartTimeRef.current : 0;
        if (speechDurationMs > 45000) {
          console.warn('[AIInterviewSession] Watchdog: speech stalled (>45s). Releasing turn to candidate.');
          stopAllAudio();
          updateMessages((prev) =>
            prev.map((m) => (m.role === 'ai' && m.isStreaming ? { ...m, isStreaming: false } : m))
          );
          setActiveSpeakingMessageIndex(null);
          setTextState('completed');
          setSessionState('waiting_for_candidate');
          lastCandidateActivityRef.current = now;
        }
        return;
      }

      // Candidate is speaking or an answer is being evaluated: not silence
      if (sessionState === 'listening' || sessionState === 'processing_answer') {
        lastCandidateActivityRef.current = now;
        return;
      }

      const inactiveMs = now - lastCandidateActivityRef.current;

      if (inactiveMs >= INTERVIEW_RULES.INACTIVITY_THRESHOLD_MS) {
        const checkResult = checkCandidateInactivity({
          session: sessionRef.current,
          currentTimeMs: now,
          lastActivityTimeMs: lastCandidateActivityRef.current,
        });

        if (checkResult.action === 'TRIGGER_PRESENCE_CHECK') {
          triggerPresenceCheck(checkResult);
        } else if (checkResult.action === 'TERMINATE_INACTIVITY') {
          initiateSessionConclusion('ENDED_BY_CANDIDATE_INACTIVITY', checkResult.spokenPrompt);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionState, presenceCheckActive]);

  const triggerPresenceCheck = (checkResult = {}) => {
    setPresenceCheckActive(true);
    setPresenceSecondsRemaining(PRESENCE_WINDOW_SECONDS);

    const currentCount = sessionRef.current.presence_check_count || 0;
    const newCount = currentCount + 1;

    const updatedSession = { ...sessionRef.current, presence_check_count: newCount };
    setSession(updatedSession);
    sessionRef.current = updatedSession;

    const presencePrompt =
      checkResult.spokenPrompt ||
      (newCount === 1
        ? 'Hello, are you still there? Take your time. Would you like to continue, or shall we wrap up here?'
        : "I haven't heard from you in a while. Are you still with me? Please let me know if you'd like to continue, otherwise I'll have to end the session.");

    streamSpokenMessage({
      text: presencePrompt,
      metadata: { role: 'ai', isPresenceCheck: true, checkNumber: newCount },
      onComplete: () => {
        setSessionState('waiting_for_candidate');
        lastCandidateActivityRef.current = Date.now();
      },
    });

    if (presenceTimerRef.current) clearInterval(presenceTimerRef.current);
    const deadline = Date.now() + PRESENCE_WINDOW_SECONDS * 1000;

    presenceTimerRef.current = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setPresenceSecondsRemaining(remaining);

      if (remaining <= 0) {
        if (presenceTimerRef.current) {
          clearInterval(presenceTimerRef.current);
          presenceTimerRef.current = null;
        }

        // Escalate through the allowed checks BEFORE ending the interview
        if ((sessionRef.current.presence_check_count || 0) < MAX_PRESENCE_CHECKS) {
          triggerPresenceCheck();
          return;
        }

        setPresenceCheckActive(false);
        initiateSessionConclusion(
          'ENDED_BY_CANDIDATE_INACTIVITY',
          "Since I haven't received a response after a couple of check-ins, I'll end the interview here. Thank you for your time. Your feedback report will be ready in a moment."
        );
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
      updateMessages((prev) => [...prev, { role: 'user', content: "I'm here! Ready to continue." }]);
      setStatusMessage('Presence confirmed. Continuing interview...');
      const lastQuestionMsg = [...messagesRef.current]
        .reverse()
        .find((m) => m.role === 'ai' && !m.isPresenceCheck && !m.isSystemAlert);
      const replyText = lastQuestionMsg?.content
        ? `Great, glad you're here! Let's proceed with the question: ${lastQuestionMsg.content}`
        : "Great, glad you're here! Let's proceed — please go ahead with your answer whenever you're ready.";
      streamSpokenMessage({
        text: replyText,
        metadata: {
          role: 'ai',
          responseType: 'primary_question',
          topicOrSkill: lastQuestionMsg?.topicOrSkill || 'Introduction',
        },
        onComplete: () => {
          setSessionState('waiting_for_candidate');
          setConversationState('completed');
          lastCandidateActivityRef.current = Date.now();
        },
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Persist fixed question count state across page refreshes
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const sid = sessionRef.current?.id;
    if (!sid) return;
    try {
      const saved = sessionStorage.getItem(`navai_interview_progress_${sid}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.current_question_number === 'number') {
          setSession((prev) => ({
            ...prev,
            current_question_number: Math.max(prev.current_question_number || 1, parsed.current_question_number),
            current_primary_index: Math.max(prev.current_primary_index || 0, parsed.current_primary_index || 0),
            covered_topics: Array.isArray(parsed.covered_topics) ? parsed.covered_topics : prev.covered_topics,
          }));
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    const sid = session?.id;
    if (!sid) return;
    try {
      sessionStorage.setItem(
        `navai_interview_progress_${sid}`,
        JSON.stringify({
          current_question_number: session.current_question_number || 1,
          current_primary_index: session.current_primary_index || 0,
          covered_topics: session.covered_topics || [],
        })
      );
    } catch {}
  }, [session?.id, session?.current_question_number, session?.current_primary_index, session?.covered_topics]);

  // Keep mic strictly off while the interviewer is speaking
  useEffect(() => {
    if (sessionState === 'interviewer_speaking') {
      if (audioStreamRef.current) {
        audioStreamRef.current.getAudioTracks().forEach((track) => {
          track.enabled = false;
        });
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {}
      }
    }
  }, [sessionState]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sessionState]);

  useEffect(() => {
    return () => {
      stopAllAudio();
      cleanupMediaStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    preloadInterviewVoices();
    const handleFirstGesture = () => {
      unlockInterviewAudio();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true, capture: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true, capture: true });
    const updateVoice = () => setVoiceInfo(getActiveInterviewVoiceInfo(selectedVoiceType));
    updateVoice();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = updateVoice;
    }
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture, true);
      window.removeEventListener('keydown', handleFirstGesture, true);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [selectedVoiceType]);

  const stopAllAudio = () => {
    if (activeTextStreamerRef.current) {
      try {
        activeTextStreamerRef.current.cancel();
      } catch {}
      activeTextStreamerRef.current = null;
    }
    if (activeAudioQueueRef.current) {
      try {
        activeAudioQueueRef.current.cancel();
      } catch {}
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
   * Plays voice and reveals text sentence-by-sentence in lockstep.
   */
  const streamSpokenMessage = ({ text, metadata = {}, targetMessageIndex = null, onComplete = null }) => {
    if (!text) {
      if (onComplete) onComplete();
      return;
    }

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

    let msgIndex = targetMessageIndex;
    const initialDisplay = isAudioMuted ? text : '';
    if (msgIndex === null || msgIndex === undefined) {
      msgIndex = messagesRef.current.length;
      updateMessages((prev) => [...prev, { role: 'ai', content: initialDisplay, isStreaming: !isAudioMuted, ...metadata }]);
    } else {
      updateMessages((prev) => {
        const copy = [...prev];
        if (copy[msgIndex]) {
          copy[msgIndex] = { ...copy[msgIndex], content: initialDisplay, isStreaming: !isAudioMuted, ...metadata };
        }
        return copy;
      });
    }

    if (!isConcludingRef.current) setSessionState('interviewer_speaking');
    setConversationState('streaming');
    setTextState(isAudioMuted ? 'completed' : 'streaming');
    setActiveSpeakingMessageIndex(msgIndex);
    setStatusMessage('');

    const sentences = [];
    try {
      const buffer = createSentenceBuffer({ onSentence: (item) => sentences.push(item) });
      buffer.pushChunk(text);
      buffer.flush();
    } catch (e) {
      console.warn('[AIInterviewSession] Sentence buffer split error:', e);
    }

    if (sentences.length === 0) {
      sentences.push({ sequenceIndex: 0, text, cleanedText: cleanSpeechText(text), isFinal: true });
    }

    const finalizeMessage = (content) => {
      updateMessages((prev) => {
        const copy = [...prev];
        if (copy[msgIndex]) {
          copy[msgIndex] = { ...copy[msgIndex], content, isStreaming: false };
        }
        return copy;
      });
    };

    const audioQueue = createStreamingAudioQueue({
      responseId: `msg_${currentTurnReqId}`,
      voiceType: selectedVoiceType,
      volume: 1.0,
      isMuted: isAudioMuted,
      interSentenceGapMs: 0,
      onUsage: (u) => {
        ttsUsageRef.current.requests += u.requests || 0;
        ttsUsageRef.current.chars += u.chars || 0;
        ttsUsageRef.current.audioDurationMs += u.audioDurationMs || 0;
      },
      onPlaybackStart: () => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
        setAudioPlaybackState('playing');
        if (!isConcludingRef.current) setSessionState('interviewer_speaking');
        setActiveSpeakingMessageIndex(msgIndex);
      },
      onSentenceProgress: ({ accumulatedVisibleText }) => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
        if (!accumulatedVisibleText || isAudioMuted) return;
        updateMessages((prev) => {
          const copy = [...prev];
          if (copy[msgIndex]) {
            copy[msgIndex] = { ...copy[msgIndex], content: accumulatedVisibleText, isStreaming: true };
          }
          return copy;
        });
      },
      onPlaybackAllEnded: ({ fullText }) => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
        finalizeMessage(fullText || text);
        setAudioPlaybackState('completed');
        setTextState('completed');
        setActiveSpeakingMessageIndex(null);
        speechStartTimeRef.current = 0;
        lastTtsEndedAtRef.current = Date.now();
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
      onAutoplayBlocked: () => {
        if (isAudioMuted || typeof window === 'undefined') return;
        setStatusMessage(`Click anywhere or tap Replay to hear ${interviewerDisplayName}'s voice.`);
        const unlockAndReplay = () => {
          window.removeEventListener('pointerdown', unlockAndReplay, true);
          window.removeEventListener('keydown', unlockAndReplay, true);
          setStatusMessage('');
          if (!isAudioMuted && !isConcludingRef.current && sessionRef.current?.session_state === 'ACTIVE_INTERVIEW') {
            speakResponse(text, null, msgIndex);
          }
        };
        window.addEventListener('pointerdown', unlockAndReplay, { once: true, capture: true });
        window.addEventListener('keydown', unlockAndReplay, { once: true, capture: true });
      },
    });

    activeAudioQueueRef.current = audioQueue;
    activeTextStreamerRef.current = audioQueue;

    // Safety watchdog: release the UI if audio playback gets blocked or stalls
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    const maxSafetyDurationMs = Math.min(40000, Math.max(12000, wordCount * 650 + 6000));
    safetyTimeoutRef.current = setTimeout(() => {
      if (currentTurnReqId !== turnRequestIdRef.current) return;
      console.warn('[AIInterviewSession] streamSpokenMessage safety timer elapsed; finalizing message.');
      finalizeMessage(text);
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

    for (let i = 0; i < sentences.length; i++) {
      audioQueue.enqueueSentence({
        sequenceIndex: i,
        text: sentences[i].text,
        cleanedText: sentences[i].cleanedText || cleanSpeechText(sentences[i].text),
        isFinal: i === sentences.length - 1,
      });
    }
    audioQueue.markStreamComplete(sentences.length);
  };

  /**
   * Replay a message using the browser/verified voice (used by Replay / Unmute).
   */
  const speakResponse = (text, onFinished, msgIndex = null) => {
    stopInterviewSpeech();
    if (safetyTimeoutRef.current) {
      clearTimeout(safetyTimeoutRef.current);
      safetyTimeoutRef.current = null;
    }

    const release = () => {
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
    };

    if (isAudioMuted || !text) {
      release();
      return;
    }

    speechStartTimeRef.current = Date.now();
    setSessionState('interviewer_speaking');
    setActiveSpeakingMessageIndex(msgIndex);

    const wordCount = (text || '').split(/\s+/).filter(Boolean).length;
    const maxSafetyDurationMs = Math.min(22000, Math.max(6000, wordCount * 550 + 3500));
    safetyTimeoutRef.current = setTimeout(() => {
      console.warn('[AIInterviewSession] Speech safety timer elapsed; releasing candidate turn.');
      release();
    }, maxSafetyDurationMs);

    speakInterviewUtterance(text, {
      voiceType: selectedVoiceType,
      onStart: () => {
        setSessionState('interviewer_speaking');
        setActiveSpeakingMessageIndex(msgIndex);
      },
      onEnd: release,
      onError: (err) => {
        console.warn('[AIInterviewSession] TTS error, defaulting to candidate turn:', err);
        release();
      },
    });
  };

  // Play the opening turn automatically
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
        initialMessages[0]?.topicOrSkill ||
        'Introduction';

      streamSpokenMessage({
        text: openingText,
        targetMessageIndex: 0,
        metadata: { role: 'ai', responseType: 'primary_question', topicOrSkill: initialTopic },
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------------------------------------------------------------------
  // Microphone capture
  // ---------------------------------------------------------------------------

  /** Cancel recording without submitting (used when candidate mutes mic mid-speech) */
  const clearAnswerLimitTimer = () => {
    if (answerLimitTimerRef.current) {
      clearInterval(answerLimitTimerRef.current);
      answerLimitTimerRef.current = null;
    }
    setRecordingSecondsRemaining(null);
  };

  const cancelRecording = () => {
    clearAnswerLimitTimer();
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

  const startRecording = async (forceUnmute = false) => {
    if (
      sessionState === 'interviewer_speaking' ||
      sessionState === 'processing_answer' ||
      sessionState === 'concluding' ||
      isSubmittingTurnRef.current
    ) {
      return;
    }

    if (micMuted && !forceUnmute) {
      setStatusMessage('Microphone is muted. Click "Unmute" on your video panel or the mic button to speak.');
      return;
    }
    if (micMuted && forceUnmute) setMicMuted(false);

    try {
      if (typeof window !== 'undefined' && !window.isSecureContext) {
        setSessionState('waiting_for_candidate');
        setStatusMessage('Microphone access requires HTTPS on mobile browsers. Please open NavAI over HTTPS or type your response below.');
        return;
      }
      if (!navigator?.mediaDevices?.getUserMedia) {
        setSessionState('waiting_for_candidate');
        setStatusMessage('Microphone is unavailable in this browser. You can type your response below.');
        return;
      }

      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
      setLiveVolume(0);
      setStatusMessage('');
      setWordCountWarning(null);
      lastCandidateActivityRef.current = Date.now();
      if (presenceCheckActive) handleDismissPresenceCheck();

      // Acquire mic stream FIRST inside the user tap gesture (before AudioContext)
      // so mobile browsers (Android Chrome / iOS Safari) always preserve transient activation.
      let stream = audioStreamRef.current;
      const hasLiveTrack = stream?.getAudioTracks?.().some((t) => t.readyState === 'live');
      if (!hasLiveTrack) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
              channelCount: 1,
              sampleRate: { ideal: 16000 },
            },
          });
        } catch (constraintErr) {
          if (
            constraintErr?.name !== 'NotAllowedError' &&
            constraintErr?.name !== 'PermissionDeniedError' &&
            constraintErr?.name !== 'NotFoundError' &&
            constraintErr?.name !== 'SecurityError'
          ) {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          } else {
            throw constraintErr;
          }
        }
        audioStreamRef.current = stream;
      }
      stream.getAudioTracks().forEach((t) => {
        t.enabled = true;
      });

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      let audioCtx = null;
      if (AudioCtx) {
        try {
          audioCtx = new AudioCtx();
          if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
          }
          audioContextRef.current = audioCtx;
        } catch {
          audioCtx = null;
        }
      }

      const msSinceTts = Date.now() - lastTtsEndedAtRef.current;
      if (lastTtsEndedAtRef.current > 0 && msSinceTts < 300) {
        await new Promise((r) => setTimeout(r, 300 - msSinceTts));
      }

      peakVolumeRef.current = 0;
      audioCtxRunningRef.current = false;
      if (audioCtx) {
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume().catch(() => {});
        }
        if (audioCtx.state === 'running') {
          audioCtxRunningRef.current = true;
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          const source = audioCtx.createMediaStreamSource(stream);
          source.connect(analyser);

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const trackVolume = () => {
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
            const avg = sum / dataArray.length;
            const vol = Math.min(100, Math.round((avg / 128) * 100));
            if (vol > peakVolumeRef.current) peakVolumeRef.current = vol;
            setLiveVolume(vol);
            animFrameRef.current = requestAnimationFrame(trackVolume);
          };
          trackVolume();
        }
      }

      const preferredMime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(
        (m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported?.(m)
      );
      const mediaRecorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      recordingStartTimeRef.current = Date.now();

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const mime = mediaRecorder.mimeType || preferredMime || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: mime });
        const durationMs = Date.now() - recordingStartTimeRef.current;
        if (animFrameRef.current) {
          cancelAnimationFrame(animFrameRef.current);
          animFrameRef.current = null;
        }
        try {
          audioContextRef.current?.close?.();
        } catch {}
        audioContextRef.current = null;
        audioStreamRef.current?.getAudioTracks().forEach((t) => {
          t.enabled = false;
        });
        setLiveVolume(0);
        handleAudioSubmission(audioBlob, {
          durationMs,
          mimeType: mime,
          peakVolume: peakVolumeRef.current,
        });
      };

      mediaRecorder.start();
      setSessionState('listening');

      // Enforce 2-minute per-answer recording limit
      clearAnswerLimitTimer();
      const maxAnswerSeconds = INTERVIEW_RULES.MAX_ANSWER_SECONDS || 120;
      const answerDeadline = Date.now() + maxAnswerSeconds * 1000;
      setRecordingSecondsRemaining(maxAnswerSeconds);
      answerLimitTimerRef.current = setInterval(() => {
        const secsLeft = Math.max(0, Math.ceil((answerDeadline - Date.now()) / 1000));
        setRecordingSecondsRemaining(secsLeft);
        if (secsLeft <= 0) {
          clearAnswerLimitTimer();
          if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            setStatusMessage('2-minute answer limit reached. Submitting your response...');
            turnPerfRef.current = { t0: performance.now() };
            setSessionState('processing_answer');
            mediaRecorderRef.current.stop();
          }
        }
      }, 250);
    } catch (err) {
      console.error('[AIInterviewSession] Microphone capture error:', err);
      setSessionState('waiting_for_candidate');
      lastCandidateActivityRef.current = Date.now();
      if (
        err?.name === 'NotAllowedError' ||
        err?.name === 'PermissionDeniedError' ||
        err?.name === 'SecurityError'
      ) {
        let actualMicState = null;
        if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
          try {
            const st = await navigator.permissions.query({ name: 'microphone' });
            actualMicState = st?.state || null;
          } catch {}
        }
        const isInAppWebView =
          typeof navigator !== 'undefined' &&
          /FBAN|FBAV|Instagram|Line|WhatsApp|Snapchat|Twitter|LinkedInApp|; wv\)/i.test(navigator.userAgent || '');
        if (actualMicState === 'prompt') {
          setStatusMessage('Mic permission was not allowed yet. Tap Speak Answer and choose Allow.');
        } else if (isInAppWebView) {
          setStatusMessage('In-app browsers block mic access. Tap Open in Chrome, or type your answer.');
        } else {
          setStatusMessage('Mic blocked by browser settings. Tap the lock/tune icon in your address bar → Allow Microphone, or open in Chrome.');
        }
      } else if (err?.name === 'NotReadableError' || err?.name === 'TrackStartError') {
        setStatusMessage('Microphone is busy in another app. Close it and tap Speak Answer again.');
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setStatusMessage('No microphone detected on this device. You can type your response below.');
      } else {
        setStatusMessage('Microphone is unavailable right now. You can type your response below.');
      }
    }
  };

  const stopRecording = () => {
    clearAnswerLimitTimer();
    if (mediaRecorderRef.current && sessionState === 'listening') {
      turnPerfRef.current = { t0: performance.now() };
      lastCandidateActivityRef.current = Date.now();
      setSessionState('processing_answer');
      setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      }, 300);
    }
  };

  const toggleRecording = () => {
    if (sessionState === 'listening') {
      stopRecording();
    } else if (sessionState === 'waiting_for_candidate') {
      if (micMuted) {
        setMicMuted(false);
        startRecording(true);
      } else {
        startRecording(false);
      }
    }
  };

  /** Process candidate voice answer blob */
  const handleAudioSubmission = async (blob, meta = {}) => {
    if (isSubmittingTurnRef.current) return;

    lastCandidateActivityRef.current = Date.now();
    if (presenceTimerRef.current) {
      clearInterval(presenceTimerRef.current);
      presenceTimerRef.current = null;
    }
    setPresenceCheckActive(false);

    const { durationMs = 0, mimeType = blob?.type || 'audio/webm', peakVolume = 100 } = meta;
    if (durationMs > 0 && durationMs < 700) {
      setSessionState('waiting_for_candidate');
      lastCandidateActivityRef.current = Date.now();
      setStatusMessage("I didn't catch that — recording was too short. Please try again.");
      return;
    }
    if (audioCtxRunningRef.current && peakVolume < 4) {
      setSessionState('waiting_for_candidate');
      lastCandidateActivityRef.current = Date.now();
      setStatusMessage("I didn't catch that — mic sounded silent. Please check your mic and try again.");
      return;
    }

    setSessionState('processing_answer');
    setStatusMessage('Transcribing speech...');

    const perf = turnPerfRef.current || { t0: performance.now() };
    turnPerfRef.current = perf;
    perf.t1 = performance.now();

    const candidateName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || '';
    const resumeTerms = [
      ...(resumeAnalysis?.technicalSkills || []),
      ...(resumeAnalysis?.frameworks || []),
      ...(resumeAnalysis?.programmingLanguages || []),
    ].slice(0, 18);
    const sttPrompt = `Mock job interview. Interviewer: ${interviewerDisplayName}.${
      candidateName ? ` Candidate: ${candidateName}.` : ''
    }${resumeTerms.length ? ` Terms: ${resumeTerms.join(', ')}.` : ''}`;

    try {
      let userTranscript = '';
      let sttProvider = 'groq:whisper-large-v3';
      let noSpeechProb = 0;
      let avgLogprob = 0;
      try {
        const res = await transcribeAudioWithGroq(blob, { prompt: sttPrompt });
        userTranscript = typeof res === 'string' ? res : res.text;
        noSpeechProb = res?.noSpeechProb || 0;
        avgLogprob = res?.avgLogprob || 0;
      } catch (whisperErr) {
        console.warn('[AIInterviewSession] whisper-large-v3 failed, retrying turbo:', whisperErr?.message);
        try {
          const turboRes = await transcribeAudioWithGroq(blob, {
            prompt: sttPrompt,
            model: 'whisper-large-v3-turbo',
          });
          userTranscript = typeof turboRes === 'string' ? turboRes : turboRes.text;
          noSpeechProb = turboRes?.noSpeechProb || 0;
          avgLogprob = turboRes?.avgLogprob || 0;
          sttProvider = 'groq:whisper-large-v3-turbo';
        } catch (turboErr) {
          console.warn('[AIInterviewSession] Groq turbo failed, using Gemini fallback:', turboErr?.message);
          setStatusMessage('Primary speech engine busy. Transcribing with backup engine...');
          try {
            userTranscript = await transcribeAudioWithGemini(blob);
            sttProvider = 'gemini';
          } catch (geminiSttErr) {
            console.warn('[AIInterviewSession] Both STT providers failed:', geminiSttErr?.message);
            setSessionState('waiting_for_candidate');
            lastCandidateActivityRef.current = Date.now();
            setStatusMessage('Transcription was temporarily interrupted. Please type your response below to continue.');
            return;
          }
        }
      }
      perf.t2 = performance.now();

      const cleanedTranscript = (userTranscript || '').trim();
      const isHallucination =
        noSpeechProb > 0.65 ||
        avgLogprob < -1.2 ||
        /^(thank you|thanks for watching|you|bye|subtitles by.*)$/i.test(cleanedTranscript.replace(/[.!?]+$/, ''));

      console.info('[STT Debug]', {
        sttProvider,
        blobType: blob?.type,
        mimeType,
        blobSize: blob?.size,
        durationMs,
        peakVolume,
        noSpeechProb: Number(noSpeechProb.toFixed(3)),
        avgLogprob: Number(avgLogprob.toFixed(3)),
        rawTranscript: cleanedTranscript,
      });

      // Empty / silent / hallucinated transcript: do NOT burn an interview turn
      if (!cleanedTranscript || cleanedTranscript.length < 3 || isHallucination) {
        setSessionState('waiting_for_candidate');
        lastCandidateActivityRef.current = Date.now();
        setStatusMessage("I didn't catch that, could you repeat? (Or type your answer below.)");
        return;
      }

      await submitCandidateAnswer(cleanedTranscript);
    } catch (err) {
      console.error('[AIInterviewSession] Audio processing error:', err);
      setSessionState('waiting_for_candidate');
      lastCandidateActivityRef.current = Date.now();
      setStatusMessage('Failed to transcribe audio. You can type your response instead.');
    }
  };

  /** Process candidate typed text answer */
  const handleTextSend = async () => {
    if (
      !transcript.trim() ||
      sessionState === 'processing_answer' ||
      sessionState === 'interviewer_speaking' ||
      sessionState === 'concluding' ||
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
    if (
      presenceCheckActive &&
      /^(yes|yeah|yep|yup|i'?m here|im here|here|ready|yes i am ready|yes i'm ready|continue|proceed|let'?s continue|go ahead)[.!\s]*$/i.test(
        textToSend
      )
    ) {
      handleDismissPresenceCheck(false);
      updateMessages((prev) => [...prev, { role: 'user', content: textToSend }]);
      const lastQuestionMsg = [...messagesRef.current]
        .reverse()
        .find((m) => m.role === 'ai' && !m.isPresenceCheck && !m.isSystemAlert);
      streamSpokenMessage({
        text: lastQuestionMsg?.content
          ? `Great, let's proceed! ${lastQuestionMsg.content}`
          : "Great, let's proceed! Please go ahead with your answer.",
        metadata: {
          role: 'ai',
          responseType: 'primary_question',
          topicOrSkill: lastQuestionMsg?.topicOrSkill || 'Introduction',
        },
        onComplete: () => {
          setSessionState('waiting_for_candidate');
          setConversationState('completed');
          lastCandidateActivityRef.current = Date.now();
        },
      });
      return;
    }
    await submitCandidateAnswer(textToSend);
  };

  // ---------------------------------------------------------------------------
  // Core turn: judge -> policy -> streamed spoken reply
  // ---------------------------------------------------------------------------
  const submitCandidateAnswer = async (answerText) => {
    if (
      isSubmittingTurnRef.current ||
      isConcludingRef.current ||
      hasConcludedRef.current ||
      sessionState === 'concluding'
    ) {
      return;
    }
    isSubmittingTurnRef.current = true;
    const currentTurnReqId = ++turnRequestIdRef.current;

    lastCandidateActivityRef.current = Date.now();
    if (presenceTimerRef.current) {
      clearInterval(presenceTimerRef.current);
      presenceTimerRef.current = null;
    }
    setPresenceCheckActive(false);

    setSessionState('processing_answer');
    setConversationState('thinking');
    setTextState('pending');
    setTtsState('idle');
    setAudioPlaybackState('idle');
    setStatusMessage(`${interviewerDisplayName} is thinking...`);

    // Bound very long answers
    const rawWordCount = countWords(answerText);
    let boundedAnswer = answerText;
    if (rawWordCount > INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS) {
      const boundRes = boundWords(answerText, INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS);
      boundedAnswer = boundRes.text;
      setWordCountWarning(
        `Note: Your answer contained ${rawWordCount} words. In accordance with the ${INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS}-word limit, the core points were used for evaluation.`
      );
    } else {
      setWordCountWarning(null);
    }

    // History BEFORE this answer (the engine needs the question that was asked)
    const historyBefore = messagesRef.current;

    // Optimistically show the candidate's message (original, unbounded text)
    const updatedMessages = updateMessages((prev) => [...prev, { role: 'user', content: answerText }]);

    if (activeAudioQueueRef.current) {
      try {
        activeAudioQueueRef.current.cancel();
      } catch {}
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
    let isAudioQueueDone = false;
    let finalTurnResult = null;
    pendingActionRef.current = 'next_question';
    pendingTopicRef.current = '';
    const aiMessageIndex = updatedMessages.length;

    const buildAiMessage = (content, isStreaming) => {
      const action = pendingActionRef.current;
      const liveTopic = pendingTopicRef.current;
      const sess = sessionRef.current;
      return {
        role: 'ai',
        content,
        responseType: action === 'next_question' ? 'primary_question' : action,
        topicOrSkill:
          liveTopic ||
          sess?.planned_questions?.[sess?.current_primary_index]?.topicOrSkill ||
          (interviewType === 'Behavioral' ? 'Behavioral Competency' : 'Interview Progress'),
        isFollowUp: action === 'follow_up',
        isWarning: action === 'warn',
        isStreaming,
      };
    };

    // Fires once text + audio are both finished and the final decision is known
    const checkTurnFullCompletion = () => {
      if (currentTurnReqId !== turnRequestIdRef.current) return;
      const audioFinished = isAudioQueueDone || isAudioMuted;
      if (!(audioFinished && finalTurnResult)) return;

      const { decision, isInterviewComplete } = finalTurnResult;
      const isClose = isInterviewComplete || decision.action === 'CLOSE' || decision.isTerminal;
      isSubmittingTurnRef.current = false;
      if (isClose) {
        handleConcludeSession(messagesRef.current, decision.terminalReason || 'NORMAL_COMPLETION');
      } else {
        lastCandidateActivityRef.current = Date.now();
        setSessionState('waiting_for_candidate');
        setConversationState('completed');
        setActiveSpeakingMessageIndex(null);
      }
    };

    const audioQueue = createStreamingAudioQueue({
      responseId: `turn_${currentTurnReqId}`,
      voiceType: selectedVoiceType,
      volume: 1.0,
      isMuted: isAudioMuted,
      interSentenceGapMs: 0,
      onUsage: (u) => {
        ttsUsageRef.current.requests += u.requests || 0;
        ttsUsageRef.current.chars += u.chars || 0;
        ttsUsageRef.current.audioDurationMs += u.audioDurationMs || 0;
      },
      onPlaybackStart: () => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
        if (turnPerfRef.current && !turnPerfRef.current.t9) {
          const p = turnPerfRef.current;
          p.t9 = performance.now();
          const rel = (k) => (p[k] ? `${Math.round(p[k] - p.t0)} ms` : 'n/a');
          console.info('[Turn Latency]', {
            timeToFirstToken: rel('t6'),
            timeToFirstSentence: rel('t7'),
            timeToFirstAudio: rel('t9'),
            sttDuration: p.t2 && p.t1 ? `${Math.round(p.t2 - p.t1)} ms` : 'n/a',
          });
        }
        setAudioPlaybackState('playing');
        setSessionState('interviewer_speaking');
        setActiveSpeakingMessageIndex(aiMessageIndex);
        setStatusMessage('');
      },
      onSentenceProgress: ({ accumulatedVisibleText }) => {
        if (currentTurnReqId !== turnRequestIdRef.current) return;
        if (!accumulatedVisibleText || isAudioMuted) return;

        // Reveal text strictly in step with audio playback (word timestamps or audio duration)
        if (!hasCreatedAiMessage) {
          hasCreatedAiMessage = true;
          setConversationState('streaming');
          setTextState('streaming');
          setSessionState('interviewer_speaking');
          setStatusMessage('');
          updateMessages((prev) => [...prev, buildAiMessage(accumulatedVisibleText, true)]);
        } else {
          updateMessages((prev) => {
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
        if (turnPerfRef.current) {
          const p = turnPerfRef.current;
          const totalMs = Math.round(performance.now() - p.t0);
          console.info('[Turn Completed]', {
            totalTurnTime: `${totalMs} ms`,
            timeToFirstToken: p.t6 ? `${Math.round(p.t6 - p.t0)} ms` : 'n/a',
            timeToFirstAudio: p.t9 ? `${Math.round(p.t9 - p.t0)} ms` : 'n/a',
            ttsUsage: { ...ttsUsageRef.current },
          });
        }
        setAudioPlaybackState('completed');
        setTextState('completed');
        setActiveSpeakingMessageIndex(null);

        const contentToDisplay = activeDecisionRef.current?.spoken_response || accumulatedAiText || fullText;
        if (!hasCreatedAiMessage && contentToDisplay) {
          hasCreatedAiMessage = true;
          updateMessages((prev) => [...prev, buildAiMessage(contentToDisplay, false)]);
        } else {
          updateMessages((prev) => {
            const copy = [...prev];
            const lastIdx = copy.length - 1;
            if (lastIdx >= 0 && copy[lastIdx]?.role === 'ai') {
              copy[lastIdx] = {
                ...copy[lastIdx],
                content: contentToDisplay || copy[lastIdx].content,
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
        // If TTS fails, fall back immediately to showing the streamed text
        if (accumulatedAiText) {
          if (!hasCreatedAiMessage) {
            hasCreatedAiMessage = true;
            updateMessages((prev) => [...prev, buildAiMessage(accumulatedAiText, true)]);
          } else {
            updateMessages((prev) => {
              const copy = [...prev];
              const lastIdx = copy.length - 1;
              if (lastIdx >= 0 && copy[lastIdx]?.role === 'ai') {
                copy[lastIdx] = { ...copy[lastIdx], content: accumulatedAiText, isStreaming: false };
              }
              return copy;
            });
          }
        }
      },
      onAutoplayBlocked: () => {
        if (isAudioMuted || typeof window === 'undefined') return;
        setStatusMessage(`Tap anywhere or click Replay to hear ${interviewerDisplayName}'s voice.`);
        const unlockAndReplay = () => {
          unlockInterviewAudio();
          window.removeEventListener('pointerdown', unlockAndReplay, true);
          window.removeEventListener('keydown', unlockAndReplay, true);
          setStatusMessage('');
          const latest = [...messagesRef.current].reverse().find((m) => m.role === 'ai');
          if (latest?.content && !isAudioMuted && !isConcludingRef.current) {
            speakResponse(latest.content, null, messagesRef.current.lastIndexOf(latest));
          }
        };
        window.addEventListener('pointerdown', unlockAndReplay, { once: true, capture: true });
        window.addEventListener('keydown', unlockAndReplay, { once: true, capture: true });
      },
    });

    activeAudioQueueRef.current = audioQueue;
    activeTextStreamerRef.current = audioQueue;

    const turnHardTimeout = setTimeout(() => {
      if (currentTurnReqId === turnRequestIdRef.current) {
        try {
          turnAbortController.abort();
        } catch {}
        setConversationState('idle');
        setSessionState('waiting_for_candidate');
        isSubmittingTurnRef.current = false;
        setTurnErrorState({
          message: 'Response timed out after 20s. Please retry sending your answer.',
          retryText: boundedAnswer,
        });
      }
    }, 20_000);

    try {
      setTurnErrorState(null);
      // Reuse the same turnId if the candidate is retrying the same answer (prevents double counting)
      const turnId =
        lastTurnIdRef.current.text === boundedAnswer && lastTurnIdRef.current.turnId
          ? lastTurnIdRef.current.turnId
          : `turn_${sessionRef.current?.id || 'local'}_${sessionRef.current?.current_question_number || 1}_${Date.now()}`;
      lastTurnIdRef.current = { text: boundedAnswer, turnId };

      if (!turnPerfRef.current) {
        turnPerfRef.current = { t0: performance.now() };
      }

      const turnResult = await runInterviewTurn({
        session: { ...sessionRef.current, _pendingTurnId: turnId },
        answer: boundedAnswer,
        history: historyBefore,
        llm: llmRef.current,
        persona: { name: interviewerDisplayName },
        resumeText: resumeContext,
        elapsedSeconds: Math.floor((Date.now() - sessionStartTimeRef.current) / 1000),
        signal: turnAbortController.signal,
        onPerfMark: (mark) => {
          if (turnPerfRef.current && !turnPerfRef.current[mark]) {
            turnPerfRef.current[mark] = performance.now();
          }
        },
        onDecision: (plan) => {
          if (currentTurnReqId !== turnRequestIdRef.current) return;
          pendingActionRef.current = plan.action === 'end' ? 'close' : plan.action;
          if (plan.nextTopic) {
            pendingTopicRef.current = plan.nextTopic;
          }
        },
        onToken: (token) => {
          if (currentTurnReqId !== turnRequestIdRef.current) return;
          accumulatedAiText += token;
          // When voice is OFF (muted), stream text immediately alone.
          // When voice is ON, hold text reveal for onSentenceProgress so text & audio stay in step!
          if (!isAudioMuted) return;

          if (!hasCreatedAiMessage) {
            hasCreatedAiMessage = true;
            setConversationState('streaming');
            setTextState('streaming');
            setStatusMessage('');
            updateMessages((prev) => [...prev, buildAiMessage(accumulatedAiText, true)]);
          } else {
            updateMessages((prev) => {
              const copy = [...prev];
              const lastIdx = copy.length - 1;
              if (lastIdx >= 0 && copy[lastIdx]?.role === 'ai') {
                copy[lastIdx] = { ...copy[lastIdx], content: accumulatedAiText, isStreaming: true };
              }
              return copy;
            });
          }
        },
        onSentence: (sentenceItem) => {
          if (currentTurnReqId !== turnRequestIdRef.current) return;
          if (isAudioMuted) return;
          setTtsState('generating');
          audioQueue.enqueueSentence(sentenceItem);
        },
      });

      if (currentTurnReqId !== turnRequestIdRef.current) {
        console.warn('[AIInterviewSession] Dropping stale turn for reqId:', currentTurnReqId);
        return;
      }

      const { session: nextSession, decision } = turnResult;
      finalTurnResult = turnResult;
      activeDecisionRef.current = decision;

      const finalSpokenText = decision?.spoken_response || accumulatedAiText;
      if (isAudioMuted && finalSpokenText) {
        setTextState('completed');
        setStatusMessage('');
        if (!hasCreatedAiMessage) {
          hasCreatedAiMessage = true;
          updateMessages((prev) => [...prev, buildAiMessage(finalSpokenText, false)]);
        } else {
          updateMessages((prev) => {
            const copy = [...prev];
            const lastIdx = copy.length - 1;
            if (lastIdx >= 0 && copy[lastIdx]?.role === 'ai') {
              copy[lastIdx] = { ...copy[lastIdx], content: finalSpokenText, isStreaming: false };
            }
            return copy;
          });
        }
      }
      setTtsState('completed');

      setSession(nextSession);
      sessionRef.current = nextSession;

      // The audio queue may have finished before the engine returned (very short replies)
      audioQueue.markStreamComplete();
      if (isAudioQueueDone) {
        checkTurnFullCompletion();
      } else if (
        turnResult?.isInterviewComplete ||
        decision?.action === 'CLOSE' ||
        decision?.isTerminal
      ) {
        // Hard safety net: never leave the interview open after a terminal/closing decision
        // even if mobile audio playback is blocked or onend never fires.
        setTimeout(() => {
          if (!hasConcludedRef.current && !isConcludingRef.current) {
            isAudioQueueDone = true;
            checkTurnFullCompletion();
          }
        }, 8000);
      }
    } catch (turnErr) {
      try {
        audioQueue.cancel();
      } catch {}

      if (turnAbortController.signal.aborted) {
        console.log('[AIInterviewSession] Turn cancelled.');
        if (currentTurnReqId === turnRequestIdRef.current) {
          isSubmittingTurnRef.current = false;
          setConversationState('idle');
        }
        return;
      }

      console.error('[AIInterviewSession] Error in interview turn:', turnErr);
      isSubmittingTurnRef.current = false;
      lastCandidateActivityRef.current = Date.now();
      setTurnErrorState({
        message: 'Could not analyze that response. You can retry sending it.',
        retryText: boundedAnswer,
      });
      streamSpokenMessage({
        text: "Sorry, I lost my train of thought for a second. Could you say that again, or add a bit more detail?",
        metadata: { role: 'ai', responseType: 'clarify' },
        onComplete: () => {
          setSessionState('waiting_for_candidate');
          setConversationState('completed');
          lastCandidateActivityRef.current = Date.now();
        },
      });
    } finally {
      clearTimeout(turnHardTimeout);
      if (currentTurnReqId === turnRequestIdRef.current) {
        setConversationState((prev) => (prev === 'thinking' ? 'idle' : prev));
      }
    }
  };

  // ---------------------------------------------------------------------------
  // Conclusion
  // ---------------------------------------------------------------------------

  /**
   * Safe, idempotent initiator for session conclusion: kills timers, silences audio,
   * locks state, plays one closing line, then finalizes the report.
   */
  function initiateSessionConclusion(terminalReason = 'COMPLETED', closingNoticeText = null) {
    if (isConcludingRef.current || hasConcludedRef.current) return;
    isConcludingRef.current = true;
    console.warn('[AIInterviewSession] initiateSessionConclusion called:', {
      terminalReason,
      hasCustomNotice: Boolean(closingNoticeText),
    });
    console.trace('[AIInterviewSession] initiateSessionConclusion trace');

    if (presenceTimerRef.current) {
      clearInterval(presenceTimerRef.current);
      presenceTimerRef.current = null;
    }
    setPresenceCheckActive(false);

    stopAllAudio();

    setSessionState('concluding');
    setStatusMessage('Concluding interview session and generating report...');
    lastCandidateActivityRef.current = Date.now();

    let closingText = closingNoticeText;
    if (!closingText) {
      if (terminalReason === 'ENDED_BY_CANDIDATE_INACTIVITY') {
        closingText =
          "Since I haven't received a response after multiple check-ins, I'll end the interview here. Your feedback report will be ready shortly.";
      } else {
        closingText =
          'Thank you for your time today. We will wrap up here, and your detailed feedback report will be ready in a moment.';
      }
    }

    streamSpokenMessage({
      text: closingText,
      metadata: { role: 'ai', isSystemAlert: true, responseType: 'close' },
      onComplete: () => {
        handleConcludeSession(messagesRef.current, terminalReason);
      },
    });
  }

  /** Build a data-driven fallback report (never fabricates a flattering score) */
  const buildFallbackEvaluation = (finalMessages, terminalReason, durationMinutes) => {
    const metrics = computeDeterministicReportMetrics({
      round: interviewType,
      difficulty: sessionRef.current.current_difficulty_level || difficulty,
      durationMinutes,
      terminalReason,
      evaluationEvidence: sessionRef.current.evaluation_evidence,
      conduct: sessionRef.current.conduct,
      plannedQuestionsCount: sessionRef.current.planned_question_count || 12,
      messages: finalMessages,
    });
    return buildDeterministicFallbackReport(metrics);
  };

  /** Conclude session and generate final assessment report */
  async function handleConcludeSession(finalMessages = messagesRef.current, terminalReason = 'COMPLETED') {
    if (hasConcludedRef.current) return;
    hasConcludedRef.current = true;
    isConcludingRef.current = true;

    stopAllAudio();
    cleanupMediaStream();
    setSessionState('concluding');
    setStatusMessage('Generating your performance evaluation report...');

    // Authoritative state-machine transition.
    // New engine reasons (conduct / normal / unintelligible) map to COMPLETED;
    // the specific reason is still persisted in terminal_reason + report.
    let targetTerminalState = 'COMPLETED';
    if (terminalReason === 'ENDED_BY_CANDIDATE') {
      targetTerminalState = 'ENDED_BY_CANDIDATE';
      endSessionByCandidate({ session: sessionRef.current, reason: terminalReason });
    } else if (terminalReason === 'ENDED_BY_CANDIDATE_INACTIVITY') {
      targetTerminalState = 'ENDED_BY_CANDIDATE_INACTIVITY';
      endSessionByInactivity({ session: sessionRef.current, reason: terminalReason });
    } else if (terminalReason === 'FAILED') {
      targetTerminalState = 'FAILED';
    }

    const updatedSession = transitionSessionState(sessionRef.current, targetTerminalState, terminalReason);
    setSession(updatedSession);
    sessionRef.current = { ...sessionRef.current, ...updatedSession, conduct: sessionRef.current.conduct };

    const durationMinutes = Math.max(1, (Date.now() - sessionStartTimeRef.current) / 60000);

    if (!hasRecordedMetricsRef.current) {
      hasRecordedMetricsRef.current = true;
      try {
        careerMetricsService.recordVoiceSession(user?.id, { durationMinutes, interviewType, difficulty });
      } catch (e) {
        console.warn('[AIInterviewSession] Metrics recording failed:', e?.message);
      }
    }

    const finish = (evaluation) => {
      if (onCompleteWithEvaluation) {
        onCompleteWithEvaluation(evaluation);
      } else if (onEndInterview) {
        onEndInterview();
      }
    };

    try {
      const evaluation = await generateDiagnosticReport({
        round: interviewType,
        difficulty: sessionRef.current.current_difficulty_level || difficulty,
        targetRole: sessionRef.current.target_role || resumeAnalysis?.targetRole || '',
        messages: finalMessages,
        resumeSnippet: resumeContext,
        durationMinutes,
        terminalReason,
        evaluationEvidence: sessionRef.current.evaluation_evidence,
        conduct: sessionRef.current.conduct,
        plannedQuestionsCount: Math.max(
          (sessionRef.current.evaluation_evidence || []).length,
          1
        ),
        llm: llmRef.current,
        useLlmNarrative: true,
      });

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
          console.warn('[AIInterviewSession] Failed to persist final assessment to DB:', dbErr?.message);
        }
      }

      finish(evaluation);
    } catch (evalErr) {
      console.error('[AIInterviewSession] Evaluation generation error, using data-driven fallback:', evalErr);
      finish(buildFallbackEvaluation(finalMessages, terminalReason, durationMinutes));
    }
  }

  // ---------------------------------------------------------------------------
  // Derived display values + handlers
  // ---------------------------------------------------------------------------
  const primaryIndex = session.current_primary_index || 0;
  const questionNumber = Math.max(1, Math.min(8, session.current_question_number || primaryIndex + 1));
  const primaryTotal = 8;

  const latestAiMessage = [...messages].reverse().find((m) => m.role === 'ai');
  const currentQuestionText =
    session.currentQuestion?.text ||
    latestAiMessage?.content ||
    session.planned_questions?.[primaryIndex]?.questionText ||
    '';
  const currentTopicOrSkill =
    session.currentQuestion?.topicOrSkill ||
    latestAiMessage?.topicOrSkill ||
    session.planned_questions?.[primaryIndex]?.topicOrSkill ||
    '';

  const handleToggleCamera = () => setCameraEnabled((prev) => !prev);

  const handleToggleMic = () => {
    setMicMuted((prev) => {
      const next = !prev;
      if (next) {
        if (sessionState === 'listening') cancelRecording();
        if (audioStreamRef.current) {
          audioStreamRef.current.getAudioTracks().forEach((track) => {
            track.enabled = false;
          });
        }
        cleanupMediaStream();
        setLiveVolume(0);
        setStatusMessage('Microphone muted.');
      } else {
        setStatusMessage('Microphone unmuted.');
      }
      return next;
    });
  };

  const handleReplayCurrentQuestion = () => {
    unlockInterviewAudio();
    if (latestAiMessage?.content) {
      const idx = messages.lastIndexOf(latestAiMessage);
      speakResponse(latestAiMessage.content, null, idx);
    }
  };

  const handleToggleAudioMute = () => {
    unlockInterviewAudio();
    if (!isAudioMuted) {
      if (activeAudioQueueRef.current) activeAudioQueueRef.current.setMuted(true);
      stopAllAudio();
      setSessionState('waiting_for_candidate');
      setIsAudioMuted(true);
    } else {
      setIsAudioMuted(false);
      if (activeAudioQueueRef.current) activeAudioQueueRef.current.setMuted(false);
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

  const isConcludingNow =
    sessionState === 'concluding' || hasConcludedRef.current || isConcludingRef.current;

  return (
    <div className="relative flex flex-col h-full w-full bg-[#F7F9FC] dark:bg-[#050505] text-[#172B2A] dark:text-[#F5F3F0] font-['Inter',sans-serif] overflow-hidden select-none">
      {/* 1. Top Navigation Bar */}
      <InterviewHeader
        interviewType={interviewType}
        interviewerName={interviewerDisplayName}
        interviewerTitle="Technical Interviewer"
        elapsedSeconds={elapsedSeconds}
        currentPhase={session?.current_phase || 'INTRODUCTION'}
        recordingSecondsRemaining={sessionState === 'listening' ? recordingSecondsRemaining : null}
        onConcludeInterview={handleCandidateConcludeInterview}
        isConcluding={isConcludingNow}
        onNavigateToPricing={onNavigateToPricing}
      />

      {/* Presence check banner */}
      {presenceCheckActive && (
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-amber-50 dark:bg-[#2A1E14] border-b border-amber-200 dark:border-[#FF9B32]/30 text-xs text-amber-900 dark:text-[#FFD078] flex-shrink-0">
          <span>
            Are you still there? The interview will end in <strong>{presenceSecondsRemaining}s</strong> without a response.
          </span>
          <button
            type="button"
            onClick={() => handleDismissPresenceCheck(true)}
            className="px-3 py-1 rounded-full bg-[#176B55] dark:bg-[#FF7028] text-white font-semibold cursor-pointer"
          >
            I'm here
          </button>
        </div>
      )}

      {import.meta.env?.DEV && missingGatewayRoutes.length > 0 && (
        <div
          role="alert"
          className="px-4 py-2 text-xs font-medium bg-red-50 text-red-800 border-b border-red-200 dark:bg-red-950/60 dark:text-red-200 dark:border-red-800/60 flex-shrink-0"
        >
          AI gateway route missing: {missingGatewayRoutes.join(', ')}
        </div>
      )}

      {turnErrorState && (
        <div
          role="alert"
          className="px-4 py-1.5 text-xs font-medium bg-red-50 text-red-800 border-b border-red-200 dark:bg-red-950/60 dark:text-red-200 dark:border-red-800/60 flex items-center justify-between gap-2 flex-shrink-0"
        >
          <span>{turnErrorState.message}</span>
          <button
            type="button"
            onClick={() => {
              const text = turnErrorState.retryText;
              setTurnErrorState(null);
              if (text && typeof handleSubmitAnswer === 'function') {
                handleSubmitAnswer(text);
              }
            }}
            className="px-2.5 py-1 rounded bg-red-700 text-white hover:bg-red-800 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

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

      {/* 2. Main Layout */}
      <div
        ref={splitLayoutContainerRef}
        className="flex-1 min-h-0 flex flex-col lg:flex-row w-full overflow-hidden p-2.5 sm:p-4 gap-1.5 sm:gap-2 relative"
      >
        {/* Left Section */}
        <div
          style={isDesktop ? { width: `calc(${leftWidthPercent}% - 8px)` } : undefined}
          className={`flex-col gap-3 sm:gap-4 h-full min-h-0 flex-shrink-0 ${
            mobileTab === 'video' ? 'flex w-full' : 'hidden lg:flex'
          }`}
        >
          <div className="h-1/2 min-h-0">
            <AIInterviewerPanel
              interviewerName={interviewerDisplayName}
              interviewerTitle="Technical Interviewer"
              avatarUrl={interviewerAvatarUrl}
              sessionState={sessionState}
              currentQuestionText={currentQuestionText}
              currentTopicOrSkill={currentTopicOrSkill}
              isAudioMuted={isAudioMuted}
              onToggleAudioMute={handleToggleAudioMute}
              isPlayingVoice={activeSpeakingMessageIndex !== null}
            />
          </div>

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

        {/* Right Section */}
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

        {isDraggingSplit && <div className="fixed inset-0 z-50 cursor-col-resize select-none bg-transparent" />}
      </div>

      {/* Mobile status banner (visible on Video Feeds tab when mic/STT feedback occurs) */}
      {mobileTab === 'video' && statusMessage && (
        <div className="lg:hidden px-3 py-2 bg-amber-50 dark:bg-[#231912] border-t border-amber-200 dark:border-[#FF9B32]/30 flex items-center justify-between gap-2 text-xs text-amber-900 dark:text-[#FFD078] flex-shrink-0">
          <span className="flex-1 leading-snug">{statusMessage}</span>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/open in chrome|blocked|in-app/i.test(statusMessage) &&
              typeof navigator !== 'undefined' &&
              /Android/i.test(navigator.userAgent || '') && (
                <a
                  href={`intent://${window.location.host}${window.location.pathname}${window.location.search}${window.location.hash}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(window.location.href)};end`}
                  className="px-2.5 py-1 rounded-lg bg-amber-900/15 dark:bg-white/15 text-amber-950 dark:text-white font-semibold text-[11px] cursor-pointer whitespace-nowrap"
                >
                  Chrome
                </a>
              )}
            {/type|denied|unavailable|interrupted|blocked/i.test(statusMessage) && (
              <button
                type="button"
                onClick={() => {
                  setStatusMessage('');
                  setMobileTab('chat');
                }}
                className="px-2.5 py-1 rounded-lg bg-[#176B55] dark:bg-[#FF7028] text-white font-semibold text-[11px] cursor-pointer"
              >
                Type Answer
              </button>
            )}
            <button
              type="button"
              onClick={() => setStatusMessage('')}
              aria-label="Dismiss status message"
              className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Mobile sticky controls (shown on Video Feeds tab; Chat tab has its own composer) */}
      <div
        className={`${
          mobileTab === 'video' ? 'flex lg:hidden' : 'hidden'
        } p-2.5 bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border-t border-[#E4EAE8] dark:border-white/10 items-center justify-between gap-2 z-30 flex-shrink-0`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {sessionState === 'listening' ? (
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-rose-500 text-white text-[11px] font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              <span>Listening</span>
              <div className="flex items-end gap-0.5 h-3 ml-0.5">
                {[0.25, 0.5, 0.8, 0.5, 0.3].map((scale, i) => (
                  <span
                    key={i}
                    className="w-0.5 rounded-full bg-white transition-all duration-100"
                    style={{ height: `${Math.max(25, Math.min(100, Math.round(liveVolume * scale + 25)))}%` }}
                  />
                ))}
              </div>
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
            <span className="text-xs font-medium text-[#667784] dark:text-[#8E9B91] truncate">
              Your turn to answer
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {sessionState === 'listening' ? (
            <button
              type="button"
              onClick={cancelRecording}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#F7F9FC] dark:bg-[#1A1A1A] text-[#667784] dark:text-[#8E9B91] border border-[#E4EAE8] dark:border-white/10 touch-target cursor-pointer"
              title="Cancel recording"
            >
              Cancel
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMobileTab('chat')}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#F7F9FC] dark:bg-[#1A1A1A] text-[#172B2A] dark:text-[#F5F3F0] border border-[#E4EAE8] dark:border-white/10 touch-target flex items-center gap-1.5 cursor-pointer"
              title="Type your answer in chat"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <span>Type</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleRecording}
            disabled={
              sessionState === 'interviewer_speaking' ||
              sessionState === 'processing_answer' ||
              sessionState === 'concluding'
            }
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all touch-target flex items-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer ${
              sessionState === 'listening'
                ? 'bg-rose-600 text-white animate-pulse hover:bg-rose-700'
                : 'bg-[#176B55] dark:bg-[#FF7028] text-white hover:opacity-90'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {sessionState === 'listening' ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              )}
            </svg>
            <span>{sessionState === 'listening' ? 'Stop & Submit' : 'Speak Answer'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIInterviewSession;
