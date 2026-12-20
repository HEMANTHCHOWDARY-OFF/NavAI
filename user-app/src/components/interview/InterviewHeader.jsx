import React from 'react';
import { ThemeToggle } from '../../contexts/ThemeContext.jsx';
import HeaderCreditPill from '../HeaderCreditPill.jsx';

/**
 * InterviewHeader
 * Compact, professional top navigation bar for the real-time AI interview interface.
 */
export const InterviewHeader = ({
  interviewType = 'Technical',
  interviewerName = 'Brian',
  interviewerTitle = 'AI Interviewer',
  questionNumber = 1,
  primaryIndex = 0,
  primaryTotal = 8,
  recordingSecondsRemaining = null,
  onConcludeInterview,
  isConcluding = false,
  onNavigateToPricing,
  className = '',
}) => {
  const displayTotal = 8;
  const displayCurrent = Math.max(1, Math.min(displayTotal, questionNumber || primaryIndex + 1));
  return (
    <header className={`w-full bg-[#FFFFFF] dark:bg-[#111111] border-b border-[#E4EAE8] dark:border-white/10 px-2.5 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-3 sticky top-0 z-40 transition-colors shadow-2xs ${className}`}>
      
      {/* Left: Brand Identity & Session Mode */}
      <div className="flex items-center space-x-2 sm:space-x-3 shrink-0 sm:min-w-0">
        <div className="flex items-center space-x-1.5 sm:space-x-2 flex-shrink-0">
          <div className="relative w-6 h-6 flex items-center justify-center">
            <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#172B2A" strokeWidth="1.25" strokeLinejoin="round" className="opacity-40 dark:stroke-[#F5F3F0]" />
              <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#176B55" strokeWidth="1.5" strokeLinecap="round" className="dark:stroke-[#FF7028]" />
              <polygon points="16,3 28,9.5 16,16" fill="#176B55" fillOpacity="0.15" className="dark:fill-[#FF7028]" />
              <circle cx="16" cy="16" r="2" fill="#22A06B" className="dark:fill-[#FF9B32]" />
            </svg>
          </div>
          <span className="text-sm font-bold tracking-tight text-[#172B2A] dark:text-[#F5F3F0]">
            Nav<span className="text-[#176B55] dark:text-[#FF7028]">AI</span>
          </span>
        </div>

        <div className="h-4 w-px bg-[#E4EAE8] dark:bg-white/10 hidden sm:block" />

        {/* Interview Type & Interviewer Name Badges */}
        <div className="hidden sm:flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#EBF5F1] dark:bg-[#2A1A12] text-[#176B55] dark:text-[#FF9B32] border border-[#CCE3DA] dark:border-[#FF7028]/30 truncate">
            {interviewType} Interview
          </span>
          <span className="text-xs font-medium text-[#667784] dark:text-[#8E9B91] hidden md:inline truncate">
            {interviewerName} — {interviewerTitle}
          </span>
        </div>
      </div>

      {/* Center: Question Progress & Answer Timer */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Fixed Question Counter */}
        <div className="flex items-center gap-1.5 text-xs font-medium px-2.5 sm:px-3 py-1 rounded-full bg-[#F7F9FC] dark:bg-[#1A1A1A] border border-[#E4EAE8] dark:border-white/10 text-[#172B2A] dark:text-[#F5F3F0] whitespace-nowrap">
          <span className="hidden sm:inline text-[#667784] dark:text-[#8E9B91]">Progress:</span>
          <span className="font-bold text-[#176B55] dark:text-[#FF7028]">
            <span className="sm:hidden">Q{displayCurrent}/{displayTotal}</span>
            <span className="hidden sm:inline">Question {displayCurrent} of {displayTotal}</span>
          </span>
        </div>

        {/* 2-minute per-answer recording limit indicator */}
        {recordingSecondsRemaining !== null && (
          <div className={`flex items-center gap-1.5 text-xs font-mono font-semibold px-2.5 sm:px-3 py-1 rounded-full border whitespace-nowrap transition-all ${
            recordingSecondsRemaining <= 20
              ? 'bg-rose-50 dark:bg-rose-950/40 text-[#D64545] border-rose-200 dark:border-rose-900 animate-pulse'
              : 'bg-[#F7F9FC] dark:bg-[#1A1A1A] text-[#172B2A] dark:text-[#F5F3F0] border-[#E4EAE8] dark:border-white/10'
          }`}>
            <span>{Math.floor(recordingSecondsRemaining / 60)}:{String(recordingSecondsRemaining % 60).padStart(2, '0')} left</span>
          </div>
        )}
      </div>

      {/* Right: Controls, Theme Toggle & Conclude Button */}
      <div className="flex items-center space-x-2.5 flex-shrink-0">
        {onNavigateToPricing && (
          <div className="hidden sm:block">
            <HeaderCreditPill onNavigateToPricing={onNavigateToPricing} />
          </div>
        )}

        <ThemeToggle />

        {/* Conclude Interview Button */}
        <button
          type="button"
          onClick={onConcludeInterview}
          disabled={isConcluding}
          className="text-xs font-semibold px-2.5 sm:px-3.5 py-1.5 rounded-full bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-[#D64545] dark:text-rose-300 border border-rose-200 dark:border-rose-800 transition-colors shadow-2xs cursor-pointer flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
          title="Conclude mock interview and generate performance report"
        >
          <span className="w-2 h-2 rounded-full bg-[#D64545] animate-pulse" />
          <span className="sm:hidden">{isConcluding ? '...' : 'End'}</span>
          <span className="hidden sm:inline">{isConcluding ? 'Concluding...' : 'Conclude Interview'}</span>
        </button>
      </div>
    </header>
  );
};

export default InterviewHeader;
