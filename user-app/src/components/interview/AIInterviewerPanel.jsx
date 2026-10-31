import React from 'react';

/**
 * AIInterviewerPanel
 * Displays the AI Interviewer's video feed / avatar, speaking activity status,
 * audio visualizer waveform, and the current live interview question overlay.
 */
export const AIInterviewerPanel = ({
  interviewerName = 'Brian',
  interviewerTitle = 'AI Interviewer',
  avatarUrl = '/avatars/brian.jpg',
  sessionState = 'waiting_for_candidate', // 'interviewer_speaking' | 'waiting_for_candidate' | 'listening' | 'processing_answer' | 'concluding'
  currentQuestionText = '',
  currentTopicOrSkill = '',
  isAudioMuted = false,
  onToggleAudioMute,
  onReplayVoice,
  isPlayingVoice = false,
  className = '',
}) => {
  const isSpeaking = sessionState === 'interviewer_speaking' || isPlayingVoice;
  const isListening = sessionState === 'listening' || sessionState === 'waiting_for_candidate';
  const isThinking = sessionState === 'processing_answer' || sessionState === 'concluding';

  return (
    <div className={`relative flex flex-col h-full w-full rounded-2xl bg-[#0F1715] dark:bg-[#0A0A0A] border border-[#E4EAE8] dark:border-white/10 overflow-hidden shadow-sm group select-none ${className}`}>
      
      {/* Background Ambience & Video Feed Presentation */}
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        {/* Subtle Ambient Radial Glow */}
        <div className={`absolute w-72 h-72 rounded-full blur-3xl transition-opacity duration-700 pointer-events-none ${
          isSpeaking
            ? 'bg-[#176B55]/30 dark:bg-[#FF7028]/30 opacity-100 scale-110'
            : isThinking
            ? 'bg-amber-500/20 dark:bg-amber-500/25 opacity-80'
            : 'bg-[#176B55]/15 dark:bg-[#FF7028]/15 opacity-60'
        }`} />

        {/* Interviewer Avatar / Feed */}
        <div className="relative flex flex-col items-center justify-center z-10">
          <div className="relative">
            {/* Speaking Pulse Ring */}
            {isSpeaking && (
              <div className="absolute -inset-3 rounded-full border-2 border-[#22A06B]/60 dark:border-[#FF7028]/60 animate-ping opacity-60 pointer-events-none" />
            )}
            {isSpeaking && (
              <div className="absolute -inset-1.5 rounded-full border-2 border-[#22A06B] dark:border-[#FF7028] opacity-80 pointer-events-none" />
            )}

            {/* Avatar Container */}
            <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 transition-all duration-300 shadow-lg ${
              isSpeaking
                ? 'border-[#22A06B] dark:border-[#FF7028] ring-4 ring-[#176B55]/30 dark:ring-[#FF7028]/30 scale-102'
                : 'border-white/20'
            }`}>
              <img
                src={avatarUrl}
                alt={`${interviewerName} AI Interviewer`}
                className="w-full h-full object-cover object-top"
                onError={(e) => {
                  // Fallback if image path fails
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement.innerHTML = `<div class="w-full h-full bg-[#176B55] dark:bg-[#FF7028] flex items-center justify-center text-white text-3xl font-bold font-mono">${interviewerName.charAt(0)}</div>`;
                }}
              />
            </div>

            {/* Live Audio Waves / Status Pip */}
            <div className="absolute bottom-1 right-1">
              <span className={`flex h-4 w-4 relative`}>
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isSpeaking ? 'bg-[#22A06B] dark:bg-[#FF7028]' : isThinking ? 'bg-amber-400' : 'bg-emerald-400 dark:bg-[#FF9B32]'
                }`} />
                <span className={`relative inline-flex rounded-full h-4 w-4 border-2 border-[#0F1715] dark:border-black ${
                  isSpeaking ? 'bg-[#22A06B] dark:bg-[#FF7028]' : isThinking ? 'bg-amber-500' : 'bg-emerald-500 dark:bg-[#FF7028]'
                }`} />
              </span>
            </div>
          </div>

          {/* Name & Subtitle below avatar in video feed */}
          <div className="text-center mt-2.5">
            <span className="text-sm font-bold text-white tracking-tight flex items-center justify-center gap-1.5">
              <span>{interviewerName}</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/10 text-white/80 font-normal">
                AI
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Top Overlay Badge Bar: Name, Verification & Status */}
      <div className="relative z-20 p-3.5 flex items-center justify-between gap-2 pointer-events-none">
        
        {/* Top-Left: Interviewer Identity Badge */}
        <div className="flex items-center gap-2 bg-black/55 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 pointer-events-auto">
          <div className="w-2 h-2 rounded-full bg-[#22A06B] dark:bg-[#FF7028] animate-pulse" />
          <span className="text-xs font-semibold text-white tracking-tight">
            {interviewerName}
          </span>
          <span className="text-[10px] font-mono text-white/60">
            • {interviewerTitle}
          </span>
        </div>

        {/* Top-Right: Speaking / Listening / Thinking State Pill */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border backdrop-blur-md transition-all ${
            isSpeaking
              ? 'bg-[#176B55]/80 dark:bg-[#FF7028]/80 text-[#85E3BE] dark:text-white border-[#22A06B]/50 dark:border-[#FF9B32]/60 shadow-sm'
              : isThinking
              ? 'bg-amber-950/70 text-amber-300 border-amber-600/40'
              : 'bg-black/55 text-white/80 border-white/10'
          }`}>
            {isSpeaking ? (
              <>
                {/* 4-bar dynamic audio equalizer */}
                <div className="flex space-x-0.5 items-end h-3 mr-0.5">
                  <div className="h-1.5 w-0.5 bg-[#85E3BE] dark:bg-white animate-pulse" />
                  <div className="h-3 w-0.5 bg-[#85E3BE] dark:bg-white animate-pulse delay-75" />
                  <div className="h-2 w-0.5 bg-[#85E3BE] dark:bg-white animate-pulse delay-150" />
                  <div className="h-2.5 w-0.5 bg-[#85E3BE] dark:bg-white animate-pulse delay-100" />
                </div>
                <span>Speaking</span>
              </>
            ) : isThinking ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                <span>Thinking</span>
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-[#22A06B] dark:bg-[#FF7028]" />
                <span>Listening</span>
              </>
            )}
          </div>


          {/* Quick Voice Mute/Replay action */}
          {onToggleAudioMute && (
            <button
              type="button"
              onClick={onToggleAudioMute}
              className={`p-1.5 rounded-full backdrop-blur-md border transition-colors cursor-pointer ${
                isAudioMuted
                  ? 'bg-black/60 text-white/50 border-white/10 hover:text-white'
                  : 'bg-black/60 text-[#85E3BE] border-white/10 hover:bg-[#176B55]/50'
              }`}
              title={isAudioMuted ? 'Interviewer voice is muted (Click to unmute)' : 'Interviewer voice is active (Click to mute)'}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isAudioMuted ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                )}
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Overlay Card: Current Live Question */}
      <div className="mt-auto relative z-20 p-3 sm:p-4">
        {currentQuestionText ? (
          <div className="bg-[#0A0E0D]/85 backdrop-blur-md border border-white/12 rounded-xl p-3 text-white shadow-lg transition-all">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#22A06B] dark:text-[#FF9B32] font-bold flex items-center gap-1">
                <span>QUESTION PROMPT</span>
                {currentTopicOrSkill && (
                  <span className="text-white/60">• {currentTopicOrSkill}</span>
                )}
              </span>

              {onReplayVoice && (
                <button
                  type="button"
                  onClick={onReplayVoice}
                  className="text-[10px] font-semibold text-white/80 hover:text-white hover:bg-white/10 px-2 py-0.5 rounded-md transition-colors cursor-pointer flex items-center gap-1"
                  title="Replay interviewer question audio"
                >
                  <span>🔊</span>
                  <span>Replay</span>
                </button>
              )}
            </div>
            <p className="text-xs sm:text-[13px] font-medium text-white/95 leading-relaxed line-clamp-3">
              {currentQuestionText}
            </p>
          </div>
        ) : (
          <div className="bg-black/50 backdrop-blur-xs border border-white/10 rounded-xl px-3 py-2 text-white/70 text-xs flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22A06B] dark:bg-[#FF7028] animate-pulse" />
            <span>AI Interviewer is connected and ready.</span>
          </div>
        )}
      </div>

    </div>
  );
};

export default AIInterviewerPanel;
