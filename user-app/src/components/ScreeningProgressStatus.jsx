import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const MESSAGE_ROTATION_INTERVAL_MS = 2500;

export const SCREENING_PHASES = {
  processing: {
    key: 'processing',
    order: 0,
    headline: 'Reading your resume',
    subtitle: 'Your document structure and background details are being prepared for evaluation.',
    messages: [
      { emoji: '📄', text: "Reading your resume... let's see what you've accomplished!" },
      { emoji: '🔍', text: 'Scanning your experience and qualifications...' },
      { emoji: '🧠', text: 'Understanding your professional background...' },
      { emoji: '✨', text: 'Identifying your skills, education, and achievements...' },
      { emoji: '📚', text: 'Organizing your resume information...' },
    ],
  },
  analyzing: {
    key: 'analyzing',
    order: 1,
    headline: 'Analyzing your resume',
    subtitle: 'Your professional experience is being evaluated against the target role.',
    messages: [
      { emoji: '🧩', text: 'Connecting your skills with the job requirements...' },
      { emoji: '🎯', text: 'Checking how well your profile matches the target role...' },
      { emoji: '🔎', text: 'Looking for important keywords in your resume...' },
      { emoji: '💡', text: 'Evaluating your experience against the job description...' },
      { emoji: '🛠️', text: 'Identifying your strongest qualifications...' },
    ],
  },
  ats: {
    key: 'ats',
    order: 2,
    headline: 'Running ATS evaluation',
    subtitle: 'Checking keyword alignment, formatting compatibility, and match criteria.',
    messages: [
      { emoji: '🤖', text: 'Putting your resume through an ATS-style evaluation...' },
      { emoji: '📊', text: 'Calculating your resume match score...' },
      { emoji: '🔍', text: 'Checking keyword alignment...' },
      { emoji: '📑', text: 'Reviewing your resume structure and formatting...' },
      { emoji: '🎯', text: 'Measuring how closely your profile matches the position...' },
    ],
  },
  finalizing: {
    key: 'finalizing',
    order: 3,
    headline: 'Finalizing your report',
    subtitle: 'Compiling verified scores, strengths, and actionable recommendations.',
    messages: [
      { emoji: '🧮', text: 'Bringing all the analysis together...' },
      { emoji: '📈', text: 'Preparing your resume insights...' },
      { emoji: '💪', text: 'Highlighting your strengths...' },
      { emoji: '📝', text: 'Organizing actionable improvement suggestions...' },
      { emoji: '🚀', text: 'Almost there! Your screening report is taking shape...' },
    ],
  },
};

export const PHASE_ORDER = ['processing', 'analyzing', 'ats', 'finalizing'];

/**
 * Maps internal ResumeScreenerMain processingState values to the 4 user-facing screening phases.
 */
export const mapProcessingStateToPhase = (processingState) => {
  switch (processingState) {
    case 'validating':
    case 'extracting':
    case 'processing':
      return 'processing';
    case 'matching':
    case 'analyzing':
      return 'analyzing';
    case 'ats':
      return 'ats';
    case 'calculating':
    case 'finalizing':
      return 'finalizing';
    default:
      return 'processing';
  }
};

/**
 * ScreeningProgressStatus
 *
 * Stage-synchronized rotating message display for the Resume Screener.
 * - Rotates every 2.5s within the active backend processing stage.
 * - Uses smooth fade transitions via framer-motion AnimatePresence.
 * - During long API waits (analyzing -> ats), cycles cleanly between Phase 2 and Phase 3
 *   without repeating back-to-back and WITHOUT advancing to Phase 4 ("Almost there!")
 *   until the backend response actually arrives.
 * - Immediately stops rotation when `active` becomes false (completed, failed, or unmount).
 */
const ScreeningProgressStatus = ({ active, processingState }) => {
  const backendPhase = mapProcessingStateToPhase(processingState);
  const [status, setStatus] = useState({ phase: backendPhase, index: 0 });
  const prevBackendPhaseRef = useRef(backendPhase);

  // Sync display phase whenever the authoritative backend phase advances or resets
  useEffect(() => {
    if (!active) {
      prevBackendPhaseRef.current = 'processing';
      setStatus({ phase: 'processing', index: 0 });
      return;
    }

    if (prevBackendPhaseRef.current !== backendPhase) {
      prevBackendPhaseRef.current = backendPhase;
      setStatus({ phase: backendPhase, index: 0 });
    }
  }, [active, backendPhase]);

  // Rotate messages every 2.5 seconds strictly while screening is active
  useEffect(() => {
    if (!active) return undefined;

    const timer = setInterval(() => {
      setStatus((prev) => {
        const currentPhaseObj = SCREENING_PHASES[prev.phase] || SCREENING_PHASES.processing;
        const total = currentPhaseObj.messages.length;
        const nextIndex = prev.index + 1;

        // If we finished one full pass while waiting on the backend AI gateway,
        // transition gracefully between Phase 2 (analyzing) and Phase 3 (ats)
        // so users see relevant progress without prematurely seeing Phase 4.
        if (nextIndex >= total) {
          if (backendPhase === 'analyzing') {
            return {
              phase: prev.phase === 'analyzing' ? 'ats' : 'analyzing',
              index: 0,
            };
          }
          return { phase: prev.phase, index: 0 };
        }

        return { phase: prev.phase, index: nextIndex };
      });
    }, MESSAGE_ROTATION_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [active, backendPhase]);

  if (!active) return null;

  const displayPhase = status.phase;
  const messageIndex = status.index;
  const phase = SCREENING_PHASES[displayPhase] || SCREENING_PHASES.processing;
  const currentMessage = phase.messages[messageIndex % phase.messages.length];
  const progressPercent = ((phase.order + (messageIndex + 1) / phase.messages.length) / PHASE_ORDER.length) * 100;
  // Cap visual progress below 95% until the backend actually enters finalizing
  const safeProgressPercent =
    displayPhase === 'finalizing'
      ? Math.min(98, Math.max(82, progressPercent))
      : Math.min(78, Math.max(8, progressPercent));

  return (
    <div className="w-full min-w-0" aria-live="polite" aria-atomic="true">
      <div className="flex items-center gap-2 mb-0.5">
        <h3 className="text-sm sm:text-base font-bold text-[#17221B] tracking-tight">
          {phase.headline}
        </h3>
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#D8E8DC]/80 text-[#2F6B4F] border border-[#2F6B4F]/15">
          Phase {phase.order + 1} of {PHASE_ORDER.length}
        </span>
      </div>

      {/* Rotating message with smooth fade transition */}
      <div className="min-h-[22px] flex items-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={`${phase.key}-${messageIndex}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            className="text-xs sm:text-[13px] font-medium text-[#2F6B4F] flex items-center gap-1.5 leading-snug"
          >
            <span aria-hidden="true" className="text-sm leading-none flex-shrink-0">
              {currentMessage.emoji}
            </span>
            <span>{currentMessage.text}</span>
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Stage subtitle */}
      <p className="text-[11px] sm:text-xs text-[#667168] mt-0.5 leading-relaxed">
        {phase.subtitle}
      </p>

      {/* Illustrative 4-phase progress indicator */}
      <div className="mt-2.5 flex items-center gap-1.5 max-w-md" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(safeProgressPercent)}>
        {PHASE_ORDER.map((phaseKey, idx) => {
          const isCompleted = idx < phase.order;
          const isCurrent = idx === phase.order;
          return (
            <div
              key={phaseKey}
              className="relative h-1.5 flex-1 rounded-full bg-[#E5EBE6] overflow-hidden"
            >
              {isCompleted && (
                <div className="absolute inset-0 bg-[#2F6B4F] rounded-full transition-all duration-500" />
              )}
              {isCurrent && (
                <motion.div
                  className="absolute inset-y-0 left-0 bg-[#2F6B4F] rounded-full"
                  initial={false}
                  animate={{
                    width: `${Math.min(100, Math.round(((messageIndex + 1) / phase.messages.length) * 100))}%`,
                  }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ScreeningProgressStatus;
