import test from 'node:test';
import assert from 'node:assert/strict';

import {
  computeDeterministicReportMetrics,
  buildDeterministicFallbackReport,
  generateDiagnosticReport,
} from '../utils/interviewReportEngine.js';
import { TERMINAL } from '../utils/interviewConductEngine.js';

test('computes exact 50/15/15/20 weighted score, trend, and verdict', () => {
  const evidence = [
    { question: 'Q1', answerExcerpt: 'A1', score: 6, clarity: 7, behavior: 'professional', strengths: ['Good'], gaps: [] },
    { question: 'Q2', answerExcerpt: 'A2', score: 6, clarity: 7, behavior: 'professional', strengths: ['Good'], gaps: [] },
    { question: 'Q3', answerExcerpt: 'A3', score: 9, clarity: 9, behavior: 'professional', strengths: ['Deep'], gaps: [] },
    { question: 'Q4', answerExcerpt: 'A4', score: 9, clarity: 9, behavior: 'professional', strengths: ['Clear'], gaps: [] },
  ];

  const metrics = computeDeterministicReportMetrics({
    evaluationEvidence: evidence,
    conduct: { strikes: 0 },
    plannedQuestionsCount: 6,
  });

  // avgContent = 7.5 -> 75; avgClarity = 8.0 -> 80; relevance = 100; professionalism = 100
  // overall = 75*0.5 + 80*0.15 + 100*0.15 + 100*0.2 = 37.5 + 12 + 15 + 20 = 84.5 -> 85
  assert.equal(metrics.criteriaScores.answerQuality, 75);
  assert.equal(metrics.criteriaScores.clarity, 80);
  assert.equal(metrics.criteriaScores.relevance, 100);
  assert.equal(metrics.criteriaScores.professionalism, 100);
  assert.equal(metrics.overallScore, 85);
  assert.equal(metrics.verdict, 'Interview Ready');
  assert.equal(metrics.trend, 'improving');
  assert.equal(metrics.evidenceLevel, 'adequate');
});

test('caps overallScore at 40 when ended by conduct even with strong content', async () => {
  const evidence = [
    { question: 'Q1', answerExcerpt: 'Great answer', score: 9, clarity: 9, behavior: 'professional', strengths: ['Strong'], gaps: [] },
    { question: 'Q2', answerExcerpt: 'Rude remark', score: 0, clarity: 2, behavior: 'rude', strengths: [], gaps: ['Unprofessional'] },
  ];

  const report = await generateDiagnosticReport({
    evaluationEvidence: evidence,
    conduct: { strikes: 3 },
    terminalReason: TERMINAL.CONDUCT,
    plannedQuestionsCount: 8,
    llm: {
      chat: async () => {
        throw new Error('LLM offline');
      },
    },
  });

  assert.ok(report.overallScore <= 40, `Expected <= 40, got ${report.overallScore}`);
  assert.equal(report.verdict, 'Needs Significant Practice');
  assert.ok(report.conductNote.length > 0);
  assert.equal(report.evidenceLevel, 'limited');
});

test('returns no numeric score and honest message when evidenceLevel is none', async () => {
  const report = await generateDiagnosticReport({
    evaluationEvidence: [
      { question: 'Q1', answerExcerpt: 'say again?', score: 2, clarity: 2, behavior: 'repeat_request', ignoredForContent: true },
    ],
    conduct: { strikes: 0 },
  });

  assert.equal(report.evidenceLevel, 'none');
  assert.equal(report.overallScore, null);
  assert.equal(report.verdict, 'Not Enough Data');
  assert.match(report.scoreExplanation, /not enough data/i);
});

test('LLM narrative enriches report without altering deterministic scores', async () => {
  const evidence = [
    { question: 'Q1', answerExcerpt: 'Used B-tree index', score: 6, clarity: 8, behavior: 'professional', strengths: ['Mentioned B-tree'], gaps: ['index selectivity'] },
    { question: 'Q2', answerExcerpt: 'Used Redis', score: 7, clarity: 8, behavior: 'professional', strengths: ['Caching'], gaps: ['TTL jitter'] },
    { question: 'Q3', answerExcerpt: 'Used read replicas', score: 7, clarity: 8, behavior: 'professional', strengths: ['Scaling'], gaps: ['replication lag'] },
  ];

  const report = await generateDiagnosticReport({
    evaluationEvidence: evidence,
    conduct: { strikes: 0 },
    useLlmNarrative: true,
    llm: {
      chat: async () =>
        JSON.stringify({
          summary: 'Solid fundamentals across indexing and caching, with room to go deeper on failure modes.',
          criteriaExplanations: {
            answerQuality: 'You gave practical answers but missed edge cases like index selectivity.',
            clarity: 'Your explanations were concise and easy to follow.',
            relevance: 'You stayed directly on topic for every question.',
            professionalism: 'Engaged and professional throughout.',
          },
          whatWentWell: ['Named B-tree indexing and Redis caching concretely.'],
          areasForImprovement: ['Quantify trade-offs when discussing read replicas.'],
          missingOrIncompleteConcepts: ['did not mention index selectivity'],
          turnNotes: [
            {
              turn: 1,
              interviewerNote: 'Good start on B-trees, stopped short of selectivity.',
              betterAnswerOutline: 'Explain cardinality and index selectivity before choosing composite indexes.',
            },
          ],
          actionableRecommendations: ['Practice explaining database internals with concrete failure modes.'],
          suggestedPracticeTopics: ['Index selectivity', 'Replication lag'],
          nextInterviewFocus: 'Go one layer deeper on database trade-offs and edge cases.',
          conductNote: '',
        }),
    },
  });

  // Deterministic score: avgContent = 6.67 -> 67, clarity = 80, relevance = 100, prof = 100
  // 67*0.5 + 80*0.15 + 100*0.15 + 100*0.2 = 33.5 + 12 + 15 + 20 = 80.5 -> 81
  assert.equal(report.overallScore, 81);
  assert.equal(report.verdict, 'Interview Ready');
  assert.equal(report.missingOrIncompleteConcepts[0], 'did not mention index selectivity');
  assert.equal(report.turnReview[0].interviewerNote, 'Good start on B-trees, stopped short of selectivity.');
  assert.match(report.turnReview[0].betterAnswerOutline, /cardinality/i);
});

test('excludes degraded, refused, skipped, and abusive turns and sets Ended by candidate status', async () => {
  const report = await generateDiagnosticReport({
    evaluationEvidence: [
      { question: 'Q1', answerExcerpt: 'rude', score: 0, clarity: 2, behavior: 'rude', outcome: 'abusive', ignoredForContent: true },
      { question: 'Q2', answerExcerpt: 'not interested', score: 0, clarity: 0, behavior: 'refusal', outcome: 'refused', ignoredForContent: true },
      { question: 'Q3', answerExcerpt: 'fallback turn', score: 6, clarity: 6, behavior: 'professional', degraded: true },
      { question: 'Q4', answerExcerpt: 'skip', score: 0, clarity: 0, behavior: 'dont_know', outcome: 'skipped', ignoredForContent: true },
    ],
    conduct: { strikes: 1 },
    terminalReason: TERMINAL.ENDED_BY_CANDIDATE,
    plannedQuestionsCount: 12,
  });

  assert.equal(report.evidenceLevel, 'none');
  assert.equal(report.overallScore, null);
  assert.equal(report.verdict, 'Not Enough Data');
  assert.equal(report.endingStatus, 'Ended by candidate');
  assert.equal(report.degradedTurnsCount, 1);
  assert.equal(report.skippedCount, 1);
  assert.equal(report.refusedCount, 1);
  assert.equal(report.abusiveCount, 1);
});

test('basic evaluation mode makes zero LLM calls by default', async () => {
  let llmCalled = false;
  const report = await generateDiagnosticReport({
    evaluationEvidence: [
      { question: 'Q1', answerExcerpt: 'Used Redis cache', score: 8, clarity: 8, behavior: 'professional', strengths: ['Caching'] },
      { question: 'Q2', answerExcerpt: 'Added DB index', score: 7, clarity: 8, behavior: 'professional', gaps: ['Explain selectivity'] },
    ],
    conduct: { strikes: 0 },
    plannedQuestionsCount: 4,
    llm: {
      chat: async () => {
        llmCalled = true;
        throw new Error('Should not be called in basic mode');
      },
    },
  });

  assert.equal(llmCalled, false);
  assert.equal(typeof report.overallScore, 'number');
  assert.equal(report.verdict.length > 0, true);
  assert.equal(report.endingStatus, 'Completed');
});

test('computes STAR breakdown and Behavioral criteria label for Behavioral/HR interviews', () => {
  const metrics = computeDeterministicReportMetrics({
    round: 'Behavioral / HR',
    evaluationEvidence: [
      {
        question: 'Tell me about a conflict.',
        score: 8,
        clarity: 8,
        behavior: 'professional',
        star: { situation: 8, task: 7, action: 9, result: 6 },
      },
      {
        question: 'Tell me about a failure.',
        score: 6,
        clarity: 7,
        behavior: 'professional',
        star: { situation: 6, task: 7, action: 7, result: 4 },
      },
    ],
  });

  assert.equal(metrics.round, 'Behavioral');
  assert.deepEqual(metrics.starBreakdown, {
    situation: 70,
    task: 70,
    action: 80,
    result: 50,
  });

  const report = buildDeterministicFallbackReport(metrics);
  assert.equal(report.criteriaBreakdown[0].name, 'STAR Story Depth & Ownership');
  assert.deepEqual(report.starBreakdown, metrics.starBreakdown);
});
