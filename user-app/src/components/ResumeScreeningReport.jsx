import ResumeReportVisualizations from './ResumeReportVisualizations';
import React, { useState } from 'react';

/**
 * NavAI Resume Screening Report
 * Implements the evidence-based screening report styled in NavAI's light application design system.
 */

export const ILLUSTRATIVE_REPORT_DATA = {
  status: 'success',
  analysis_mode: 'job_specific',
  scores: {
    job_match: {
      score: 78,
      confidence: 'high',
      explanation: 'Candidate demonstrates strong core competencies in backend and data engineering, with partial evidence for relational databases and an absence of explicit cloud deployment mentions.',
      category_scores: [
        { category: 'Required skills', weight: 35, score: 80, evidence_summary: 'Strong Python and scripting demonstrations in main projects.' },
        { category: 'Relevant experience', weight: 25, score: 75, evidence_summary: '2+ years of relevant backend development demonstrated.' },
        { category: 'Mandatory qualifications & education', weight: 15, score: 90, evidence_summary: 'B.S. in Computer Science or equivalent degree confirmed.' },
        { category: 'Projects & practical application', weight: 15, score: 70, evidence_summary: 'Practical projects with real-world scope included.' },
        { category: 'Preferred skills & qualifications', weight: 10, score: 65, evidence_summary: 'Some exposure to microservices; lacks cloud CI/CD.' }
      ],
      mandatory_requirements: {
        total: 10,
        demonstrated: 7,
        unresolved: 2,
        missing: 1
      }
    },
    ats_compatibility: {
      score: 91,
      confidence: 'high',
      explanation: 'Document features a clean single-column structure with standard header hierarchies that parse reliably in major ATS systems.',
      categories: [
        { category: 'Text extraction & reading order', score: 95, status: 'Clean extraction' },
        { category: 'Section headings & document organization', score: 92, status: 'Standard H2/H3 headers detected' },
        { category: 'Work experience & education parsing', score: 90, status: 'Chronological timeline detected' },
        { category: 'Layout complexity & structural risks', score: 94, status: 'No multi-column or floating text frames' },
        { category: 'Typography & formatting consistency', score: 86, status: 'Standard fonts used consistently' },
        { category: 'File integrity & text encoding', score: 98, status: 'UTF-8 selectable text verified' }
      ],
      unassessed_items: []
    },
    resume_quality: {
      score: 82,
      explanation: 'Clear readability and solid structure. Opportunity to replace passive duties with quantified business impact.'
    }
  },
  skill_analysis: [
    {
      skill: 'Python',
      importance: 'required',
      status: 'demonstrated',
      evidence: 'Engineered high-throughput ETL pipelines and REST APIs using Python & FastAPI.',
      resume_section: 'Projects / Experience',
      reasoning: 'Evidence-based evaluation',
      recommendation: null
    },
    {
      skill: 'SQL',
      importance: 'required',
      status: 'partially_demonstrated',
      evidence: 'Mentioned PostgreSQL query optimization, but query scope and complexity are not detailed.',
      resume_section: 'Technical Skills',
      reasoning: 'Evidence-based evaluation',
      recommendation: 'Add a bullet point specifying dataset size or query optimization techniques used.'
    },
    {
      skill: 'Cloud deployment',
      importance: 'required',
      status: 'not_found',
      evidence: null,
      resume_section: null,
      reasoning: 'Evidence-based evaluation',
      recommendation: 'Confirm whether cloud deployment experience (AWS, GCP, Azure) exists before deciding whether to add it.'
    }
  ],
  keyword_analysis: {
    demonstrated: ['Python', 'FastAPI', 'REST APIs', 'PostgreSQL', 'Git', 'Agile'],
    mentioned_only: ['Docker', 'Microservices'],
    missing: ['Cloud deployment', 'AWS / GCP', 'Kubernetes', 'CI/CD Pipelines'],
    equivalent_terms: ['Postgres -> PostgreSQL', 'JS -> JavaScript']
  },
  recommendations: [
    {
      priority: 'high',
      iconType: 'check',
      issue: 'Improve project evidence',
      reason: 'Explain the technologies used, your contribution, and the outcome of each relevant project.',
      action: 'Add 1-2 quantified bullets with real business or performance metrics (e.g. reduced latency by 30%).',
      suggested_rewrite: 'Designed and deployed distributed ETL worker service in Python, reducing nightly data pipeline execution time by 34%.',
      information_needed: ['Actual contribution', 'Tools used', 'Verified outcome']
    },
    {
      priority: 'high',
      iconType: 'alert',
      issue: 'Verify missing requirements',
      reason: 'Confirm whether cloud deployment experience exists before deciding whether to add it.',
      action: 'If you have deployed applications to AWS, GCP, or Azure in coursework or internships, document the specific services utilized.',
      suggested_rewrite: null,
      information_needed: ['Cloud platform name', 'Infrastructure services used']
    }
  ],
  limitations: [
    'Document plain-text audit only; physical print layout and margin boundaries were not rendered via visual inspection.'
  ]
};

const ResumeScreeningReport = ({
  report = null,
  fileName = '',
  hasJobDescription = true,
  reportId = null,
  isStandalone = false,
  allSectionsVisible = false,
  onViewInNewTab = null,
}) => {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'skills' | 'breakdown'

  // Only render verified report data in production; do not display fabricated or mock fallback reports
  if (!report || !report.scores) {
    return null;
  }

  const data = report;

  // Extract key scores with safe access
  const jobMatch = data.scores?.job_match;
  const atsCompat = data.scores?.ats_compatibility;

  const jobMatchScore = jobMatch?.score !== undefined && jobMatch?.score !== null
    ? `${jobMatch.score}/100`
    : (hasJobDescription ? 'N/A' : '--/100');

  const atsScore = atsCompat?.score !== undefined && atsCompat?.score !== null
    ? `${atsCompat.score}/100`
    : 'N/A';

  const reqsTotal = data.scores?.requirements_matched?.total ?? jobMatch?.mandatory_requirements?.total ?? (data.skill_analysis?.length || 0);
  const reqsDemonstrated = data.scores?.requirements_matched?.demonstrated ?? jobMatch?.mandatory_requirements?.demonstrated ?? (data.skill_analysis?.filter(s => s.status === 'demonstrated').length || 0);
  const reqsMatchedText = reqsTotal > 0 ? `${reqsDemonstrated} of ${reqsTotal}` : '--';
  const reqsDetailText = data.scores?.requirements_matched?.detailText || `${reqsDemonstrated} demonstrated of ${reqsTotal} assessed`;

  const rawConfidence = data.scores?.confidence || jobMatch?.confidence;
  const confidenceLevel = typeof rawConfidence === 'string'
    ? (rawConfidence.charAt(0).toUpperCase() + rawConfidence.slice(1))
    : (rawConfidence?.level || 'High');
  const confidenceExplanation = rawConfidence?.explanation || data.scores?.confidence?.explanation || 'Based on input document clarity';

  // Skills
  const skills = Array.isArray(data.skill_analysis) ? data.skill_analysis : [];

  // Recommendations
  const recommendations = Array.isArray(data.recommendations) ? data.recommendations : [];

  const formatStatusLabel = (status) => {
    switch (status) {
      case 'demonstrated':
        return 'Demonstrated';
      case 'partially_demonstrated':
        return 'Partially demonstrated';
      case 'mentioned_only':
        return 'Partially demonstrated';
      case 'not_demonstrated':
        return 'Not demonstrated';
      case 'not_found':
        return 'Not demonstrated';
      case 'unclear':
        return 'Unclear';
      case 'unable_to_verify':
        return 'Unclear';
      default:
        return status ? String(status).replace(/_/g, ' ') : 'Assessed';
    }
  };

  return (
    <div className="bg-[#FFFFFF] rounded-3xl p-3 sm:p-6 md:p-10 border border-[#DDE3DD] shadow-[0_4px_24px_rgba(23,34,27,0.03)] transition-all font-['Inter',sans-serif]">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#DDE3DD]">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#17221B]">
              Resume Screening Report
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold tracking-wide bg-[#D8E8DC] text-[#2F6B4F] border border-[#2F6B4F]/20">
              VERIFIED AUDIT
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#667168] mt-1 font-normal">
            Evidence-based screening audit for {fileName || 'Uploaded Resume'}.
          </p>
        </div>

        {/* Prominent View Report button in the report header (when in screener view) */}
        {!isStandalone && reportId && (
          <button
            type="button"
            onClick={onViewInNewTab || (() => window.open(`/resume-screener/report/${reportId}`, '_blank'))}
            className="self-start sm:self-center px-4 py-2 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold tracking-tight transition-all flex items-center gap-1.5 shadow-[0_2px_10px_rgba(47,107,79,0.25)] hover:shadow-[0_4px_16px_rgba(47,107,79,0.3)] cursor-pointer"
            title="Open standalone screening report in a new browser tab"
          >
            <span>View Report</span>
            <span className="text-sm">↗</span>
          </button>
        )}
      </div>

      {/* 4 Top Metric Cards (Application Light Aesthetic) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-6">
        {/* Card 1: Job Match */}
        <div className="bg-[#F7F8F3] rounded-2xl p-5 border border-[#DDE3DD] flex flex-col justify-between">
          <span className="text-xs text-[#667168] font-medium">Job match</span>
          <div className="my-2">
            <span className="text-3xl sm:text-4xl font-bold font-mono tracking-tight text-[#2F6B4F]">
              {jobMatchScore}
            </span>
          </div>
          <span className="text-[11px] text-[#667168] line-clamp-2 leading-relaxed" title={jobMatch?.explanation || 'Evidence-based fit'}>
            {jobMatch?.explanation || 'Evidence-based fit'}
          </span>
        </div>

        {/* Card 2: ATS Compatibility */}
        <div className="bg-[#F7F8F3] rounded-2xl p-5 border border-[#DDE3DD] flex flex-col justify-between">
          <span className="text-xs text-[#667168] font-medium">ATS compatibility</span>
          <div className="my-2">
            <span className="text-3xl sm:text-4xl font-bold font-mono tracking-tight text-[#17221B]">
              {atsScore}
            </span>
          </div>
          <span className="text-[11px] text-[#667168] line-clamp-2 leading-relaxed" title={atsCompat?.explanation || 'Parsing risk assessment'}>
            {atsCompat?.explanation || 'Parsing risk assessment'}
          </span>
        </div>

        {/* Card 3: Requirements Matched */}
        <div className="bg-[#F7F8F3] rounded-2xl p-5 border border-[#DDE3DD] flex flex-col justify-between">
          <span className="text-xs text-[#667168] font-medium">Requirements matched</span>
          <div className="my-2">
            <span className="text-3xl sm:text-4xl font-bold font-mono tracking-tight text-[#17221B]">
              {reqsMatchedText}
            </span>
          </div>
          <span className="text-[11px] text-[#667168] line-clamp-2 leading-relaxed" title={reqsDetailText}>
            {reqsDetailText}
          </span>
        </div>

        {/* Card 4: Analysis Confidence */}
        <div className="bg-[#F7F8F3] rounded-2xl p-5 border border-[#DDE3DD] flex flex-col justify-between">
          <span className="text-xs text-[#667168] font-medium">Analysis confidence</span>
          <div className="my-2">
            <span className="text-3xl sm:text-4xl font-bold font-mono tracking-tight text-[#17221B]">
              {confidenceLevel}
            </span>
          </div>
          <span className="text-[11px] text-[#667168] line-clamp-2 leading-relaxed" title={confidenceExplanation}>
            {confidenceExplanation}
          </span>
        </div>
      </div>

      
      {/* If allSectionsVisible: render entire document in sequence (used for clean PDF download and print) */}
      {allSectionsVisible ? (
        <div className="space-y-10">
          {/* Section 1: Visualizations & Charts */}
          <div className="break-inside-avoid">
            <h3 className="text-base sm:text-lg font-bold text-[#17221B] tracking-tight mb-4 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2F6B4F]" />
              <span>Visual Intelligence & Analytics</span>
            </h3>
            <ResumeReportVisualizations report={data} />
          </div>

          {/* Section 2: Full Requirements Matching Matrix */}
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#DDE3DD]">
              <h3 className="text-base sm:text-lg font-bold text-[#17221B] tracking-tight flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2F6B4F]" />
                <span>Full Requirements Matching Matrix</span>
              </h3>
              <span className="text-xs font-mono text-[#667168]">
                {skills.filter(s => s.status === 'demonstrated').length} demonstrated · {skills.length} total assessed
              </span>
            </div>
            <div className="space-y-3">
              {skills.map((item, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] break-inside-avoid">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="text-sm font-bold text-[#17221B]">{item.skill}</span>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white text-[#667168] border border-[#DDE3DD] flex-shrink-0">
                        {item.importance || 'Required'}
                      </span>
                      {item.resume_section && (
                        <span className="text-[10px] font-mono text-[#667168]">
                          via {item.resume_section}
                        </span>
                      )}
                    </div>
                    <span
                      className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold border ${
                        item.status === 'demonstrated'
                          ? 'bg-[#D8E8DC] text-[#2F6B4F] border-[#2F6B4F]/20'
                          : item.status === 'partially_demonstrated'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-white text-[#667168] border-[#DDE3DD]'
                      }`}
                    >
                      {formatStatusLabel(item.status)}
                    </span>
                  </div>
                  {item.evidence && (
                    <p className="text-xs text-[#17221B] bg-white p-3 rounded-xl border border-[#DDE3DD] font-mono mb-2 leading-relaxed">
                      "{item.evidence}"
                    </p>
                  )}
                  {item.recommendation && (
                    <p className="text-xs text-amber-800 flex items-center gap-1.5 mt-1 font-medium">
                      <span>💡 Recommended action:</span>
                      <span>{item.recommendation}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Top Recommendations */}
          {recommendations.length > 0 && (
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#17221B] tracking-tight mb-4 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2F6B4F]" />
                <span>Targeted Resume Recommendations</span>
              </h3>
              <div className="space-y-4">
                {recommendations.map((rec, idx) => {
                  const isCheck = rec.iconType === 'check' || idx === 0 || rec.priority === 'low';
                  return (
                    <div key={idx} className="p-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] flex items-start gap-3.5 break-inside-avoid">
                      <div className="mt-0.5 flex-shrink-0">
                        {isCheck ? (
                          <div className="w-5 h-5 rounded-full bg-[#D8E8DC] text-[#2F6B4F] flex items-center justify-center">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-bold text-[#17221B] tracking-tight">
                          {rec.issue}
                        </h4>
                        <p className="text-xs text-[#667168] mt-0.5 leading-relaxed">
                          {rec.reason || rec.action}
                        </p>
                        {rec.suggested_rewrite && (
                          <div className="mt-2.5 p-3 rounded-xl bg-white border border-[#DDE3DD] text-xs text-[#17221B] font-mono leading-relaxed">
                            <span className="text-[#2F6B4F] font-semibold block mb-0.5">Suggested rewrite:</span>
                            {rec.suggested_rewrite}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section 4: Rubric Breakdown */}
          <div className="space-y-6">
            <h3 className="text-base sm:text-lg font-bold text-[#17221B] tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2F6B4F]" />
              <span>Scoring Rubric Breakdown & Weights</span>
            </h3>

            {/* Job Match Weights */}
            {jobMatch?.category_scores && (
              <div>
                <h4 className="text-sm font-bold text-[#17221B] mb-3">Job Match Weight Distribution</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {jobMatch.category_scores.map((cat, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] break-inside-avoid">
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <span className="text-[#17221B] font-semibold">{cat.category}</span>
                        <span className="font-mono text-[#2F6B4F] font-bold">{cat.score}% (wt {cat.weight}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#E5EAE5] overflow-hidden my-1.5">
                        <div
                          className="h-full bg-[#2F6B4F] rounded-full"
                          style={{ width: `${cat.score}%` }}
                        />
                      </div>
                      {cat.evidence_summary && (
                        <p className="text-[11px] text-[#667168] mt-1">{cat.evidence_summary}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ATS Parser Audit Categories */}
            {atsCompat?.categories && (
              <div>
                <h4 className="text-sm font-bold text-[#17221B] mb-3">ATS Parser Compatibility Rubric</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {atsCompat.categories.map((cat, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] flex items-center justify-between gap-3 break-inside-avoid">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#17221B] leading-snug">{cat.category}</p>
                        <p className="text-[11px] text-[#667168] mt-0.5 leading-snug">{cat.status}</p>
                      </div>
                      <span className="text-sm font-mono font-bold text-[#17221B] flex-shrink-0">{cat.score}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Keywords Breakdown */}
            {data.keyword_analysis && (
              <div>
                <h4 className="text-sm font-bold text-[#17221B] mb-3">Semantic Keyword Alignment</h4>
                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-mono text-[#667168] uppercase block mb-1.5 font-semibold">
                      Demonstrated in Resume
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(data.keyword_analysis.demonstrated || []).map((kw, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-xl text-xs font-mono bg-[#D8E8DC] text-[#2F6B4F] border border-[#2F6B4F]/20 font-medium">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                  {data.keyword_analysis.missing && data.keyword_analysis.missing.length > 0 && (
                    <div>
                      <span className="text-xs font-mono text-[#667168] uppercase block mb-1.5 font-semibold">
                        Missing from JD Requirements
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {data.keyword_analysis.missing.map((kw, i) => (
                          <span key={i} className="px-2.5 py-1 rounded-xl text-xs font-mono bg-rose-50 text-rose-700 border border-rose-200 font-medium">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
{/* Tabs navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#DDE3DD] pb-3 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'overview'
              ? 'bg-[#2F6B4F] text-white shadow-sm'
              : 'text-[#667168] hover:text-[#17221B] hover:bg-[#F7F8F3]'
          }`}
        >
          Report Overview
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('visualizations')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
            activeTab === 'visualizations'
              ? 'bg-[#2F6B4F] text-white shadow-sm'
              : 'text-[#667168] hover:text-[#17221B] hover:bg-[#F7F8F3]'
          }`}
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
          <span>Visualizations & Charts</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('skills')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'skills'
              ? 'bg-[#2F6B4F] text-white shadow-sm'
              : 'text-[#667168] hover:text-[#17221B] hover:bg-[#F7F8F3]'
          }`}
        >
          Skills & Evidence ({skills.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('breakdown')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'breakdown'
              ? 'bg-[#2F6B4F] text-white shadow-sm'
              : 'text-[#667168] hover:text-[#17221B] hover:bg-[#F7F8F3]'
          }`}
        >
          Rubric Breakdown
        </button>
      </div>

      {/* Tab: Visualizations & Charts */}
      {activeTab === 'visualizations' && (
        <ResumeReportVisualizations report={data} onSelectTab={setActiveTab} />
      )}

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div>
          {/* Visual Analytics Quick Preview Banner */}
          <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#F2F7F4] via-[#FFFFFF] to-[#F7F8F3] border border-[#B7D5C2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#2F6B4F] text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#17221B]">Interactive Visualizations & Charts Section</h4>
                <p className="text-xs text-[#667168]">
                  Explore interactive Pie/Donut charts, Role Fit Speedometer, Category Bar Charts & Keyword matrix.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('visualizations')}
              className="px-4 py-2 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold tracking-tight transition-all flex items-center gap-1.5 shadow-[0_2px_10px_rgba(47,107,79,0.2)] hover:shadow-[0_4px_16px_rgba(47,107,79,0.3)] flex-shrink-0 cursor-pointer"
            >
              <span>View Visual Analytics</span>
              <span>→</span>
            </button>
          </div>
          {/* Required Skills Analysis Section */}
          <div className="mb-8">
            <h3 className="text-base sm:text-lg font-bold text-[#17221B] tracking-tight mb-3">
              Required skills analysis
            </h3>
            <div className="space-y-3">
              {skills.slice(0, 5).map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-4 py-3 px-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD]"
                >
                  <div className="min-w-0 pr-2">
                    <h4 className="text-sm font-semibold text-[#17221B] tracking-tight">
                      {item.skill}
                    </h4>
                    <p className="text-xs text-[#667168] mt-0.5 line-clamp-2 leading-relaxed">
                      {item.reasoning || 'Evidence-based evaluation'}
                    </p>
                  </div>
                  <span
                    className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold border ${
                      item.status === 'demonstrated'
                        ? 'bg-[#D8E8DC] text-[#2F6B4F] border-[#2F6B4F]/20'
                        : item.status === 'partially_demonstrated'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-white text-[#667168] border-[#DDE3DD]'
                    }`}
                  >
                    {formatStatusLabel(item.status)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Recommendations Section */}
          <div className="pt-2">
            <h3 className="text-base sm:text-lg font-bold text-[#17221B] tracking-tight mb-4">
              Top recommendations
            </h3>
            <div className="space-y-4">
              {recommendations.slice(0, 4).map((rec, idx) => {
                const isCheck = rec.iconType === 'check' || idx === 0 || rec.priority === 'low';
                return (
                  <div key={idx} className="p-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] flex items-start gap-3.5">
                    <div className="mt-0.5 flex-shrink-0">
                      {isCheck ? (
                        <div className="w-5 h-5 rounded-full bg-[#D8E8DC] text-[#2F6B4F] flex items-center justify-center">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-[#17221B] tracking-tight">
                        {rec.issue}
                      </h4>
                      <p className="text-xs text-[#667168] mt-0.5 leading-relaxed">
                        {rec.reason || rec.action}
                      </p>
                      {rec.suggested_rewrite && (
                        <div className="mt-2.5 p-3 rounded-xl bg-white border border-[#DDE3DD] text-xs text-[#17221B] font-mono leading-relaxed">
                          <span className="text-[#2F6B4F] font-semibold block mb-0.5">Suggested rewrite:</span>
                          {rec.suggested_rewrite}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Skills & Deep Evidence */}
      {activeTab === 'skills' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-[#17221B]">Full Requirements Matching Matrix</h3>
            <span className="text-xs text-[#667168]">
              {skills.filter(s => s.status === 'demonstrated').length} demonstrated · {skills.length} total
            </span>
          </div>
          <div className="space-y-3">
            {skills.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD]"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="text-sm font-bold text-[#17221B]">{item.skill}</span>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white text-[#667168] border border-[#DDE3DD] flex-shrink-0">
                      {item.importance || 'Required'}
                    </span>
                    {item.resume_section && (
                      <span className="text-[10px] font-mono text-[#667168]">
                        via {item.resume_section}
                      </span>
                    )}
                  </div>
                  <span
                    className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold border ${
                      item.status === 'demonstrated'
                        ? 'bg-[#D8E8DC] text-[#2F6B4F] border-[#2F6B4F]/20'
                        : item.status === 'partially_demonstrated'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-white text-[#667168] border-[#DDE3DD]'
                    }`}
                  >
                    {formatStatusLabel(item.status)}
                  </span>
                </div>
                {item.evidence && (
                  <p className="text-xs text-[#17221B] bg-white p-3 rounded-xl border border-[#DDE3DD] font-mono mb-2 leading-relaxed">
                    "{item.evidence}"
                  </p>
                )}
                {item.recommendation && (
                  <p className="text-xs text-amber-800 flex items-center gap-1.5 mt-1 font-medium">
                    <span>💡 Recommended action:</span>
                    <span>{item.recommendation}</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Rubric Breakdown */}
      {activeTab === 'breakdown' && (
        <div className="space-y-6">
          {/* Job Match Weights */}
          {jobMatch?.category_scores && (
            <div>
              <h4 className="text-sm font-bold text-[#17221B] mb-3">Job Match Weight Distribution</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {jobMatch.category_scores.map((cat, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD]"
                  >
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="text-[#17221B] font-semibold">{cat.category}</span>
                      <span className="font-mono text-[#2F6B4F] font-bold">{cat.score}% (wt {cat.weight}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E5EAE5] overflow-hidden my-1.5">
                      <div
                        className="h-full bg-[#2F6B4F] rounded-full transition-all"
                        style={{ width: `${cat.score}%` }}
                      />
                    </div>
                    {cat.evidence_summary && (
                      <p className="text-[11px] text-[#667168] mt-1">{cat.evidence_summary}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ATS Parser Audit Categories */}
          {atsCompat?.categories && (
            <div>
              <h4 className="text-sm font-bold text-[#17221B] mb-3">ATS Parser Compatibility Rubric</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {atsCompat.categories.map((cat, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#17221B] leading-snug">{cat.category}</p>
                      <p className="text-[11px] text-[#667168] mt-0.5 leading-snug">{cat.status}</p>
                    </div>
                    <span className="text-sm font-mono font-bold text-[#17221B] flex-shrink-0">{cat.score}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Keywords Breakdown */}
          {data.keyword_analysis && (
            <div>
              <h4 className="text-sm font-bold text-[#17221B] mb-3">Semantic Keyword Alignment</h4>
              <div className="space-y-3">
                <div>
                  <span className="text-xs font-mono text-[#667168] uppercase block mb-1.5 font-semibold">
                    Demonstrated in Resume
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(data.keyword_analysis.demonstrated || []).map((kw, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-xl text-xs font-mono bg-[#D8E8DC] text-[#2F6B4F] border border-[#2F6B4F]/20 font-medium">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
                {data.keyword_analysis.missing && data.keyword_analysis.missing.length > 0 && (
                  <div>
                    <span className="text-xs font-mono text-[#667168] uppercase block mb-1.5 font-semibold">
                      Missing from JD Requirements
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {data.keyword_analysis.missing.map((kw, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-xl text-xs font-mono bg-rose-50 text-rose-700 border border-rose-200 font-medium">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

              </>
      )}
{/* Footer Disclaimer */}
      <div className="mt-8 pt-4 border-t border-[#DDE3DD] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#667168]">
        <span>Powered by NavAI Intelligent Resume Screening Engine · Evidence-driven matching</span>
        <span>Rubric weights: Skills 35% · Exp 25% · Mandatory 15% · Projects 15% · Pref 10%</span>
      </div>
    </div>
  );
};

export default ResumeScreeningReport;
