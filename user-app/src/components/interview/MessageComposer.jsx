import React, { useRef, useEffect } from 'react';

/**
 * MessageComposer
 * Fixed input area at the bottom of the interview chat panel.
 * Supports keyboard submission (Enter to send, Shift+Enter for new line)
 * and voice-to-text recording trigger.
 */
export const MessageComposer = ({
  value = '',
  onChange,
  onSend,
  isRecording = false,
  micMuted = false,
  onToggleRecording,
  disabled = false,
  isProcessing = false,
  placeholder = 'Type your answer...',
  className = '',
}) => {
  const textareaRef = useRef(null);

  // Auto-resize textarea height up to 140px
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollH = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollH, 140)}px`;
    }
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !disabled && !isProcessing) {
        onSend();
      }
    }
  };

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <div className={`p-3 sm:p-4 bg-[#FFFFFF] dark:bg-[#141816] border-t border-[#E4EAE8] dark:border-white/10 ${className}`}>
      
      {/* Input container with rounded corners and subtle border */}
      <div className={`relative flex flex-col rounded-2xl border transition-all ${
        disabled
          ? 'bg-[#F7F9FC] dark:bg-[#111111] border-[#E4EAE8] dark:border-white/5 opacity-70 cursor-not-allowed'
          : 'bg-[#F7F9FC] dark:bg-[#0A0A0A] border-[#E4EAE8] dark:border-white/10 focus-within:border-[#176B55] dark:focus-within:border-[#FF7028] focus-within:ring-2 focus-within:ring-[#176B55]/15 dark:focus-within:ring-[#FF7028]/25'
      }`}>
        
        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? 'Please wait for the interviewer...' : placeholder}
          disabled={disabled || isProcessing}
          rows={1}
          className="w-full px-4 pt-3 pb-2 text-xs sm:text-sm text-[#172B2A] dark:text-[#F5F3F0] placeholder-[#667784] dark:placeholder-[#8E9B91] bg-transparent resize-none focus:outline-hidden min-h-[44px] max-h-[140px] leading-relaxed font-sans"
        />

        {/* Bottom Toolbar inside the Composer */}
        <div className="px-3 pb-2.5 pt-1 flex items-center justify-between gap-2 border-t border-transparent">
          
          {/* Left: Input guidance & Word counter */}
          <div className="flex items-center gap-2 text-[10px] text-[#667784] dark:text-[#8E9B91] font-mono">
            {wordCount > 0 ? (
              <span className={wordCount > 300 ? 'text-amber-600 font-semibold' : ''}>
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
              </span>
            ) : (
              <span className="hidden sm:inline">Press Enter ↵ to send</span>
            )}
          </div>

          {/* Right: Voice Mic Button & Send Button */}
          <div className="flex items-center gap-1.5">
            {/* Microphone Voice Input Button */}
            {onToggleRecording && (
              <button
                type="button"
                onClick={onToggleRecording}
                disabled={disabled}
                className={`p-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center cursor-pointer ${
                  isRecording
                    ? 'bg-rose-600 text-white shadow-sm animate-pulse hover:bg-rose-700'
                    : micMuted
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-500 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 hover:bg-rose-100 dark:hover:bg-rose-900/50'
                    : 'text-[#667784] dark:text-[#8E9B91] hover:text-[#176B55] dark:hover:text-[#FF7028] hover:bg-[#EBF5F1] dark:hover:bg-[#2A1A12]'
                }`}
                title={
                  isRecording
                    ? 'Stop voice recording and submit answer'
                    : micMuted
                    ? 'Microphone is muted on video panel (Click to unmute and record)'
                    : 'Speak your answer (Voice-to-Text)'
                }
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {micMuted && !isRecording ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z M3 3l18 18" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  )}
                </svg>
              </button>
            )}

            {/* Send Message Button */}
            <button
              type="button"
              onClick={onSend}
              disabled={!value.trim() || disabled || isProcessing}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 shadow-2xs ${
                value.trim() && !disabled && !isProcessing
                  ? 'bg-[#176B55] hover:bg-[#2E8B78] dark:bg-[#FF7028] dark:hover:bg-[#E55B17] text-white cursor-pointer hover:scale-102 active:scale-98'
                  : 'bg-[#E4EAE8] dark:bg-white/10 text-[#667784] dark:text-white/40 cursor-not-allowed'
              }`}
              title="Send your answer"
            >
              <span>Send</span>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};

export default MessageComposer;
