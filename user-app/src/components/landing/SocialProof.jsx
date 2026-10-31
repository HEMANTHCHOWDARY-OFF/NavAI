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
      statement: 'The Voice AI interview drill felt shockingly authentic. The interviewer probed my answers on distributed caching and forced me into concise STAR structure. Cleared my final loop seamlessly.',
      author: 'Raghav Sharma',
      role: 'Staff Infrastructure Engineer',
    },
    {
      statement: 'I ran my resume through the Screener against 6 Staff roles. It immediately flagged 4 critical cloud keywords and metrics I had omitted. My interview callback rate jumped from 6% to 35%.',
      author: 'Ananya Reddy',
      role: 'Lead Frontend Engineer',
    },
    {
      statement: 'Generated an ATS-compliant resume in 15 minutes. It parsed cleanly in Workday without scrambling my dates. Combined with the tailored question bank, this is the highest ROI prep tool available.',
      author: 'David Chen',
      role: 'Senior Solutions Architect',
    },
  ];

  return (
    <section id="outcomes" className="relative w-full py-24 sm:py-32 px-6 sm:px-10 lg:px-16 bg-transparent border-t border-[#DDE3DD]">
      <div className="max-w-7xl mx-auto">
        {/* Minimal Editorial Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono tracking-widest text-[#2F6B4F] uppercase font-semibold block mb-3">
            05 // CANDIDATE OUTCOMES
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#17221B] font-['Inter',sans-serif]">
            Proven in top-tier <br />
            technical and leadership loops.
          </h2>
        </div>

        {/* Minimal Monochrome Brand Roster */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8 pb-16 border-b border-[#DDE3DD]">
          {hiringTargets.map((target, i) => (
            <div
              key={i}
              className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[#FFFFFF] border border-[#DDE3DD] hover:border-[#2F6B4F]/40 transition-colors"
            >
              <span className="font-mono font-bold tracking-widest text-[#17221B] text-sm sm:text-base">
                {target.name}
              </span>
              <span className="text-[10px] text-[#667168] mt-1 font-mono uppercase tracking-wider">
                {target.role}
              </span>
            </div>
          ))}
        </div>

        {/* 3 Editorial Candidate Statements */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-16">
          {candidateStories.map((story, idx) => (
            <div
              key={idx}
              className="p-8 rounded-3xl bg-[#FFFFFF] border border-[#DDE3DD] flex flex-col justify-between hover:border-[#2F6B4F]/40 transition-all duration-300"
            >
              <p className="text-base text-[#17221B] leading-relaxed font-normal mb-8">
                "{story.statement}"
              </p>
              <div className="border-t border-[#DDE3DD] pt-4">
                <span className="text-xs font-semibold text-[#17221B] block">
                  {story.author}
                </span>
                <span className="text-[11px] text-[#667168] font-mono">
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
