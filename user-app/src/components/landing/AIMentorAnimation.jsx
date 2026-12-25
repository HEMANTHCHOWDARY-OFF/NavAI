import React, { useEffect, useId, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../contexts/ThemeContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const RESULT_POPUPS = [
  { id: 'resume-built', label: 'Resume built!', tone: 'primary' },
  { id: 'resume-screened', label: 'Resume screened!', tone: 'gold' },
  { id: 'interview-ai', label: 'Interview with AI!', tone: 'primary' },
  { id: 'perfect-map', label: 'Perfect roadmap!', tone: 'gold' },
];

/**
 * AIMentorAnimation
 * Clean, flat-editorial animated illustration of an AI tutor teaching a seated student.
 * Deliberately free of glows, floating motes, sparkles, halos, and sci-fi rings —
 * relies on crisp shapes, natural posture, minimal sound arcs, subtle motion,
 * and rising result pop-ups emerging from the student.
 */
export const AIMentorAnimation = () => {
  const { isDark } = useTheme();
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const [popupIndex, setPopupIndex] = useState(() => (prefersReduced ? 0 : -1));

  useEffect(() => {
    if (prefersReduced) {
      setPopupIndex(0);
      return undefined;
    }
    let intervalId;
    const startTimer = setTimeout(() => {
      setPopupIndex(0);
      intervalId = setInterval(() => {
        setPopupIndex((prev) => (prev + 1) % RESULT_POPUPS.length);
      }, 2200);
    }, 1050);
    return () => {
      clearTimeout(startTimer);
      if (intervalId) clearInterval(intervalId);
    };
  }, [prefersReduced]);

  const activePopup = popupIndex >= 0 ? RESULT_POPUPS[popupIndex] : null;
  const entryEase = [0.16, 1, 0.3, 1];

  // Theme-matched flat editorial palettes (Light: Cream/Forest/Sage/Gold | Dark: High-contrast Pearl/Orange/Gold on Obsidian)
  const p = isDark
    ? {
        accent: '#FF7028',
        accentSoft: '#FF9B32',
        gold: '#FFD078',
        baseline: 'rgba(255, 240, 224, 0.28)',
        shellLight: '#F6F1EA',
        shellMid: '#E3DAD0',
        shellDark: '#C8BCB0',
        shellStroke: 'rgba(255, 245, 232, 0.40)',
        visor: '#141211',
        visorStroke: 'rgba(255, 155, 50, 0.35)',
        aiEye: '#FFD078',
        deskTop: '#5B534C',
        deskEdge: '#433C36',
        deskStroke: 'rgba(255, 240, 224, 0.26)',
        chair: '#463F3A',
        chairStroke: 'rgba(255, 240, 224, 0.24)',
        laptopBody: '#6E655D',
        laptopScreen: '#FF9B32',
        skin: '#EBC0A3',
        skinShade: '#D4A07E',
        cheek: '#DC8672',
        hair: '#2E2724',
        hairHighlight: '#66564C',
        shirt: '#E06220',
        shirtShade: '#B84B14',
        shirtTrim: '#FFD078',
        pants: '#342F2C',
        shoe: '#635952',
        shadow: 'rgba(0, 0, 0, 0.55)',
      }
    : {
        accent: '#2F6B4F',
        accentSoft: '#458B69',
        gold: '#E7B65A',
        baseline: 'rgba(23, 34, 27, 0.14)',
        shellLight: '#FFFFFF',
        shellMid: '#F3F6F4',
        shellDark: '#DEE7E1',
        shellStroke: 'rgba(23, 34, 27, 0.16)',
        visor: '#17221B',
        visorStroke: 'rgba(23, 34, 27, 0.08)',
        aiEye: '#D8E8DC',
        deskTop: '#E9EFEA',
        deskEdge: '#CFDAD2',
        deskStroke: 'rgba(23, 34, 27, 0.14)',
        chair: '#DCE6DF',
        chairStroke: 'rgba(23, 34, 27, 0.14)',
        laptopBody: '#2A352E',
        laptopScreen: '#458B69',
        skin: '#E8B899',
        skinShade: '#D29E7D',
        cheek: '#DC8B79',
        hair: '#222824',
        hairHighlight: '#3D4740',
        shirt: '#2F6B4F',
        shirtShade: '#23523C',
        shirtTrim: '#E7B65A',
        pants: '#1D2822',
        shoe: '#3B473F',
        shadow: 'rgba(23, 34, 27, 0.11)',
      };

  const cycle = 5.6;
  const repeat = prefersReduced ? 0 : Infinity;

  return (
    <div
      className="relative w-full h-full flex items-end justify-center pb-2 sm:pb-4 lg:pb-6 select-none pointer-events-none"
      aria-label="Animated illustration of an AI tutor teaching a student"
      role="img"
    >
      <div
        className="relative w-full scale-[1.14] lg:scale-[1.29] origin-bottom"
        style={{ aspectRatio: '378 / 248' }}
      >
        {/* Rising result pop-up pills emerging above the student */}
        <div
          className="absolute z-10 pointer-events-none"
          style={{ left: '25%', bottom: '74%', transform: 'translateX(-50%)' }}
        >
          <AnimatePresence mode="wait">
            {activePopup && (
              <motion.div
                key={activePopup.id}
                initial={
                  prefersReduced
                    ? { opacity: 1, y: -24, scale: 1 }
                    : { opacity: 0, y: 10, scale: 0.88 }
                }
                animate={
                  prefersReduced
                    ? { opacity: 1, y: -24, scale: 1 }
                    : {
                        opacity: [0, 1, 1, 0],
                        y: [10, -14, -56, -86],
                        scale: [0.88, 1, 1, 0.96],
                      }
                }
                transition={
                  prefersReduced
                    ? { duration: 0.2 }
                    : {
                        duration: 2.05,
                        times: [0, 0.18, 0.72, 1],
                        ease: 'easeOut',
                      }
                }
                className={`whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-tight border ${
                  isDark
                    ? activePopup.tone === 'gold'
                      ? 'bg-[#1D1916] border-[#FFD078]/40 text-[#F5F2EE] shadow-[0_8px_20px_rgba(0,0,0,0.45)]'
                      : 'bg-[#1D1916] border-[#FF7028]/40 text-[#F5F2EE] shadow-[0_8px_20px_rgba(0,0,0,0.45)]'
                    : activePopup.tone === 'gold'
                      ? 'bg-white border-[#E7B65A]/60 text-[#17221B] shadow-[0_6px_16px_rgba(23,34,27,0.08)]'
                      : 'bg-white border-[#DDE3DD] text-[#17221B] shadow-[0_6px_16px_rgba(23,34,27,0.08)]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{
                    backgroundColor: activePopup.tone === 'gold' ? p.gold : p.accent,
                  }}
                >
                  <svg
                    viewBox="0 0 12 12"
                    className="w-2.5 h-2.5"
                    fill="none"
                    stroke={activePopup.tone === 'gold' ? '#171412' : '#FFFFFF'}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M 2.5 6.2 L 5 8.6 L 9.6 3.5" />
                  </svg>
                </span>
                <span>{activePopup.label}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <svg
          viewBox="38 176 378 248"
          className="w-full h-full overflow-visible block"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
        <defs>
          <linearGradient id={`${uid}-shell`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={p.shellLight} />
            <stop offset="65%" stopColor={p.shellMid} />
            <stop offset="100%" stopColor={p.shellDark} />
          </linearGradient>
        </defs>

        {/* Clean editorial ground hairline (draws in on load) */}
        <motion.line
          x1="48"
          y1="402"
          x2="406"
          y2="402"
          stroke={p.baseline}
          strokeWidth="1.4"
          strokeLinecap="round"
          initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.18, ease: entryEase }}
        />

        {/* Minimal crisp sound arcs between AI and student (fade in after tutor arrives) */}
        <motion.g
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.85, ease: entryEase }}
        >
          <g transform="translate(260, 232)">
            {[0, 1, 2].map((w) => (
              <motion.path
                key={w}
                d={`M 0 ${-7 - w * 6} Q ${-6 - w * 3.5} 0 0 ${7 + w * 6}`}
                stroke={w === 1 ? p.gold : p.accent}
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
                initial={prefersReduced ? { opacity: 0.45 - w * 0.1 } : { opacity: 0 }}
                animate={
                  prefersReduced
                    ? undefined
                    : { opacity: [0, 0.72, 0], x: [0, -14 - w * 5] }
                }
                transition={{
                  duration: 2.0,
                  delay: w * 0.36,
                  repeat,
                  ease: 'easeOut',
                }}
              />
            ))}
          </g>
        </motion.g>

        {/* ===================== STUDENT (LEFT, SEATED & LEARNING) ===================== */}
        {/* Subtle flat contact shadow */}
        <motion.ellipse
          cx="144"
          cy="402"
          rx="76"
          ry="4"
          fill={p.shadow}
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55, delay: 0.34, ease: entryEase }}
        />

        {/* Student + chair + desk + laptop entrance wrapper */}
        <motion.g
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, delay: 0.24, ease: entryEase }}
        >
        {/* Minimalist Chair */}
        <g>
          <path
            d="M 60 296 C 57 296 55 299 56 303 L 66 366 C 67 370 70 372 74 372 L 84 372 L 73 296 Z"
            fill={p.chair}
            stroke={p.chairStroke}
            strokeWidth="1.2"
          />
          <rect
            x="66"
            y="360"
            width="58"
            height="12"
            rx="6"
            fill={p.chair}
            stroke={p.chairStroke}
            strokeWidth="1.2"
          />
          <line x1="94" y1="372" x2="94" y2="396" stroke={p.deskEdge} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M 75 400 Q 94 394 113 400" stroke={p.deskEdge} strokeWidth="3.8" strokeLinecap="round" fill="none" />
        </g>

        {/* Seated Legs & Shoe */}
        <g>
          <path
            d="M 88 354 L 136 354 C 145 354 151 360 151 370 L 154 393 L 137 393 L 133 369 L 88 369 Z"
            fill={p.pants}
          />
          <path
            d="M 136 392 L 161 392 C 165 392 167 395 166 399 L 135 399 Z"
            fill={p.shoe}
          />
        </g>

        {/* Minimalist Desk */}
        <g>
          <line x1="218" y1="344" x2="218" y2="400" stroke={p.deskEdge} strokeWidth="4.2" strokeLinecap="round" />
          <line x1="146" y1="344" x2="146" y2="400" stroke={p.deskEdge} strokeWidth="3.4" strokeLinecap="round" opacity="0.65" />
          <rect
            x="130"
            y="338"
            width="104"
            height="9"
            rx="4.5"
            fill={p.deskTop}
            stroke={p.deskStroke}
            strokeWidth="1.2"
          />
        </g>

        {/* Student Upper Body (calm breathing) */}
        <motion.g
          animate={prefersReduced ? undefined : { y: [0, -1.8, 0] }}
          transition={{ duration: 3.6, repeat, ease: 'easeInOut' }}
        >
          {/* Sweater torso */}
          <path
            d="M 82 358 C 80 328 88 300 106 295 L 122 295 C 136 299 146 322 144 344 L 130 358 Z"
            fill={p.shirt}
          />
          <path
            d="M 82 358 C 80 330 87 304 103 296 L 106 322 C 107 340 110 352 116 358 Z"
            fill={p.shirtShade}
            opacity="0.5"
          />
          <path
            d="M 103 295 Q 115 303 124 296"
            stroke={p.shirtTrim}
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Neck */}
          <path
            d="M 109 283 C 109 292 109 296 116 298 C 122 296 123 292 123 283 Z"
            fill={p.skinShade}
          />

          {/* Near arm resting on laptop keyboard */}
          <g transform="translate(106, 308)">
            <motion.g
              animate={
                prefersReduced
                  ? { rotate: 0 }
                  : { rotate: [0, 1.8, -0.8, 1.4, -0.8, 0] }
              }
              transition={{ duration: cycle, repeat, ease: 'easeInOut' }}
            >
              <path
                d="M -6 0 C -8 18 0 28 20 28 L 26 18 C 12 18 10 10 10 0 Z"
                fill={p.shirt}
              />
              <path
                d="M 18 22 L 58 24 C 62 24 63 32 58 32 L 18 32 Z"
                fill={p.shirtShade}
              />
              <rect x="54" y="23.5" width="4" height="8" rx="2" fill={p.shirtTrim} />
              <ellipse cx="64" cy="27.5" rx="6.2" ry="4.2" fill={p.skin} />
            </motion.g>
          </g>

          {/* Student Head (attentive nod + gentle smile) */}
          <g transform="translate(116, 288)">
            <motion.g
              animate={
                prefersReduced
                  ? { rotate: -2 }
                  : { rotate: [-4, -2, 3, -1, 3.5, -2, -4] }
              }
              transition={{
                duration: cycle,
                times: [0, 0.24, 0.4, 0.54, 0.68, 0.84, 1],
                repeat,
                ease: 'easeInOut',
              }}
            >
              {/* Back hair */}
              <path
                d="M -20 -24 C -24 -44 -6 -58 14 -52 C 26 -48 30 -36 27 -24 C 14 -24 0 -18 -6 -6 C -14 -8 -18 -14 -20 -24 Z"
                fill={p.hair}
              />
              {/* Face */}
              <path
                d="M -10 -34 C -8 -45 6 -48 16 -43 C 24 -38 25 -26 24 -16 C 24 -7 18 -2 8 -2 C -2 -2 -10 -8 -11 -18 Z"
                fill={p.skin}
              />
              <circle cx="-8" cy="-21" r="4.8" fill={p.skinShade} />
              <ellipse cx="14" cy="-16.5" rx="3.8" ry="2" fill={p.cheek} opacity={isDark ? 0.22 : 0.24} />

              {/* Eye (natural blink) */}
              <g transform="translate(14, -24)">
                <motion.ellipse
                  cx="0"
                  cy="0"
                  rx="2.2"
                  ry="2.7"
                  fill="#1C1917"
                  animate={
                    prefersReduced
                      ? undefined
                      : { scaleY: [1, 1, 0.12, 1, 1] }
                  }
                  transition={{
                    duration: 4.3,
                    times: [0, 0.84, 0.89, 0.94, 1],
                    repeat,
                  }}
                />
                <circle cx="0.7" cy="-0.9" r="0.75" fill="#FFFFFF" />
              </g>

              {/* Eyebrow */}
              <path
                d="M 10 -31 Q 15 -33 19 -30.5"
                stroke={p.hair}
                strokeWidth="1.7"
                strokeLinecap="round"
                fill="none"
              />

              {/* Mouth */}
              <motion.path
                stroke="#8F5B46"
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
                initial={{ d: 'M 13 -10.5 Q 17 -9.5 20 -11' }}
                animate={
                  prefersReduced
                    ? { d: 'M 11.5 -11 Q 17 -7.4 21.5 -12' }
                    : {
                        d: [
                          'M 13 -10.5 Q 17 -9.5 20 -11',
                          'M 13 -10.5 Q 17 -9.5 20 -11',
                          'M 11.5 -11 Q 17 -7.2 21.5 -12',
                          'M 11.5 -11 Q 17 -7.2 21.5 -12',
                          'M 13 -10.5 Q 17 -9.5 20 -11',
                        ],
                      }
                }
                transition={{
                  duration: cycle,
                  times: [0, 0.56, 0.68, 0.88, 1],
                  repeat,
                }}
              />

              {/* Front hair */}
              <path
                d="M -18 -27 C -16 -46 6 -54 22 -42 C 26 -38 28 -32 26 -28 C 20 -35 11 -39 1 -35 C -6 -32 -8 -24 -10 -18 C -15 -19 -17 -22 -18 -27 Z"
                fill={p.hair}
              />
              <path
                d="M -2 -44 Q 9 -47 17 -39"
                stroke={p.hairHighlight}
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            </motion.g>
          </g>
        </motion.g>

        {/* Clean minimal laptop (no glow cone) */}
        <g>
          <path d="M 164 335 L 198 335 L 196 338 L 164 338 Z" fill={p.laptopBody} />
          <path d="M 194 336 L 209 306 L 212.5 307.5 L 197.5 337.5 Z" fill={p.laptopBody} />
          <line x1="193.5" y1="333" x2="207.5" y2="307" stroke={p.laptopScreen} strokeWidth="1.5" strokeLinecap="round" />
        </g>
        </motion.g>

        {/* ===================== AI TUTOR (RIGHT, MINIMALIST & FRIENDLY) ===================== */}
        {/* Subtle flat contact shadow */}
        <motion.g
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55, delay: 0.44, ease: entryEase }}
        >
          <motion.ellipse
            cx="326"
            cy="402"
            rx="36"
            ry="4"
            fill={p.shadow}
            animate={
              prefersReduced
                ? undefined
                : { rx: [36, 30, 36], opacity: [0.9, 0.55, 0.9] }
            }
            transition={{ duration: 3.8, repeat, ease: 'easeInOut' }}
          />
        </motion.g>

        {/* AI tutor entrance wrapper (pivots cleanly around center) */}
        <g transform="translate(326, 308)">
          <motion.g
            initial={prefersReduced ? false : { opacity: 0, y: 28, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.82, delay: 0.38, ease: entryEase }}
          >
            <g transform="translate(-326, -308)">
        {/* Entire floating AI companion (calm hover) */}
        <motion.g
          animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 3.8, repeat, ease: 'easeInOut' }}
        >
          {/* Far arm (subtle balance) */}
          <g transform="translate(360, 290)">
            <motion.g
              animate={prefersReduced ? undefined : { rotate: [0, 5, 0] }}
              transition={{ duration: 3.4, repeat, ease: 'easeInOut' }}
            >
              <path
                d="M -2 0 C 11 4 17 20 10 36 C 7 42 -1 39 1 32 C 5 20 3 11 -3 5 Z"
                fill={`url(#${uid}-shell)`}
                stroke={p.shellStroke}
                strokeWidth="1.3"
              />
            </motion.g>
          </g>

          {/* Clean matte body */}
          <path
            d="M 289 282 C 289 267 305 263 326 263 C 347 263 363 267 363 282 C 363 317 349 349 326 349 C 303 349 289 317 289 282 Z"
            fill={`url(#${uid}-shell)`}
            stroke={p.shellStroke}
            strokeWidth="1.4"
          />

          {/* Simple collar line */}
          <path
            d="M 300 276 Q 326 285 352 276"
            stroke={isDark ? 'rgba(23, 20, 18, 0.16)' : p.shellStroke}
            strokeWidth="1.2"
            fill="none"
          />

          {/* Subtle horizontal chest accent bar (replaces glowing reactor core) */}
          <rect
            x="312"
            y="299"
            width="28"
            height="5"
            rx="2.5"
            fill={p.visor}
            opacity="0.18"
          />
          <motion.rect
            x="312"
            y="299"
            width="28"
            height="5"
            rx="2.5"
            fill={p.accent}
            animate={prefersReduced ? undefined : { opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 2.6, repeat, ease: 'easeInOut' }}
          />

          {/* Minimalist waist trim */}
          <path
            d="M 304 326 Q 326 333 348 326"
            stroke={isDark ? 'rgba(23, 20, 18, 0.16)' : p.shellStroke}
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Near/Teaching Arm — clean rounded hand gesturing calmly toward student */}
          <g transform="translate(292, 286)">
            <motion.g
              animate={
                prefersReduced
                  ? { rotate: -8 }
                  : { rotate: [-12, -2, -16, -4, -12] }
              }
              transition={{
                duration: cycle,
                times: [0, 0.25, 0.5, 0.76, 1],
                repeat,
                ease: 'easeInOut',
              }}
            >
              <circle cx="0" cy="0" r="4.8" fill={p.shellMid} stroke={p.shellStroke} strokeWidth="1.2" />
              <path
                d="M -2 -4 L -26 -16 C -31 -19 -28 -26 -22 -23 L 3 -10 Z"
                fill={`url(#${uid}-shell)`}
                stroke={p.shellStroke}
                strokeWidth="1.3"
              />
              {/* Simple rounded mitten hand */}
              <circle cx="-26" cy="-21" r="5" fill={p.shellLight} stroke={p.shellStroke} strokeWidth="1.2" />
              <circle cx="-26" cy="-21" r="2" fill={p.accent} />
            </motion.g>
          </g>

          {/* AI Head (clean rounded capsule, gentle tilt) */}
          <g transform="translate(326, 255)">
            <motion.g
              animate={
                prefersReduced
                  ? { rotate: -3 }
                  : { rotate: [-3, -7, -2, 0, -5, -3] }
              }
              transition={{
                duration: cycle,
                times: [0, 0.22, 0.46, 0.7, 0.86, 1],
                repeat,
                ease: 'easeInOut',
              }}
            >
              {/* Minimal antenna */}
              <line x1="0" y1="-50" x2="0" y2="-61" stroke={p.shellDark} strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="0" cy="-63" r="3.8" fill={p.gold} />

              {/* Outer head shell */}
              <rect
                x="-36"
                y="-50"
                width="72"
                height="48"
                rx="22"
                fill={`url(#${uid}-shell)`}
                stroke={p.shellStroke}
                strokeWidth="1.4"
              />

              {/* Dark visor screen */}
              <rect
                x="-29"
                y="-42"
                width="54"
                height="32"
                rx="15"
                fill={p.visor}
                stroke={p.visorStroke}
                strokeWidth="1.1"
              />

              {/* Simple clean blinking eyes */}
              <g transform="translate(-4, -27)">
                <motion.g
                  animate={
                    prefersReduced
                      ? undefined
                      : { x: [-2, -3, -1, 0, -2], y: [0, 0.8, 0, 0.8, 0] }
                  }
                  transition={{ duration: cycle, repeat, ease: 'easeInOut' }}
                >
                  <g transform="translate(-9, 0)">
                    <motion.rect
                      x="-3.6"
                      y="-4.6"
                      width="7.2"
                      height="9.2"
                      rx="3.6"
                      fill={p.aiEye}
                      animate={
                        prefersReduced
                          ? undefined
                          : { scaleY: [1, 1, 0.14, 1, 1] }
                      }
                      transition={{
                        duration: 3.9,
                        times: [0, 0.85, 0.9, 0.95, 1],
                        repeat,
                      }}
                    />
                  </g>
                  <g transform="translate(9, 0)">
                    <motion.rect
                      x="-3.6"
                      y="-4.6"
                      width="7.2"
                      height="9.2"
                      rx="3.6"
                      fill={p.aiEye}
                      animate={
                        prefersReduced
                          ? undefined
                          : { scaleY: [1, 1, 0.14, 1, 1] }
                      }
                      transition={{
                        duration: 3.9,
                        times: [0, 0.85, 0.9, 0.95, 1],
                        repeat,
                      }}
                    />
                  </g>
                </motion.g>
              </g>

              {/* Minimal 3-bar talking indicator */}
              {[-5.5, 0, 5.5].map((ox, bi) => (
                <g key={bi} transform={`translate(${-4 + ox}, -14.5)`}>
                  <motion.rect
                    x="-1.2"
                    y="-2"
                    width="2.4"
                    height="4"
                    rx="1.2"
                    fill={bi === 1 ? p.gold : p.accentSoft}
                    animate={
                      prefersReduced
                        ? { scaleY: 0.7 }
                        : { scaleY: [0.45, 1.25, 0.55, 1.1, 0.45] }
                    }
                    transition={{
                      duration: 1.0 + bi * 0.12,
                      delay: bi * 0.1,
                      repeat,
                      ease: 'easeInOut',
                    }}
                  />
                </g>
              ))}
            </motion.g>
          </g>
        </motion.g>
            </g>
          </motion.g>
        </g>
      </svg>
      </div>
    </div>
  );
};

export default AIMentorAnimation;
