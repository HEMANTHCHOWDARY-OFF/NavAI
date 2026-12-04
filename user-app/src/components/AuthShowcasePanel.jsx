import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  FileCheck2,
  Mic,
  Cpu,
  ShieldCheck,
  Lock,
  Zap,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';

const CAPABILITIES = [
  {
    id: 'resume',
    label: 'Resume Engine',
    badge: '96% ATS Match',
    icon: FileCheck2,
    title: 'ATS-Grade Resume Engineering',
    description: 'Tailors bullet impact, keyword density, and structure to pass top-tier screening.',
    metrics: [
      { label: 'Keyword Alignment', value: '96%', bar: 96 },
      { label: 'Impact Quantification', value: 'High', bar: 88 },
    ],
  },
  {
    id: 'interview',
    label: 'Interview Sim',
    badge: 'Live Voice AI',
    icon: Mic,
    title: 'Autonomous Interview Simulation',
    description: 'Adaptive technical and behavioral rounds with real-time rubric feedback.',
    prompt: '"Walk me through how you scaled a high-throughput service under strict latency SLAs."',
  },
  {
    id: 'research',
    label: 'Research Agent',
    badge: 'Deep Context',
    icon: Cpu,
    title: 'Deep Research Co-Worker',
    description: 'Synthesizes company architecture, role expectations, and tailored prep briefs.',
    tags: ['System Design', 'Role Rubric', 'Compensation Intel'],
  },
];

const AuthShowcasePanel = ({ mode = 'login' }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CAPABILITIES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const activeItem = CAPABILITIES[activeIndex];
  const ActiveIcon = activeItem.icon;

  const isRegister = mode === 'register';

  return (
    <div
      className="hidden lg:flex flex-col justify-between relative overflow-hidden bg-[#F3F5EE] dark:bg-[#080808] border-l border-[#DDE3DD] dark:border-white/10 p-9 xl:p-10 w-[410px] xl:w-[440px] flex-shrink-0 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Subtle Architectural Grid & Ambient Glow */}
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.15] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(47,107,79,0.22) 1px, transparent 0)',
          backgroundSize: '22px 22px',
          maskImage: 'radial-gradient(ellipse at 50% 50%, black 35%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 50%, black 35%, transparent 85%)',
        }}
      />
      <div
        className="hidden dark:block absolute inset-0 opacity-[0.22] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255,112,40,0.25) 1px, transparent 0)',
          backgroundSize: '22px 22px',
          maskImage: 'radial-gradient(ellipse at 65% 35%, black 25%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 65% 35%, black 25%, transparent 80%)',
        }}
      />
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#2F6B4F]/15 dark:bg-[#FF7028]/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-[#E7B65A]/20 dark:bg-[#FF9B32]/10 blur-3xl pointer-events-none" />

      {/* Top Section: Eyebrow + Editorial Headline */}
      <div className="relative z-10">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/80 dark:bg-white/[0.05] border border-[#DDE3DD] dark:border-white/10 backdrop-blur-sm mb-5 shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2F6B4F] dark:bg-[#FF7028] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2F6B4F] dark:bg-[#FF7028]" />
          </span>
          <span className="text-[10px] font-mono font-semibold uppercase tracking-widest text-[#2F6B4F] dark:text-[#FF9B32]">
            {isRegister ? 'Career Intelligence Suite' : 'NavAI Workspace'}
          </span>
        </div>

        <h3 className="text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0] leading-[1.2] tracking-tight mb-3">
          {isRegister ? (
            <>
              A new standard of{' '}
              <span className="text-[#2F6B4F] dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FFD078]">
                human &amp; AI
              </span>{' '}
              collaboration.
            </>
          ) : (
            <>
              One surface for{' '}
              <span className="text-[#2F6B4F] dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FFD078]">
                research, drafting
              </span>{' '}
              &amp; agent prep.
            </>
          )}
        </h3>

        <p className="text-xs text-[#667168] dark:text-[#9A958E] leading-relaxed">
          {isRegister
            ? 'Get instant access to ATS-grade resume engineering, autonomous interview simulation, and deep research co-workers.'
            : 'Stop juggling fragmented tabs. NavAI unites your resume strategy, mock interviews, and role intelligence in one canvas.'}
        </p>
      </div>

      {/* Middle Section: Interactive Live Workspace Preview Card */}
      <div className="relative z-10 my-6">
        {/* Selector Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/70 dark:bg-[#111111]/90 border border-[#DDE3DD] dark:border-white/10 mb-3 backdrop-blur-md">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            const isActive = idx === activeIndex;
            return (
              <button
                key={cap.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11px] font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] text-white shadow-sm'
                    : 'text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-[#F5F3F0] hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{cap.label}</span>
              </button>
            );
          })}
        </div>

        {/* Elevated Preview Card */}
        <div className="rounded-2xl bg-white/90 dark:bg-[#111111]/95 border border-[#DDE3DD] dark:border-white/10 p-4 shadow-[0_12px_32px_rgba(23,34,27,0.06)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.65)] backdrop-blur-md transition-all duration-300">
          {/* Card Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#D8E8DC]/70 dark:bg-[#FF7028]/15 border border-[#2F6B4F]/20 dark:border-[#FF7028]/30 flex items-center justify-center text-[#2F6B4F] dark:text-[#FF9B32]">
                <ActiveIcon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#17221B] dark:text-[#F5F3F0] leading-tight">
                  {activeItem.title}
                </div>
                <div className="text-[10px] font-mono text-[#667168] dark:text-[#8E8B85]">
                  Agent Ready
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#D8E8DC]/80 dark:bg-[#FF7028]/15 text-[#2F6B4F] dark:text-[#FFD078] border border-[#2F6B4F]/15 dark:border-[#FF7028]/25">
              <Sparkles className="w-2.5 h-2.5" />
              {activeItem.badge}
            </span>
          </div>

          <p className="text-[11px] text-[#667168] dark:text-[#9A958E] leading-relaxed mb-3.5">
            {activeItem.description}
          </p>

          {/* Dynamic Body per Capability */}
          {activeItem.metrics && (
            <div className="space-y-2.5 pt-2.5 border-t border-[#DDE3DD]/70 dark:border-white/5">
              {activeItem.metrics.map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-[10px] font-mono mb-1">
                    <span className="text-[#667168] dark:text-[#8E8B85]">{m.label}</span>
                    <span className="text-[#2F6B4F] dark:text-[#FF9B32] font-semibold">
                      {m.value}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#E8ECE6] dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FFD078] transition-all duration-500"
                      style={{ width: `${m.bar}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeItem.prompt && (
            <div className="p-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#0A0A0A] border border-[#DDE3DD]/80 dark:border-white/10 text-[11px] italic text-[#17221B]/85 dark:text-[#E8E6E3]/90 leading-relaxed">
              <div className="flex items-center gap-1.5 not-italic text-[10px] font-mono uppercase tracking-wider text-[#2F6B4F] dark:text-[#FF9B32] mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028] animate-pulse" />
                Interviewer Prompt
              </div>
              {activeItem.prompt}
            </div>
          )}

          {activeItem.tags && (
            <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-[#DDE3DD]/70 dark:border-white/5">
              {activeItem.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7F8F3] dark:bg-[#0A0A0A] border border-[#DDE3DD] dark:border-white/10 text-[10px] font-mono text-[#17221B] dark:text-[#E8E6E3]"
                >
                  <CheckCircle2 className="w-3 h-3 text-[#2F6B4F] dark:text-[#FF9B32]" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Key Value Stats Strip */}
        <div className="grid grid-cols-2 gap-2.5 mt-3">
          {isRegister ? (
            <>
              <div className="p-3 rounded-xl bg-white/80 dark:bg-[#111111]/80 border border-[#DDE3DD] dark:border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF7028]" />
                  <span className="text-[11px] text-[#667168] dark:text-[#8E8B85]">Setup</span>
                </div>
                <span className="text-[11px] font-mono font-bold text-[#17221B] dark:text-[#F5F3F0]">
                  &lt; 30s
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/80 dark:bg-[#111111]/80 border border-[#DDE3DD] dark:border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF9B32]" />
                  <span className="text-[11px] text-[#667168] dark:text-[#8E8B85]">Free Tier</span>
                </div>
                <span className="text-[11px] font-mono font-bold text-[#2F6B4F] dark:text-[#FF9B32]">
                  Included
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="p-3 rounded-xl bg-white/80 dark:bg-[#111111]/80 border border-[#DDE3DD] dark:border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF7028]" />
                  <span className="text-[11px] text-[#667168] dark:text-[#8E8B85]">Context</span>
                </div>
                <span className="text-[11px] font-mono font-bold text-[#2F6B4F] dark:text-[#FF9B32]">
                  100%
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/80 dark:bg-[#111111]/80 border border-[#DDE3DD] dark:border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF9B32]" />
                  <span className="text-[11px] text-[#667168] dark:text-[#8E8B85]">Agents</span>
                </div>
                <span className="text-[11px] font-mono font-bold text-[#17221B] dark:text-[#F5F3F0] inline-flex items-center gap-0.5">
                  Ready
                  <ArrowUpRight className="w-3 h-3 text-[#2F6B4F] dark:text-[#FF7028]" />
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Trust Footer */}
      <div className="relative z-10 pt-4 border-t border-[#DDE3DD] dark:border-white/10 flex items-center justify-between text-[11px] text-[#667168] dark:text-[#7A756D]">
        <div className="flex items-center gap-1.5">
          {isRegister ? (
            <ShieldCheck className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF7028]" />
          ) : (
            <Lock className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF7028]" />
          )}
          <span>
            {isRegister
              ? '© 2026 NavAI Technologies Inc.'
              : 'End-to-end encrypted workspace'}
          </span>
        </div>
        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/70 dark:bg-white/5 border border-[#DDE3DD] dark:border-white/10">
          TLS 1.3
        </span>
      </div>
    </div>
  );
};

export default AuthShowcasePanel;
