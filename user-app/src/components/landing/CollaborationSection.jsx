import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const CollaborationSection = () => {
  const [activeMode, setActiveMode] = useState('resume');

  const modes = [
    {
      id: 'resume',
      label: 'Resume Craft',
      humanTitle: 'Your real engineering & product work',
      humanPoints: [
        'Actual systems you built, migrated, or scaled',
        'Production metrics, latency wins, and team scope',
        'Authentic domain decisions and trade-offs',
      ],
      aiTitle: 'How NavAI sharpens it',
      aiPoints: [
        'Structures bullets into quantified XYZ statements',
        'Aligns phrasing to target JD keywords without fluff',
        'Exports deterministic, ATS-safe single-column PDFs',
      ],
    },
    {
      id: 'roadmap',
      label: 'Roadmap Planning',
      humanTitle: 'Your target role & current baseline',
      humanPoints: [
        'Skills you already command vs. gaps to close',
        'Your weekly study cadence and timeline',
        'Specific domains you want to specialize in',
      ],
      aiTitle: 'How NavAI sharpens it',
      aiPoints: [
        'Maps a structured spine of modules and subtopics',
        'Separates Core Concepts from hands-on Practice',
        'Tracks completion across templates or custom trees',
      ],
    },
    {
      id: 'voice',
      label: 'Voice Delivery',
      humanTitle: 'Your authentic stories & intuition',
      humanPoints: [
        'Real outage post-mortems and leadership moments',
        'Natural speaking style and technical reasoning',
        'Follow-up answers under realistic pressure',
      ],
      aiTitle: 'How NavAI sharpens it',
      aiPoints: [
        'Measures speaking pace (WPM) and filler-word habits',
        'Audits clarity against the STAR storytelling rubric',
        'Asks realistic, sub-second follow-up probes aloud',
      ],
    },
  ];

  const current = modes.find((m) => m.id === activeMode) || modes[0];

  return (
    <section
      id="voice-interview"
      className="relative w-full py-20 sm:py-28 px-6 sm:px-10 lg:px-16 bg-transparent border-t border-[#DDE3DD] dark:border-white/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#667168] dark:text-[#8E8B85] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E7B65A]" />
              Grounded AI
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] leading-[1.05]">
              Your real experience,{' '}
              <span className="text-[#2F6B4F] dark:text-[#FF7028] italic font-normal">
                clearly communicated.
              </span>
            </h2>
          </div>

          {/* Clean Mode Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveMode(m.id)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  activeMode === m.id
                    ? 'bg-[#17221B] dark:bg-[#FF7028] text-[#F7F8F3] dark:text-white'
                    : 'bg-[#FFFFFF] dark:bg-[#111111] text-[#667168] dark:text-[#A39E93] border border-[#DDE3DD] dark:border-white/10 hover:text-[#17221B] dark:hover:text-[#F5F3F0]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Two-Column Grounded Comparison Card */}
        <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 p-6 sm:p-10 shadow-[0_12px_36px_rgba(23,34,27,0.03)] dark:shadow-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8"
            >
              {/* Left: What you bring */}
              <div className="p-6 rounded-2xl bg-[#F7F8F3] dark:bg-[#161616] border border-[#DDE3DD] dark:border-white/10">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] block mb-2">
                  What you bring
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight mb-4">
                  {current.humanTitle}
                </h3>
                <ul className="space-y-2.5">
                  {current.humanPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#4A554E] dark:text-[#B2ADA7]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#17221B] dark:bg-[#F5F3F0] mt-1.5 flex-shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right: How NavAI sharpens it */}
              <div className="p-6 rounded-2xl bg-[#D8E8DC]/35 dark:bg-[#1A1613] border border-[#2F6B4F]/25 dark:border-[#FF7028]/30">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F6B4F] dark:text-[#FF9B32] font-semibold block mb-2">
                  How NavAI sharpens it
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight mb-4">
                  {current.aiTitle}
                </h3>
                <ul className="space-y-2.5">
                  {current.aiPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#17221B] dark:text-[#E8E6E3]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028] mt-1.5 flex-shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default CollaborationSection;
