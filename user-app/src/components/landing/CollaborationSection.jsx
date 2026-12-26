import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const CollaborationSection = () => {
  const [activeMode, setActiveMode] = useState('resume');

  const modes = [
    {
      id: 'resume',
      label: 'Resume Craft',
      humanTitle: 'Your real projects & work history',
      humanPoints: [
        'Actual projects you built, shipped, or maintained',
        'Measurable outcomes, tools used, and team scope',
        'Student or experienced structure tailored to your stage',
      ],
      aiTitle: 'How NavAI sharpens it',
      aiPoints: [
        'Refines your summary and bullet points for clarity and impact',
        'Lets you reorder, toggle, rename, or add custom sections',
        'Exports clean, single-column PDF and DOCX files',
      ],
    },
    {
      id: 'roadmap',
      label: 'Roadmap Planning',
      humanTitle: 'Your target role & current baseline',
      humanPoints: [
        'Skills you already command vs. gaps to close',
        'Your study cadence and learning goals',
        'Specific domains or technologies you want to focus on',
      ],
      aiTitle: 'How NavAI sharpens it',
      aiPoints: [
        'Offers 95 curated templates, AI creation, or a custom builder',
        'Separates Core Concepts from Practice & Application',
        'Tracks topic-by-topic progress inside your saved roadmaps',
      ],
    },
    {
      id: 'voice',
      label: 'Voice Delivery',
      humanTitle: 'Your authentic stories & reasoning',
      humanPoints: [
        'Real project walkthroughs, trade-offs, and debugging stories',
        'Your natural speaking style under interview questions',
        'Follow-up answers tailored to your resume context',
      ],
      aiTitle: 'How NavAI sharpens it',
      aiPoints: [
        'Scores Answer Quality, Clarity, Relevance, and Professionalism',
        'Breaks down Behavioral rounds across Situation, Task, Action, and Result',
        'Asks contextual follow-ups aloud with Ryan (UK) or Emma (US) voices',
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
            <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#667168] dark:text-[#969491] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E7B65A]" />
              Grounded AI
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] text-[#17221B] dark:text-[#F0EEEC] font-['Inter',sans-serif] leading-[1.05]">
              Your real experience,{' '}
              <span className="text-[#2F6B4F] dark:text-[#F0584D] italic font-normal">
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
                    ? 'bg-[#17221B] dark:bg-[#DC443C] text-[#F7F8F3] dark:text-white'
                    : 'bg-[#FFFFFF] dark:bg-[#101012] text-[#667168] dark:text-[#A8A6A3] border border-[#DDE3DD] dark:border-white/10 hover:text-[#17221B] dark:hover:text-[#F0EEEC]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Two-Column Grounded Comparison Card */}
        <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 p-6 sm:p-10 shadow-[0_12px_36px_rgba(23,34,27,0.03)] dark:shadow-none">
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
              <div className="p-6 rounded-2xl bg-[#F7F8F3] dark:bg-[#161619] border border-[#DDE3DD] dark:border-white/10">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#969491] block mb-2">
                  What you bring
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#17221B] dark:text-[#F0EEEC] tracking-tight mb-4">
                  {current.humanTitle}
                </h3>
                <ul className="space-y-2.5">
                  {current.humanPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#4A554E] dark:text-[#B5B3B0]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#17221B] dark:bg-[#F0EEEC] mt-1.5 flex-shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right: How NavAI sharpens it */}
              <div className="p-6 rounded-2xl bg-[#D8E8DC]/35 dark:bg-[#19191C] border border-[#2F6B4F]/25 dark:border-[#F0584D]/30">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F6B4F] dark:text-[#F47167] font-semibold block mb-2">
                  How NavAI sharpens it
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#17221B] dark:text-[#F0EEEC] tracking-tight mb-4">
                  {current.aiTitle}
                </h3>
                <ul className="space-y-2.5">
                  {current.aiPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#17221B] dark:text-[#E5E3E1]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F] dark:bg-[#DC443C] mt-1.5 flex-shrink-0" />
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
