import React, { useState } from 'react';
import { motion } from 'framer-motion';

const AIInterviewEvaluation = ({
  evaluationData,
  onRestartInterview,
  onReturnToOverview,
}) => {
  const [showFullTranscript, setShowFullTranscript] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!evaluationData) {
    return (
      <div className="p-8 text-center text-[#17221B]">
        <p>Loading evaluation results...</p>
      </div>
    );
  }

  const {
    round = 'Technical',
    difficulty = 'Medium',
    overallScore = 80,
    scoreExplanation = '',
    criteriaBreakdown = [],
    whatWentWell = [],
    missingOrIncompleteConcepts = [],
    areasForImprovement = [],
    actionableRecommendations = [],
    suggestedPracticeTopics = [],
    turnReview = [],
    durationMinutes = 5,
    turnsCount = 0,
  } = evaluationData;

  const handleCopyFeedback = () => {
    const textToCopy = `NavAI Mock Interview Evaluation Report
Round: ${round} Round | Difficulty: ${difficulty}
Overall Score: ${overallScore}/100
Duration: ~${Math.round(durationMinutes)} mins | Turns: ${turnsCount}

Score Summary:
${scoreExplanation}

What Went Well:
${whatWentWell.map((w) => `• ${w}`).join('\n')}

Areas for Improvement:
${areasForImprovement.map((a) => `• ${a}`).join('\n')}

Key Recommendations:
${actionableRecommendations.map((r) => `• ${r}`).join('\n')}

Suggested Practice Topics:
${suggestedPracticeTopics.join(', ')}
`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getScoreColor = (score) => {
    if (score >= 85) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (score >= 70) return 'text-[#2F6B4F] bg-[#D8E8DC]/50 border-[#2F6B4F]/30';
    return 'text-amber-800 bg-amber-50 border-amber-200';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-5xl mx-auto space-y-6"
    >
      {/* Top Banner & Disclaimer */}
      <div className="bg-[#FFFFFF] rounded-3xl p-6 sm:p-8 border border-[#DDE3DD] shadow-[0_8px_30px_rgba(23,34,27,0.03)]">
        
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDE3DD] pb-6 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono uppercase tracking-widest text-[#2F6B4F] font-bold">
                SESSION EVALUATION REPORT //
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F7F8F3] border border-[#DDE3DD] text-[#667168]">
                {round} Round • {difficulty} Difficulty
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17221B] tracking-tight">
              Interview Performance & Analysis
            </h1>
            <p className="text-xs sm:text-sm text-[#667168] mt-1">
              Comprehensive diagnostic assessment based on your spoken answers and session transcript.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            <button
              onClick={handleCopyFeedback}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-[#DDE3DD] text-[#17221B] hover:border-[#2F6B4F] transition-colors"
            >
              {copied ? '✓ Copied to Clipboard' : '📋 Copy Report'}
            </button>
            <button
              onClick={onRestartInterview}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#2F6B4F] text-white hover:bg-[#25563e] shadow-sm transition-colors"
            >
              Practice Another Interview →
            </button>
          </div>
        </div>

        {/* Disclaimer Notice */}
        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 mb-6 flex items-start gap-2.5 text-xs text-amber-900">
          <span className="text-base leading-none">ℹ️</span>
          <p className="leading-relaxed">
            <strong className="font-semibold">Practice Diagnostic Notice:</strong> This evaluation is designed for skill calibration, confidence building, and interview preparation. It reflects automated AI feedback on your practice transcript and is not an official hiring determination or company assessment.
          </p>
        </div>

        {/* Partial Assessment / Insufficient Evidence Warning Banner */}
        {evaluationData.isPartialAssessment && (
          <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-300 mb-6 flex items-start gap-3 text-xs text-amber-950 shadow-2xs">
            <span className="text-xl leading-none">⚠️</span>
            <div>
              <h4 className="font-bold text-amber-900 mb-0.5">
                {evaluationData.hasInsufficientEvidence ? 'Insufficient Evidence Notice' : 'Partial Interview Assessment'}
              </h4>
              <p className="leading-relaxed">
                {evaluationData.partialNotice ||
                  `This interview concluded early (${evaluationData.terminalReason || 'Early Termination'}). Scores and diagnostics reflect only the questions answered; unattempted questions are not treated as failed.`}
              </p>
            </div>
          </div>
        )}

        {/* Score & Session Summary Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          
          {/* Overall Score Card */}
          <div className="p-6 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] flex flex-col items-center justify-center text-center">
            <span className="text-xs font-mono uppercase tracking-wider text-[#667168] font-bold mb-2">
              Overall Calibrated Score
            </span>
            <div className={`w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center my-1 ${getScoreColor(overallScore)}`}>
              <span className="text-4xl font-extrabold tracking-tight">{overallScore}</span>
              <span className="text-[11px] font-mono opacity-70">out of 100</span>
            </div>
            <p className="text-xs text-[#667168] mt-2 max-w-[220px]">
              Calibrated for <strong className="text-[#17221B]">{difficulty} Level</strong> expectations.
            </p>
          </div>

          {/* Metric Highlights */}
          <div className="md:col-span-2 p-6 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono uppercase tracking-wider text-[#667168] font-bold">
                  Performance Summary
                </span>
                <span className="text-[11px] font-mono text-[#667168]">
                  ~{Math.round(durationMinutes)} mins • {turnsCount} candidate turns
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#17221B] leading-relaxed font-medium">
                {scoreExplanation || `Strong engagement shown across the ${round} round. Your answers demonstrated clear foundational knowledge with opportunities to expand on quantitative impact.`}
              </p>
            </div>

            {/* Criteria Progress Bars */}
            <div className="mt-5 space-y-2.5">
              {criteriaBreakdown.map((crit, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-[#17221B]">
                    <span>{crit.name}</span>
                    <span className="font-mono text-[#2F6B4F]">{crit.score}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#DDE3DD] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2F6B4F] rounded-full transition-all duration-500"
                      style={{ width: `${crit.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* 4 Feedback Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          
          {/* 1. What You Did Well */}
          <div className="p-5 rounded-2xl bg-white border border-[#DDE3DD] shadow-2xs">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">
                ✓
              </span>
              <h2 className="text-sm font-bold text-[#17221B]">What You Did Well</h2>
            </div>
            <ul className="space-y-2 text-xs text-[#667168]">
              {whatWentWell.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#2F6B4F] font-bold mt-0.5">•</span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 2. Missing or Incomplete Concepts */}
          <div className="p-5 rounded-2xl bg-white border border-[#DDE3DD] shadow-2xs">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold">
                !
              </span>
              <h2 className="text-sm font-bold text-[#17221B]">Missing or Incomplete Concepts</h2>
            </div>
            <ul className="space-y-2 text-xs text-[#667168]">
              {missingOrIncompleteConcepts.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-700 font-bold mt-0.5">•</span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Areas for Improvement */}
          <div className="p-5 rounded-2xl bg-white border border-[#DDE3DD] shadow-2xs">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center text-xs font-bold">
                ↑
              </span>
              <h2 className="text-sm font-bold text-[#17221B]">Areas Requiring Improvement</h2>
            </div>
            <ul className="space-y-2 text-xs text-[#667168]">
              {areasForImprovement.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-blue-700 font-bold mt-0.5">•</span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. Actionable Recommendations */}
          <div className="p-5 rounded-2xl bg-white border border-[#DDE3DD] shadow-2xs">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center text-xs font-bold">
                ★
              </span>
              <h2 className="text-sm font-bold text-[#17221B]">Actionable Recommendations</h2>
            </div>
            <ul className="space-y-2 text-xs text-[#667168]">
              {actionableRecommendations.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-purple-700 font-bold mt-0.5">•</span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Suggested Topics to Practice Next */}
        {suggestedPracticeTopics.length > 0 && (
          <div className="p-5 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] mb-8">
            <span className="text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold block mb-2.5">
              Recommended Topics to Practice Next
            </span>
            <div className="flex flex-wrap gap-2">
              {suggestedPracticeTopics.map((topic, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-[#DDE3DD] text-[#2F6B4F] shadow-2xs"
                >
                  🎯 {topic}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Turn-by-Turn Transcript Review (Expandable) */}
        {turnReview.length > 0 && (
          <div className="border border-[#DDE3DD] rounded-2xl overflow-hidden mb-6">
            <button
              type="button"
              onClick={() => setShowFullTranscript(!showFullTranscript)}
              className="w-full p-4 bg-[#F7F8F3] hover:bg-[#eaece5] transition-colors flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold">
                  Detailed Turn-by-Turn Answer Analysis
                </span>
                <span className="text-[11px] font-mono text-[#667168]">({turnReview.length} turns)</span>
              </div>
              <span className="text-xs font-mono text-[#2F6B4F]">
                {showFullTranscript ? '▲ Hide Breakdown' : '▼ Show Breakdown'}
              </span>
            </button>

            {showFullTranscript && (
              <div className="p-5 space-y-4 bg-white divide-y divide-[#DDE3DD]">
                {turnReview.map((t, idx) => (
                  <div key={idx} className={idx > 0 ? 'pt-4 space-y-2' : 'space-y-2'}>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#2F6B4F]">Turn {t.turn || idx + 1}</span>
                      <span className="text-xs font-semibold text-[#17221B]">{t.question}</span>
                    </div>
                    {t.candidateAnswerSummary && (
                      <div className="p-3 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD] text-xs text-[#17221B]">
                        <span className="font-mono text-[#667168] block text-[10px] mb-0.5">Your Response Summary:</span>
                        <p>{t.candidateAnswerSummary}</p>
                      </div>
                    )}
                    {t.critique && (
                      <div className="text-xs text-[#667168] pl-2 border-l-2 border-[#2F6B4F]">
                        <strong className="text-[#17221B]">Coach Observation: </strong>
                        {t.critique}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bottom Navigation Actions */}
        <div className="pt-4 border-t border-[#DDE3DD] flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReturnToOverview}
            className="w-full sm:w-auto px-6 py-2.5 rounded-full text-xs font-semibold text-[#667168] hover:text-[#17221B] transition-colors"
          >
            ← Return to Dashboard
          </button>
          <button
            type="button"
            onClick={onRestartInterview}
            className="w-full sm:w-auto px-8 py-3 rounded-full text-xs sm:text-sm font-bold bg-[#2F6B4F] text-white hover:bg-[#25563e] shadow-[0_4px_16px_rgba(47,107,79,0.25)] transition-all"
          >
            Start Another Practice Round →
          </button>
        </div>

      </div>
    </motion.div>
  );
};

export default AIInterviewEvaluation;
