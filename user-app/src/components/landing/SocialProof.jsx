import React from 'react';

export const SocialProof = () => {
  const roadmapTracks = [
    { name: 'MAIN ROADMAPS', detail: '20 role tracks' },
    { name: 'LANGUAGES', detail: '13 tracks' },
    { name: 'FOUNDATIONS', detail: '12 tracks' },
    { name: 'DEVELOPMENT', detail: '9 tracks' },
    { name: 'DATA & AI', detail: '9 tracks' },
    { name: 'INFRASTRUCTURE', detail: '8 tracks' },
    { name: 'SPECIALIZED', detail: '8 tracks' },
    { name: 'SAP', detail: '6 tracks' },
    { name: 'SECURITY', detail: '5 tracks' },
    { name: 'DESIGN & QUALITY', detail: '5 tracks' },
  ];

  const deliverables = [
    {
      tag: 'PDF & DOCX exports',
      title: 'Single-column ATS resumes',
      statement:
        'Start from student or experienced defaults, reorder or add custom sections, refine your summary and bullets with AI, and export clean PDF or DOCX files.',
      module: 'Resume Builder',
      meta: '10 credits per AI enhance',
    },
    {
      tag: '3-score audit',
      title: 'Evidence-backed JD screening',
      statement:
        'Upload your resume alongside a target job description to inspect Job Match, ATS Compatibility, and Resume Quality scores, missing keywords, and concrete rewrite tips.',
      module: 'Resume Screener',
      meta: '50 credits per screening',
    },
    {
      tag: 'Weighted rubric report',
      title: 'Structured interview feedback',
      statement:
        'Rehearse Technical, Behavioral, or Combined interviews aloud with Ryan or Emma and review Answer Quality, Clarity, Relevance, Professionalism, and STAR notes.',
      module: 'Voice AI Interview',
      meta: '100 credits per session',
    },
  ];

  return (
    <section
      id="outcomes"
      className="relative w-full py-20 sm:py-28 px-6 sm:px-10 lg:px-16 bg-transparent border-t border-[#DDE3DD] dark:border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#667168] dark:text-[#8E8B85] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028]" />
              Outcomes
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] leading-[1.05]">
              What you walk away{' '}
              <span className="text-[#2F6B4F] dark:text-[#FF7028] italic font-normal">
                ready with.
              </span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#667168] dark:text-[#A39E93] max-w-md leading-relaxed">
            95 curated roadmaps across 10 categories, paired with concrete outputs from every tool in the workspace.
          </p>
        </div>

        {/* Clean 10-Category Roadmap Library Strip (sums strictly to 95) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-y border-[#DDE3DD] dark:border-white/10 divide-y sm:divide-y-0 divide-[#DDE3DD] dark:divide-white/10 mb-12">
          {roadmapTracks.map((track) => (
            <div
              key={track.name}
              className="py-5 px-4 flex flex-col items-center justify-center text-center border-b lg:border-b-0 odd:border-r lg:odd:border-r-0 lg:border-r border-[#DDE3DD] dark:border-white/10 lg:[&:nth-child(5n)]:border-r-0 lg:[&:nth-child(-n+5)]:border-b"
            >
              <span className="font-mono font-bold tracking-widest text-[#17221B] dark:text-[#F5F3F0] text-[11px] sm:text-xs">
                {track.name}
              </span>
              <span className="text-[11px] text-[#667168] dark:text-[#8E8B85] mt-1">
                {track.detail}
              </span>
            </div>
          ))}
        </div>

        {/* Tangible Deliverable Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {deliverables.map((item) => (
            <div
              key={item.module}
              className="p-7 rounded-2xl bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 flex flex-col justify-between hover:border-[#2F6B4F]/45 dark:hover:border-[#FF7028]/45 transition-colors duration-200 shadow-[0_4px_20px_rgba(23,34,27,0.02)] dark:shadow-none"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-[#D8E8DC]/70 dark:bg-[#1A1715] text-[#2F6B4F] dark:text-[#FFD078] mb-5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E7B65A]" />
                  {item.tag}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight mb-2.5">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#667168] dark:text-[#A39E93] leading-relaxed mb-7">
                  {item.statement}
                </p>
              </div>
              <div className="border-t border-[#DDE3DD] dark:border-white/10 pt-4 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                  {item.module}
                </span>
                <span className="text-[11px] font-mono text-[#667168] dark:text-[#8E8B85]">
                  {item.meta}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SocialProof;
