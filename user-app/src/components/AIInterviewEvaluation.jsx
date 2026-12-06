import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';

const AIInterviewEvaluation = ({
  evaluationData,
  onRestartInterview,
  onReturnToOverview,
}) => {
  const [showFullTranscript, setShowFullTranscript] = useState(true);
  const [copied, setCopied] = useState(false);

  if (!evaluationData) {
    return (
      <div className="p-12 text-center text-sm text-[#667168] dark:text-[#B2ADA7]">
        Loading evaluation report...
      </div>
    );
  }

  const {
    round = 'Technical',
    difficulty = 'Medium',
    overallScore = null,
    verdict = null,
    evidenceLevel = null,
    trend = null,
    scoreExplanation = '',
    criteriaBreakdown = [],
    starBreakdown = null,
    whatWentWell = [],
    missingOrIncompleteConcepts = [],
    areasForImprovement = [],
    actionableRecommendations = [],
    suggestedPracticeTopics = [],
    nextInterviewFocus = '',
    conductNote = '',
    stats = null,
    turnReview = [],
    durationMinutes = 5,
    turnsCount = 0,
    answeredCount = null,
    plannedQuestionsCount = null,
  } = evaluationData;

  const displayAnswered = answeredCount ?? turnsCount;
  const displayVerdict =
    verdict ||
    (overallScore == null
      ? 'Not Enough Data'
      : overallScore >= 80
      ? 'Interview Ready'
      : overallScore >= 65
      ? 'Good Polish Needed'
      : overallScore >= 50
      ? 'Developing'
      : 'Needs Significant Practice');

  const handleCopyFeedback = () => {
    const textToCopy = `NavAI Interview Assessment
Round: ${round} | Difficulty: ${difficulty}
Verdict: ${displayVerdict}${overallScore != null ? ` (${overallScore}/100)` : ''}
Duration: ~${Math.round(durationMinutes)} min | Answered: ${displayAnswered}${plannedQuestionsCount ? `/${plannedQuestionsCount}` : ''}${trend ? ` | Trend: ${trend}` : ''}

Summary:
${scoreExplanation}
${conductNote ? `\nConduct Note:\n${conductNote}\n` : ''}
Criteria Breakdown:
${criteriaBreakdown.map((c) => `- ${c.name}${c.weight ? ` (${c.weight}%)` : ''}: ${c.score}% — ${c.feedback || ''}`).join('\n')}

What Went Well:
${whatWentWell.map((w) => `- ${w}`).join('\n')}

Missing Concepts:
${missingOrIncompleteConcepts.map((m) => `- ${m}`).join('\n')}

Areas to Improve:
${areasForImprovement.map((a) => `- ${a}`).join('\n')}

Recommendations:
${actionableRecommendations.map((r) => `- ${r}`).join('\n')}
${nextInterviewFocus ? `\nNext Interview Focus:\n${nextInterviewFocus}\n` : ''}${suggestedPracticeTopics.length ? `\nPractice Topics: ${suggestedPracticeTopics.join(', ')}` : ''}
`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getVerdictTone = (score) => {
    if (score == null) return 'text-[#667168] dark:text-[#B2ADA7] bg-[#F7F8F3] dark:bg-[#1A1A1A] border-[#DDE3DD] dark:border-white/10';
    if (score >= 80) return 'text-[#2F6B4F] dark:text-emerald-400 bg-[#2F6B4F]/10 dark:bg-emerald-950/40 border-[#2F6B4F]/25 dark:border-emerald-800/50';
    if (score >= 65) return 'text-[#2F6B4F] dark:text-[#FF7028] bg-[#2F6B4F]/10 dark:bg-[#FF7028]/10 border-[#2F6B4F]/25 dark:border-[#FF7028]/30';
    if (score >= 50) return 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/40';
    return 'text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/40';
  };

  const formatLabel = (val) => {
    if (!val) return '';
    return String(val)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-4xl mx-auto py-4"
    >
      <div className="bg-[#FFFFFF] dark:bg-[#111111] rounded-3xl border border-[#DDE3DD] dark:border-white/10 shadow-[0_12px_40px_rgba(23,34,27,0.06)] dark:shadow-none overflow-hidden">
        {/* Signature subtle top accent */}
        <div className="h-1 w-full bg-gradient-to-r from-[#2F6B4F] via-[#4A8B6B] to-[#D8E8DC] dark:from-[#FF7028] dark:via-[#FF914D] dark:to-[#262626]" />

        <div className="p-6 sm:p-10 space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#DDE3DD] dark:border-white/10">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2F6B4F] dark:text-[#FF7028]">
                {round} Interview • {difficulty} Level
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight">
                Performance Assessment
              </h1>
              <p className="text-sm text-[#667168] dark:text-[#9CA3AF]">
                Diagnostic review calibrated from your recorded responses.
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-shrink-0">
              <button
                type="button"
                onClick={handleCopyFeedback}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F7F8F3] dark:bg-[#1A1A1A] border border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-[#F5F3F0] hover:border-[#2F6B4F] dark:hover:border-[#FF7028] transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Report'}</span>
              </button>
              <button
                type="button"
                onClick={onRestartInterview}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#2F6B4F] dark:bg-[#FF7028] text-white hover:bg-[#25563e] dark:hover:bg-[#E55B17] transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake</span>
              </button>
            </div>
          </div>

          {/* Conduct Note (only when strikes occurred) */}
          {conductNote && (
            <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/80 dark:border-rose-900/40 flex items-start gap-3 text-xs text-rose-950 dark:text-rose-200">
              <ShieldAlert className="w-4 h-4 text-rose-700 dark:text-rose-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-semibold text-rose-900 dark:text-rose-300">Conduct & Professionalism Note</p>
                <p className="leading-relaxed opacity-90">{conductNote}</p>
              </div>
            </div>
          )}

          {/* Executive Score & Summary */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            <div className="md:col-span-4 p-6 rounded-2xl bg-[#F7F8F3] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#667168] dark:text-[#9CA3AF]">
                  Overall Score
                </span>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-5xl font-bold tracking-tight text-[#17221B] dark:text-[#F5F3F0] tabular-nums">
                    {overallScore != null ? overallScore : '—'}
                  </span>
                  {overallScore != null && (
                    <span className="text-sm font-medium text-[#667168] dark:text-[#9CA3AF]">/ 100</span>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#DDE3DD] dark:border-white/10 flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${getVerdictTone(overallScore)}`}>
                  {displayVerdict}
                </span>
                {trend && (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#B2ADA7]">
                    {formatLabel(trend)}
                  </span>
                )}
              </div>
            </div>

            <div className="md:col-span-8 p-6 rounded-2xl bg-[#F7F8F3] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 flex flex-col justify-between space-y-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-[#667168] dark:text-[#9CA3AF]">
                    Executive Summary
                  </span>
                  {evaluationData.isPartialAssessment && (
                    <span className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                      {evidenceLevel === 'limited' ? 'Tentative (Limited Evidence)' : 'Partial Session'}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#17221B] dark:text-[#E5E7EB] leading-relaxed">
                  {scoreExplanation || 'Summary unavailable for this session.'}
                </p>
              </div>

              {/* Session Metrics Strip */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#DDE3DD] dark:border-white/10">
                <div>
                  <span className="text-[11px] text-[#667168] dark:text-[#9CA3AF] block">Duration</span>
                  <span className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0] tabular-nums">
                    ~{Math.round(durationMinutes)} min
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#667168] dark:text-[#9CA3AF] block">Questions Answered</span>
                  <span className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0] tabular-nums">
                    {displayAnswered}{plannedQuestionsCount ? ` of ${plannedQuestionsCount}` : ''}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#667168] dark:text-[#9CA3AF] block">Evidence</span>
                  <span className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                    {evidenceLevel ? formatLabel(evidenceLevel) : 'Recorded'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Weighted Criteria Breakdown */}
          {criteriaBreakdown.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#667168] dark:text-[#9CA3AF]">
                Evaluation Criteria
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {criteriaBreakdown.map((crit, idx) => (
                  <div
                    key={crit.key || idx}
                    className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                        {crit.name}
                        {crit.weight ? (
                          <span className="ml-1.5 text-xs font-normal text-[#667168] dark:text-[#9CA3AF]">
                            ({crit.weight}%)
                          </span>
                        ) : null}
                      </span>
                      <span className="text-sm font-semibold text-[#2F6B4F] dark:text-[#FF7028] tabular-nums">
                        {crit.score}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#EAECE8] dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#2F6B4F] dark:bg-[#FF7028] rounded-full transition-all duration-500"
                        style={{ width: `${crit.score}%` }}
                      />
                    </div>
                    {crit.feedback && (
                      <p className="text-xs text-[#667168] dark:text-[#B2ADA7] leading-relaxed">
                        {crit.feedback}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STAR Methodology Breakdown (Behavioral / Combined) */}
          {starBreakdown && (
            <div className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#667168] dark:text-[#9CA3AF]">
                STAR Methodology Breakdown
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { key: 'situation', label: 'Situation', desc: 'Context & setup' },
                  { key: 'task', label: 'Task', desc: 'Your responsibility' },
                  { key: 'action', label: 'Action', desc: 'Personal "I" steps' },
                  { key: 'result', label: 'Result', desc: 'Outcome & learning' },
                ].map((item) => {
                  const val = Number(starBreakdown[item.key]) || 0;
                  return (
                    <div
                      key={item.key}
                      className="p-3.5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                          {item.label}
                        </span>
                        <span className="text-xs font-semibold text-[#2F6B4F] dark:text-[#FF7028] tabular-nums">
                          {val}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[#EAECE8] dark:bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#2F6B4F] dark:bg-[#FF7028] rounded-full transition-all duration-500"
                          style={{ width: `${val}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-[#667168] dark:text-[#9CA3AF]">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Strongest / Weakest Turn & Next Focus */}
          {(stats?.strongestTurn || stats?.weakestTurn || nextInterviewFocus) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {stats?.strongestTurn && (
                <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 space-y-1">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-[#2F6B4F] dark:text-emerald-400">
                    Strongest Turn ({stats.strongestTurn.score}%)
                  </span>
                  <p className="text-xs font-medium text-[#17221B] dark:text-[#F5F3F0] line-clamp-2 leading-relaxed">
                    {stats.strongestTurn.question}
                  </p>
                </div>
              )}
              {stats?.weakestTurn && (
                <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 space-y-1">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-[#667168] dark:text-[#9CA3AF]">
                    Lowest Turn ({stats.weakestTurn.score}%)
                  </span>
                  <p className="text-xs font-medium text-[#17221B] dark:text-[#F5F3F0] line-clamp-2 leading-relaxed">
                    {stats.weakestTurn.question}
                  </p>
                </div>
              )}
              {nextInterviewFocus && (
                <div className="p-4 rounded-2xl bg-[#F7F8F3] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 space-y-1">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-[#2F6B4F] dark:text-[#FF7028]">
                    Next Interview Focus
                  </span>
                  <p className="text-xs text-[#17221B] dark:text-[#E5E7EB] leading-relaxed">
                    {nextInterviewFocus}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Diagnostic Findings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 space-y-3">
              <h2 className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                What Went Well
              </h2>
              <ul className="space-y-2 text-xs text-[#4B5563] dark:text-[#B2ADA7]">
                {whatWentWell.length > 0 ? (
                  whatWentWell.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F] dark:bg-emerald-400 mt-1.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-[#667168] dark:text-[#8E9B91]">No specific strengths recorded.</li>
                )}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 space-y-3">
              <h2 className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                Missing Concepts
              </h2>
              <ul className="space-y-2 text-xs text-[#4B5563] dark:text-[#B2ADA7]">
                {missingOrIncompleteConcepts.length > 0 ? (
                  missingOrIncompleteConcepts.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 dark:bg-amber-400 mt-1.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-[#667168] dark:text-[#8E9B91]">No major concept gaps flagged.</li>
                )}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 space-y-3">
              <h2 className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                Areas to Improve
              </h2>
              <ul className="space-y-2 text-xs text-[#4B5563] dark:text-[#B2ADA7]">
                {areasForImprovement.length > 0 ? (
                  areasForImprovement.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#667168] dark:bg-[#9CA3AF] mt-1.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-[#667168] dark:text-[#8E9B91]">No additional improvement notes.</li>
                )}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 space-y-3">
              <h2 className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                Recommendations
              </h2>
              <ol className="space-y-2 text-xs text-[#4B5563] dark:text-[#B2ADA7] list-decimal list-inside">
                {actionableRecommendations.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Practice Topics */}
          {suggestedPracticeTopics.length > 0 && (
            <div className="p-5 rounded-2xl bg-[#F7F8F3] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 space-y-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#667168] dark:text-[#9CA3AF] block">
                Suggested Practice Topics
              </span>
              <div className="flex flex-wrap gap-2">
                {suggestedPracticeTopics.map((topic, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-lg text-xs font-medium bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-[#F5F3F0]"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Per-Turn Review */}
          {turnReview.length > 0 && (
            <div className="border border-[#DDE3DD] dark:border-white/10 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowFullTranscript(!showFullTranscript)}
                className="w-full px-5 py-3.5 bg-[#F7F8F3] dark:bg-[#171717] hover:bg-[#EFEFEA] dark:hover:bg-[#1F1F1F] transition-colors flex items-center justify-between text-left cursor-pointer"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-[#17221B] dark:text-[#F5F3F0]">
                  Turn-by-Turn Review ({turnReview.length})
                </span>
                <span className="text-xs font-medium text-[#667168] dark:text-[#9CA3AF] inline-flex items-center gap-1">
                  {showFullTranscript ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      <span>Collapse</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      <span>Expand</span>
                    </>
                  )}
                </span>
              </button>

              {showFullTranscript && (
                <div className="p-5 space-y-5 bg-white dark:bg-[#111111] divide-y divide-[#DDE3DD] dark:divide-white/10">
                  {turnReview.map((t, idx) => (
                    <div key={idx} className={idx > 0 ? 'pt-5 space-y-2.5' : 'space-y-2.5'}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-0.5 max-w-2xl">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2F6B4F] dark:text-[#FF7028]">
                            Turn {t.turn || idx + 1}
                          </span>
                          <p className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                            {t.question}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {t.behavior && (
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#F7F8F3] dark:bg-[#1A1A1A] border border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#B2ADA7]">
                              {formatLabel(t.behavior)}
                            </span>
                          )}
                          {typeof t.score === 'number' && (
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#F7F8F3] dark:bg-[#1A1A1A] border border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-[#F5F3F0] tabular-nums">
                              {t.score <= 10 ? `${t.score}/10` : `${t.score}%`}
                            </span>
                          )}
                        </div>
                      </div>

                      {(t.answerExcerpt || t.candidateAnswerSummary) && (
                        <div className="p-3.5 rounded-xl bg-[#F7F8F3] dark:bg-[#171717] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#374151] dark:text-[#D1D5DB] leading-relaxed">
                          <span className="text-[11px] font-medium text-[#667168] dark:text-[#9CA3AF] block mb-1">
                            Your Response
                          </span>
                          {t.answerExcerpt || t.candidateAnswerSummary}
                        </div>
                      )}

                      {(t.interviewerNote || t.critique) && (
                        <p className="text-xs text-[#4B5563] dark:text-[#B2ADA7] leading-relaxed">
                          <strong className="font-semibold text-[#17221B] dark:text-[#F5F3F0]">Interviewer Note: </strong>
                          {t.interviewerNote || t.critique}
                        </p>
                      )}

                      {t.betterAnswerOutline && (
                        <p className="text-xs text-[#4B5563] dark:text-[#B2ADA7] leading-relaxed">
                          <strong className="font-semibold text-[#17221B] dark:text-[#F5F3F0]">Stronger Answer Outline: </strong>
                          {t.betterAnswerOutline}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="pt-5 border-t border-[#DDE3DD] dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-[11px] text-[#667168] dark:text-[#8E9B91]">
              Practice diagnostic feedback generated from your session transcript.
            </p>
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onReturnToOverview}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#667168] dark:text-[#B2ADA7] hover:text-[#17221B] dark:hover:text-[#F5F3F0] transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                onClick={onRestartInterview}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#2F6B4F] dark:bg-[#FF7028] text-white hover:bg-[#25563e] dark:hover:bg-[#E55B17] transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Interview</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AIInterviewEvaluation;
