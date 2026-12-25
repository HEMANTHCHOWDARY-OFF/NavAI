import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Target, GitBranch, Mic } from 'lucide-react';

export const PhilosophySection = () => {
  const steps = [
    {
      number: '01',
      title: 'Craft',
      subtitle: 'ATS Resume Builder',
      description:
        'Create clean, single-column resumes with customizable sections, AI summary and bullet enhancements, and ready-to-send PDF and DOCX exports.',
      icon: FileText,
    },
    {
      number: '02',
      title: 'Diagnose',
      subtitle: 'JD Resume Screener',
      description:
        'Upload your resume alongside a target job description to get Job Match, ATS Compatibility, and Resume Quality scores plus missing keywords and rewrite tips.',
      icon: Target,
    },
    {
      number: '03',
      title: 'Map',
      subtitle: 'Roadmap Studio',
      description:
        'Choose from 95 curated templates across 10 fields, generate a custom path with AI, or build a visual tree split into Core Concepts and Practice & Application.',
      icon: GitBranch,
    },
    {
      number: '04',
      title: 'Rehearse',
      subtitle: 'Voice AI Interview',
      description:
        'Practice Technical, Behavioral, or Combined interviews aloud with Ryan or Emma, then review deterministic scoring on Answer Quality, Clarity, Relevance, Professionalism, and STAR.',
      icon: Mic,
    },
  ];

  return (
    <section
      id="how-it-works"
      className="relative w-full py-20 sm:py-28 px-6 sm:px-10 lg:px-16 bg-transparent border-t border-[#DDE3DD] dark:border-white/10"
    >
      <span id="pipeline" className="sr-only" />
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#667168] dark:text-[#8E8B85] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028]" />
              How it works
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] leading-[1.05]">
              Four stages, built to work{' '}
              <span className="text-[#2F6B4F] dark:text-[#FF7028] italic font-normal">
                together.
              </span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#667168] dark:text-[#A39E93] max-w-md leading-relaxed">
            Every step feeds the next—from sharpening your resume and closing skill gaps to walking into the interview room ready to speak clearly.
          </p>
        </div>

        {/* 4-Column Clean Editorial Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="group relative p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/50 dark:hover:border-[#FF7028]/50 transition-all duration-300 shadow-[0_4px_20px_rgba(23,34,27,0.02)] dark:shadow-none flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-10 h-10 rounded-xl bg-[#D8E8DC]/70 dark:bg-[#FF7028]/15 text-[#2F6B4F] dark:text-[#FF7028] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-mono text-[#667168] dark:text-[#8E8B85] group-hover:text-[#2F6B4F] dark:group-hover:text-[#FF7028] transition-colors">
                      {step.number}
                    </span>
                  </div>

                  <span className="text-[11px] font-mono text-[#2F6B4F] dark:text-[#FF9B32] block mb-1">
                    {step.subtitle}
                  </span>
                  <h3 className="text-xl font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight font-['Inter',sans-serif] mb-3">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#667168] dark:text-[#A39E93] leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#DDE3DD]/70 dark:border-white/10 flex items-center justify-between text-[11px] font-mono text-[#667168] dark:text-[#8E8B85]">
                  <span>Stage {step.number}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DDE3DD] dark:bg-white/20 group-hover:bg-[#E7B65A] transition-colors" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PhilosophySection;
