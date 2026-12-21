import React from 'react';

/**
 * ChatMessage
 * Individual message bubble rendered in the interview conversation area.
 * Accurately differentiates AI interviewer messages and candidate answers.
 */
export const ChatMessage = ({
  message,
  index,
  interviewerName = 'Ava',
  interviewerTitle = 'Technical Interviewer',
  avatarUrl = '/avatars/emma.jpg',
  activeSpeakingIndex = null,
}) => {
  const isCandidate = message.role === 'user';
  const isSpeakingThis = activeSpeakingIndex === index;

  return (
    <div className={`flex w-full ${isCandidate ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
      <div
        className={`max-w-[88%] sm:max-w-[82%] rounded-2xl p-4 text-xs sm:text-[13px] leading-relaxed transition-all shadow-xs ${
          isCandidate
            ? 'bg-[#176B55] dark:bg-[#FF7028] text-white rounded-br-xs shadow-[0_2px_12px_rgba(23,107,85,0.2)] dark:shadow-[0_2px_14px_rgba(255,112,40,0.3)]'
            : 'bg-[#FFFFFF] dark:bg-[#151515] text-[#172B2A] dark:text-[#F5F3F0] rounded-bl-xs border border-[#E4EAE8] dark:border-white/10'
        }`}
      >
        {/* Header Metadata */}
        <div className="flex items-center justify-between gap-2 mb-1.5 text-[10px] font-mono opacity-80">
          <div className="flex items-center gap-1.5 font-bold">
            {!isCandidate && (
              <img
                src={avatarUrl}
                alt={interviewerName}
                className="w-4 h-4 rounded-full object-cover border border-white/20 inline-block"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}
            <span>{isCandidate ? 'You (Candidate)' : `${interviewerName} — ${interviewerTitle}`}</span>
          </div>

          {/* Badges / Topic tags */}
          <div className="flex items-center gap-1.5">
            {message.isPresenceCheck && (
              <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold bg-[#EBF5F1] dark:bg-[#2A1A12] text-[#176B55] dark:text-[#FF9B32] border border-[#CCE3DA] dark:border-[#FF7028]/30">
                Check-in {message.checkNumber ? `(${message.checkNumber}/2)` : ''}
              </span>
            )}
            {message.isFollowUp && (
              <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900">
                Follow-Up
              </span>
            )}
            {message.topicOrSkill && !message.isFollowUp && !message.isPresenceCheck && (
              <span className="text-[9px] uppercase tracking-wider text-[#667784] dark:text-[#8E9B91]">
                {message.topicOrSkill}
              </span>
            )}
            {message.timestamp && (
              <span className="text-[9px] text-white/70 dark:text-white/60">
                {message.timestamp}
              </span>
            )}
          </div>
        </div>

        {/* Message Content */}
        <p className={`whitespace-pre-wrap leading-relaxed ${isCandidate ? 'text-white' : 'text-[#172B2A] dark:text-[#F5F3F0]'}`}>
          {message.content}
          {message.isStreaming && (
            <span className="inline-block w-1.5 h-3.5 bg-[#176B55] dark:bg-[#FF7028] ml-1 animate-pulse align-middle rounded-2xs" />
          )}
        </p>
      </div>
    </div>
  );
};

export default ChatMessage;
