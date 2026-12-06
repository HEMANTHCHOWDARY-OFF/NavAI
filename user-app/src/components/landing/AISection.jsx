import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const AISection = () => {
  const [selectedCapability, setSelectedCapability] = useState('voice');

  const capabilities = [
    {
      id: 'resume',
      title: 'Resume AI',
      provider: 'Powered by NavAI Neural',
      label: 'Impact Quantification',
      description:
        'Rewrites passive work history into high-impact XYZ achievements (Accomplished [X], measured by [Y], by doing [Z]) with targeted industry keywords and clean ATS formatting.',
      metric: '99.2% deterministic ATS parsing',
      tools: ['XYZ Formula Synthesizer', 'Keyword Density Mapper', 'Zero-Glitch PDF Generator'],
    },
    {
      id: 'screening',
      title: 'Screening AI',
      provider: 'Powered by NavAI Neural',
      label: 'Diagnostic Match Scoring',
      description:
        'Audits your resume against specific target job descriptions. Detects missing keywords, calculates skill overlap percentages, and highlights recruiter red flags.',
      metric: '0-100% Hireability Index',
      tools: ['Keyword Gap Extractor', 'Competency Evaluator', 'Seniority Calibrator'],
    },
    {
      id: 'voice',
      title: 'Voice AI',
      provider: 'Powered by NavAI Ultra-Low Latency',
      label: 'Real-Time Conversational Turns',
      description:
        'Full-duplex spoken interview practice with sub-second response times. Asks realistic behavioral and technical follow-ups without awkward mechanical pauses.',
      metric: '<300ms speech latency',
      tools: ['Neural Speech-to-Text', 'Conversational AI', 'Natural Neural Speech Output'],
    },
    {
      id: 'evaluation',
      title: 'Evaluation AI',
      provider: 'Powered by NavAI Neural',
      label: 'Speech & Answer Post-Mortem',
      description:
        'Analyzes your spoken responses turn-by-turn. Generates comprehensive critiques on pacing (WPM), filler word frequency ("um", "like"), and STAR story structure.',
      metric: 'Turn-by-turn diagnostic breakdown',
      tools: ['Speech Pace Tracker', 'Filler Word Detector', 'STAR Framework Rubric'],
    },
  ];

  const currentCap = capabilities.find((c) => c.id === selectedCapability) || capabilities[0];

  return (
    <section id="intelligence" className="relative w-full py-28 sm:py-36 px-6 sm:px-10 lg:px-16 bg-transparent border-t border-[#DDE3DD] dark:border-white/10 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-xs font-mono tracking-widest text-[#2F6B4F] dark:text-[#FF7028] uppercase font-semibold block mb-3">
            03 // DUAL-CORE AI INFRASTRUCTURE
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] leading-[1.02]">
            Dual-engine intelligence <br />
            <span className="text-[#2F6B4F] dark:text-[#FF7028]">calibrated for hiring bars.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#667168] dark:text-[#8E8B85]">
            Combining ultra-low-latency voice processing for conversational interviews with deep neural reasoning for resume screening and optimization.
          </p>
        </div>

        {/* Central Visual Architecture Diagram */}
        <div className="relative max-w-4xl mx-auto min-h-[460px] flex items-center justify-center p-8 rounded-3xl bg-[#FFFFFF] dark:bg-[#0A0A0A] border border-[#DDE3DD] dark:border-white/10 shadow-[0_16px_40px_rgba(23,34,27,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.7)]">
          
          {/* Central AI Node */}
          <div className="relative z-20 flex flex-col items-center justify-center">
            <motion.div
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#17221B] dark:bg-[#111111] text-[#F7F8F3] dark:text-[#F5F3F0] flex flex-col items-center justify-center shadow-xl border-4 border-[#D8E8DC] dark:border-[#FF7028]/30"
            >
              <span className="text-[10px] font-mono text-[#E7B65A] dark:text-[#FFD078] uppercase tracking-wider">DUAL CORE</span>
              <span className="text-xl font-bold font-['Inter',sans-serif] tracking-tight">NavAI</span>
              <span className="text-[9px] font-mono text-[#D8E8DC]/80 dark:text-[#8E8B85]">Voice + Neural</span>
            </motion.div>
          </div>

          {/* 4 Radiating Capability Nodes */}
          <div className="absolute inset-0 p-6 flex flex-col justify-between pointer-events-none">
            {/* Top row: Resume AI & Screening AI */}
            <div className="flex justify-between items-start pointer-events-auto">
              <button
                onClick={() => setSelectedCapability('resume')}
                data-cursor="INSPECT"
                className={`p-4 rounded-2xl border text-left transition-all duration-300 max-w-[200px] sm:max-w-[240px] ${
                  selectedCapability === 'resume'
                    ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white border-[#2F6B4F] dark:border-[#FF7028] shadow-lg scale-105'
                    : 'bg-[#F7F8F3] dark:bg-[#111111] text-[#17221B] dark:text-[#F5F3F0] border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/40 dark:hover:border-[#FF7028]/40'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-2 h-2 rounded-full ${selectedCapability === 'resume' ? 'bg-[#E7B65A]' : 'bg-[#2F6B4F] dark:bg-[#FF7028]'}`} />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider">Resume AI</span>
                </div>
                <p className={`text-[11px] leading-tight ${selectedCapability === 'resume' ? 'text-white/80' : 'text-[#667168] dark:text-[#8E8B85]'}`}>
                  XYZ bullet quantification & ATS tuning
                </p>
              </button>

              <button
                onClick={() => setSelectedCapability('screening')}
                data-cursor="INSPECT"
                className={`p-4 rounded-2xl border text-left transition-all duration-300 max-w-[200px] sm:max-w-[240px] ${
                  selectedCapability === 'screening'
                    ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white border-[#2F6B4F] dark:border-[#FF7028] shadow-lg scale-105'
                    : 'bg-[#F7F8F3] dark:bg-[#111111] text-[#17221B] dark:text-[#F5F3F0] border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/40 dark:hover:border-[#FF7028]/40'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-2 h-2 rounded-full ${selectedCapability === 'screening' ? 'bg-[#E7B65A]' : 'bg-[#2F6B4F] dark:bg-[#FF7028]'}`} />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider">Screening AI</span>
                </div>
                <p className={`text-[11px] leading-tight ${selectedCapability === 'screening' ? 'text-white/80' : 'text-[#667168] dark:text-[#8E8B85]'}`}>
                  Job description match & gap audit
                </p>
              </button>
            </div>

            {/* Bottom row: Voice AI & Evaluation AI */}
            <div className="flex justify-between items-end pointer-events-auto">
              <button
                onClick={() => setSelectedCapability('voice')}
                data-cursor="INSPECT"
                className={`p-4 rounded-2xl border text-left transition-all duration-300 max-w-[200px] sm:max-w-[240px] ${
                  selectedCapability === 'voice'
                    ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white border-[#2F6B4F] dark:border-[#FF7028] shadow-lg scale-105'
                    : 'bg-[#F7F8F3] dark:bg-[#111111] text-[#17221B] dark:text-[#F5F3F0] border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/40 dark:hover:border-[#FF7028]/40'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-2 h-2 rounded-full ${selectedCapability === 'voice' ? 'bg-[#E7B65A]' : 'bg-[#2F6B4F] dark:bg-[#FF7028]'}`} />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider">Voice AI</span>
                </div>
                <p className={`text-[11px] leading-tight ${selectedCapability === 'voice' ? 'text-white/80' : 'text-[#667168] dark:text-[#8E8B85]'}`}>
                  Sub-second spoken mock drills via NavAI Voice
                </p>
              </button>

              <button
                onClick={() => setSelectedCapability('evaluation')}
                data-cursor="INSPECT"
                className={`p-4 rounded-2xl border text-left transition-all duration-300 max-w-[200px] sm:max-w-[240px] ${
                  selectedCapability === 'evaluation'
                    ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white border-[#2F6B4F] dark:border-[#FF7028] shadow-lg scale-105'
                    : 'bg-[#F7F8F3] dark:bg-[#111111] text-[#17221B] dark:text-[#F5F3F0] border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/40 dark:hover:border-[#FF7028]/40'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-2 h-2 rounded-full ${selectedCapability === 'evaluation' ? 'bg-[#E7B65A]' : 'bg-[#2F6B4F] dark:bg-[#FF7028]'}`} />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider">Evaluation AI</span>
                </div>
                <p className={`text-[11px] leading-tight ${selectedCapability === 'evaluation' ? 'text-white/80' : 'text-[#667168] dark:text-[#8E8B85]'}`}>
                  Pacing, filler words & STAR rubrics
                </p>
              </button>
            </div>
          </div>
        </div>

        {/* Active Capability Inspector Drawer */}
        <div className="max-w-4xl mx-auto mt-8 p-6 sm:p-8 rounded-3xl bg-[#FFFFFF] dark:bg-[#0A0A0A] border border-[#DDE3DD] dark:border-white/10 shadow-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentCap.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DDE3DD] dark:border-white/10 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono uppercase tracking-widest text-[#2F6B4F] dark:text-[#FF7028] font-bold">
                      CAPABILITY // {currentCap.title}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#D8E8DC] dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FFD078] border dark:border-white/10">
                      {currentCap.provider}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif]">
                    {currentCap.label}
                  </h3>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-[11px] font-mono text-[#667168] dark:text-[#8E8B85] block">PERFORMANCE METRIC</span>
                  <span className="text-sm font-mono font-bold text-[#2F6B4F] dark:text-[#FF9B32]">{currentCap.metric}</span>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[#667168] dark:text-[#A39E93] leading-relaxed">
                {currentCap.description}
              </p>

              <div className="pt-2">
                <span className="text-xs font-mono text-[#17221B] dark:text-[#F5F3F0] font-semibold block mb-2">Integrated Modules:</span>
                <div className="flex flex-wrap gap-2">
                  {currentCap.tools.map((tool, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs font-medium text-[#17221B] dark:text-[#E8E6E3]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
export default AISection;
