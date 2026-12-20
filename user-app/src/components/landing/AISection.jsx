import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Target, GitBranch, Mic } from 'lucide-react';

export const AISection = () => {
  const [selectedCapability, setSelectedCapability] = useState('voice');

  const capabilities = [
    {
      id: 'resume',
      title: 'Resume Intelligence',
      engine: 'Structured Generation',
      label: 'Quantified XYZ Bullet Synthesis',
      icon: FileText,
      description:
        'Rewrites passive project notes into high-impact XYZ achievements (Accomplished X, measured by Y, by doing Z) with role-relevant keywords and deterministic single-column PDF export.',
      metric: '99.2% ATS parse rate',
      tools: ['XYZ Formula Synthesizer', 'Keyword Density Mapper', 'Deterministic PDF Export'],
    },
    {
      id: 'screening',
      title: 'Screening Diagnostics',
      engine: 'Neural JD Matching',
      label: 'Gap & Seniority Calibration',
      icon: Target,
      description:
        'Audits your resume against any target job description. Surfaces missing technical requirements, calculates skill overlap, and flags seniority mismatches before you apply.',
      metric: '0–100% Hireability Index',
      tools: ['Keyword Gap Extractor', 'Competency Evaluator', 'Seniority Calibrator'],
    },
    {
      id: 'roadmap',
      title: 'Roadmap Synthesis',
      engine: 'Curriculum Graph',
      label: 'Role-Specific Learning Trees',
      icon: GitBranch,
      description:
        'Generates structured, branch-based learning roadmaps tailored to your target role—splitting every milestone into core concepts, hands-on practice tasks, and progress checkpoints.',
      metric: 'Curated + AI Custom Trees',
      tools: ['Spine & Branch Canvas', 'Core Concept Breakdown', 'Milestone Progress Sync'],
    },
    {
      id: 'voice',
      title: 'Voice & Evaluation',
      engine: 'Low-Latency Audio',
      label: 'Full-Duplex Mock Interviews',
      icon: Mic,
      description:
        'Conducts spoken technical and behavioral mock interviews with sub-second response turns, then scores your pacing (WPM), filler words, and STAR story structure.',
      metric: '<300ms speech latency',
      tools: ['Neural Speech-to-Text', 'Adaptive Follow-Ups', 'STAR & Pacing Rubric'],
    },
  ];

  const currentCap = capabilities.find((c) => c.id === selectedCapability) || capabilities[0];
  const CurrentIcon = currentCap.icon;

  return (
    <section
      id="intelligence"
      className="relative w-full py-20 sm:py-28 px-6 sm:px-10 lg:px-16 bg-transparent border-t border-[#DDE3DD] dark:border-white/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="max-w-2xl mb-12">
          <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#667168] dark:text-[#8E8B85] mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028]" />
            AI Engine
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] leading-[1.05]">
            Purpose-built intelligence,{' '}
            <span className="text-[#2F6B4F] dark:text-[#FF7028] italic font-normal">
              calibrated for hiring bars.
            </span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#667168] dark:text-[#A39E93] leading-relaxed">
            Low-latency voice processing pairs with structured reasoning for resumes, job screening, and personalized skill roadmaps.
          </p>
        </div>

        {/* 2-Column Interactive Architecture */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Selectable Capability List */}
          <div className="lg:col-span-5 flex flex-col gap-2.5">
            {capabilities.map((cap) => {
              const Icon = cap.icon;
              const isSelected = selectedCapability === cap.id;
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => setSelectedCapability(cap.id)}
                  data-cursor="INSPECT"
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex items-start gap-3.5 ${
                    isSelected
                      ? 'bg-[#FFFFFF] dark:bg-[#141414] border-[#2F6B4F] dark:border-[#FF7028] shadow-[0_8px_24px_rgba(47,107,79,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.5)]'
                      : 'bg-[#FFFFFF]/60 dark:bg-[#0E0E0E] border-[#DDE3DD] dark:border-white/10 hover:bg-[#FFFFFF] dark:hover:bg-[#141414] hover:border-[#2F6B4F]/40 dark:hover:border-white/20'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white'
                        : 'bg-[#F7F8F3] dark:bg-[#1A1A1A] text-[#667168] dark:text-[#A39E93]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                        {cap.title}
                      </span>
                      <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85]">
                        {cap.engine}
                      </span>
                    </div>
                    <p className="text-xs text-[#667168] dark:text-[#A39E93] mt-0.5 line-clamp-1">
                      {cap.label}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Active Capability Inspector Card */}
          <div className="lg:col-span-7 rounded-3xl bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 p-6 sm:p-8 shadow-[0_12px_36px_rgba(23,34,27,0.04)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.6)] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentCap.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col justify-between h-full gap-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#DDE3DD] dark:border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-[#D8E8DC] dark:bg-[#FF7028]/15 text-[#2F6B4F] dark:text-[#FF7028] flex items-center justify-center">
                        <CurrentIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[11px] font-mono text-[#2F6B4F] dark:text-[#FF9B32] uppercase tracking-wider font-semibold block">
                          {currentCap.engine}
                        </span>
                        <h3 className="text-xl sm:text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] tracking-tight">
                          {currentCap.label}
                        </h3>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F7F8F3] dark:bg-[#181818] border border-[#DDE3DD] dark:border-white/10">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E7B65A]" />
                      <span className="text-xs font-mono font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                        {currentCap.metric}
                      </span>
                    </div>
                  </div>

                  <p className="mt-5 text-sm sm:text-base text-[#667168] dark:text-[#A39E93] leading-relaxed">
                    {currentCap.description}
                  </p>
                </div>

                <div className="pt-5 border-t border-[#DDE3DD] dark:border-white/10">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] block mb-3">
                    Integrated Modules
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {currentCap.tools.map((tool) => (
                      <div
                        key={tool}
                        className="px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#161616] border border-[#DDE3DD] dark:border-white/10 text-xs font-medium text-[#17221B] dark:text-[#E8E6E3]"
                      >
                        {tool}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AISection;
