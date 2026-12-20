import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Target,
  GitBranch,
  Mic,
  Check,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  Circle,
} from 'lucide-react';

export const FeatureExperience = () => {
  const [activeTab, setActiveTab] = useState('builder'); // 'builder' | 'screener' | 'roadmaps' | 'interview'
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationLog, setSimulationLog] = useState('');
  const [roadmapDone, setRoadmapDone] = useState({
    'http-rest': true,
    'rate-limit': true,
    'redis-cache': false,
    'cap-theorem': false,
    'load-test': false,
  });

  const tabs = [
    { id: 'builder', label: 'ATS Resume Builder', badge: '98/100', icon: FileText },
    { id: 'screener', label: 'Resume Screener', badge: '92% Match', icon: Target },
    { id: 'roadmaps', label: 'Career Roadmaps', badge: 'Interactive', icon: GitBranch },
    { id: 'interview', label: 'Voice AI Interview', badge: 'Live Audio', icon: Mic },
  ];

  const toggleRoadmapItem = (key) => {
    setRoadmapDone((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const completedCount = Object.values(roadmapDone).filter(Boolean).length;
  const totalCount = Object.keys(roadmapDone).length;
  const roadmapPercent = Math.round((completedCount / totalCount) * 100);

  const handleSimulate = () => {
    setIsSimulating(true);
    setSimulationLog('Running workspace check...');
    setTimeout(() => {
      if (activeTab === 'builder') {
        setSimulationLog('Enhanced 4 experience bullets with XYZ metrics. ATS parse score: 99/100.');
      } else if (activeTab === 'screener') {
        setSimulationLog('Detected 3 missing JD keywords: Kubernetes, gRPC, OpenTelemetry.');
      } else if (activeTab === 'roadmaps') {
        setSimulationLog(`Roadmap synced: ${completedCount}/${totalCount} milestones completed. Next up: Redis Caching Patterns.`);
      } else if (activeTab === 'interview') {
        setSimulationLog('Spoken response evaluated: 134 WPM, 0 filler words, clear STAR structure.');
      }
      setIsSimulating(false);
    }, 1100);
  };

  return (
    <section
      id="features"
      className="relative w-full py-20 sm:py-28 px-6 sm:px-10 lg:px-16 bg-transparent border-t border-[#DDE3DD] dark:border-white/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#667168] dark:text-[#8E8B85] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E7B65A]" />
              Features
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] leading-[1.05]">
              Four focused tools,{' '}
              <span className="text-[#2F6B4F] dark:text-[#FF7028] italic font-normal">
                one workspace.
              </span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#667168] dark:text-[#A39E93] max-w-md leading-relaxed">
            Switch between writing ATS-ready resumes, screening against job descriptions, following structured skill roadmaps, and rehearsing spoken interviews.
          </p>
        </div>

        {/* Tab Selector Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-7">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSimulationLog('');
                }}
                data-cursor="SWITCH"
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all duration-200 focus:outline-none cursor-pointer ${
                  isActive
                    ? 'bg-[#17221B] dark:bg-[#FF7028] text-[#F7F8F3] dark:text-white shadow-sm'
                    : 'bg-[#FFFFFF] dark:bg-[#111111] text-[#667168] dark:text-[#A39E93] border border-[#DDE3DD] dark:border-white/10 hover:text-[#17221B] dark:hover:text-[#F5F3F0] hover:border-[#2F6B4F]/40 dark:hover:border-white/25'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-[#2F6B4F] dark:bg-white/20 text-white'
                      : 'bg-[#D8E8DC]/70 dark:bg-[#1A1A1A] text-[#2F6B4F] dark:text-[#FFD078]'
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Interactive Workspace Frame */}
        <div className="relative rounded-3xl bg-[#FFFFFF] dark:bg-[#0B0B0B] border border-[#DDE3DD] dark:border-white/10 shadow-[0_20px_50px_rgba(23,34,27,0.05)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.75)] overflow-hidden">
          {/* Top Window Chrome */}
          <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-[#DDE3DD] dark:border-white/10 bg-[#F7F8F3]/70 dark:bg-[#111111]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DDE3DD] dark:bg-white/20" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#DDE3DD] dark:bg-white/20" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#DDE3DD] dark:bg-white/20" />
              <span className="ml-3 text-xs font-mono text-[#667168] dark:text-[#8E8B85]">
                navai /{' '}
                <span className="text-[#17221B] dark:text-[#F5F3F0] font-semibold">
                  {activeTab === 'builder' && 'resume-builder'}
                  {activeTab === 'screener' && 'resume-screener'}
                  {activeTab === 'roadmaps' && 'career-roadmaps'}
                  {activeTab === 'interview' && 'voice-interview'}
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={handleSimulate}
              disabled={isSimulating}
              data-cursor="TRIGGER"
              className="px-3.5 py-1.5 text-xs font-medium bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] hover:bg-[#25563e] dark:hover:opacity-95 text-white rounded-full transition-colors focus:outline-none disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isSimulating ? 'Running...' : 'Run preview'}</span>
            </button>
          </div>

          {/* Workspace Body */}
          <div className="grid grid-cols-1 md:grid-cols-12 min-h-[460px]">
            {/* Left Sidebar */}
            <div className="md:col-span-3 border-r border-[#DDE3DD] dark:border-white/10 p-4 bg-[#F7F8F3]/40 dark:bg-[#0E0E0E] hidden md:flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] block mb-3 px-2">
                  Workspace
                </span>

                <div className="space-y-1 text-xs">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(tab.id);
                          setSimulationLog('');
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer transition-colors text-left ${
                          isActive
                            ? 'bg-[#D8E8DC]/60 dark:bg-[#1A1715] text-[#2F6B4F] dark:text-[#FF7028] font-semibold'
                            : 'text-[#667168] dark:text-[#A39E93] hover:bg-[#F7F8F3] dark:hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>{tab.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-[#DDE3DD] dark:border-white/10">
                <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] block mb-2">
                  TARGET ROLE
                </span>
                <div className="p-3 rounded-xl bg-white dark:bg-[#141414] border border-[#DDE3DD] dark:border-white/10 text-[11px] space-y-1.5">
                  <div className="font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                    Staff Full-Stack Engineer
                  </div>
                  <div className="text-[10px] text-[#667168] dark:text-[#8E8B85]">
                    Backend & Distributed Systems
                  </div>
                  <div className="w-full bg-[#DDE3DD] dark:bg-white/10 h-1.5 rounded-full overflow-hidden mt-2">
                    <div className="bg-[#2F6B4F] dark:bg-[#FF7028] h-full w-[94%]" />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-[#2F6B4F] dark:text-[#FF9B32] pt-0.5">
                    <span>Readiness</span>
                    <span>94%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Main Stage */}
            <div className="md:col-span-9 p-5 sm:p-6 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                {/* 1. RESUME BUILDER */}
                {activeTab === 'builder' && (
                  <motion.div
                    key="builder"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDE3DD] dark:border-white/10 pb-3">
                      <div>
                        <h3 className="text-sm font-bold text-[#17221B] dark:text-[#F5F3F0]">
                          Executive ATS Resume Draft
                        </h3>
                        <p className="text-xs text-[#667168] dark:text-[#8E8B85]">
                          Single-column layout built for automated screening parsers
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#D8E8DC] dark:bg-[#1A1715] text-[#2F6B4F] dark:text-[#FFD078] text-xs font-mono font-semibold">
                          ATS Score: 98/100
                        </span>
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-[#F7F8F3] dark:bg-[#141414] border border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-[#E8E6E3]">
                          PDF Ready
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-mono font-semibold text-[#2F6B4F] dark:text-[#FF7028]">
                            EXPERIENCE BLOCK
                          </span>
                          <span className="text-[11px] text-[#667168] dark:text-[#8E8B85]">
                            Senior Software Engineer
                          </span>
                        </div>
                        <div className="p-3.5 bg-white dark:bg-[#161616] rounded-xl border border-[#DDE3DD] dark:border-white/10 text-xs space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                            <span>Stripe · Core Infrastructure</span>
                            <span className="text-[#667168] dark:text-[#8E8B85] font-mono text-[10px]">
                              2022 — Present
                            </span>
                          </div>
                          <ul className="list-disc list-inside text-[#17221B] dark:text-[#E8E6E3] space-y-1.5 text-[11px] leading-relaxed">
                            <li>
                              Architected distributed payment routing engine processing{' '}
                              <span className="font-semibold text-[#2F6B4F] dark:text-[#FF9B32]">
                                $24M+ daily volume
                              </span>{' '}
                              at 99.999% availability.
                            </li>
                            <li>
                              Led zero-downtime PostgreSQL sharding, reducing p99 latency from{' '}
                              <span className="font-semibold text-[#2F6B4F] dark:text-[#FF9B32]">
                                480ms to 65ms
                              </span>
                              .
                            </li>
                          </ul>
                        </div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#667168] dark:text-[#8E8B85]">
                          <span>XYZ Metric Formula</span>
                          <span className="text-[#2F6B4F] dark:text-[#FF7028]">Active Verbs Verified</span>
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 space-y-3 flex flex-col justify-between">
                        <div>
                          <span className="text-[11px] font-mono font-semibold text-[#17221B] dark:text-[#F5F3F0] block mb-2.5">
                            ATS COMPLIANCE CHECKS
                          </span>
                          <div className="space-y-2 text-xs">
                            {[
                              { label: 'Standard Section Headers', status: 'PASSED' },
                              { label: 'Date Format Consistency', status: 'ISO / PASSED' },
                              { label: 'Table-Free Single Stream', status: 'PASSED' },
                            ].map((item) => (
                              <div
                                key={item.label}
                                className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#161616] border border-[#DDE3DD]/80 dark:border-white/10"
                              >
                                <span className="text-[#17221B] dark:text-[#E8E6E3]">{item.label}</span>
                                <span className="font-mono text-[11px] text-[#2F6B4F] dark:text-[#FF9B32] font-semibold">
                                  {item.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-[#D8E8DC]/35 dark:bg-[#1A1715] border border-[#2F6B4F]/20 dark:border-white/10 text-[11px] text-[#17221B] dark:text-[#D4CFC9]">
                          Quantified metrics place this draft in the top tier for Staff & Senior engineering screens.
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 2. RESUME SCREENER */}
                {activeTab === 'screener' && (
                  <motion.div
                    key="screener"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDE3DD] dark:border-white/10 pb-3">
                      <div>
                        <h3 className="text-sm font-bold text-[#17221B] dark:text-[#F5F3F0]">
                          Job Description Diagnostic
                        </h3>
                        <p className="text-xs text-[#667168] dark:text-[#8E8B85]">
                          Target role: Senior Backend &amp; Distributed Systems Engineer
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028] text-white text-xs font-mono font-semibold">
                        92% Match Score
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10">
                        <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] uppercase block mb-1">
                          Technical Skills
                        </span>
                        <span className="text-2xl font-bold text-[#2F6B4F] dark:text-[#FF7028] font-mono">
                          95%
                        </span>
                        <p className="text-[11px] text-[#667168] dark:text-[#8E8B85] mt-1">
                          19 of 20 core requirements matched
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10">
                        <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] uppercase block mb-1">
                          Seniority Fit
                        </span>
                        <span className="text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0] font-mono">
                          90%
                        </span>
                        <p className="text-[11px] text-[#667168] dark:text-[#8E8B85] mt-1">
                          Scope &amp; ownership aligned
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10">
                        <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] uppercase block mb-1">
                          Keyword Coverage
                        </span>
                        <span className="text-2xl font-bold text-[#E7B65A] dark:text-[#FFD078] font-mono">
                          91%
                        </span>
                        <p className="text-[11px] text-[#667168] dark:text-[#8E8B85] mt-1">
                          3 high-signal terms missing
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 space-y-2.5">
                      <span className="text-[11px] font-mono font-semibold text-[#17221B] dark:text-[#F5F3F0] block">
                        GAP RECOMMENDATIONS
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {['Kubernetes', 'gRPC', 'OpenTelemetry'].map((kw) => (
                          <span
                            key={kw}
                            className="px-2.5 py-1 rounded-full bg-white dark:bg-[#161616] border border-[#E7B65A]/60 text-xs font-mono text-[#17221B] dark:text-[#FFD078]"
                          >
                            + {kw}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-[#667168] dark:text-[#A39E93] pt-1">
                        Add your Kubernetes rollout and OpenTelemetry tracing work to Experience Block 01 to lift match score to 97%.
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* 3. CAREER ROADMAPS (NEW) */}
                {activeTab === 'roadmaps' && (
                  <motion.div
                    key="roadmaps"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDE3DD] dark:border-white/10 pb-3">
                      <div>
                        <h3 className="text-sm font-bold text-[#17221B] dark:text-[#F5F3F0]">
                          Backend &amp; Distributed Systems Roadmap
                        </h3>
                        <p className="text-xs text-[#667168] dark:text-[#8E8B85]">
                          Click any topic below to track progress across Core Concepts &amp; Practice
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#D8E8DC] dark:bg-[#1A1715] text-[#2F6B4F] dark:text-[#FFD078] text-xs font-mono font-semibold">
                          {roadmapPercent}% Complete ({completedCount}/{totalCount})
                        </span>
                      </div>
                    </div>

                    {/* Interactive Spine + Branch Preview matching RoadmapMain */}
                    <div className="relative p-4 sm:p-5 rounded-2xl bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-[#DDE3DD]/80 dark:border-white/10 text-[11px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#181818] border border-[#DDE3DD] dark:border-white/10 font-medium text-[#17221B] dark:text-[#F5F3F0]">
                            Curated Templates
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#181818] border border-[#DDE3DD] dark:border-white/10 font-medium text-[#17221B] dark:text-[#F5F3F0]">
                            AI Custom Generator
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#181818] border border-[#DDE3DD] dark:border-white/10 font-medium text-[#17221B] dark:text-[#F5F3F0]">
                            Visual Flow Canvas
                          </span>
                        </div>
                        <div className="w-28 h-1.5 rounded-full bg-[#DDE3DD] dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-[#2F6B4F] dark:bg-[#FF7028] transition-all duration-300"
                            style={{ width: `${roadmapPercent}%` }}
                          />
                        </div>
                      </div>

                      {/* Vertical Spine + Left/Right Branches */}
                      <div className="relative flex flex-col items-center gap-4">
                        {/* Node 1 */}
                        <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-center gap-3">
                          {/* Left Branch: CORE CONCEPTS */}
                          <div className="lg:col-span-4 p-3 rounded-xl bg-white dark:bg-[#161616] border border-[#DDE3DD] dark:border-white/10">
                            <span className="text-[9px] font-mono uppercase tracking-wider text-[#2F6B4F] dark:text-[#FF9B32] font-semibold block mb-2">
                              CORE CONCEPTS
                            </span>
                            <div className="space-y-1.5">
                              {[
                                { id: 'http-rest', label: 'REST, gRPC & Idempotency' },
                                { id: 'rate-limit', label: 'Token Bucket Rate Limiting' },
                              ].map((item) => {
                                const done = roadmapDone[item.id];
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => toggleRoadmapItem(item.id)}
                                    className="w-full flex items-center gap-2 text-left text-xs py-1 px-1.5 rounded-lg hover:bg-[#F7F8F3] dark:hover:bg-white/5 transition-colors cursor-pointer"
                                  >
                                    {done ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF7028] flex-shrink-0" />
                                    ) : (
                                      <Circle className="w-3.5 h-3.5 text-[#667168] dark:text-[#8E8B85] flex-shrink-0" />
                                    )}
                                    <span
                                      className={
                                        done
                                          ? 'line-through text-[#667168] dark:text-[#8E8B85]'
                                          : 'text-[#17221B] dark:text-[#E8E6E3] font-medium'
                                      }
                                    >
                                      {item.label}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Center Spine Node */}
                          <div className="lg:col-span-4 flex flex-col items-center">
                            <div className="w-full px-4 py-3 rounded-xl bg-[#2F6B4F] dark:bg-[#FF7028] text-white text-center shadow-sm">
                              <span className="text-[10px] font-mono uppercase opacity-80 block">
                                Module 01
                              </span>
                              <span className="text-xs font-bold block">
                                API Design &amp; Caching
                              </span>
                            </div>
                            <div className="hidden lg:block w-[2px] h-4 bg-[#B7C4B9] dark:bg-white/20" />
                          </div>

                          {/* Right Branch: PRACTICE */}
                          <div className="lg:col-span-4 p-3 rounded-xl bg-white dark:bg-[#161616] border border-[#DDE3DD] dark:border-white/10">
                            <span className="text-[9px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] font-semibold block mb-2">
                              PRACTICE
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleRoadmapItem('redis-cache')}
                              className="w-full flex items-center gap-2 text-left text-xs py-1 px-1.5 rounded-lg hover:bg-[#F7F8F3] dark:hover:bg-white/5 transition-colors cursor-pointer"
                            >
                              {roadmapDone['redis-cache'] ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF7028] flex-shrink-0" />
                              ) : (
                                <Circle className="w-3.5 h-3.5 text-[#667168] dark:text-[#8E8B85] flex-shrink-0" />
                              )}
                              <span
                                className={
                                  roadmapDone['redis-cache']
                                    ? 'line-through text-[#667168] dark:text-[#8E8B85]'
                                    : 'text-[#17221B] dark:text-[#E8E6E3] font-medium'
                                }
                              >
                                Build Redis Read-Through Cache
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* Node 2 */}
                        <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-center gap-3">
                          <div className="lg:col-span-4 p-3 rounded-xl bg-white dark:bg-[#161616] border border-[#DDE3DD] dark:border-white/10">
                            <span className="text-[9px] font-mono uppercase tracking-wider text-[#2F6B4F] dark:text-[#FF9B32] font-semibold block mb-2">
                              CORE CONCEPTS
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleRoadmapItem('cap-theorem')}
                              className="w-full flex items-center gap-2 text-left text-xs py-1 px-1.5 rounded-lg hover:bg-[#F7F8F3] dark:hover:bg-white/5 transition-colors cursor-pointer"
                            >
                              {roadmapDone['cap-theorem'] ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF7028] flex-shrink-0" />
                              ) : (
                                <Circle className="w-3.5 h-3.5 text-[#667168] dark:text-[#8E8B85] flex-shrink-0" />
                              )}
                              <span
                                className={
                                  roadmapDone['cap-theorem']
                                    ? 'line-through text-[#667168] dark:text-[#8E8B85]'
                                    : 'text-[#17221B] dark:text-[#E8E6E3] font-medium'
                                }
                              >
                                Replication, Sharding &amp; CAP
                              </span>
                            </button>
                          </div>

                          <div className="lg:col-span-4 flex flex-col items-center">
                            <div className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#161616] border-2 border-[#2F6B4F] dark:border-[#FF7028] text-center">
                              <span className="text-[10px] font-mono uppercase text-[#2F6B4F] dark:text-[#FF9B32] block">
                                Module 02
                              </span>
                              <span className="text-xs font-bold text-[#17221B] dark:text-[#F5F3F0] block">
                                Distributed Data &amp; Scale
                              </span>
                            </div>
                          </div>

                          <div className="lg:col-span-4 p-3 rounded-xl bg-white dark:bg-[#161616] border border-[#DDE3DD] dark:border-white/10">
                            <span className="text-[9px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] font-semibold block mb-2">
                              PRACTICE
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleRoadmapItem('load-test')}
                              className="w-full flex items-center gap-2 text-left text-xs py-1 px-1.5 rounded-lg hover:bg-[#F7F8F3] dark:hover:bg-white/5 transition-colors cursor-pointer"
                            >
                              {roadmapDone['load-test'] ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF7028] flex-shrink-0" />
                              ) : (
                                <Circle className="w-3.5 h-3.5 text-[#667168] dark:text-[#8E8B85] flex-shrink-0" />
                              )}
                              <span
                                className={
                                  roadmapDone['load-test']
                                    ? 'line-through text-[#667168] dark:text-[#8E8B85]'
                                    : 'text-[#17221B] dark:text-[#E8E6E3] font-medium'
                                }
                              >
                                Design URL Shortener at 50k RPS
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 4. VOICE AI INTERVIEW */}
                {activeTab === 'interview' && (
                  <motion.div
                    key="interview"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDE3DD] dark:border-white/10 pb-3">
                      <div>
                        <h3 className="text-sm font-bold text-[#17221B] dark:text-[#F5F3F0]">
                          Live Voice Interview Session
                        </h3>
                        <p className="text-xs text-[#667168] dark:text-[#8E8B85]">
                          Full-duplex spoken mock with real-time follow-ups and STAR evaluation
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D8E8DC] dark:bg-[#1A1715] text-[#2F6B4F] dark:text-[#FFD078] text-xs font-mono font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E7B65A]" />
                        280ms Latency
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono text-[#2F6B4F] dark:text-[#FF7028] font-semibold">
                          AI INTERVIEWER · TURN 03
                        </span>
                        <div className="flex items-end gap-1 h-4">
                          {[40, 75, 55, 90, 65, 80, 45, 70].map((h, i) => (
                            <span
                              key={i}
                              className="w-1 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028]"
                              style={{ height: `${h}%` }}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-[#17221B] dark:text-[#F5F3F0] leading-relaxed italic">
                        &ldquo;You mentioned sharding PostgreSQL under live traffic. How did you handle cross-shard transactions and zero-downtime backfill verification?&rdquo;
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div className="p-3.5 rounded-2xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10">
                        <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] uppercase block">
                          Speaking Pace
                        </span>
                        <span className="text-xl font-bold text-[#2F6B4F] dark:text-[#FF7028] font-mono">
                          136 WPM
                        </span>
                        <span className="text-[11px] text-[#667168] dark:text-[#8E8B85] block mt-0.5">
                          Optimal clarity
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10">
                        <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] uppercase block">
                          Filler Words
                        </span>
                        <span className="text-xl font-bold text-[#17221B] dark:text-[#F5F3F0] font-mono">
                          0 detected
                        </span>
                        <span className="text-[11px] text-[#667168] dark:text-[#8E8B85] block mt-0.5">
                          Clean delivery
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10">
                        <span className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85] uppercase block">
                          STAR Structure
                        </span>
                        <span className="text-xl font-bold text-[#2F6B4F] dark:text-[#FF9B32] font-mono">
                          9.2 / 10
                        </span>
                        <span className="text-[11px] text-[#667168] dark:text-[#8E8B85] block mt-0.5">
                          Strong result framing
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Bottom Status Strip */}
              <div className="mt-6 pt-4 border-t border-[#DDE3DD] dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-[#667168] dark:text-[#A39E93] font-mono">
                  <span className="w-2 h-2 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028]" />
                  <span>
                    {simulationLog || 'Interactive preview — click "Run preview" or switch modules above.'}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[#2F6B4F] dark:text-[#FF9B32] font-medium whitespace-nowrap">
                  <Check className="w-3.5 h-3.5" />
                  Synced to your NavAI profile
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeatureExperience;
