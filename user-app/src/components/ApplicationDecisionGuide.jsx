import React from 'react';

/**
 * Application Decision Guide (Minimum Percentages Thresholds)
 * Completely uniform card UI for all three tiers with green, yellow, and red status dots.
 */
const ApplicationDecisionGuide = ({ currentScore = null }) => {
  const bands = [
    {
      id: 'strong',
      range: '75–100%',
      title: 'Strong alignment',
      description:
        'Your resume appears to match many of the listed requirements. Consider applying if you meet the essential criteria.',
      dotClass: 'bg-[#10B981]',
      rangeColor: 'text-[#2F6B4F]',
    },
    {
      id: 'partial',
      range: '50–74%',
      title: 'Partial alignment',
      description:
        'Review the required skills and missing evidence. Applying may still be worthwhile.',
      dotClass: 'bg-[#EAB308]',
      rangeColor: 'text-[#B45309]',
    },
    {
      id: 'lower',
      range: '0–49%',
      title: 'Lower alignment',
      description:
        'Check whether the role requires skills or qualifications that your resume does not demonstrate. Do not rule yourself out based on the score alone.',
      dotClass: 'bg-[#EF4444]',
      rangeColor: 'text-[#BE123C]',
    },
  ];

  return (
    <div className="bg-[#FFFFFF] rounded-3xl p-6 sm:p-8 border border-[#DDE3DD] shadow-[0_4px_24px_rgba(23,34,27,0.03)] font-['Inter',sans-serif]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-[#DDE3DD]">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-[#17221B] tracking-tight">
            Application decision guide
          </h3>
          <p className="text-xs text-[#667168] mt-0.5">
            Guidance bands to evaluate alignment against role requirements
          </p>
        </div>
        {currentScore !== null && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7F8F3] border border-[#DDE3DD] text-xs font-mono">
            <span className="text-[#667168]">Current Fit:</span>
            <span className="font-bold text-[#2F6B4F]">{currentScore}%</span>
          </div>
        )}
      </div>

      {/* 3 Identical Alignment Cards with Green, Yellow, and Red dots */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {bands.map((band) => (
          <div
            key={band.id}
            className="rounded-2xl p-5 border border-[#DDE3DD] bg-[#F7F8F3] flex flex-col justify-between"
          >
            <div>
              {/* Dot indicator at the top */}
              <div className="mb-3">
                <span className={`w-2.5 h-2.5 rounded-full inline-block ${band.dotClass}`} />
              </div>

              <h4 className="text-sm font-bold text-[#17221B] tracking-tight mb-1">
                <span className={`font-mono ${band.rangeColor}`}>{band.range}</span>
                <span className="text-[#667168] mx-1.5">—</span>
                <span>{band.title}</span>
              </h4>
              <p className="text-xs text-[#667168] leading-relaxed mt-1.5">
                {band.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Note */}
      <p className="text-[11px] text-[#8E9B92] font-normal mt-5 pt-3 border-t border-[#E5EAE5]">
        Illustrative thresholds. These are guidance bands, not universal hiring standards.
      </p>
    </div>
  );
};

export default ApplicationDecisionGuide;
