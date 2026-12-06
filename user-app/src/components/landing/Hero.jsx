import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export const Hero = ({ onExploreClick }) => {
  const navigate = useNavigate();
  const [activeNode, setActiveNode] = useState(null);

  // Nodes for the career intelligence platform visualization
  const careerNodes = [
    {
      id: 'agent-1',
      title: 'ATS Resume Engine',
      subtitle: 'Quantified Bullet Optimization',
      status: '98% ATS Pass',
      statusColor: '#2F6B4F',
      x: '15%',
      y: '22%',
      delay: 0.1,
      badge: 'NavAI Pro',
      metricA: 'ATS Pass: 98/100',
      metricB: 'Format: Workday & Lever',
    },
    {
      id: 'agent-2',
      title: 'Neural Screener',
      subtitle: 'JD Match & Gap Diagnostics',
      status: 'Deep Match 94%',
      statusColor: '#2F6B4F',
      x: '68%',
      y: '18%',
      delay: 0.25,
      badge: 'Diagnostics',
      metricA: 'Keyword Match: 94%',
      metricB: 'Skill Gaps: Identified',
    },
    {
      id: 'agent-3',
      title: 'Voice AI Interviewer',
      subtitle: 'Conversational Mock Drills',
      status: 'Full-Duplex Audio',
      statusColor: '#E7B65A',
      x: '38%',
      y: '58%',
      delay: 0.35,
      badge: 'NavAI Voice',
      isPrimary: true,
      metricA: 'Audio Latency: 280ms',
      metricB: 'Pacing: 135 WPM (Optimal)',
    },
    {
      id: 'agent-4',
      title: 'Question Generator',
      subtitle: 'Role Banks & STAR Rubrics',
      status: 'Calibrated',
      statusColor: '#2F6B4F',
      x: '75%',
      y: '68%',
      delay: 0.45,
      badge: 'STAR Prompts',
      metricA: 'Depth: Staff / Senior',
      metricB: 'Rubrics: Complete',
    },
  ];

  return (
    <section id="hero" className="relative min-h-screen w-full flex flex-col justify-between pt-28 pb-12 px-6 sm:px-10 lg:px-16 overflow-hidden">
      {/* Top / Main Hero Content Area - Asymmetric Editorial Layout */}
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10 my-auto">
        
        {/* Left Column: Big Editorial Typography */}
        <div className="lg:col-span-8 flex flex-col items-start pr-0 lg:pr-8">
          
          {/* Large Hero Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-[#17221B] font-['Inter',sans-serif] font-bold tracking-[-0.05em] leading-[0.92] select-none text-[clamp(3.4rem,7.5vw,7.8rem)] mb-8"
          >
            Master your next <br />
            <span className="inline-block relative">
              career move
              {/* Subtle gold accent underline dot */}
              <span className="absolute -bottom-1 right-0 w-2.5 h-2.5 rounded-full bg-[#E7B65A]" />
            </span> <br />
            <span className="text-[#2F6B4F] italic font-normal tracking-[-0.04em]">
              with Voice AI.
            </span>
          </motion.h1>

          {/* Supporting Statement & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl flex flex-col gap-6"
          >
            <p className="text-lg sm:text-xl text-[#667168] dark:text-[#A39E93] leading-relaxed font-normal tracking-[-0.015em]">
              The unified career intelligence engine. Build ATS-beating resumes, screen profiles against job descriptions, rehearse with real-time spoken voice mock interviews, and generate role-tailored question banks.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate('/register')}
                data-cursor="START"
                className="group relative inline-flex items-center justify-center px-7 py-3.5 text-sm sm:text-base font-medium tracking-tight text-[#F7F8F3] bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] hover:bg-[#25563e] dark:hover:opacity-95 rounded-full transition-all duration-300 shadow-[0_4px_20px_rgba(47,107,79,0.28)] dark:shadow-[0_4px_20px_rgba(255,112,40,0.35)] hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Build & Practice Free</span>
                <span className="ml-2 transform group-hover:translate-x-1 transition-transform duration-200">
                  →
                </span>
              </button>

              <button
                onClick={onExploreClick}
                data-cursor="EXPLORE"
                className="inline-flex items-center justify-center px-6 py-3.5 text-sm sm:text-base font-medium tracking-tight text-[#17221B] dark:text-[#F5F3F0] bg-transparent hover:bg-[#D8E8DC]/40 dark:hover:bg-white/5 border border-[#DDE3DD] dark:border-white/15 rounded-full transition-all duration-300 hover:border-[#2F6B4F]/40 dark:hover:border-[#FF7028]/40"
              >
                Explore features ↓
              </button>
            </div>
          </motion.div>
        </div>

        {/* Right Column / Interactive Career Intelligence Matrix — hidden on mobile, shown sm+ */}
        <div className="hidden sm:flex lg:col-span-4 relative h-[420px] sm:h-[480px] w-full mt-6 lg:mt-0 items-center justify-center">
          
          {/* Ambient Orbital Rings */}
          <div className="absolute w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] rounded-full border border-[#DDE3DD]/60 dark:border-white/10 border-dashed animate-[spin_40s_linear_infinite] pointer-events-none" />
          <div className="absolute w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] rounded-full border border-[#2F6B4F]/15 dark:border-[#FF7028]/25 pointer-events-none" />

          {/* Central Core Node */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.3 }}
            className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 shadow-[0_12px_36px_rgba(23,34,27,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.6)] flex flex-col items-center justify-center p-3 text-center group cursor-pointer hover:border-[#2F6B4F] dark:hover:border-[#FF7028] transition-all"
            data-cursor="CORE"
          >
            <div className="w-8 h-8 rounded-full bg-[#D8E8DC] dark:bg-[#FF7028]/20 flex items-center justify-center mb-1 text-[#2F6B4F] dark:text-[#FF7028]">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
              </svg>
            </div>
            <span className="text-[11px] font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight">NavAI Core</span>
            <span className="text-[9px] font-mono text-[#2F6B4F] dark:text-[#FF9B32]">Hiring Engine</span>
          </motion.div>

          {/* Dynamic Connected Node Pills */}
          {careerNodes.map((node) => (
            <motion.div
              key={node.id}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: node.delay }}
              onMouseEnter={() => setActiveNode(node.id)}
              onMouseLeave={() => setActiveNode(null)}
              style={{ left: node.x, top: node.y }}
              data-cursor="INSPECT"
              className={`absolute z-20 cursor-pointer transform -translate-x-1/2 -translate-y-1/2 p-3 sm:p-3.5 rounded-2xl border transition-all duration-300 shadow-sm ${
                activeNode === node.id || node.isPrimary
                  ? 'bg-[#FFFFFF] dark:bg-[#171514] border-[#2F6B4F] dark:border-[#FF7028] shadow-[0_10px_25px_rgba(47,107,79,0.12)] dark:shadow-[0_10px_25px_rgba(255,112,40,0.25)] scale-105'
                  : 'bg-[#FFFFFF]/90 dark:bg-[#111111]/95 backdrop-blur-md border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/50 dark:hover:border-[#FF7028]/50 hover:bg-[#FFFFFF] dark:hover:bg-[#171514]'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: node.statusColor }}
                />
                <span className="text-[11px] font-semibold text-[#17221B] dark:text-[#F5F3F0] tracking-tight font-['Inter',sans-serif]">
                  {node.title}
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#D8E8DC]/60 dark:bg-[#1E1B19] text-[#2F6B4F] dark:text-[#FF9B32] border dark:border-white/10">
                  {node.badge}
                </span>
              </div>
              <p className="text-[10px] text-[#667168] dark:text-[#8E8B85] line-clamp-1">{node.subtitle}</p>
              
              {/* Active Hover Telemetry Drawer */}
              {activeNode === node.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-2 pt-2 border-t border-[#DDE3DD] dark:border-white/10 text-[9px] font-mono text-[#2F6B4F] dark:text-[#FF7028] flex justify-between gap-3"
                >
                  <span>{node.metricA}</span>
                  <span>{node.metricB}</span>
                </motion.div>
              )}
            </motion.div>
          ))}

          {/* SVG Connecting threads between Core and Nodes */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-[#DDE3DD] dark:stroke-white/15 stroke-dasharray-[4_4]">
            <line x1="50%" y1="50%" x2="25%" y2="28%" strokeWidth="1.2" />
            <line x1="50%" y1="50%" x2="70%" y2="25%" strokeWidth="1.2" />
            <line x1="50%" y1="50%" x2="40%" y2="60%" strokeWidth="1.5" className="stroke-[#2F6B4F] dark:stroke-[#FF7028]" strokeDasharray="none" />
            <line x1="50%" y1="50%" x2="75%" y2="70%" strokeWidth="1.2" />
          </svg>
        </div>
      </div>

      {/* Bottom Editorial Scroll Cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="max-w-7xl mx-auto w-full flex items-center justify-between pt-8 border-t border-[#DDE3DD]/60 dark:border-white/10 text-[#667168] dark:text-[#8E8B85] text-xs font-mono"
      >
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028]" />
          <span>NAVAI VOICE + RESUME INTELLIGENCE // ONLINE</span>
        </div>

        <button
          onClick={onExploreClick}
          className="group flex items-center gap-2 text-[#17221B] dark:text-[#F5F3F0] hover:text-[#2F6B4F] dark:hover:text-[#FF7028] transition-colors focus:outline-none"
        >
          <span>Explore platform architecture</span>
          <span className="transform group-hover:translate-y-0.5 transition-transform duration-200">
            ↓
          </span>
        </button>

        <div className="hidden sm:block text-right">
          <span>PIPELINE: RESUME → SCREEN → INTERVIEW → OFFER</span>
        </div>
      </motion.div>
    </section>
  );
};
export default Hero;
