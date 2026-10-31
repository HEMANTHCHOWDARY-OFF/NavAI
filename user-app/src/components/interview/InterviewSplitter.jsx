import React, { useState } from 'react';

/**
 * InterviewSplitter
 * Draggable vertical splitter / gutter between the left section (video panels)
 * and right section (interview chat), inspired by LeetCode and GeeksForGeeks.
 *
 * Supports:
 * - Mouse dragging & touch dragging
 * - Clamped min/max range boundaries
 * - Double-click to reset to default 60/40 split
 * - Visual grip handle with hover and active states
 * - Keyboard accessibility (Left/Right arrow keys)
 */
export const InterviewSplitter = ({
  isDragging = false,
  onMouseDown,
  onTouchStart,
  onDoubleClick,
  onKeyDown,
  leftWidthPercent = 35,
  minPercent = 20,
  maxPercent = 70,
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label="Resize left and right panels"
      aria-valuenow={Math.round(leftWidthPercent)}
      aria-valuemin={minPercent}
      aria-valuemax={maxPercent}
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      onDoubleClick={onDoubleClick}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      title="Drag to resize panels • Double-click to reset to 35/65"
      className={`relative hidden lg:flex items-center justify-center w-2 -mx-1 flex-shrink-0 cursor-col-resize select-none z-30 transition-colors focus:outline-hidden ${
        isDragging ? 'z-40' : ''
      } ${className}`}
    >
      {/* Invisible wider hit area (16px) for effortless grab target */}
      <div className="absolute inset-y-0 -left-2 -right-2 z-10 cursor-col-resize" />

      {/* Vertical splitter guideline */}
      <div
        className={`h-full w-[2px] transition-colors duration-150 rounded-full ${
          isDragging
            ? 'bg-[#176B55] dark:bg-[#FF7028] shadow-[0_0_8px_rgba(255,112,40,0.5)]'
            : isHovered
            ? 'bg-[#176B55]/70 dark:bg-[#FF7028]/70'
            : 'bg-[#E4EAE8] dark:bg-white/10'
        }`}
      />

      {/* LeetCode-style central grip handle */}
      <div
        className={`absolute z-20 flex items-center justify-center transition-all duration-200 rounded-full ${
          isDragging
            ? 'h-14 w-4 bg-[#176B55] dark:bg-[#FF7028] text-white shadow-md scale-105'
            : isHovered
            ? 'h-11 w-3.5 bg-white dark:bg-[#1E140F] border border-[#176B55] dark:border-[#FF7028] text-[#176B55] dark:text-[#FF7028] shadow-sm'
            : 'h-8 w-2.5 bg-white dark:bg-[#141414] border border-[#D5E0DC] dark:border-white/15 text-[#8E9B91]'
        }`}
      >
        {/* Grip indicator: 3 dots */}
        <div className="flex flex-col gap-0.5 items-center justify-center">
          <span className={`w-1 h-1 rounded-full transition-colors ${
            isDragging ? 'bg-white' : isHovered ? 'bg-[#176B55] dark:bg-[#FF7028]' : 'bg-[#A3B4AF] dark:bg-white/30'
          }`} />
          <span className={`w-1 h-1 rounded-full transition-colors ${
            isDragging ? 'bg-white' : isHovered ? 'bg-[#176B55] dark:bg-[#FF7028]' : 'bg-[#A3B4AF] dark:bg-white/30'
          }`} />
          <span className={`w-1 h-1 rounded-full transition-colors ${
            isDragging ? 'bg-white' : isHovered ? 'bg-[#176B55] dark:bg-[#FF7028]' : 'bg-[#A3B4AF] dark:bg-white/30'
          }`} />
        </div>
      </div>

      {/* Live percentage badge when actively dragging */}
      {isDragging && (
        <div className="absolute top-4 z-40 bg-[#172B2A]/90 dark:bg-black/90 text-white text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full shadow-lg border border-white/15 pointer-events-none whitespace-nowrap">
          {Math.round(leftWidthPercent)}% / {Math.round(100 - leftWidthPercent)}%
        </div>
      )}
    </div>
  );
};

export default InterviewSplitter;
