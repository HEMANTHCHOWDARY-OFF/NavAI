import React, { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';

/**
 * ResumeReportVisualizations
 * Interactive, accessible SVG visualizations for Resume Screening Reports.
 * Includes:
 * 1. Requirements Match Donut / Pie Chart (Demonstrated vs Partial vs Missing)
 * 2. Role Alignment Speedometer / Semi-Circle Gauge (Decision bands 0-49%, 50-74%, 75-100%)
 * 3. Rubric Category Weight vs Score Comparison Bar Chart
 * 4. Semantic Keyword Coverage Donut & Distribution
 * 5. ATS Parser Architecture Health Matrix
 */
const ResumeReportVisualizations = ({ report, onSelectTab = null }) => {
  const { isDark } = useTheme();
  const [hoveredSlice, setHoveredSlice] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('all'); // 'all' | 'demonstrated' | 'partial' | 'missing'

  if (!report || !report.scores) {
    return null;
  }

  const jobMatch = report.scores?.job_match;
  const atsCompat = report.scores?.ats_compatibility;
  const rawSkills = Array.isArray(report.skill_analysis) ? report.skill_analysis : [];

  // Normalize skill statuses
  const skills = rawSkills.map(s => {
    let normalized = s.status;
    if (normalized === 'mentioned_only') normalized = 'partially_demonstrated';
    if (normalized === 'not_found') normalized = 'not_demonstrated';
    if (normalized === 'unable_to_verify') normalized = 'unclear';
    return { ...s, normalizedStatus: normalized };
  });

  const totalSkills = skills.length;
  const demonstratedCount = skills.filter(s => s.normalizedStatus === 'demonstrated').length;
  const partialCount = skills.filter(s => s.normalizedStatus === 'partially_demonstrated').length;
  const missingCount = skills.filter(s => s.normalizedStatus === 'not_demonstrated').length;
  const unclearCount = skills.filter(s => s.normalizedStatus === 'unclear').length;

  const demPct = totalSkills > 0 ? Math.round((demonstratedCount / totalSkills) * 100) : 0;
  const partialPct = totalSkills > 0 ? Math.round((partialCount / totalSkills) * 100) : 0;
  const missingPct = totalSkills > 0 ? Math.round((missingCount / totalSkills) * 100) : 0;
  const unclearPct = totalSkills > 0 ? Math.max(0, 100 - demPct - partialPct - missingPct) : 0;

  // Donut chart segments (IDs match normalizedStatus in filteredSkills & filter pills)
  const segments = [
    { id: 'demonstrated', label: 'Demonstrated', count: demonstratedCount, pct: demPct, color: '#2F6B4F', hoverColor: '#23523c', bgLight: '#D8E8DC' },
    { id: 'partially_demonstrated', label: 'Partially Demonstrated', count: partialCount, pct: partialPct, color: '#F59E0B', hoverColor: '#d97706', bgLight: '#FEF3C7' },
    { id: 'not_demonstrated', label: 'Not Demonstrated', count: missingCount, pct: missingPct, color: '#EF4444', hoverColor: '#dc2626', bgLight: '#FEE2E2' },
  ];

  if (unclearCount > 0) {
    segments.push({
      id: 'unclear', label: 'Unclear', count: unclearCount, pct: unclearPct, color: '#9CA3AF', hoverColor: '#6B7280', bgLight: '#F3F4F6',
    });
  }

  // Calculate SVG arc paths for the Donut Chart (leave generous padding so hover strokeWidth never clips)
  const size = 220;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2 - 8;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const donutArcs = segments.map((seg) => {
    const strokeDash = totalSkills > 0 ? (seg.count / totalSkills) * circumference : 0;
    const offset = cumulativeOffset;
    cumulativeOffset += strokeDash;
    return {
      ...seg,
      strokeDasharray: `${strokeDash} ${circumference - strokeDash}`,
      strokeDashoffset: -offset,
    };
  });

  // Candidate Match Score & Gauge
  const scoreVal = typeof jobMatch?.score === 'number' ? jobMatch.score : 0;
  const scoreAngle = Math.min(180, Math.max(0, (scoreVal / 100) * 180));

  // Determine Alignment Level
  let alignmentBadge = { label: 'Lower Alignment (0–49%)', color: 'text-rose-700 bg-rose-50 border-rose-200', text: 'Significant requirement gaps identified against role criteria.' };
  if (scoreVal >= 75) {
    alignmentBadge = { label: 'Strong Alignment (75–100%)', color: 'text-[#2F6B4F] bg-[#D8E8DC] border-[#2F6B4F]/20', text: 'Resume demonstrates strong coverage of essential and technical qualifications.' };
  } else if (scoreVal >= 50) {
    alignmentBadge = { label: 'Partial Alignment (50–74%)', color: 'text-amber-800 bg-amber-50 border-amber-200', text: 'Candidate meets some core requirements; missing key evidence or domain tools.' };
  }

  // Keywords data
  const keywords = report.keyword_analysis || {};
  const demonstratedKeywords = Array.isArray(keywords.demonstrated) ? keywords.demonstrated : [];
  const missingKeywords = Array.isArray(keywords.missing) ? keywords.missing : [];
  const totalKeywords = demonstratedKeywords.length + missingKeywords.length;
  const keywordMatchPct = totalKeywords > 0 ? Math.round((demonstratedKeywords.length / totalKeywords) * 100) : 0;

  // Category scores from jobMatch
  const categoryScores = Array.isArray(jobMatch?.category_scores) && jobMatch.category_scores.length > 0
    ? jobMatch.category_scores
    : [
        { category: 'Required skills', score: scoreVal, weight: 35 },
        { category: 'Relevant experience', score: Math.max(0, scoreVal - 5), weight: 25 },
        { category: 'Mandatory qualifications', score: scoreVal >= 50 ? 100 : 0, weight: 15 },
        { category: 'Projects & practical application', score: Math.max(0, scoreVal - 10), weight: 15 },
        { category: 'Preferred skills', score: Math.min(100, scoreVal + 10), weight: 10 },
      ];

  // ATS Categories
  const atsScore = report.scores?.ats_compatibility?.score ?? 85;
  const atsCategories = Array.isArray(atsCompat?.categories) ? atsCompat.categories : [
    { category: 'File & Format Parseability', score: 95, status: 'Optimal' },
    { category: 'Contact & Header Extraction', score: 90, status: 'Optimal' },
    { category: 'Work History Chronology', score: 85, status: 'Good' },
    { category: 'Education & Skills Hierarchy', score: 80, status: 'Good' },
    { category: 'Typography & Layout Simplicity', score: 75, status: 'Needs Attention' },
  ];

  // Filter skills for interactive explorer
  const filteredSkills = selectedFilter === 'all'
    ? skills
    : skills.filter(s => s.normalizedStatus === selectedFilter);

  return (
    <div className="space-y-8 animate-fadeIn font-['Inter',sans-serif]">
      {/* Visual Analytics Hero Intro */}
      <div className="bg-gradient-to-r from-[#F7F8F3] via-[#FFFFFF] to-[#F2F7F4] dark:from-[#1A1A1E] dark:via-[#131316] dark:to-[#1E1616] p-5 sm:p-6 rounded-2xl border border-[#DDE3DD] dark:border-white/[0.16] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2F6B4F] animate-pulse" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#2F6B4F]">
              Visual Intelligence Matrix
            </h3>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#17221B] tracking-tight">
            Role Alignment & Document Metrics
          </h2>
          <p className="text-xs sm:text-sm text-[#667168] mt-1 max-w-2xl">
            Interactive visual charts analyzing job description requirements, semantic keyword coverage, category weight distribution, and ATS parseability.
          </p>
        </div>

        <div className="flex items-center gap-2 self-stretch md:self-auto justify-end">
          <span className="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-white border border-[#DDE3DD] text-[#17221B] shadow-sm">
            {totalSkills} Criteria Evaluated
          </span>
          <span className="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-[#D8E8DC] text-[#2F6B4F] border border-[#2F6B4F]/20">
            {scoreVal}% Fit Score
          </span>
        </div>
      </div>

      {/* Row 1: Donut Chart & Semi-Circle Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Interactive Requirements Match Donut Chart */}
        <div className="bg-[#FFFFFF] p-6 rounded-3xl border border-[#DDE3DD] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-[#DDE3DD]">
              <div>
                <h4 className="text-base font-bold text-[#17221B] tracking-tight">
                  Requirements Match Distribution
                </h4>
                <p className="text-xs text-[#667168]">
                  Proportion of required skills verified with textual evidence
                </p>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[#F7F8F3] text-[#667168] border border-[#DDE3DD] flex-shrink-0 whitespace-nowrap">
                Pie Chart
              </span>
            </div>

            {/* Donut & Legend Container */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 my-4">
              {/* SVG Donut */}
              <div className="relative flex items-center justify-center flex-shrink-0">
                <svg
                  width={size}
                  height={size}
                  viewBox={`0 0 ${size} ${size}`}
                  className="transform -rotate-90 filter drop-shadow-sm transition-transform duration-300 overflow-visible"
                >
                  {/* Background Track */}
                  <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="transparent"
                    stroke={isDark ? 'rgba(229, 227, 225, 0.12)' : '#F0F2EF'}
                    strokeWidth={strokeWidth}
                  />

                  {/* Arcs */}
                  {donutArcs.map((arc) => {
                    const isHovered = hoveredSlice === arc.id;
                    return (
                      <circle
                        key={arc.id}
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="transparent"
                        stroke={isHovered ? arc.hoverColor : arc.color}
                        strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                        strokeDasharray={arc.strokeDasharray}
                        strokeDashoffset={arc.strokeDashoffset}
                        strokeLinecap="butt"
                        className="transition-all duration-300 cursor-pointer"
                        onMouseEnter={() => setHoveredSlice(arc.id)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        onClick={() => setSelectedFilter(selectedFilter === arc.id ? 'all' : arc.id)}
                      />
                    );
                  })}
                </svg>

                {/* Donut Center Display */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                  {hoveredSlice ? (
                    <>
                      <span className="text-[11px] font-medium text-[#667168] uppercase tracking-wider">
                        {segments.find(s => s.id === hoveredSlice)?.label}
                      </span>
                      <span className="text-2xl font-bold font-mono text-[#17221B]">
                        {segments.find(s => s.id === hoveredSlice)?.count}
                      </span>
                      <span className="text-[11px] font-mono text-[#2F6B4F] font-semibold">
                        {segments.find(s => s.id === hoveredSlice)?.pct}% of criteria
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[10px] font-mono text-[#667168] uppercase tracking-wider font-semibold">
                        Demonstrated
                      </span>
                      <span className="text-3xl font-bold font-mono text-[#2F6B4F]">
                        {demPct}%
                      </span>
                      <span className="text-[11px] text-[#667168] font-mono">
                        {demonstratedCount} of {totalSkills} verified
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Interactive Legend */}
              <div className="space-y-2.5 w-full sm:w-56">
                {segments.map((seg) => {
                  const isHovered = hoveredSlice === seg.id;
                  const isSelected = selectedFilter === seg.id;
                  return (
                    <div
                      key={seg.id}
                      onMouseEnter={() => setHoveredSlice(seg.id)}
                      onMouseLeave={() => setHoveredSlice(null)}
                      onClick={() => setSelectedFilter(selectedFilter === seg.id ? 'all' : seg.id)}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#F2F7F4] dark:bg-[#221716] border-[#2F6B4F] dark:border-[#F0584D]/55 shadow-sm'
                          : isHovered
                          ? 'bg-[#F7F8F3] dark:bg-[#242428] border-[#B7D5C2] dark:border-white/25'
                          : 'bg-[#FFFFFF] dark:bg-[#1C1C20] border-[#DDE3DD] dark:border-white/[0.15] hover:bg-[#F7F8F3] dark:hover:bg-[#242428]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3.5 h-3.5 rounded-md flex-shrink-0"
                          style={{ backgroundColor: seg.color }}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#17221B] truncate">{seg.label}</p>
                          <p className="text-[10px] text-[#667168] font-mono">
                            {seg.count} {seg.count === 1 ? 'criterion' : 'criteria'}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-[#17221B] ml-2 flex-shrink-0">
                        {seg.pct}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#667168] text-center pt-2 border-t border-[#DDE3DD]">
            💡 Tip: Click any slice or legend item to filter the matching evidence list below.
          </p>
        </div>

        {/* Chart 2: Role Fit Speedometer / Alignment Gauge */}
        <div className="bg-[#FFFFFF] p-6 rounded-3xl border border-[#DDE3DD] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-[#DDE3DD]">
              <div>
                <h4 className="text-base font-bold text-[#17221B] tracking-tight">
                  Application Decision Fit Gauge
                </h4>
                <p className="text-xs text-[#667168]">
                  Overall role match benchmarked against the 3 hiring decision bands
                </p>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[#F7F8F3] text-[#667168] border border-[#DDE3DD] flex-shrink-0 whitespace-nowrap">
                Radial Gauge
              </span>
            </div>

            {/* Semicircular SVG Gauge (Non-overlapping, crystal-clear labels) */}
            <div className="flex flex-col items-center justify-center my-2">
              <div className="w-full max-w-[280px] h-[130px] flex items-center justify-center">
                <svg width="100%" height="100%" viewBox="0 0 240 135" className="overflow-visible">
                  <defs>
                    <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#EF4444" />
                      <stop offset="45%" stopColor="#F59E0B" />
                      <stop offset="75%" stopColor="#2F6B4F" />
                    </linearGradient>
                  </defs>

                  {/* Arc Background Track */}
                  <path
                    d="M 35 105 A 85 85 0 0 1 205 105"
                    fill="none"
                    stroke={isDark ? 'rgba(229, 227, 225, 0.14)' : '#E5E9E5'}
                    strokeWidth="14"
                    strokeLinecap="round"
                  />

                  {/* Red Band: 0 - 49% guide hint */}
                  <path
                    d="M 35 105 A 85 85 0 0 1 205 105"
                    fill="none"
                    stroke="#FCA5A5"
                    strokeWidth="14"
                    strokeDasharray="131 267"
                    className={isDark ? 'opacity-25' : 'opacity-35'}
                    strokeLinecap="round"
                  />

                  {/* Active Value Arc */}
                  <path
                    d="M 35 105 A 85 85 0 0 1 205 105"
                    fill="none"
                    stroke="url(#gaugeGradient)"
                    strokeWidth="14"
                    strokeDasharray={`${(scoreVal / 100) * 267.0} 267.0`}
                    strokeLinecap="round"
                    className="transition-all duration-700 ease-out"
                  />

                  {/* Center Pivot */}
                  <circle cx="120" cy="105" r="7" fill={isDark ? '#F0EEEC' : '#17221B'} />
                  <circle cx="120" cy="105" r="3.5" fill={isDark ? '#131316' : '#FFFFFF'} />

                  {/* Needle Pointer */}
                  <g transform={`rotate(${scoreAngle - 90}, 120, 105)`} className="transition-transform duration-700 ease-out">
                    <line x1="120" y1="105" x2="120" y2="34" stroke={isDark ? '#F0EEEC' : '#17221B'} strokeWidth="2.75" strokeLinecap="round" />
                    <polygon points="117,38 123,38 120,25" fill={isDark ? '#F0EEEC' : '#17221B'} />
                  </g>

                  {/* Ticks & Labels: generous clearance, ZERO overlap with arc */}
                  <text x="26" y="125" fontSize="9" fill={isDark ? '#B2ABA7' : '#667168'} fontFamily="Inter, Plus Jakarta Sans, sans-serif" textAnchor="middle">0%</text>
                  <text x="120" y="12" fontSize="9" fill={isDark ? '#B2ABA7' : '#667168'} fontFamily="Inter, Plus Jakarta Sans, sans-serif" textAnchor="middle">50%</text>
                  <text x="214" y="125" fontSize="9" fill={isDark ? '#B2ABA7' : '#667168'} fontFamily="Inter, Plus Jakarta Sans, sans-serif" textAnchor="middle">100%</text>
                </svg>
              </div>

              {/* Gauge Score Callout: generous vertical spacing */}
              <div className="text-center mt-3">
                <div className="flex items-baseline justify-center gap-1.5">
                  <span className="text-3xl sm:text-4xl font-extrabold font-mono text-[#17221B] tracking-tight">
                    {scoreVal}
                  </span>
                  <span className="text-sm font-mono text-[#667168]">/ 100</span>
                </div>
                <div className="mt-2.5">
                  <span className={`inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold border ${alignmentBadge.color}`}>
                    {alignmentBadge.label}
                  </span>
                </div>
                <p className="text-xs text-[#667168] mt-2 max-w-sm">
                  {alignmentBadge.text}
                </p>
              </div>
            </div>
          </div>

          {/* Decision Bands Legend */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#DDE3DD] text-[10px] text-center font-mono">
            <div className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800">
              <span className="font-bold block">0–49%</span>
              Lower alignment
            </div>
            <div className="p-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
              <span className="font-bold block">50–74%</span>
              Partial fit
            </div>
            <div className="p-1.5 rounded-lg bg-[#D8E8DC] border border-[#2F6B4F]/20 text-[#2F6B4F]">
              <span className="font-bold block">75–100%</span>
              Strong match
            </div>
          </div>
        </div>

      </div>

      {/* Row 2: Category Weights Bar Chart & Keyword Coverage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Chart 3: Rubric Category Weight vs Score Comparison Bar Chart */}
        <div className="bg-[#FFFFFF] p-6 rounded-3xl border border-[#DDE3DD] shadow-sm">
          <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-[#DDE3DD]">
            <div>
              <h4 className="text-base font-bold text-[#17221B] tracking-tight">
                Rubric Category Performance
              </h4>
              <p className="text-xs text-[#667168]">
                Candidate score earned vs mathematical weight in the hiring decision
              </p>
            </div>
            <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[#F7F8F3] text-[#667168] border border-[#DDE3DD] flex-shrink-0 whitespace-nowrap">
              Bar Chart
            </span>
          </div>

          {/* Bar Chart List */}
          <div className="space-y-4 my-2">
            {categoryScores.map((cat, idx) => {
              const earnedScore = typeof cat.score === 'number' ? cat.score : 0;
              const weightVal = typeof cat.weight === 'number' ? cat.weight : 20;
              const isAbove = earnedScore >= 70;
              const isModerate = earnedScore >= 50 && earnedScore < 70;

              return (
                <div key={idx} className="p-3.5 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD]">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-[#17221B] tracking-tight">
                      {cat.category}
                    </span>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-[#667168] text-[11px]">Weight {weightVal}%</span>
                      <span className={`font-bold px-2 py-0.5 rounded text-xs ${
                        isAbove
                          ? 'bg-[#D8E8DC] text-[#2F6B4F]'
                          : isModerate
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {earnedScore}%
                      </span>
                    </div>
                  </div>

                  {/* Dual Bar Representation */}
                  <div className="relative h-3 rounded-full bg-[#E5EAE5] overflow-hidden">
                    {/* Weight marker indicator */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-[#17221B]/40 z-10"
                      style={{ left: `${weightVal}%` }}
                      title={`Weight Benchmark: ${weightVal}%`}
                    />
                    {/* Score Bar */}
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isAbove
                          ? 'bg-gradient-to-r from-[#2F6B4F] to-[#408B67]'
                          : isModerate
                          ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                          : 'bg-gradient-to-r from-rose-500 to-rose-400'
                      }`}
                      style={{ width: `${earnedScore}%` }}
                    />
                  </div>

                  {cat.evidence_summary && (
                    <p className="text-[11px] text-[#667168] mt-1.5 line-clamp-2 leading-relaxed">
                      {cat.evidence_summary}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#667168] pt-3 border-t border-[#DDE3DD] font-mono">
            <span>Bar = Candidate Score</span>
            <span>Vertical line = Category Weight %</span>
          </div>
        </div>

        {/* Chart 4: Semantic Keyword Coverage & ATS Parser Rubric */}
        <div className="bg-[#FFFFFF] p-6 rounded-3xl border border-[#DDE3DD] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-[#DDE3DD]">
              <div>
                <h4 className="text-base font-bold text-[#17221B] tracking-tight">
                  Semantic Keyword Alignment & ATS Matrix
                </h4>
                <p className="text-xs text-[#667168]">
                  Job description keyword extraction match rate & machine parseability
                </p>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[#F7F8F3] text-[#667168] border border-[#DDE3DD] flex-shrink-0 whitespace-nowrap">
                Coverage & Metrics
              </span>
            </div>

            {/* Keyword Match Stat Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#F7F8F3] to-[#F2F7F4] dark:from-[#1C1C20] dark:to-[#1F1717] border border-[#DDE3DD] dark:border-white/[0.15] mb-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-[#667168] uppercase tracking-wider block">
                    JD Keyword Coverage
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-bold font-mono text-[#2F6B4F]">
                      {keywordMatchPct}%
                    </span>
                    <span className="text-xs font-mono text-[#667168]">
                      ({demonstratedKeywords.length} matched / {missingKeywords.length} missing)
                    </span>
                  </div>
                </div>

                {/* Circular Mini Progress */}
                <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0">
                  <svg width="56" height="56" className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke={isDark ? 'rgba(229, 227, 225, 0.14)' : '#E5E9E5'}
                      strokeWidth="3.5"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke={isDark ? '#F0584D' : '#2F6B4F'}
                      strokeWidth="3.5"
                      strokeDasharray={`${keywordMatchPct}, 100`}
                    />
                  </svg>
                  <span className="absolute text-[11px] font-mono font-bold text-[#17221B]">
                    {keywordMatchPct}%
                  </span>
                </div>
              </div>

              {/* Matched & Missing Chips Preview */}
              <div className="mt-3 pt-3 border-t border-[#DDE3DD] space-y-2">
                {demonstratedKeywords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-mono text-[#2F6B4F] font-bold mr-1">Matched:</span>
                    {demonstratedKeywords.slice(0, 5).map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-[#D8E8DC] text-[#2F6B4F] border border-[#2F6B4F]/20">
                        ✓ {kw}
                      </span>
                    ))}
                    {demonstratedKeywords.length > 5 && (
                      <span className="text-[10px] font-mono text-[#667168]">+{demonstratedKeywords.length - 5} more</span>
                    )}
                  </div>
                )}
                {missingKeywords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-mono text-rose-700 font-bold mr-1">Missing:</span>
                    {missingKeywords.slice(0, 4).map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-rose-50 text-rose-700 border border-rose-200">
                        ✕ {kw}
                      </span>
                    ))}
                    {missingKeywords.length > 4 && (
                      <span className="text-[10px] font-mono text-[#667168]">+{missingKeywords.length - 4} more</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* ATS Categories Progress Bars */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-[#17221B]">ATS Parser Compatibility</span>
                <span className="text-xs font-mono text-[#2F6B4F] font-bold">{atsScore}% Overall</span>
              </div>
              <div className="space-y-2.5">
                {atsCategories.map((item, idx) => {
                  const itemScore = typeof item.score === 'number' ? item.score : 0;
                  const statusText = typeof item.status === 'string' ? item.status.trim() : '';
                  const isShortLabel = ['Optimal', 'Good', 'Needs Attention', 'Fair', 'Poor'].includes(statusText);
                  const badgeLabel = isShortLabel
                    ? statusText
                    : itemScore >= 85
                    ? 'Optimal'
                    : itemScore >= 70
                    ? 'Good'
                    : 'Needs Attention';
                  const badgeStyle =
                    badgeLabel === 'Optimal'
                      ? 'bg-[#D8E8DC] text-[#2F6B4F]'
                      : badgeLabel === 'Good'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800';
                  const barColor =
                    itemScore >= 85
                      ? 'bg-[#2F6B4F]'
                      : itemScore >= 70
                      ? 'bg-amber-500'
                      : 'bg-rose-500';

                  return (
                    <div
                      key={idx}
                      className="py-2.5 px-3 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-[#17221B] font-semibold text-xs leading-snug">
                          {item.category}
                        </span>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${badgeStyle}`}>
                            {badgeLabel}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#17221B] w-8 text-right">
                            {itemScore}%
                          </span>
                        </div>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#E5EAE5] overflow-hidden mt-2">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                          style={{ width: `${Math.min(100, Math.max(0, itemScore))}%` }}
                        />
                      </div>
                      {statusText && !isShortLabel && (
                        <p className="text-[11px] text-[#667168] mt-1.5 leading-snug">
                          {statusText}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#DDE3DD] text-[11px] text-[#667168] flex items-center justify-between">
            <span>Deterministic keyword & parsing heuristics</span>
            {onSelectTab && (
              <button
                type="button"
                onClick={() => onSelectTab('breakdown')}
                className="text-[#2F6B4F] hover:underline font-semibold"
              >
                View Full Rubric →
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Row 3: Interactive Filtered Evidence Explorer */}
      <div className="bg-[#FFFFFF] p-6 rounded-3xl border border-[#DDE3DD] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[#DDE3DD]">
          <div>
            <h4 className="text-base font-bold text-[#17221B] tracking-tight">
              Evidence Explorer by Chart Filter
            </h4>
            <p className="text-xs text-[#667168]">
              Inspect candidate quotes and reasoning matching each chart segment
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: `All (${skills.length})` },
              { id: 'demonstrated', label: `Demonstrated (${demonstratedCount})` },
              { id: 'partially_demonstrated', label: `Partial (${partialCount})` },
              { id: 'not_demonstrated', label: `Not Demonstrated (${missingCount})` },
              ...(unclearCount > 0 ? [{ id: 'unclear', label: `Unclear (${unclearCount})` }] : []),
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  selectedFilter === f.id
                    ? 'bg-[#2F6B4F] text-white shadow-sm'
                    : 'bg-[#F7F8F3] text-[#667168] hover:text-[#17221B] border border-[#DDE3DD]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filtered Skills List */}
        {filteredSkills.length === 0 ? (
          <div className="text-center py-8 text-xs text-[#667168]">
            No criteria match the selected filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
            {filteredSkills.map((item, idx) => {
              const isDem = item.normalizedStatus === 'demonstrated';
              const isPart = item.normalizedStatus === 'partially_demonstrated';

              return (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h5 className="text-xs font-bold text-[#17221B] tracking-tight">
                        {item.skill}
                      </h5>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold flex-shrink-0 border ${
                        isDem
                          ? 'bg-[#D8E8DC] text-[#2F6B4F] border-[#2F6B4F]/20'
                          : isPart
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-white text-[#667168] border-[#DDE3DD]'
                      }`}>
                        {isDem ? 'Demonstrated' : isPart ? 'Partially demonstrated' : 'Not demonstrated'}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#667168] mb-2 leading-relaxed">
                      {item.reasoning || 'Evaluated against job description requirements.'}
                    </p>
                  </div>

                  {item.evidence && (
                    <div className="p-2.5 rounded-xl bg-white border border-[#DDE3DD] text-[11px] font-mono text-[#17221B] line-clamp-3 leading-relaxed">
                      "{item.evidence}"
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeReportVisualizations;
