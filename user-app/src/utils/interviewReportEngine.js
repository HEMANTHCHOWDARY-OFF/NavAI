/**
 * NavAI Deterministic + Evidence-Grounded Interview Report Engine
 *
 * - All numbers (criteria scores, overall score, conduct cap, trend, evidence level, stats)
 *   are computed deterministically in code from per-turn `evaluation_evidence`.
 * - The LLM writes strictly from that evidence (summary, explanations, missing concepts,
 *   per-turn notes & better-answer outlines, prioritized recommendations, next focus).
 * - If the LLM fails or evidence is empty, a data-driven template report is returned.
 */

import { TERMINAL } from './interviewConductEngine.js';
import { normalizeInterviewType } from './interviewMasterPrompt.js';

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const uniq = (arr, limit = 6) => [...new Set((arr || []).filter(Boolean).map((s) => String(s).trim()))].slice(0, limit);

const safeParseJson = (raw, fallback = null) => {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
};

export const getVerdictForScore = (score, evidenceLevel) => {
  if (evidenceLevel === 'none' || score == null) return 'Not Enough Data';
  if (score >= 80) return 'Interview Ready';
  if (score >= 65) return 'Good Polish Needed';
  if (score >= 50) return 'Developing';
  return 'Needs Significant Practice';
};

/**
 * Computes all deterministic metrics, criteria scores, trend, evidence level, and stats
 * from saved per-turn `evaluation_evidence` and `conduct`.
 */
export const computeDeterministicReportMetrics = ({
  round = 'Technical',
  difficulty = 'Medium',
  durationMinutes = 1,
  terminalReason = 'COMPLETED',
  evaluationEvidence = [],
  conduct = {},
  plannedQuestionsCount = 12,
  messages = [],
} = {}) => {
  const rawEvidence = Array.isArray(evaluationEvidence) ? evaluationEvidence : [];
  // Filter out repeat-only, unintelligible, degraded/fallback, refused, skipped, and abusive turns
  const scorableTurns = rawEvidence.filter(
    (e) =>
      e &&
      typeof e.score === 'number' &&
      !e.degraded &&
      !e.judgeDegraded &&
      !e.ignoredForContent &&
      e.outcome !== 'skipped' &&
      e.outcome !== 'refused' &&
      e.outcome !== 'abusive' &&
      e.outcome !== 'clarification' &&
      e.outcome !== 'off_topic' &&
      e.behavior !== 'repeat_request' &&
      e.behavior !== 'asks_question'
  );

  const degradedTurnsCount = rawEvidence.filter((e) => e && (e.degraded || e.judgeDegraded)).length;
  const skippedCount = rawEvidence.filter((e) => e && (e.outcome === 'skipped' || e.behavior === 'dont_know')).length;
  const refusedCount = rawEvidence.filter((e) => e && (e.outcome === 'refused' || e.behavior === 'refusal')).length;
  const abusiveCount = rawEvidence.filter((e) => e && (e.outcome === 'abusive' || e.behavior === 'abusive' || e.behavior === 'rude')).length;

  const strikes = conduct?.strikes || 0;
  const conductEnded = terminalReason === TERMINAL.CONDUCT;
  const endedByCandidate =
    terminalReason === TERMINAL.ENDED_BY_CANDIDATE || terminalReason === 'ENDED_BY_CANDIDATE';

  const endingStatus = conductEnded
    ? 'Ended due to conduct'
    : endedByCandidate
    ? 'Ended by candidate'
    : terminalReason === 'TIME_LIMIT_REACHED'
    ? 'Time limit reached'
    : terminalReason === 'ENDED_BY_CANDIDATE_INACTIVITY'
    ? 'Ended due to inactivity'
    : terminalReason === TERMINAL.UNINTELLIGIBLE
    ? 'Ended (unintelligible responses)'
    : 'Completed';

  const n = scorableTurns.length;

  const evidenceLevel = n === 0 ? 'none' : n <= 2 ? 'limited' : 'adequate';

  // 1. Answer Quality & Depth (50%)
  const avgContent10 = n > 0 ? scorableTurns.reduce((sum, e) => sum + clamp(Number(e.score) || 0, 0, 10), 0) / n : 0;
  const answerQualityScore = n > 0 ? Math.round(avgContent10 * 10) : 0;

  // 2. Clarity & Communication (15%)
  const avgClarity10 = n > 0 ? scorableTurns.reduce((sum, e) => sum + clamp(Number(e.clarity) || 0, 0, 10), 0) / n : 0;
  const clarityScore = n > 0 ? Math.round(avgClarity10 * 10) : 0;

  // 3. Relevance to Questions (15%) - penalized for off_topic or evasive answers
  let relevanceScore = n > 0 ? 100 : 0;
  if (n > 0) {
    let relevancePenalty = 0;
    for (const e of scorableTurns) {
      if (e.behavior === 'off_topic') relevancePenalty += 25;
      else if (e.behavior === 'evasive') relevancePenalty += 20;
      else if (e.behavior === 'dont_know') relevancePenalty += 5;
    }
    relevanceScore = clamp(Math.round(100 - relevancePenalty), 0, 100);
  }

  // 4. Professionalism (20%) - penalized for strikes and rude/unprofessional turns
  let professionalismScore = 100;
  let conductPenalty = strikes * 30;
  for (const e of scorableTurns) {
    if (e.behavior === 'abusive') conductPenalty += 50;
    else if (e.behavior === 'rude') conductPenalty += 30;
    else if (e.behavior === 'unprofessional' || e.behavior === 'injection') conductPenalty += 20;
  }
  professionalismScore = clamp(Math.round(100 - conductPenalty), 0, 100);
  if (conductEnded) {
    professionalismScore = Math.min(professionalismScore, 20);
  }

  // Weighted Overall Score (0-100)
  let overallScore = null;
  if (evidenceLevel !== 'none') {
    overallScore = Math.round(
      answerQualityScore * 0.5 +
        clarityScore * 0.15 +
        relevanceScore * 0.15 +
        professionalismScore * 0.2
    );
    if (conductEnded) {
      overallScore = Math.min(overallScore, 40);
    }
    overallScore = clamp(overallScore, 0, 100);
  }

  // Trend (needs 4+ scorable answers)
  let trend = null;
  if (n >= 4) {
    const mid = Math.floor(n / 2);
    const firstHalf = scorableTurns.slice(0, mid);
    const secondHalf = scorableTurns.slice(mid);
    const firstAvg = firstHalf.reduce((s, e) => s + (Number(e.score) || 0), 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((s, e) => s + (Number(e.score) || 0), 0) / secondHalf.length;
    const delta = secondAvg - firstAvg;
    if (delta >= 0.8) trend = 'improving';
    else if (delta <= -0.8) trend = 'declining';
    else trend = 'steady';
  }

  // Strongest & Weakest turns
  let strongestTurn = null;
  let weakestTurn = null;
  if (n > 0) {
    const sorted = [...scorableTurns].sort((a, b) => (b.score || 0) - (a.score || 0));
    const top = sorted[0];
    const bottom = sorted[sorted.length - 1];
    strongestTurn = {
      question: top.question,
      score: Math.round((top.score || 0) * 10),
      rawScore: top.score,
      excerpt: top.answerExcerpt || '',
    };
    weakestTurn = {
      question: bottom.question,
      score: Math.round((bottom.score || 0) * 10),
      rawScore: bottom.score,
      excerpt: bottom.answerExcerpt || '',
    };
  }

  const candidateMessagesCount = (messages || []).filter((m) => m.role === 'user').length;
  const answeredCount = n || candidateMessagesCount;
  const planned = Math.max(1, Number(plannedQuestionsCount) || 12);
  const verdict = getVerdictForScore(overallScore, evidenceLevel);

  const isPartialAssessment =
    evidenceLevel !== 'adequate' ||
    conductEnded ||
    terminalReason === 'ENDED_BY_CANDIDATE' ||
    terminalReason === 'ENDED_BY_CANDIDATE_INACTIVITY' ||
    terminalReason === TERMINAL.UNINTELLIGIBLE ||
    answeredCount < planned;

  const normalizedRound = normalizeInterviewType(round);
  const starTurns = scorableTurns.filter(
    (e) => e.star && typeof e.star === 'object'
  );
  let starBreakdown = null;
  if (normalizedRound === 'Behavioral' || starTurns.length > 0) {
    if (starTurns.length > 0) {
      const avgStar = (key) =>
        Math.round(
          (starTurns.reduce((s, e) => s + clamp(Number(e.star[key]) || 0, 0, 10), 0) /
            starTurns.length) *
            10
        );
      starBreakdown = {
        situation: avgStar('situation'),
        task: avgStar('task'),
        action: avgStar('action'),
        result: avgStar('result'),
      };
    } else if (n > 0) {
      starBreakdown = {
        situation: answerQualityScore,
        task: answerQualityScore,
        action: answerQualityScore,
        result: Math.round((answerQualityScore + clarityScore) / 2),
      };
    }
  }

  return {
    round: normalizedRound,
    difficulty,
    overallScore,
    verdict,
    evidenceLevel,
    trend,
    strikes,
    conductEnded,
    endedByCandidate,
    endingStatus,
    terminalReason,
    degradedTurnsCount,
    skippedCount,
    refusedCount,
    abusiveCount,
    isPartialAssessment,
    hasInsufficientEvidence: evidenceLevel !== 'adequate',
    durationMinutes: Math.max(1, Math.round(durationMinutes)),
    answeredCount,
    plannedQuestionsCount: planned,
    scorableTurns,
    strongestTurn,
    weakestTurn,
    starBreakdown,
    criteriaScores: {
      answerQuality: answerQualityScore,
      clarity: clarityScore,
      relevance: relevanceScore,
      professionalism: professionalismScore,
    },
  };
};

/**
 * Builds a deterministic, data-driven template report when the LLM is unavailable
 * or when there is not enough evidence. Never invents scores or generic praise.
 */
export const buildDeterministicFallbackReport = (metrics) => {
  const {
    round,
    difficulty,
    overallScore,
    verdict,
    evidenceLevel,
    trend,
    strikes,
    conductEnded,
    endedByCandidate,
    endingStatus,
    terminalReason,
    degradedTurnsCount,
    skippedCount,
    refusedCount,
    abusiveCount,
    isPartialAssessment,
    hasInsufficientEvidence,
    durationMinutes,
    answeredCount,
    plannedQuestionsCount,
    scorableTurns,
    strongestTurn,
    weakestTurn,
    starBreakdown,
    criteriaScores,
  } = metrics;

  const allStrengths = uniq(scorableTurns.flatMap((e) => e.strengths || []), 5);
  const allGaps = uniq(scorableTurns.flatMap((e) => e.gaps || []), 6);

  if (evidenceLevel === 'none') {
    const statusNote = endingStatus && endingStatus !== 'Completed' ? ` Session status: ${endingStatus}.` : '';
    const degradedNote =
      degradedTurnsCount > 0 ? ` (${degradedTurnsCount} turn(s) had limited AI analysis.)` : '';
    return {
      round,
      difficulty,
      overallScore: null,
      endingStatus,
      endedByCandidate,
      degradedTurnsCount,
      skippedCount,
      refusedCount,
      abusiveCount,
      verdict: 'Not Enough Data',
      scoreExplanation: `Insufficient data to compute a reliable performance score.${statusNote}${degradedNote}`,
      headline: 'Not Enough Data to Score This Session',
      evidenceLevel,
      trend: null,
      isPartialAssessment: true,
      hasInsufficientEvidence: true,
      partialNotice:
        'No scorable answers were recorded in this session, so no numeric score was assigned.',
      terminalReason,
      durationMinutes,
      turnsCount: answeredCount,
      answeredCount,
      plannedQuestionsCount,
      scoreExplanation:
        'There is not enough data to evaluate your performance because no substantive answers were recorded. Try completing at least 3–4 questions so we can give you an accurate breakdown.',
      criteriaBreakdown: [
        {
          key: 'answerQuality',
          name: 'Answer Quality & Depth',
          weight: 50,
          score: 0,
          feedback: 'No scorable answers were recorded.',
        },
        {
          key: 'clarity',
          name: 'Clarity & Communication',
          weight: 15,
          score: 0,
          feedback: 'No scorable answers were recorded.',
        },
        {
          key: 'relevance',
          name: 'Relevance to Questions',
          weight: 15,
          score: 0,
          feedback: 'No scorable answers were recorded.',
        },
        {
          key: 'professionalism',
          name: 'Professionalism',
          weight: 20,
          score: criteriaScores.professionalism,
          feedback: strikes > 0 ? `${strikes} conduct warning(s) issued.` : 'No conduct issues recorded.',
        },
      ],
      whatWentWell: [],
      missingOrIncompleteConcepts: [],
      areasForImprovement: [
        'Complete at least 3–4 full interview responses to generate a diagnostic report.',
      ],
      actionableRecommendations: [
        'Restart the session and answer each prompt with a concrete example or technical explanation.',
      ],
      suggestedPracticeTopics: [],
      nextInterviewFocus: 'Complete a full mock interview with at least 3–4 substantive answers.',
      conductNote:
        strikes > 0
          ? 'The session recorded unprofessional conduct. Keeping responses respectful and focused will let you get a full technical evaluation next time.'
          : '',
      stats: {
        durationMinutes,
        answeredCount,
        plannedQuestionsCount,
        strongestTurn: null,
        weakestTurn: null,
      },
      turnReview: [],
    };
  }

  const tentativePrefix = evidenceLevel === 'limited' ? 'Tentative assessment (limited evidence): ' : '';
  const summary = conductEnded
    ? `${tentativePrefix}The interview ended early due to repeated or severe unprofessional conduct, which capped the overall score at ${overallScore}/100. ${
        allStrengths[0] ? `On content, you showed strength in ${allStrengths[0].toLowerCase()}.` : 'Content depth was limited before the session stopped.'
      } Focus on maintaining a composed, professional tone alongside technical specificity.`
    : `${tentativePrefix}Across ${answeredCount} of ${plannedQuestionsCount} planned questions, your performance landed at ${overallScore}/100 (${verdict}). ${
        allStrengths[0] ? `Your strongest signal was ${allStrengths[0].toLowerCase()}.` : 'You engaged with the prompts consistently.'
      } ${allGaps[0] ? `The biggest opportunity to improve is ${allGaps[0].toLowerCase()}.` : 'Adding more concrete trade-offs and metrics will raise your score.'}`;

  const conductNote =
    strikes > 0
      ? conductEnded
        ? `The interviewer issued ${strikes} conduct warning(s) and ended the session early. In real interviews, staying calm and respectful—even when pushed—is non-negotiable; keeping your tone professional will let your technical skills stand out.`
        : `The interviewer issued ${strikes} conduct warning(s) during the session. Keeping your tone respectful under pressure will protect your professionalism score.`
      : '';

  return {
    round,
    difficulty,
    overallScore,
    verdict,
    headline: `${verdict} — ${overallScore}/100`,
    evidenceLevel,
    trend,
    isPartialAssessment,
    hasInsufficientEvidence,
    partialNotice: conductEnded
      ? `This interview ended early due to unprofessional conduct (${strikes} warning(s)); overall score is capped at 40.`
      : isPartialAssessment
      ? `This report is based on ${answeredCount} of ${plannedQuestionsCount} planned questions (${evidenceLevel} evidence).`
      : '',
    terminalReason,
    endingStatus,
    endedByCandidate,
    degradedTurnsCount,
    skippedCount,
    refusedCount,
    abusiveCount,
    durationMinutes,
    turnsCount: answeredCount,
    answeredCount,
    plannedQuestionsCount,
    starBreakdown,
    scoreExplanation: summary,
    criteriaBreakdown: [
      {
        key: 'answerQuality',
        name: round === 'Behavioral' ? 'STAR Story Depth & Ownership' : 'Answer Quality & Depth',
        weight: 50,
        score: criteriaScores.answerQuality,
        feedback: `Averaged ${Math.round(criteriaScores.answerQuality / 10)}/10 on ${
          round === 'Behavioral' ? 'STAR depth and personal ownership' : 'content depth'
        } across ${answeredCount} scorable turn(s).`,
      },
      {
        key: 'clarity',
        name: 'Clarity & Communication',
        weight: 15,
        score: criteriaScores.clarity,
        feedback: `Communication clarity averaged ${criteriaScores.clarity}% across your responses.`,
      },
      {
        key: 'relevance',
        name: 'Relevance to Questions',
        weight: 15,
        score: criteriaScores.relevance,
        feedback:
          criteriaScores.relevance >= 90
            ? 'You stayed directly on topic for the questions asked.'
            : 'Some responses drifted off-topic or sidestepped the core question.',
      },
      {
        key: 'professionalism',
        name: 'Professionalism',
        weight: 20,
        score: criteriaScores.professionalism,
        feedback:
          strikes > 0
            ? `${strikes} conduct warning(s) reduced your professionalism score.`
            : 'Professional and respectful throughout the interview.',
      },
    ],
    whatWentWell:
      allStrengths.length > 0
        ? allStrengths
        : ['Engaged with the interview questions and provided direct responses.'],
    missingOrIncompleteConcepts: allGaps,
    areasForImprovement: [
      ...(conductEnded
        ? ['Maintain a respectful, composed tone throughout the interview regardless of difficulty.']
        : []),
      ...allGaps.slice(0, 3),
    ],
    actionableRecommendations: [
      ...(conductEnded
        ? ['Practice handling pushback calmly without defensive or unprofessional remarks.']
        : []),
      ...(allGaps[0] ? [`Review and practice explaining: ${allGaps[0]}.`] : []),
      'Anchor answers with concrete numbers, tool choices, and trade-offs.',
    ],
    suggestedPracticeTopics: allGaps.slice(0, 4),
    nextInterviewFocus: conductEnded
      ? 'Prioritize maintaining a calm, professional demeanor from start to finish so your technical ability can be fairly evaluated.'
      : allGaps[0]
      ? `Focus your next practice session on ${allGaps[0].toLowerCase()} with concrete examples.`
      : 'Practice explaining trade-offs and failure modes with specific metrics from your past work.',
    conductNote,
    stats: {
      durationMinutes,
      answeredCount,
      plannedQuestionsCount,
      strongestTurn,
      weakestTurn,
    },
    turnReview: scorableTurns.map((e, idx) => ({
      turn: idx + 1,
      question: e.question,
      answerExcerpt: e.answerExcerpt || '',
      candidateAnswerSummary: e.answerExcerpt || '',
      score: e.score,
      score100: Math.round((e.score || 0) * 10),
      behavior: e.behavior || 'professional',
      interviewerNote:
        e.gaps?.[0]
          ? `Missed or underspecified: ${e.gaps[0]}.`
          : e.strengths?.[0]
          ? `Good signal: ${e.strengths[0]}.`
          : 'Adequate response.',
      betterAnswerOutline:
        e.gaps?.length > 0
          ? `Lead with a direct answer, then address ${e.gaps.join(', ')} with one concrete example.`
          : 'Add a specific metric or trade-off to make the answer stand out.',
      strengths: e.strengths || [],
      gaps: e.gaps || [],
    })),
  };
};

/**
 * Generates the final diagnostic interview report:
 * deterministic scores + LLM-written evidence-grounded narrative (with safe fallback).
 */
export const generateDiagnosticReport = async ({
  round = 'Technical',
  difficulty = 'Medium',
  targetRole = '',
  messages = [],
  resumeSnippet = '',
  durationMinutes = 1,
  terminalReason = 'COMPLETED',
  evaluationEvidence = [],
  conduct = {},
  plannedQuestionsCount = 12,
  llm = null,
  useLlmNarrative = false,
} = {}) => {
  const metrics = computeDeterministicReportMetrics({
    round,
    difficulty,
    durationMinutes,
    terminalReason,
    evaluationEvidence,
    conduct,
    plannedQuestionsCount,
    messages,
  });

  const fallbackReport = buildDeterministicFallbackReport(metrics);

  // Basic evaluation mode (default): zero post-interview LLM tokens spent.
  if (!useLlmNarrative || metrics.evidenceLevel === 'none' || !llm || typeof llm.chat !== 'function') {
    return fallbackReport;
  }

  const evidencePayload = metrics.scorableTurns.map((e, idx) => ({
    turn: idx + 1,
    question: e.question,
    answerExcerpt: e.answerExcerpt,
    score_out_of_10: e.score,
    clarity_out_of_10: e.clarity,
    behavior: e.behavior,
    anchor: e.anchor || '',
    strengths: e.strengths || [],
    gaps: e.gaps || [],
  }));

  const systemPrompt = `You are a senior hiring bar-raiser writing a candid, evidence-grounded post-interview diagnostic report.
The numeric scores are ALREADY computed and locked in code. Do NOT invent or alter scores.
Write strictly from the provided turn evidence. Never fabricate claims the candidate did not make.
${metrics.evidenceLevel === 'limited' ? 'IMPORTANT: Evidence is LIMITED (only 1-2 turns). Mark conclusions as tentative.' : ''}

Return ONLY valid JSON matching this exact structure:
{
  "summary": "2-3 sentences: the overall story, biggest strength, and biggest fix.",
  "criteriaExplanations": {
    "answerQuality": "1-2 sentences explaining why they got this Answer Quality & Depth score.",
    "clarity": "1-2 sentences explaining why they got this Clarity & Communication score.",
    "relevance": "1-2 sentences explaining why they got this Relevance score.",
    "professionalism": "1-2 sentences explaining why they got this Professionalism score."
  },
  "whatWentWell": ["specific point citing their actual answer/anchor"],
  "areasForImprovement": ["specific point citing their actual answer"],
  "missingOrIncompleteConcepts": ["precise missing concept, e.g. 'did not mention index selectivity'"],
  "turnNotes": [
    {
      "turn": 1,
      "interviewerNote": "1-2 concise sentences on how this turn landed.",
      "betterAnswerOutline": "Concise outline of what a stronger answer would cover."
    }
  ],
  "actionableRecommendations": ["concrete step ordered by importance"],
  "suggestedPracticeTopics": ["specific topic"],
  "nextInterviewFocus": "One clear sentence on what to prioritize next.",
  "conductNote": "${metrics.strikes > 0 ? 'Respectful, constructive note about the conduct warning(s).' : ''}"
}`;

  const userPrompt = `SESSION METRICS (locked):
- Round: ${round} | Difficulty: ${difficulty}${targetRole ? ` | Role: ${targetRole}` : ''}
- Overall Score: ${metrics.overallScore}/100 (${metrics.verdict})${metrics.conductEnded ? ' [CAPPED AT 40 DUE TO CONDUCT]' : ''}
- Evidence Level: ${metrics.evidenceLevel} | Trend: ${metrics.trend || 'n/a'}
- Answered: ${metrics.answeredCount} of ${metrics.plannedQuestionsCount} | Duration: ${metrics.durationMinutes} min
- Strikes: ${metrics.strikes} | Terminal Reason: ${terminalReason}
- Criteria Scores: Answer Quality ${metrics.criteriaScores.answerQuality}%, Clarity ${metrics.criteriaScores.clarity}%, Relevance ${metrics.criteriaScores.relevance}%, Professionalism ${metrics.criteriaScores.professionalism}%
${resumeSnippet ? `- Resume Context: ${resumeSnippet.slice(0, 500)}` : ''}

PER-TURN EVIDENCE:
${JSON.stringify(evidencePayload, null, 2)}`;

  try {
    const raw = await llm.chat({
      systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
      temperature: 0.25,
      maxTokens: 1000,
      jsonMode: true,
    });
    const parsed = safeParseJson(raw, null);
    if (!parsed || typeof parsed !== 'object') {
      return fallbackReport;
    }

    const turnNotesMap = new Map();
    if (Array.isArray(parsed.turnNotes)) {
      for (const tn of parsed.turnNotes) {
        if (tn && typeof tn.turn === 'number') {
          turnNotesMap.set(tn.turn, tn);
        }
      }
    }

    const explanations = parsed.criteriaExplanations || {};

    return {
      ...fallbackReport,
      scoreExplanation:
        typeof parsed.summary === 'string' && parsed.summary.trim()
          ? parsed.summary.trim()
          : fallbackReport.scoreExplanation,
      criteriaBreakdown: fallbackReport.criteriaBreakdown.map((c) => ({
        ...c,
        feedback:
          typeof explanations[c.key] === 'string' && explanations[c.key].trim()
            ? explanations[c.key].trim()
            : c.feedback,
      })),
      whatWentWell:
        Array.isArray(parsed.whatWentWell) && parsed.whatWentWell.length > 0
          ? uniq(parsed.whatWentWell, 6)
          : fallbackReport.whatWentWell,
      areasForImprovement:
        Array.isArray(parsed.areasForImprovement) && parsed.areasForImprovement.length > 0
          ? uniq(parsed.areasForImprovement, 6)
          : fallbackReport.areasForImprovement,
      missingOrIncompleteConcepts:
        Array.isArray(parsed.missingOrIncompleteConcepts) && parsed.missingOrIncompleteConcepts.length > 0
          ? uniq(parsed.missingOrIncompleteConcepts, 6)
          : fallbackReport.missingOrIncompleteConcepts,
      actionableRecommendations:
        Array.isArray(parsed.actionableRecommendations) && parsed.actionableRecommendations.length > 0
          ? uniq(parsed.actionableRecommendations, 6)
          : fallbackReport.actionableRecommendations,
      suggestedPracticeTopics:
        Array.isArray(parsed.suggestedPracticeTopics) && parsed.suggestedPracticeTopics.length > 0
          ? uniq(parsed.suggestedPracticeTopics, 5)
          : fallbackReport.suggestedPracticeTopics,
      nextInterviewFocus:
        typeof parsed.nextInterviewFocus === 'string' && parsed.nextInterviewFocus.trim()
          ? parsed.nextInterviewFocus.trim()
          : fallbackReport.nextInterviewFocus,
      conductNote:
        metrics.strikes > 0
          ? typeof parsed.conductNote === 'string' && parsed.conductNote.trim()
            ? parsed.conductNote.trim()
            : fallbackReport.conductNote
          : '',
      turnReview: fallbackReport.turnReview.map((tr) => {
        const llmNote = turnNotesMap.get(tr.turn);
        return {
          ...tr,
          interviewerNote:
            llmNote?.interviewerNote?.trim() || tr.interviewerNote,
          betterAnswerOutline:
            llmNote?.betterAnswerOutline?.trim() || tr.betterAnswerOutline,
        };
      }),
    };
  } catch (err) {
    console.warn('[interviewReportEngine] LLM narrative fallback used:', err?.message);
    return fallbackReport;
  }
};
