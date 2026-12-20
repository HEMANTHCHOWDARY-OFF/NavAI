import React from 'react';

export const SocialProof = () => {
  const hiringTargets = [
    { name: 'STRIPE', role: 'Staff Systems' },
    { name: 'AMAZON', role: 'Bar Raiser Loop' },
    { name: 'GOOGLE', role: 'L5/L6 Engineering' },
    { name: 'CLOUDFLARE', role: 'Edge & Systems' },
    { name: 'MICROSOFT', role: 'Principal Architect' },
  ];

  const candidateStories = [
    {
      outcome: 'Cleared final Staff loop',
      statement:
        'The Voice AI interview drill felt genuinely sharp. It probed my answers on distributed caching and pushed me into tighter STAR structure.',
      author: 'Raghav Sharma',
      role: 'Staff Infrastructure Engineer',
    },
    {
      outcome: '6% → 35% callback rate',
      statement:
        'Running my resume through the Screener against 6 Staff roles immediately flagged 4 critical cloud keywords and metrics I had left out.',
      author: 'Ananya Reddy',
      role: 'Lead Frontend Engineer',
    },
    {
      outcome: 'ATS-ready in 15 minutes',
      statement:
        'My resume parsed cleanly in Workday without scrambling dates. Paired with the backend roadmap and voice drills, the prep loop finally clicked.',
      author: 'David Chen',
      role: 'Senior Solutions Architect',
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
              Proven in top-tier{' '}
              <span className="text-[#2F6B4F] dark:text-[#FF7028] italic font-normal">
                interview loops.
              </span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#667168] dark:text-[#A39E93] max-w-md leading-relaxed">
            Built for engineers, product builders, and technical leaders preparing for high-bar hiring loops.
          </p>
        </div>

        {/* Clean Monochrome Target Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-y border-[#DDE3DD] dark:border-white/10 divide-y sm:divide-y-0 sm:divide-x divide-[#DDE3DD] dark:divide-white/10 mb-12">
          {hiringTargets.map((target) => (
            <div
              key={target.name}
              className="py-5 px-4 flex flex-col items-center justify-center text-center"
            >
              <span className="font-mono font-bold tracking-widest text-[#17221B] dark:text-[#F5F3F0] text-xs sm:text-sm">
                {target.name}
              </span>
              <span className="text-[11px] text-[#667168] dark:text-[#8E8B85] mt-1">
                {target.role}
              </span>
            </div>
          ))}
        </div>

        {/* Candidate Outcome Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {candidateStories.map((story) => (
            <div
              key={story.author}
              className="p-7 rounded-2xl bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 flex flex-col justify-between hover:border-[#2F6B4F]/45 dark:hover:border-[#FF7028]/45 transition-colors duration-200 shadow-[0_4px_20px_rgba(23,34,27,0.02)] dark:shadow-none"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-[#D8E8DC]/70 dark:bg-[#1A1715] text-[#2F6B4F] dark:text-[#FFD078] mb-5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E7B65A]" />
                  {story.outcome}
                </span>
                <p className="text-sm sm:text-[15px] text-[#17221B] dark:text-[#E8E6E3] leading-relaxed font-normal mb-7">
                  &ldquo;{story.statement}&rdquo;
                </p>
              </div>
              <div className="border-t border-[#DDE3DD] dark:border-white/10 pt-4">
                <span className="text-xs font-semibold text-[#17221B] dark:text-[#F5F3F0] block">
                  {story.author}
                </span>
                <span className="text-[11px] text-[#667168] dark:text-[#8E8B85]">
                  {story.role}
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
