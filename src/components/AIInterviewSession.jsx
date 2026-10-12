import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { transcribeAudioWithGroq } from '../utils/groqService';
import { transcribeAudioWithGemini } from '../utils/geminiService';
import {
  generateInterviewTurn,
  generateInterviewEvaluation,
} from '../utils/interviewQuestionEngine';
import {
  speakInterviewUtterance,
  stopInterviewSpeech,
  getActiveInterviewVoiceInfo,
  preloadInterviewVoices,
} from '../utils/interviewVoiceSynthesis';
import { useAuth } from '../contexts/AuthContext';
import { careerMetricsService } from '../services/careerMetricsService';

const AIInterviewSession = ({
  interviewData,
  onEndInterview,
  onCompleteWithEvaluation,
}) => {
  const { user } = useAuth();
  const sessionStartTimeRef = useRef(Date.now());
  const hasRecordedMetricsRef = useRef(false);

  const selectedVoiceType = interviewData.voiceType || 'uk';
  const interviewType = interviewData.interviewType || 'Technical';
  const difficulty = interviewData.difficulty || 'Medium';
  const resumeContext = interviewData.resumeContext || '';
  const initialMessages = interviewData.messages || [];

  const [messages, setMessages] = useState(initialMessages);
  const [questionCount, setQuestionCount] = useState(1);
  const targetQuestions = 5;

  // Session State Machine: 'interviewer_speaking' | 'waiting_for_candidate' | 'listening' | 'processing_answer' | 'concluding' | 'error'
  const [sessionState, setSessionState] = useState('interviewer_speaking');
  const [isAudioMuted, setIsAudioMuted] = useState(interviewData.voiceSupport === false);
  const [transcript, setTranscript] = useState('');
  const [voiceInfo, setVoiceInfo] = useState({ displayName: '', isFallback: false, fallbackReason: null });
  const [liveVolume, setLiveVolume] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [activeSpeakingMessageIndex, setActiveSpeakingMessageIndex] = useState(null);

  const messagesEndRef = useRef(null);
  const hasSpokenInitialRef = useRef(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioStreamRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const audioContextRef = useRef(null);
  const animFrameRef = useRef(null);
  const safetyTimeoutRef = useRef(null);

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

  // Load and verify voice status with early preloading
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
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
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
   * Ensures interviewer finishes speaking BEFORE microphone can be enabled,
   * while maintaining a safety timeout so candidate input is never permanently locked.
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

    // Safety timeout: prevents UI from locking even if the browser speech engine stalls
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
        console.warn('Speech synthesis error, defaulting to candidate turn:', err);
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

    // Give audio and voices 250ms to settle then start speaking opening question automatically
    const timer = setTimeout(startInitialSpeech, 250);

    return () => {
      isSubscribed = false;
      clearTimeout(timer);
    };
  }, [messages]);

  /**
   * Start microphone audio capture
   */
  const startRecording = async () => {
    if (sessionState === 'interviewer_speaking' || sessionState === 'processing_answer') {
      return;
    }

    try {
      cleanupMediaStream();
      setStatusMessage('');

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
      console.error('Microphone capture error:', err);
      setSessionState('waiting_for_candidate');
      setStatusMessage('Microphone access unavailable. Please type your response below.');
    }
  };

  /**
   * Stop microphone audio capture
   */
  const stopRecording = () => {
    if (mediaRecorderRef.current && sessionState === 'listening') {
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
    setSessionState('processing_answer');
    setStatusMessage('Transcribing audio response...');

    try {
      // 1. Speech-to-Text Pipeline (Groq Whisper -> Gemini STT -> Backend)
      let userTranscript = '';
      try {
        userTranscript = await transcribeAudioWithGroq(blob);
      } catch (whisperErr) {
        console.warn('Groq Whisper failed, trying Gemini STT:', whisperErr);
        try {
          userTranscript = await transcribeAudioWithGemini(blob);
        } catch (geminiSttErr) {
          console.warn('Gemini STT failed, trying backend STT:', geminiSttErr);
          const formData = new FormData();
          formData.append('audio', blob, 'response.webm');
          formData.append('interviewId', interviewData.interviewId);

          const token = localStorage.getItem('navai_access_token');
          const res = await axios.post('http://localhost:5000/api/aiInterviews/turn', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
              'x-auth-token': token || '',
            },
          });
          userTranscript = res.data?.userTranscript || '';
        }
      }

      // Safeguard against empty or silent transcript
      if (!userTranscript || !userTranscript.trim() || userTranscript.trim().length < 3) {
        setSessionState('waiting_for_candidate');
        setStatusMessage("We couldn't hear an audible response. Please try speaking again or type your answer.");
        return;
      }

      await submitCandidateAnswer(userTranscript.trim());
    } catch (err) {
      console.error('Audio processing error:', err);
      setSessionState('waiting_for_candidate');
      setStatusMessage('Failed to transcribe audio. You can type your response instead.');
    }
  };

  /**
   * Process candidate text answer
   */
  const handleTextSend = async () => {
    if (!transcript.trim() || sessionState === 'processing_answer' || sessionState === 'interviewer_speaking') {
      return;
    }

    const textToSend = transcript.trim();
    setTranscript('');
    await submitCandidateAnswer(textToSend);
  };

  /**
   * Submit validated candidate response to Interview Engine
   */
  const submitCandidateAnswer = async (answerText) => {
    setSessionState('processing_answer');
    setStatusMessage('Interviewer is evaluating your response...');

    const updatedMessages = [...messages, { role: 'user', content: answerText }];
    setMessages(updatedMessages);

    const nextCount = questionCount + 1;
    setQuestionCount(nextCount);

    try {
      const turnResult = await generateInterviewTurn({
        round: interviewType,
        difficulty,
        voiceType: selectedVoiceType,
        resumeSnippet: resumeContext,
        messages: updatedMessages,
        userMessage: answerText,
        questionCount: nextCount,
        targetQuestions,
      });

      const nextMessages = [
        ...updatedMessages,
        {
          role: 'ai',
          content: turnResult.conversationalResponse,
          responseType: turnResult.responseType,
          topicOrSkill: turnResult.topicOrSkill,
        },
      ];
      setMessages(nextMessages);

      // If interview is marked complete by engine, speak closing remarks then transition to evaluation
      const newAiIndex = nextMessages.length - 1;
      if (turnResult.isComplete) {
        speakResponse(turnResult.conversationalResponse, () => {
          handleConcludeSession(nextMessages);
        }, newAiIndex);
      } else {
        speakResponse(turnResult.conversationalResponse, null, newAiIndex);
      }
    } catch (turnErr) {
      console.error('Error generating turn:', turnErr);
      const fallbackMsg = "All right, thank you for sharing that. Let's move on to explore another aspect of your experience.";
      const fallbackIndex = updatedMessages.length;
      setMessages((prev) => [...prev, { role: 'ai', content: fallbackMsg }]);
      speakResponse(fallbackMsg, null, fallbackIndex);
    }
  };

  /**
   * Conclude session and generate comprehensive evaluation
   */
  const handleConcludeSession = async (finalMessages = messages) => {
    stopAllAudio();
    cleanupMediaStream();
    setSessionState('concluding');
    setStatusMessage('Generating your comprehensive performance evaluation report...');

    const durationMinutes = Math.max(1, (Date.now() - sessionStartTimeRef.current) / 60000);

    // Record career metric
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
      });

      if (onCompleteWithEvaluation) {
        onCompleteWithEvaluation(evaluation);
      } else if (onEndInterview) {
        onEndInterview();
      }
    } catch (evalErr) {
      console.error('Evaluation generation error:', evalErr);
      if (onEndInterview) {
        onEndInterview();
      }
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] w-full mx-auto bg-[#FFFFFF] rounded-3xl shadow-[0_8px_30px_rgba(23,34,27,0.04)] border border-[#DDE3DD] overflow-hidden text-[#17221B]">
      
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
                <span>{selectedVoiceType === 'india' ? '🇮🇳' : '🇬🇧'}</span>
                <span>{selectedVoiceType === 'india' ? 'Indian (Male)' : 'UK (Female)'}</span>
              </span>
              <span className="text-[10px] font-mono text-[#667168] bg-[#F7F8F3] px-2 py-0.5 rounded-md border border-[#DDE3DD]">
                Q {Math.min(questionCount, targetQuestions)} / {targetQuestions}
              </span>
            </div>
            <p className="text-[11px] font-mono text-[#667168] mt-0.5 truncate">
              Interviewer: {voiceInfo.displayName || (selectedVoiceType === 'india' ? 'Arjun' : 'Charlotte')}
            </p>
          </div>
        </div>

        {/* Audio Toggle & Conclude Button */}
        <div className="flex items-center space-x-2">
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
            title={isAudioMuted ? 'Unmute interviewer voice and hear question' : 'Mute interviewer voice'}
          >
            <span>{isAudioMuted ? '🔇 Audio Muted' : '🔊 Voice Active'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleConcludeSession()}
            disabled={sessionState === 'concluding'}
            className="bg-white hover:bg-rose-50 text-rose-700 border border-[#DDE3DD] hover:border-rose-200 px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm"
          >
            {sessionState === 'concluding' ? 'Evaluating...' : 'Conclude Interview'}
          </button>
        </div>
      </div>

      {/* Main Chat & Question Area */}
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
                <span>{msg.role === 'user' ? 'You (Candidate)' : `NavAI Interviewer (${selectedVoiceType === 'india' ? 'Arjun' : 'Charlotte'})`}</span>
                {msg.topicOrSkill && <span className="text-[9px] uppercase tracking-wider">{msg.topicOrSkill}</span>}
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
                    {selectedVoiceType === 'india' ? '🇮🇳 Arjun' : '🇬🇧 Charlotte'}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}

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

      {/* Input & Telemetry Controls */}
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
              Your turn: Press the microphone to speak, or type your answer below.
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
                  : 'Type your answer here or press microphone to speak...'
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
              disabled={sessionState === 'processing_answer' || sessionState === 'concluding'}
              className={`absolute right-3 bottom-3 p-2.5 rounded-xl transition-all shadow-2xs ${
                sessionState === 'listening'
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-[#FFFFFF] text-[#17221B] border border-[#DDE3DD] hover:border-[#2F6B4F]'
              }`}
              title={sessionState === 'listening' ? 'Stop & Submit Voice Answer' : 'Start Microphone Answer'}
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
            disabled={!transcript.trim() || sessionState === 'processing_answer' || sessionState === 'listening' || sessionState === 'concluding'}
            className={`p-3.5 rounded-2xl font-bold transition-all shadow-sm ${
              !transcript.trim() || sessionState === 'processing_answer' || sessionState === 'listening' || sessionState === 'concluding'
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
