import React, { useRef, useEffect } from 'react';
import ChatMessage from './ChatMessage.jsx';
import MessageComposer from './MessageComposer.jsx';
import ThinkingOrbPill from '../ThinkingOrbPill.jsx';

/**
 * InterviewChatPanel
 * Full-height right panel (40% width on desktop) dedicated to real-time
 * interview messaging, conversation transcript history, and message composer.
 */
export const InterviewChatPanel = ({
  messages = [],
  interviewerName = 'Brian',
  avatarUrl = '/avatars/brian.jpg',
  sessionState = 'waiting_for_candidate',
  conversationState = 'idle',
  statusMessage = '',
  wordCountWarning = null,
  activeSpeakingIndex = null,
  inputValue = '',
  onInputChange,
  onSendMessage,
  isRecording = false,
  micMuted = false,
  onToggleRecording,
  className = '',
}) => {
  const scrollContainerRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom as new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, sessionState, conversationState]);

  // Phase 2: Thinking indicator is active ONLY while backend is reasoning; disappears as soon as first token streams
  const isAiThinking = conversationState === 'thinking' || (sessionState === 'processing_answer' && conversationState !== 'streaming');
  const isConcluding = sessionState === 'concluding';

  return (
    <div className={`flex flex-col h-full w-full bg-[#FFFFFF] dark:bg-[#111111] rounded-2xl border border-[#E4EAE8] dark:border-white/10 overflow-hidden shadow-sm transition-colors ${className}`}>
      
      {/* 1. Chat Header */}
      <div className="px-4 py-3 bg-[#FFFFFF] dark:bg-[#111111] border-b border-[#E4EAE8] dark:border-white/10 flex items-center justify-between gap-3 flex-shrink-0">
        
        {/* Title & Messaging Icon */}
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#EBF5F1] dark:bg-[#2A1A12] text-[#176B55] dark:text-[#FF7028] flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-[#172B2A] dark:text-[#F5F3F0] tracking-tight">
              Interview Chat
            </h3>
            <span className="text-[10px] text-[#667784] dark:text-[#8E9B91]">
              Live dialogue transcript
            </span>
          </div>
        </div>

        {/* Live Connected Status Indicator */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EBF5F1] dark:bg-[#2A1A12] border border-[#CCE3DA] dark:border-[#FF7028]/30">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22A06B] dark:bg-[#FF7028] animate-pulse" />
          <span className="text-[10px] font-semibold text-[#176B55] dark:text-[#FF9B32]">
            Connected
          </span>
        </div>
      </div>

      {/* 2. Vertically Scrollable Conversation Area */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-[#F7F9FC]/60 dark:bg-[#0A0A0A]"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#667784] dark:text-[#8E9B91]">
            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#161616] border border-[#E4EAE8] dark:border-white/10 flex items-center justify-center text-xl mb-2 shadow-2xs">
              💬
            </div>
            <p className="text-xs font-semibold text-[#172B2A] dark:text-[#F5F3F0]">
              Starting dialogue...
            </p>
            <p className="text-[11px] mt-0.5">
              The interviewer will present the first question shortly.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <ChatMessage
              key={index}
              message={msg}
              index={index}
              interviewerName={interviewerName}
              avatarUrl={avatarUrl}
              activeSpeakingIndex={activeSpeakingIndex}
            />
          ))
        )}

        {/* Word count warning banner if answer was bounded */}
        {wordCountWarning && (
          <div className="flex justify-center my-2">
            <div className="bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[11px] px-3.5 py-1.5 rounded-xl shadow-2xs flex items-center gap-1.5">
              <span>⚠️</span>
              <span>{wordCountWarning}</span>
            </div>
          </div>
        )}

        {/* AI Thinking Loading Animation (Phase 2): Polished branded card with ThinkingOrb */}
        {isAiThinking && (
          <div className="flex justify-start animate-fadeIn">
            <div className="max-w-[88%] sm:max-w-[82%] bg-[#FFFFFF] dark:bg-[#151515] text-[#172B2A] dark:text-[#F5F3F0] rounded-2xl rounded-bl-xs p-3.5 border border-[#E4EAE8] dark:border-white/10 shadow-xs transition-all">
              <div className="flex items-center gap-2">
                <ThinkingOrbPill
                  state="weaving"
                  size={32}
                  color="#176B55"
                  text={`${interviewerName} is thinking...`}
                  className="bg-transparent border-none shadow-none px-0 py-0 dark:text-[#F5F3F0]"
                />
              </div>
              <p className="text-[11px] text-[#667784] dark:text-[#8E9B91] mt-1.5 ml-1 leading-relaxed">
                Analyzing your response and preparing the next question.
              </p>
            </div>
          </div>
        )}

        {/* Concluding Session Indicator */}
        {isConcluding && (
          <div className="flex justify-start animate-fadeIn">
            <div className="bg-[#FFFFFF] dark:bg-[#161616] px-4 py-3 rounded-2xl rounded-bl-xs border border-[#E4EAE8] dark:border-white/10 shadow-xs flex items-center space-x-2 text-xs text-[#667784] dark:text-[#8E9B91]">
              <div className="flex space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#176B55] dark:bg-[#FF7028] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#176B55] dark:bg-[#FF7028] animate-bounce delay-100" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#176B55] dark:bg-[#FF7028] animate-bounce delay-200" />
              </div>
              <span className="text-[11px] font-mono">
                {statusMessage || 'Generating your comprehensive performance evaluation report...'}
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Status banner (mic errors, transcription state, etc.) */}
      {statusMessage && !isConcluding && (
        <div className="px-4 py-1.5 bg-amber-50 dark:bg-[#231912] border-t border-amber-200 dark:border-[#FF9B32]/30 text-[11px] text-amber-900 dark:text-[#FFD078] flex items-center gap-2 flex-shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
          <span className="truncate">{statusMessage}</span>
        </div>
      )}

      {/* 3. Fixed Message Composer */}
      <MessageComposer
        value={inputValue}
        onChange={onInputChange}
        onSend={onSendMessage}
        isRecording={isRecording}
        micMuted={micMuted}
        onToggleRecording={onToggleRecording}
        disabled={isAiThinking || isConcluding}
        isProcessing={isAiThinking || isConcluding}
        placeholder={
          isRecording
            ? 'Listening to your response... Click stop when done'
            : micMuted
            ? 'Microphone is muted. Click mic icon to unmute, or type your answer...'
            : 'Type your answer... (Press Enter to send)'
        }
      />

    </div>
  );
};

export default InterviewChatPanel;
