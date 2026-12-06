import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const FeatureExperience = () => {
  const [activeTab, setActiveTab] = useState('builder'); // 'builder' | 'screener' | 'interview' | 'questions'
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationLog, setSimulationLog] = useState('');

  const tabs = [
    { id: 'builder', label: 'ATS Resume Builder', badge: 'Live Preview' },
    { id: 'screener', label: 'Resume Screener', badge: 'Match 92%' },
    { id: 'interview', label: 'Voice AI Interview', badge: 'NavAI Voice' },
    { id: 'questions', label: 'Question Bank', badge: 'STAR Rubric' },
  ];

  const handleSimulate = () => {
    setIsSimulating(true);
    setSimulationLog('Running neural diagnostic analysis...');
    setTimeout(() => {
      if (activeTab === 'builder') {
        setSimulationLog('NavAI enhanced 4 bullet points with quantified metrics. ATS score: 99/100.');
      } else if (activeTab === 'screener') {
        setSimulationLog('Identified 3 missing job description keywords: ["Kubernetes", "gRPC", "Observability"].');
      } else if (activeTab === 'interview') {
        setSimulationLog('Simulated voice response evaluated: 134 WPM, 0 filler words, clear technical depth.');
      } else {
        setSimulationLog('Synthesized 5 Staff-level system design and behavioral STAR prompts.');
      }
      setIsSimulating(false);
    }, 1800);
  };

  return (
    <section id="features" className="relative w-full py-28 sm:py-36 px-6 sm:px-10 lg:px-16 bg-transparent border-t border-[#DDE3DD] overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="mb-14">
          <span className="text-xs font-mono tracking-widest text-[#2F6B4F] uppercase font-semibold block mb-3">
            02 // THE NAVAI SUITE
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#17221B] font-['Inter',sans-serif] max-w-3xl leading-[1.02]">
            Four specialized tools. <br />
            <span className="text-[#2F6B4F]">One hiring advantage.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#667168] max-w-xl">
            Switch between writing ATS-tailored resumes, auditing job descriptions, practicing full-duplex spoken interviews, and generating question banks.
          </p>
        </div>

        {/* Tab Selector Controls */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setSimulationLog('');
              }}
              data-cursor="SWITCH"
              className={`flex items-center gap-2.5 px-4 py-2 rounded-full text-xs font-mono transition-all duration-200 focus:outline-none ${
                activeTab === tab.id
                  ? 'bg-[#17221B] dark:bg-[#FF7028] text-[#F7F8F3] dark:text-white shadow-sm'
                  : 'bg-[#FFFFFF] dark:bg-[#111111] text-[#667168] dark:text-[#A39E93] border border-[#DDE3DD] dark:border-white/10 hover:text-[#17221B] dark:hover:text-[#F5F3F0] hover:border-[#17221B]/30 dark:hover:border-white/20'
              }`}
            >
              <span className="font-medium">{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded ${
                  activeTab === tab.id
                    ? 'bg-[#2F6B4F] dark:bg-white/20 text-white'
                    : 'bg-[#D8E8DC] dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FFD078]'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          ))}
        </div>

        {/* Central High-Fidelity Interactive Platform Mockup */}
        <div className="relative rounded-3xl bg-[#FFFFFF] dark:bg-[#0A0A0A] border border-[#DDE3DD] dark:border-white/10 shadow-[0_20px_50px_rgba(23,34,27,0.06)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.8)] overflow-hidden">
          
          {/* Top Window Bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#DDE3DD] dark:border-white/10 bg-[#F7F8F3]/60 dark:bg-[#111111] backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#DDE3DD] dark:bg-white/20" />
              <span className="w-3 h-3 rounded-full bg-[#DDE3DD] dark:bg-white/20" />
              <span className="w-3 h-3 rounded-full bg-[#DDE3DD] dark:bg-white/20" />
              <span className="ml-4 text-xs font-mono text-[#667168] dark:text-[#8E8B85]">
                navai / <span className="text-[#17221B] dark:text-[#F5F3F0] font-semibold">
                  {activeTab === 'builder' && 'resume-builder.ats'}
                  {activeTab === 'screener' && 'candidate-jd-screen.diag'}
                  {activeTab === 'interview' && 'voice-ai-session.live'}
                  {activeTab === 'questions' && 'question-synthesizer.star'}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleSimulate}
                disabled={isSimulating}
                data-cursor="TRIGGER"
                className="px-3.5 py-1.5 text-xs font-medium bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] hover:bg-[#25563e] dark:hover:opacity-95 text-white rounded-lg transition-colors focus:outline-none disabled:opacity-50 flex items-center gap-1.5 shadow-sm dark:shadow-[0_2px_12px_rgba(255,112,40,0.35)]"
              >
                {isSimulating ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <span>⚡ Run AI Test</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Interactive Workspace Body */}
          <div className="grid grid-cols-1 md:grid-cols-12 min-h-[480px]">
            
            {/* Left Sidebar: NavAI Navigation Menu */}
            <div className="md:col-span-3 border-r border-[#DDE3DD] dark:border-white/10 p-4 bg-[#F7F8F3]/30 dark:bg-[#0A0A0A]/70 hidden md:block">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] block mb-3">
                Workspace Modules
              </span>
              
              <div className="space-y-1 text-xs">
                <div
                  onClick={() => setActiveTab('builder')}
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                    activeTab === 'builder'
                      ? 'bg-[#D8E8DC]/50 dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FF7028] font-semibold'
                      : 'text-[#667168] dark:text-[#A39E93] hover:bg-[#F7F8F3] dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span>📄</span>
                    <span>Resume Builder</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#2F6B4F] dark:text-[#FF7028]">ATS</span>
                </div>

                <div
                  onClick={() => setActiveTab('screener')}
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                    activeTab === 'screener'
                      ? 'bg-[#D8E8DC]/50 dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FF7028] font-semibold'
                      : 'text-[#667168] dark:text-[#A39E93] hover:bg-[#F7F8F3] dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span>🎯</span>
                    <span>Resume Screener</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#2F6B4F] dark:text-[#FF7028]">Match</span>
                </div>

                <div
                  onClick={() => setActiveTab('interview')}
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                    activeTab === 'interview'
                      ? 'bg-[#D8E8DC]/50 dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FF7028] font-semibold'
                      : 'text-[#667168] dark:text-[#A39E93] hover:bg-[#F7F8F3] dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span>🎙️</span>
                    <span>Voice AI Interview</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#E7B65A] font-bold">LIVE</span>
                </div>

                <div
                  onClick={() => setActiveTab('questions')}
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                    activeTab === 'questions'
                      ? 'bg-[#D8E8DC]/50 dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FF7028] font-semibold'
                      : 'text-[#667168] dark:text-[#A39E93] hover:bg-[#F7F8F3] dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span>💡</span>
                    <span>Question Generator</span>
                  </div>
                  <span className="font-mono text-[10px] dark:text-[#FFD078]">STAR</span>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-[#DDE3DD] dark:border-white/10">
                <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] block mb-2">TARGET CALIBRATION</span>
                <div className="p-2.5 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-[11px] space-y-1">
                  <div className="font-semibold text-[#17221B] dark:text-[#F5F3F0]">Staff Full-Stack Engineer</div>
                  <div className="text-[10px] text-[#667168] dark:text-[#8E8B85]">Tier-1 Tech · Level L6</div>
                  <div className="w-full bg-[#DDE3DD] dark:bg-white/10 h-1.5 rounded-full overflow-hidden mt-2">
                    <div className="bg-[#2F6B4F] dark:bg-[#FF7028] h-full w-[94%]" />
                  </div>
                  <div className="flex justify-between text-[9px] font-mono text-[#2F6B4F] dark:text-[#FF7028] pt-0.5">
                    <span>Readiness Index</span>
                    <span>94%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Center & Right Stage: Interactive Module Simulation */}
            <div className="md:col-span-9 p-6 flex flex-col justify-between">
              
              {/* TAB 1: RESUME BUILDER */}
              {activeTab === 'builder' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#DDE3DD] dark:border-white/10 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-[#17221B] dark:text-[#F5F3F0]">Executive ATS Resume Draft</h4>
                      <p className="text-xs text-[#667168] dark:text-[#8E8B85]">Single-column layout optimized for automated screening parsers</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-[#D8E8DC] dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FFD078] border dark:border-white/10 text-xs font-mono font-bold">
                        ATS Score: 98/100
                      </span>
                      <span className="px-2 py-1 rounded text-[10px] font-mono bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-[#E8E6E3]">
                        PDF Export Ready
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Live Section Editor */}
                    <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-[#2F6B4F] dark:text-[#FF7028]">EXPERIENCE BLOCK 01</span>
                        <span className="text-[10px] text-[#667168] dark:text-[#8E8B85]">Senior Software Engineer</span>
                      </div>
                      <div className="p-3 bg-white dark:bg-[#171514] rounded-xl border border-[#DDE3DD] dark:border-white/10 text-xs space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                          <span>Stripe · Core Infrastructure</span>
                          <span className="text-[#667168] dark:text-[#8E8B85] font-mono text-[10px]">2022 — Present</span>
                        </div>
                        <ul className="list-disc list-inside text-[#17221B] dark:text-[#E8E6E3] space-y-1.5 text-[11px] leading-relaxed">
                          <li>
                            Architected distributed event-driven payment routing engine processing <span className="font-semibold text-[#2F6B4F] dark:text-[#FF9B32]">$24M+ daily volume</span> with <span className="font-semibold text-[#2F6B4F] dark:text-[#FF9B32]">99.999% availability</span>.
                          </li>
                          <li>
                            Spearheaded zero-downtime database sharding across PostgreSQL cluster, slashing p99 latency from <span className="font-semibold text-[#2F6B4F] dark:text-[#FF9B32]">480ms to 65ms</span>.
                          </li>
                        </ul>
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#667168] dark:text-[#8E8B85]">
                        <span>✓ XYZ Metric Formula</span>
                        <span className="text-[#2F6B4F] dark:text-[#FF7028]">✓ Active Verbs Checked</span>
                      </div>
                    </div>

                    {/* ATS Verification Matrix */}
                    <div className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 space-y-3 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-mono font-bold text-[#17221B] dark:text-[#F5F3F0] block mb-2">ATS COMPLIANCE AUDIT</span>
                        <div className="space-y-2 text-xs">
                          <div className="flex items-center justify-between p-2 rounded-lg bg-[#D8E8DC]/30 dark:bg-[#171514] border border-[#2F6B4F]/20 dark:border-white/10">
                            <span className="text-[#17221B] dark:text-[#E8E6E3]">Standard Section Headers</span>
                            <span className="font-mono text-[#2F6B4F] dark:text-[#FF9B32] font-bold">PASSED</span>
                          </div>
                          <div className="flex items-center justify-between p-2 rounded-lg bg-[#D8E8DC]/30 dark:bg-[#171514] border border-[#2F6B4F]/20 dark:border-white/10">
                            <span className="text-[#17221B] dark:text-[#E8E6E3]">Date Format Consistency</span>
                            <span className="font-mono text-[#2F6B4F] dark:text-[#FF9B32] font-bold">ISO / PASSED</span>
                          </div>
                          <div className="flex items-center justify-between p-2 rounded-lg bg-[#D8E8DC]/30 dark:bg-[#171514] border border-[#2F6B4F]/20 dark:border-white/10">
                            <span className="text-[#17221B] dark:text-[#E8E6E3]">Table-Free Single Stream Layout</span>
                            <span className="font-mono text-[#2F6B4F] dark:text-[#FF9B32] font-bold">PASSED</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-[11px] text-[#667168] dark:text-[#8E8B85]">
                        <span className="font-bold text-[#17221B] dark:text-[#F5F3F0] block mb-1">AI Recommendation:</span>
                        Your experience metrics are in the top 2% of engineering candidates. Ready to export to PDF.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: RESUME SCREENER */}
              {activeTab === 'screener' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#DDE3DD] dark:border-white/10 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-[#17221B] dark:text-[#F5F3F0]">Target Job Screening Diagnostic</h4>
                      <p className="text-xs text-[#667168] dark:text-[#8E8B85]">Comparing resume against: "Senior Backend / Distributed Systems Engineer"</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] text-white text-xs font-mono font-bold shadow-sm">
                        92% Match Score
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 text-center">
                      <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] uppercase block mb-1">TECHNICAL SKILLS MATCH</span>
                      <span className="text-3xl font-bold text-[#2F6B4F] dark:text-[#FF7028] font-mono">95%</span>
                      <p className="text-[10px] text-[#667168] dark:text-[#8E8B85] mt-1">19 of 20 core technologies present</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 text-center">
                      <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] uppercase block mb-1">SENIORITY ALIGNMENT</span>
                      <span className="text-3xl font-bold text-[#17221B] dark:text-[#F5F3F0] font-mono">90%</span>
                      <p className="text-[10px] text-[#667168] dark:text-[#8E8B85] mt-1">5+ years matched with scope</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 text-center">
                      <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] uppercase block mb-1">KEYWORD RELEVANCE</span>
                      <span className="text-3xl font-bold text-[#E7B65A] dark:text-[#FFD078] font-mono">91%</span>
                      <p className="text-[10px] text-[#667168] dark:text-[#8E8B85] mt-1">High semantic relevance</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 space-y-2">
                    <span className="text-xs font-bold text-[#17221B] dark:text-[#F5F3F0] block">Keywords to Add Before Submitting:</span>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-[#E7B65A]/20 dark:bg-[#1E1B19] text-[#17221B] dark:text-[#FFD078] text-xs font-mono border border-[#E7B65A]/40 dark:border-white/10">
                        + Kubernetes Operator
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#E7B65A]/20 dark:bg-[#1E1B19] text-[#17221B] dark:text-[#FFD078] text-xs font-mono border border-[#E7B65A]/40 dark:border-white/10">
                        + gRPC Microservices
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#E7B65A]/20 dark:bg-[#1E1B19] text-[#17221B] dark:text-[#FFD078] text-xs font-mono border border-[#E7B65A]/40 dark:border-white/10">
                        + OpenTelemetry Tracing
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: VOICE AI INTERVIEW */}
              {activeTab === 'interview' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#DDE3DD] dark:border-white/10 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-[#17221B] dark:text-[#F5F3F0]">Voice-to-Voice AI Mock Interview</h4>
                      <p className="text-xs text-[#667168] dark:text-[#8E8B85]">Real-time conversational mock drill powered by NavAI ultra-low-latency speech</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#E7B65A] dark:bg-[#FF7028] animate-ping" />
                      <span className="px-2.5 py-1 rounded-full bg-[#E7B65A]/20 dark:bg-[#FF7028]/20 text-[#17221B] dark:text-[#FF9B32] text-xs font-mono font-bold border dark:border-white/10">
                        Microphone Active
                      </span>
                    </div>
                  </div>

                  {/* Audio Visualizer Stage */}
                  <div className="p-6 rounded-2xl bg-[#17221B] dark:bg-[#080808] text-[#F7F8F3] space-y-4 border dark:border-white/10 shadow-inner">
                    <div className="flex items-center justify-between text-xs font-mono text-[#D8E8DC]/80 dark:text-[#A39E93]">
                      <span>INTERVIEWER: NAVAI CONVERSATIONAL AUDIO</span>
                      <span>LATENCY: 260MS</span>
                    </div>

                    {/* Animated sound wave bars */}
                    <div className="flex items-center justify-center gap-1.5 h-16 py-2">
                      {[12, 28, 48, 22, 60, 34, 52, 26, 44, 18, 64, 38, 50, 20, 32].map((height, i) => (
                        <motion.div
                          key={i}
                          animate={{ height: [height * 0.4, height, height * 0.5] }}
                          transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.08 }}
                          className="w-1.5 rounded-full bg-gradient-to-t from-[#2F6B4F] dark:from-[#FF7028] to-[#E7B65A] dark:to-[#FFD078]"
                        />
                      ))}
                    </div>

                    <div className="p-3 rounded-xl bg-white/10 dark:bg-white/5 text-xs text-[#F7F8F3] italic border dark:border-white/10">
                      "I see your resume mentions redesigning the checkout pipeline. Can you walk me through how you handled idempotency and prevented duplicate charges during network timeouts?"
                    </div>
                  </div>

                  {/* Turn-by-turn metrics */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-[#F7F8F3] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 text-center">
                      <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] block">PACING</span>
                      <span className="text-sm font-bold text-[#2F6B4F] dark:text-[#FF7028]">135 WPM (Optimal)</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F7F8F3] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 text-center">
                      <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] block">FILLER WORDS</span>
                      <span className="text-sm font-bold text-[#2F6B4F] dark:text-[#FF7028]">0 Detected</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F7F8F3] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 text-center">
                      <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] block">TECHNICAL ACCURACY</span>
                      <span className="text-sm font-bold text-[#2F6B4F] dark:text-[#FF7028]">98% (High Depth)</span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: QUESTION GENERATOR */}
              {activeTab === 'questions' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#DDE3DD] dark:border-white/10 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-[#17221B] dark:text-[#F5F3F0]">AI Interview Question Bank</h4>
                      <p className="text-xs text-[#667168] dark:text-[#8E8B85]">Tailored question sets mapped directly to your resume and role level</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-[#D8E8DC] dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FFD078] border dark:border-white/10 text-xs font-mono font-bold">
                        14 Prompts Ready
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-[#F7F8F3] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#2F6B4F] dark:bg-[#FF7028] text-white">
                          SYSTEM DESIGN // DISTRIBUTED SYSTEMS
                        </span>
                        <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85]">Difficulty: Hard</span>
                      </div>
                      <p className="text-xs font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                        "Design a rate limiter for a multi-tenant API capable of handling 500,000 requests per second with strict latency SLA &lt; 5ms."
                      </p>
                      <p className="text-[11px] text-[#667168] dark:text-[#8E8B85]">
                        Evaluation rubric: Evaluates token bucket vs leaky bucket algorithm, Redis cluster coordination, and edge caching strategies.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F7F8F3] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#E7B65A] dark:bg-[#FFD078] text-[#17221B] dark:text-[#171514] font-bold">
                          STAR BEHAVIORAL // CONFLICT RESOLUTION
                        </span>
                        <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85]">Leadership Loop</span>
                      </div>
                      <p className="text-xs font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                        "Describe a scenario where you strongly disagreed with a Principal Architect or Product Lead on a technical tradeoff. How did you resolve it?"
                      </p>
                      <p className="text-[11px] text-[#667168] dark:text-[#8E8B85]">
                        Evaluation rubric: Checks for data-driven argumentation, active listening, and commitment to project deadlines.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Simulation Feedback Alert Bar */}
              <div className="mt-4 pt-3 border-t border-[#DDE3DD] dark:border-white/10 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028]" />
                  <span className="text-[#17221B] dark:text-[#F5F3F0] font-medium">
                    {simulationLog || 'Platform ready. Click "Run AI Test" to simulate real analysis.'}
                  </span>
                </div>
                <span className="text-[#667168] dark:text-[#8E8B85]">NavAI Engine v2.4</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default FeatureExperience;
