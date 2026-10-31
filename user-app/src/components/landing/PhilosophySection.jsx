import React, { useState } from 'react';
import { motion } from 'framer-motion';

export const PhilosophySection = () => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      number: '01',
      title: 'CRAFT',
      tagline: 'Transform raw career history into ATS-optimized bullet points.',
      description:
        'Our Gemini-powered engine restructures your work experience using quantified XYZ formulas: Accomplished [X], measured by [Y], by doing [Z]. Output clean, deterministic PDF layouts guaranteed to parse perfectly across Workday, Greenhouse, and Taleo.',
      previewType: 'resume',
      accent: '#2F6B4F',
    },
    {
      number: '02',
      title: 'DIAGNOSE',
      tagline: 'Benchmark your profile against target job descriptions.',
      description:
        'Paste any target job description and run instant neural screening. Discover keyword gaps, required technical competencies you forgot to list, and get a clear 0-100% hireability compatibility index before recruiters ever review your application.',
      previewType: 'screener',
      accent: '#17221B',
    },
    {
      number: '03',
      title: 'REHEARSE',
      tagline: 'Master spoken technical & behavioral interviews with Voice AI.',
      description:
        'Practice speaking aloud with an adaptive AI interviewer powered by Groq ultra-low-latency voice intelligence. Receive turn-by-turn critiques on speech pacing, filler words, technical depth, and STAR framework storytelling.',
      previewType: 'interview',
      accent: '#2F6B4F',
    },
  ];

  return (
    <section id="how-it-works" className="relative w-full py-28 sm:py-36 px-6 sm:px-10 lg:px-16 bg-transparent border-t border-[#DDE3DD]">
      <span id="pipeline" className="sr-only" />
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-20">
          <div>
            <span className="text-xs font-mono tracking-widest text-[#2F6B4F] uppercase font-semibold block mb-3">
              01 // THE COMPLETE CAREER FLYWHEEL
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#17221B] font-['Inter',sans-serif]">
              Designed around every stage <br />
              <span className="text-[#2F6B4F]">of the hiring funnel.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#667168] max-w-md">
            Job hunting isn't about blind submissions. It's a continuous feedback loop between resume precision, screening diagnostics, and spoken confidence.
          </p>
        </div>

        {/* 3 Large Numbered Editorial Rows */}
        <div className="flex flex-col divide-y divide-[#DDE3DD]">
          {steps.map((step, idx) => (
            <div
              key={step.number}
              onMouseEnter={() => setActiveStep(idx)}
              className="py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center group cursor-pointer"
              data-cursor="INSPECT"
            >
              {/* Number & Headline */}
              <div className="lg:col-span-6 flex flex-col items-start pr-0 lg:pr-8">
                <div className="flex items-baseline gap-4 mb-4">
                  <span className="text-5xl sm:text-6xl font-mono font-light text-[#2F6B4F]/40 group-hover:text-[#2F6B4F] transition-colors">
                    {step.number}
                  </span>
                  <h3 className="text-3xl sm:text-4xl font-bold text-[#17221B] font-['Inter',sans-serif] tracking-tight">
                    {step.title}
                  </h3>
                </div>

                <h4 className="text-xl sm:text-2xl text-[#17221B] font-medium tracking-tight mb-4">
                  {step.tagline}
                </h4>

                <p className="text-[#667168] text-base sm:text-lg leading-relaxed max-w-xl">
                  {step.description}
                </p>

                <div className="mt-6 flex items-center gap-2 text-xs font-mono text-[#2F6B4F] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F]" />
                  <span>STAGE {step.number} HIRING INTELLIGENCE</span>
                </div>
              </div>

              {/* Interactive Visual Element per Stage */}
              <div className="lg:col-span-6">
                <div className="w-full min-h-[260px] p-6 rounded-3xl bg-[#FFFFFF] border border-[#DDE3DD] shadow-[0_4px_24px_rgba(0,0,0,0.03)] group-hover:border-[#2F6B4F]/40 transition-all duration-300">
                  {idx === 0 && (
                    <div className="h-full flex flex-col justify-between">
                      <div className="flex items-center justify-between border-b border-[#DDE3DD] pb-3 mb-4">
                        <span className="text-xs font-mono text-[#667168]">AI RESUME BULLET ENHANCER</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#D8E8DC] text-[#2F6B4F] font-semibold">
                          ATS Score: 98/100
                        </span>
                      </div>
                      <div className="space-y-3 my-2">
                        <div className="p-3 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD]">
                          <span className="text-[10px] font-mono text-[#667168] uppercase block mb-1">Standard / Raw Input</span>
                          <p className="text-xs text-[#667168] line-through">"Worked on frontend performance and fixed React bugs for the user dashboard."</p>
                        </div>
                        <div className="p-3 rounded-xl bg-[#D8E8DC]/40 border border-[#2F6B4F]/30">
                          <span className="text-[10px] font-mono text-[#2F6B4F] uppercase font-bold block mb-1">NavAI Quantified Enhancement</span>
                          <p className="text-xs font-medium text-[#17221B]">
                            "Architected React 18 & Vite migration, cutting bundle payload by <span className="text-[#2F6B4F] font-bold">42%</span> and improving Core Web Vitals to <span className="text-[#2F6B4F] font-bold">99.4</span> across 120K MAU."
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#667168] pt-2 border-t border-[#DDE3DD]/70">
                        <span>Keywords: React, Vite, Core Web Vitals</span>
                        <span className="text-[#2F6B4F] font-semibold">Ready for Workday PDF</span>
                      </div>
                    </div>
                  )}

                  {idx === 1 && (
                    <div className="h-full flex flex-col justify-between">
                      <div className="flex items-center justify-between border-b border-[#DDE3DD] pb-3 mb-4">
                        <span className="text-xs font-mono text-[#667168]">JOB DESCRIPTION SCREENING DIAGNOSTIC</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#2F6B4F] text-white">
                          Target Match: 92%
                        </span>
                      </div>
                      <div className="space-y-3 my-2">
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD] text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#2F6B4F]" />
                            <span className="font-semibold text-[#17221B]">Core Skills Verified:</span>
                            <span className="text-[#667168]">TypeScript, Next.js, Cloudflare, PostgreSQL</span>
                          </div>
                          <span className="font-mono text-[10px] text-[#2F6B4F]">100%</span>
                        </div>
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD] text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#E7B65A]" />
                            <span className="font-semibold text-[#17221B]">Missing Keywords Detected:</span>
                            <span className="text-[#667168]">CI/CD pipelines, System Design, Terraform</span>
                          </div>
                          <span className="font-mono text-[10px] text-[#E7B65A]">Action Needed</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#D8E8DC]/30 border border-[#2F6B4F]/20 text-xs">
                          <span className="font-semibold text-[#2F6B4F] block mb-0.5">Automated Recommendation:</span>
                          <span className="text-[#17221B]">Add your Docker deployment metrics to the second experience block to raise match to 97%.</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#667168] pt-2 border-t border-[#DDE3DD]/70">
                        <span>Scanner: Gemini Flash Heuristics</span>
                        <span className="text-[#2F6B4F] font-semibold">High Callback Probability</span>
                      </div>
                    </div>
                  )}

                  {idx === 2 && (
                    <div className="h-full flex flex-col justify-between">
                      <div className="flex items-center justify-between border-b border-[#DDE3DD] pb-3 mb-4">
                        <span className="text-xs font-mono text-[#667168]">LIVE VOICE-TO-VOICE INTERVIEW DRILL</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#E7B65A] text-[#17221B] font-semibold">
                          Groq Voice Active
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD] my-2">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="w-2 h-2 rounded-full bg-[#2F6B4F]" />
                          <span className="text-xs font-bold text-[#17221B]">AI Interviewer (Audio Out):</span>
                        </div>
                        <p className="text-xs text-[#17221B] italic">
                          "Tell me about a time you navigated an unexpected production outage under high customer pressure. What was your triage methodology?"
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="p-2 rounded-lg bg-[#FFFFFF] border border-[#DDE3DD] text-center">
                          <span className="text-[9px] font-mono text-[#667168] block">PACING</span>
                          <span className="text-xs font-bold text-[#2F6B4F]">136 WPM</span>
                        </div>
                        <div className="p-2 rounded-lg bg-[#FFFFFF] border border-[#DDE3DD] text-center">
                          <span className="text-[9px] font-mono text-[#667168] block">FILLER WORDS</span>
                          <span className="text-xs font-bold text-[#2F6B4F]">0 Detected</span>
                        </div>
                        <div className="p-2 rounded-lg bg-[#FFFFFF] border border-[#DDE3DD] text-center">
                          <span className="text-[9px] font-mono text-[#667168] block">STAR FORMAT</span>
                          <span className="text-xs font-bold text-[#2F6B4F]">High Depth</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#667168] pt-2 border-t border-[#DDE3DD]/70">
                        <span>Latency: 280ms full-duplex</span>
                        <span className="text-[#2F6B4F] font-semibold">Instant Audio Feedback</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
export default PhilosophySection;
