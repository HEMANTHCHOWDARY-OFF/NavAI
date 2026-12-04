import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export const CollaborationSection = () => {
  // Convergence slider value: 0 (raw experience) to 100 (fully optimized for hiring)
  const [convergence, setConvergence] = useState(65);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const humanTraits = [
    'Real-World Engineering Impact',
    'Authentic Career Milestones',
    'Deep Domain Problem-Solving',
    'Personal Leadership Stories',
  ];

  const aiTraits = [
    'Deterministic ATS Formatting',
    'XYZ Metric Bullet Restructuring',
    'Sub-Second Spoken Voice Simulation',
    'Objective STAR Rubric Scoring',
  ];

  return (
    <section id="voice-interview" className="relative w-full py-28 sm:py-36 px-6 sm:px-10 lg:px-16 bg-transparent border-t border-[#DDE3DD] overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-mono tracking-widest text-[#2F6B4F] uppercase font-semibold block mb-3">
            04 // CANDIDATE + AI SYMBIOSIS
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#17221B] font-['Inter',sans-serif] leading-[1.02]">
            Your authentic experience. <br />
            <span className="text-[#2F6B4F]">Engineered for the hiring bar.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#667168]">
            NavAI doesn't fabricate false credentials or generic template fluff. We take your genuine career story and translate it into the exact language, metrics, and spoken cadence that recruiters and engineering leads reward.
          </p>
        </div>

        {/* Interactive Convergence Playground */}
        <div className="relative max-w-5xl mx-auto rounded-3xl bg-[#FFFFFF] border border-[#DDE3DD] p-8 sm:p-12 shadow-[0_16px_40px_rgba(23,34,27,0.03)]">
          
          {/* Convergence Control Slider */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-8 mb-8 border-b border-[#DDE3DD]">
            <div>
              <span className="text-xs font-mono uppercase text-[#667168] block">Interactive Preparation Balance</span>
              <span className="text-sm font-semibold text-[#17221B]">Slide to synchronize Authentic Experience with AI Precision</span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-72">
              <span className="text-xs font-mono text-[#667168]">Raw Notes</span>
              <input
                type="range"
                min="0"
                max="100"
                value={convergence}
                onChange={(e) => setConvergence(Number(e.target.value))}
                className="w-full h-1.5 bg-[#DDE3DD] rounded-lg appearance-none cursor-pointer accent-[#2F6B4F]"
                data-cursor="ADJUST"
              />
              <span className="text-xs font-mono text-[#2F6B4F] font-bold">Offer-Ready</span>
            </div>
          </div>

          {/* Split Screen Stage */}
          <div className="relative min-h-[300px] flex flex-col md:flex-row items-center justify-between gap-8">
            
            {/* Left: The Candidate's Authentic Background */}
            <motion.div
              style={{
                x: isMobile ? 0 : (convergence / 100) * 80,
                opacity: 0.6 + (1 - convergence / 100) * 0.4,
              }}
              className="flex-1 w-full p-6 sm:p-8 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-[#2F6B4F] font-semibold">01 // THE CANDIDATE</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-white border border-[#DDE3DD] text-[#17221B]">Authentic Core</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#17221B] font-['Inter',sans-serif] mb-3">
                  Experience & Taste
                </h3>
                <p className="text-xs sm:text-sm text-[#667168] leading-relaxed mb-6">
                  You supply the true engineering battles, systems architecture decisions, company victories, and hard-earned technical intuition.
                </p>
              </div>

              <div className="space-y-2">
                {humanTraits.map((trait, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs font-medium text-[#17221B]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F]" />
                    <span>{trait}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Central Convergence Indicator */}
            <div className="relative z-10 flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-[#17221B] text-[#F7F8F3] flex items-center justify-center font-mono text-sm font-bold shadow-md">
                ↔
              </div>
              <span className="text-[10px] font-mono text-[#667168] mt-2 text-center whitespace-nowrap">
                {convergence > 80 ? 'HIGH-CONVERTING SYNC' : `${convergence}% CALIBRATED`}
              </span>
            </div>

            {/* Right: The NavAI Engine */}
            <motion.div
              style={{
                x: isMobile ? 0 : -(convergence / 100) * 80,
                opacity: 0.6 + (1 - convergence / 100) * 0.4,
              }}
              className="flex-1 w-full p-6 sm:p-8 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-[#2F6B4F] font-semibold">02 // NAVAI ENGINE</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-white border border-[#DDE3DD] text-[#2F6B4F]">Precision Core</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#17221B] font-['Inter',sans-serif] mb-3">
                  Metrics & Delivery
                </h3>
                <p className="text-xs sm:text-sm text-[#667168] leading-relaxed mb-6">
                  NavAI formats your bullet points into quantified XYZ statements, audits ATS keyword gaps, and conducts conversational voice rehearsals.
                </p>
              </div>

              <div className="space-y-2">
                {aiTraits.map((trait, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs font-medium text-[#17221B]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E7B65A]" />
                    <span>{trait}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Convergence Result Banner */}
          <div className="mt-8 pt-6 border-t border-[#DDE3DD] text-center">
            <span className="text-xs font-mono tracking-widest text-[#2F6B4F] uppercase font-semibold">
              PREPARATION OUTCOME //
            </span>
            <p className="text-base sm:text-lg font-medium text-[#17221B] mt-1">
              "You walk into the interview room with zero formatting doubts, high ATS keyword density, and articulate vocal confidence."
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
export default CollaborationSection;
