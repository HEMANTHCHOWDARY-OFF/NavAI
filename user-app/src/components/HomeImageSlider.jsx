import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';

const DEFAULT_SLIDES = [
  {
    id: 'resume-builder',
    badge: 'Resume Studio',
    title: 'Build ATS-Ready Resumes',
    subtitle: 'Craft clean single-column resumes designed to pass scanners.',
    ctaLabel: 'Explore',
    actionId: 'resume-builder',
    gradientClass: 'bg-gradient-to-r from-[#0F5132] via-[#1C744A] to-[#34A86B]',
    preview: (
      <div className="w-[235px] xl:w-[265px] rounded-2xl bg-[#ECFDF5] text-[#0F3D2E] p-4 shadow-[0_18px_40px_rgba(0,0,0,0.28)] border border-white/60 transform -rotate-2 group-hover/card:rotate-0 transition-transform duration-300">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1C744A]" />
            <span className="text-[11px] font-bold tracking-tight text-[#0F5132]">NavAI Studio</span>
          </div>
          <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-[#1C744A]/15 text-[#0F5132]">
            ATS Format
          </span>
        </div>
        <p className="text-base font-extrabold leading-tight tracking-tight text-[#0B2E22]">
          Your Next <span className="text-[#16A34A]">Resume</span> Is Ready.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {['Single-Column', 'PDF', 'DOCX', 'Clean'].map((tag) => (
            <span
              key={tag}
              style={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(28, 116, 74, 0.18)' }}
              className="text-[9.5px] font-semibold px-2 py-0.5 rounded-md border text-[#14532D] shadow-2xs"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-3.5 pt-2.5 border-t border-[#1C744A]/15 flex items-center justify-between">
          <span className="text-[9px] font-medium text-[#166534]">Export in 1 click</span>
          <span className="text-[9.5px] font-bold px-2.5 py-1 rounded-full bg-[#0F5132] text-white">
            Open Builder →
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'resume-screener',
    badge: 'ATS Screener',
    title: 'Benchmark Any Resume',
    subtitle: 'Spot missing keywords, gaps, and match scores before applying.',
    ctaLabel: 'Screen Now',
    actionId: 'resume-screener',
    gradientClass: 'bg-gradient-to-r from-[#A6330A] via-[#DF5613] to-[#F59E0B]',
    preview: (
      <div className="w-[235px] xl:w-[265px] rounded-2xl bg-[#FFF7ED] text-[#431407] p-4 shadow-[0_18px_40px_rgba(0,0,0,0.28)] border border-white/60 transform -rotate-2 group-hover/card:rotate-0 transition-transform duration-300">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] font-bold tracking-tight text-[#9A3412]">ATS Match Report</span>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#EA580C] text-white">
            92%
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#FED7AA] overflow-hidden mb-3">
          <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-[#EA580C] to-[#16A34A]" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['✓ React', '✓ Node.js', '✓ SQL', '+ Docker'].map((chip) => (
            <span
              key={chip}
              style={
                chip.startsWith('✓')
                  ? undefined
                  : { backgroundColor: '#FFFFFF', borderColor: 'rgba(253, 186, 116, 0.9)' }
              }
              className={`text-[9.5px] font-semibold px-2 py-0.5 rounded-md border ${
                chip.startsWith('✓')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'text-orange-700'
              }`}
            >
              {chip}
            </span>
          ))}
        </div>
        <div className="mt-3 pt-2.5 border-t border-orange-200/70 flex items-center justify-between">
          <span className="text-[9px] font-medium text-[#9A3412]">Instant keyword audit</span>
          <span className="text-[9.5px] font-bold px-2.5 py-1 rounded-full bg-[#C2410C] text-white">
            View Fixes →
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'ai-interview',
    badge: 'Live Practice',
    title: 'AI Mock Interviews',
    subtitle: 'Practice spoken HR, technical, and behavioral rounds in real time.',
    ctaLabel: 'Start Now',
    actionId: 'ai-interview',
    gradientClass: 'bg-gradient-to-r from-[#2E1A6B] via-[#4C249F] to-[#7C3AED]',
    preview: (
      <div className="w-[235px] xl:w-[265px] rounded-2xl bg-[#F5F3FF] text-[#2E1065] p-4 shadow-[0_18px_40px_rgba(0,0,0,0.28)] border border-white/60 transform -rotate-2 group-hover/card:rotate-0 transition-transform duration-300">
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center gap-1 text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            LIVE SESSION
          </span>
          <span className="text-[10px] font-semibold text-[#5B21B6]">Technical</span>
        </div>
        <p className="text-[13px] font-extrabold leading-snug text-[#2E1065]">
          Real-Time Vocal Drills & Scoring
        </p>
        <div
          style={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(196, 181, 253, 0.6)' }}
          className="mt-3 flex items-end justify-center gap-1 h-7 px-3 rounded-xl border py-1.5"
        >
          {[35, 70, 50, 95, 60, 85, 45, 75, 40, 90, 55, 65].map((h, i) => (
            <span
              key={i}
              className="w-1 rounded-full bg-gradient-to-t from-[#5B21B6] to-[#A78BFA]"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[9px] font-medium text-[#5B21B6]">AI feedback per answer</span>
          <span className="text-[9.5px] font-bold px-2.5 py-1 rounded-full bg-[#4C1D95] text-white">
            Join →
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'roadmap',
    badge: 'Career Roadmap',
    title: 'Visual Learning Paths',
    subtitle: 'Follow structured modules, sub-topics, and track mastery with AI guidance.',
    ctaLabel: 'Open Roadmap',
    actionId: 'roadmap',
    gradientClass: 'bg-gradient-to-r from-[#1A3626] via-[#2F6B4F] to-[#4A8F6B]',
    preview: (
      <div className="w-[235px] xl:w-[265px] rounded-2xl bg-[#FFFDF2] text-[#17221B] p-4 shadow-[0_18px_40px_rgba(0,0,0,0.28)] border border-white/60 transform -rotate-2 group-hover/card:rotate-0 transition-transform duration-300">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] font-bold tracking-tight text-[#17221B]">Roadmap Path</span>
          <span className="text-[9.5px] font-semibold px-2 py-0.5 rounded-full bg-[#E7B65A]/45 text-[#17221B]">
            Mastery
          </span>
        </div>
        <p className="text-[13px] font-extrabold leading-snug text-[#17221B]">
          Step-by-Step Milestones.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {['DSA', 'Frontend', 'Backend', 'System Design'].map((tag) => (
            <span
              key={tag}
              style={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(23, 34, 27, 0.2)' }}
              className="text-[9.5px] font-semibold px-2 py-0.5 rounded-md border text-[#2F6B4F]"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-3 pt-2.5 border-t border-[#DDE3DD] flex items-center justify-between">
          <span className="text-[9px] font-medium text-[#667168]">Track progress live</span>
          <span className="text-[9.5px] font-bold px-2.5 py-1 rounded-full bg-[#17221B] text-white">
            Explore →
          </span>
        </div>
      </div>
    ),
  },
];

const AUTOPLAY_MS = 4500;
const GAP_PX = 16;

const HomeImageSlider = ({
  slides = DEFAULT_SLIDES,
  onSlideAction,
  autoPlayInterval = AUTOPLAY_MS,
  className = '',
  compact = false,
}) => {
  const count = slides.length;
  // Clone slides at the end for seamless right-to-left infinite looping
  const extendedSlides = [...slides, ...slides];
  const [index, setIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => setContainerWidth(el.offsetWidth);
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const goToNext = useCallback(() => {
    setIsTransitioning(true);
    setIndex((prev) => prev + 1);
  }, []);

  const goToIndex = useCallback((targetIdx) => {
    setIsTransitioning(true);
    setIndex(targetIdx);
  }, []);

  // Silently snap back to real index when reaching cloned slides
  useEffect(() => {
    if (index >= count) {
      const timeout = setTimeout(() => {
        setIsTransitioning(false);
        setIndex(index % count);
      }, 650);
      return () => clearTimeout(timeout);
    }
  }, [index, count]);

  // Re-enable transitions after an instant snap
  useEffect(() => {
    if (!isTransitioning) {
      const raf = requestAnimationFrame(() => setIsTransitioning(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [isTransitioning]);

  useEffect(() => {
    if (isPaused || count <= 1) return;
    const timer = setInterval(goToNext, autoPlayInterval);
    return () => clearInterval(timer);
  }, [isPaused, count, autoPlayInterval, goToNext]);

  if (!count) return null;

  const activeDot = index % count;
  // On desktop, active card takes ~74% so the next card clearly peeks on the right.
  // On compact mobile, active card takes ~88% so a subtle edge peeks.
  const cardWidth = containerWidth
    ? Math.round(containerWidth * (compact ? 0.88 : 0.74))
    : compact
    ? 300
    : 680;
  const stepPx = cardWidth + GAP_PX;
  const offsetX = -(index * stepPx);

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden select-none ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="NavAI feature highlights"
    >
      {/* Horizontal sliding track (right-to-left movement) */}
      <motion.div
        className="flex items-stretch"
        style={{ gap: `${GAP_PX}px` }}
        animate={{ x: offsetX }}
        transition={
          isTransitioning
            ? { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0 }
        }
      >
        {extendedSlides.map((slide, idx) => {
          const isActive = idx === index;
          return (
            <div
              key={`${slide.id}-${idx}`}
              onClick={() => {
                if (!isActive) {
                  goToIndex(idx % count);
                } else if (onSlideAction) {
                  onSlideAction(slide.actionId);
                }
              }}
              style={{ width: `${cardWidth}px`, minWidth: `${cardWidth}px` }}
              className={`group/card relative overflow-hidden rounded-3xl cursor-pointer transition-opacity duration-500 shadow-[0_10px_30px_rgba(15,23,42,0.12)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)] ${
                compact ? 'h-[195px] p-5' : 'h-[240px] sm:h-[260px] lg:h-[275px] p-6 sm:p-8 lg:p-9'
              } ${slide.gradientClass} ${
                isActive ? 'opacity-100' : 'opacity-70 hover:opacity-90'
              }`}
            >
              {/* Soft subtle ambient glow */}
              <div
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.14)' }}
                className="absolute -top-20 -right-12 w-72 h-72 rounded-full blur-3xl pointer-events-none"
              />
              <div
                style={{ backgroundColor: 'rgba(0, 0, 0, 0.15)' }}
                className="absolute -bottom-24 left-1/4 w-64 h-64 rounded-full blur-3xl pointer-events-none"
              />

              {/* Inner Layout: Left text & CTA, Right tilted preview card */}
              <div className="relative z-10 h-full flex items-center justify-between gap-6">
                <div className="flex flex-col justify-between h-full min-w-0 flex-1">
                  <div>
                    {/* Top Pill Badge */}
                    <span
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        borderColor: 'rgba(255, 255, 255, 0.28)',
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border backdrop-blur-xs text-[11px] font-medium text-white mb-3"
                    >
                      <span
                        style={{ backgroundColor: '#FFFFFF' }}
                        className="w-1.5 h-1.5 rounded-full"
                      />
                      {slide.badge}
                    </span>

                    {/* Bold White Title */}
                    <h2
                      className={`${
                        compact
                          ? 'text-lg font-extrabold leading-snug'
                          : 'text-xl sm:text-2xl lg:text-[30px] font-extrabold leading-[1.12]'
                      } text-white tracking-tight`}
                    >
                      {slide.title}
                    </h2>

                    {/* Short Subtitle */}
                    <p
                      className={`mt-1.5 ${
                        compact ? 'text-[11px] line-clamp-2' : 'text-xs sm:text-sm max-w-md'
                      } text-white/85 leading-relaxed`}
                    >
                      {slide.subtitle}
                    </p>
                  </div>

                  {/* White Pill CTA + Bottom-Left Progress Bars */}
                  <div className="flex flex-col items-start gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isActive) {
                          goToIndex(idx % count);
                        } else if (onSlideAction) {
                          onSlideAction(slide.actionId);
                        }
                      }}
                      style={{ backgroundColor: '#FFFFFF', color: '#171615' }}
                      className={`inline-flex items-center gap-2 rounded-full font-semibold shadow-sm hover:opacity-90 active:scale-[0.98] transition-all ${
                        compact ? 'px-3.5 py-1.5 text-[11px]' : 'px-5 py-2 text-xs sm:text-sm'
                      }`}
                    >
                      <span>{slide.ctaLabel}</span>
                      <span aria-hidden="true">→</span>
                    </button>

                    {/* Segmented horizontal progress bars (GeeksforGeeks style) */}
                    <div className="flex items-center gap-1.5">
                      {slides.map((dotSlide, dotIdx) => {
                        const isDotActive = dotIdx === activeDot;
                        return (
                          <button
                            key={dotSlide.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              goToIndex(dotIdx);
                            }}
                            aria-label={`Go to slide ${dotIdx + 1}: ${dotSlide.title}`}
                            aria-current={isDotActive ? 'true' : undefined}
                            style={{
                              backgroundColor: isDotActive
                                ? '#FFFFFF'
                                : 'rgba(255, 255, 255, 0.35)',
                            }}
                            className={`h-1 rounded-full transition-all duration-300 hover:opacity-90 ${
                              isDotActive ? 'w-7' : 'w-3.5'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Side: Tilted UI Mockup Preview Card (hidden on very narrow mobile) */}
                {!compact && slide.preview && (
                  <div className="hidden lg:flex items-center justify-center flex-shrink-0 pr-2">
                    {slide.preview}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
};

export default HomeImageSlider;
