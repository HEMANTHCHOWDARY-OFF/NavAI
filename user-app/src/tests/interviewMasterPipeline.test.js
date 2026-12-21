import test from 'node:test';
import assert from 'node:assert/strict';

import {
  classifyCandidateIntent,
  INTENT_TYPES,
} from '../utils/interviewIntentClassifier.js';
import {
  runInterviewTurn,
  detectIdentityMismatch,
  extractNameFromResume,
  TERMINAL,
} from '../utils/interviewConductEngine.js';
import {
  buildInterviewerPrompt,
  buildEvaluatorPrompt,
  INTERVIEW_PHASES,
} from '../utils/interviewMasterPrompt.js';
import {
  computeDeterministicReportMetrics,
  buildDeterministicFallbackReport,
} from '../utils/interviewReportEngine.js';

const baseSession = (overrides = {}) => ({
  id: 'pipeline-test-1',
  interview_mode: 'Technical',
  difficulty: 'Medium',
  current_difficulty_level: 'Medium',
  target_role: 'Backend Engineer',
  candidate_name: 'Hemanth Chaudhary',
  resume_summary: 'Backend Engineer experienced in Java, Spring Boot, PostgreSQL. Project: Student Management System.',
  current_phase: INTERVIEW_PHASES.INTRODUCTION,
  pending_question: 'Tell me about yourself and your recent technical work.',
  intro_answered: false,
  identity_mismatch_asked: false,
  identity_mismatch_resolved: false,
  current_primary_index: 0,
  current_question_number: 1,
  current_followup_count: 0,
  consecutive_strong_answers: 0,
  consecutive_weak_answers: 0,
  consecutive_dont_knows: 0,
  covered_topics: ['Introduction'],
  evaluation_evidence: [],
  ...overrides,
});

test('extractNameFromResume and detectIdentityMismatch catch real mismatches without false positives', () => {
  const resume = 'Hemanth Chaudhary\nhemanth@example.com\nJava Backend Developer\nSkills: Java, SQL';
  assert.equal(extractNameFromResume(resume), 'Hemanth Chaudhary');

  const mismatch = detectIdentityMismatch('Yes sir , I am d Himesh in front of you', 'Hemanth Chaudhary');
  assert.equal(mismatch.mismatch, true);
  assert.match(mismatch.spokenName, /Himesh/i);

  const typoMatch = detectIdentityMismatch('Hi, I am Hemant Chaudhary working on Java', 'Hemanth Chaudhary');
  assert.equal(typoMatch.mismatch, false);

  const roleOnly = detectIdentityMismatch('I am a backend developer working with Spring Boot', 'Hemanth Chaudhary');
  assert.equal(roleOnly.mismatch, false);
});

test('intent classifier catches small talk, role reversal, and short end requests', () => {
  assert.equal(classifyCandidateIntent('Good morning, gow do you do ?').intent, INTENT_TYPES.SMALL_TALK);
  assert.equal(classifyCandidateIntent('Had your lunch ?').intent, INTENT_TYPES.SMALL_TALK);
  assert.equal(classifyCandidateIntent('What is java mam').intent, INTENT_TYPES.ROLE_REVERSAL);
  assert.equal(classifyCandidateIntent('Give me a hint please').intent, INTENT_TYPES.ROLE_REVERSAL);
  assert.equal(classifyCandidateIntent('End then').intent, INTENT_TYPES.END_REQUEST);
});

test('SMALL_TALK keeps phase locked on INTRODUCTION and never invents project questions', async () => {
  let speakerSystemPrompt = '';
  const mockLlm = {
    chat: async () => {
      throw new Error('Judge should not run on pure small talk');
    },
    streamChat: async ({ systemPrompt, onToken }) => {
      speakerSystemPrompt = systemPrompt;
      const reply = 'Not yet, will have it after this. So, coming back, tell me about yourself and your recent technical work.';
      onToken(reply);
      return reply;
    },
  };

  const res = await runInterviewTurn({
    session: baseSession(),
    answer: 'Had your lunch ?',
    history: [{ role: 'ai', content: 'Tell me about yourself and your recent technical work.' }],
    llm: mockLlm,
    persona: { name: 'Ryan' },
    elapsedSeconds: 40,
  });

  assert.equal(res.isInterviewComplete, false);
  assert.equal(res.session.current_phase, INTERVIEW_PHASES.INTRODUCTION);
  assert.equal(res.session.intro_answered, false);
  assert.equal(res.session.pending_question, 'Tell me about yourself and your recent technical work.');
  assert.match(speakerSystemPrompt, /NEVER break character/);
  assert.match(speakerSystemPrompt, /Current Phase: INTRODUCTION/);
});

test('ROLE_REVERSAL refuses to teach and never advances', async () => {
  const res = await runInterviewTurn({
    session: baseSession({
      current_phase: INTERVIEW_PHASES.CORE_TECHNICAL,
      intro_answered: true,
      pending_question: 'Explain how HashMap works internally in Java.',
    }),
    answer: 'What is java mam',
    history: [{ role: 'ai', content: 'Explain how HashMap works internally in Java.' }],
    llm: null,
    persona: { name: 'Emma' },
    elapsedSeconds: 420,
  });

  assert.equal(res.isInterviewComplete, false);
  assert.equal(res.session.current_phase, INTERVIEW_PHASES.CORE_TECHNICAL);
  assert.match(res.decision.spoken_response, /want to hear it from you/i);
  assert.doesNotMatch(res.decision.spoken_response, /object-oriented|JVM|compiled once/i);
});

test('identity mismatch triggers Judge+backup directive and holds INTRODUCTION open', async () => {
  let capturedSpeakerPrompt = '';
  const mockLlm = {
    chat: async () =>
      JSON.stringify({
        behavior: 'professional',
        verdict: 'partial',
        severity: 0,
        score: 4,
        clarity: 6,
        identity_mismatch: false,
        strengths: [],
        gaps: ['Did not clarify name'],
        anchor: '',
        action: 'next_question',
        next_topic: 'Java',
        directive: 'Move on.',
      }),
    streamChat: async ({ systemPrompt, onToken }) => {
      capturedSpeakerPrompt = systemPrompt;
      const reply = 'Before we continue, the resume here says Hemanth Chaudhary, while you introduced yourself as D. Himesh. Could you clarify that?';
      onToken(reply);
      return reply;
    },
  };

  const res = await runInterviewTurn({
    session: baseSession(),
    answer: 'Yes sir , I am d Himesh in front of you',
    history: [{ role: 'ai', content: 'Tell me about yourself and your recent technical work.' }],
    llm: mockLlm,
    persona: { name: 'Ryan' },
    elapsedSeconds: 300,
  });

  assert.equal(res.session.intro_answered, false);
  assert.equal(res.session.identity_mismatch_asked, true);
  assert.equal(res.decision.outcome, 'identity_mismatch');
  assert.equal(res.session.current_phase, INTERVIEW_PHASES.INTRODUCTION);
  assert.match(capturedSpeakerPrompt, /Identity Mismatch Flag: YES/);
  assert.match(capturedSpeakerPrompt, /Hemanth Chaudhary/);
});

test('confirmation after interviewer asks to end terminates session immediately', async () => {
  const res = await runInterviewTurn({
    session: baseSession({ intro_answered: true, current_phase: INTERVIEW_PHASES.RESUME_PROJECTS }),
    answer: 'Yes',
    history: [{ role: 'ai', content: 'Are you prepared to discuss your experience, or should we end the interview now?' }],
    llm: null,
    persona: { name: 'Ryan' },
    elapsedSeconds: 380,
  });

  assert.equal(res.isInterviewComplete, true);
  assert.equal(res.decision.action, 'CLOSE');
  assert.equal(res.decision.terminalReason, TERMINAL.ENDED_BY_CANDIDATE);
});

test('LLM explicit conclusion phrase forces terminal session completion', async () => {
  const mockLlm = {
    chat: async () =>
      JSON.stringify({
        behavior: 'professional',
        verdict: 'partial',
        severity: 0,
        score: 3,
        clarity: 5,
        strengths: [],
        gaps: ['Incomplete answer'],
        anchor: '',
        action: 'next_question',
        directive: 'Wrap up.',
      }),
    streamChat: async ({ onToken }) => {
      const reply = 'Understood. Thank you for your time today. This concludes our interview.';
      onToken(reply);
      return reply;
    },
  };

  const res = await runInterviewTurn({
    session: baseSession({ intro_answered: true, current_phase: INTERVIEW_PHASES.RESUME_PROJECTS }),
    answer: 'Okay I think we should stop discussing this topic today',
    history: [{ role: 'ai', content: 'Walk me through your backend architecture.' }],
    llm: mockLlm,
    persona: { name: 'Ryan' },
    elapsedSeconds: 400,
  });

  assert.equal(res.isInterviewComplete, true);
  assert.equal(res.decision.isTerminal, true);
  assert.equal(res.session.current_phase, INTERVIEW_PHASES.CLOSING);
});

test('Judge scores flow into evaluation_evidence, adaptive difficulty, and final report', async () => {
  const mockLlm = {
    chat: async () =>
      JSON.stringify({
        behavior: 'professional',
        verdict: 'correct',
        severity: 0,
        score: 8,
        clarity: 9,
        strengths: ['Explained HashMap bucket hashing and Java 8 treeification'],
        gaps: ['Did not mention load factor resizing cost'],
        anchor: 'treeification at threshold 8',
        action: 'follow_up',
        next_topic: 'Concurrency',
        directive: 'Acknowledge treeification and probe load factor resizing.',
      }),
    streamChat: async ({ onToken }) => {
      const reply = 'Good point on treeification at threshold 8. What happens to resizing when the load factor is crossed?';
      onToken(reply);
      return reply;
    },
  };

  const turn1 = await runInterviewTurn({
    session: baseSession({
      intro_answered: true,
      current_phase: INTERVIEW_PHASES.CORE_TECHNICAL,
      pending_question: 'How does HashMap work internally in Java?',
    }),
    answer: 'HashMap hashes keys into buckets and in Java 8 uses treeification at threshold 8 to keep worst-case lookup O(log n).',
    history: [{ role: 'ai', content: 'How does HashMap work internally in Java?' }],
    llm: mockLlm,
    persona: { name: 'Ryan' },
    elapsedSeconds: 420,
  });

  assert.equal(turn1.decision.action, 'follow_up');
  assert.equal(turn1.session.current_followup_count, 1);
  assert.equal(turn1.session.evaluation_evidence.length, 1);
  assert.equal(turn1.session.evaluation_evidence[0].score, 8);
  assert.equal(turn1.session.evaluation_evidence[0].anchor, 'treeification at threshold 8');

  const turn2 = await runInterviewTurn({
    session: turn1.session,
    answer: 'When size exceeds capacity times load factor 0.75, it doubles the array and rehashes all entries.',
    history: [{ role: 'ai', content: turn1.decision.spoken_response }],
    llm: mockLlm,
    persona: { name: 'Ryan' },
    elapsedSeconds: 460,
  });

  assert.equal(turn2.session.current_difficulty_level, 'Hard');

  const metrics = computeDeterministicReportMetrics({
    round: 'Technical',
    difficulty: 'Medium',
    durationMinutes: 8,
    terminalReason: TERMINAL.NORMAL,
    evaluationEvidence: turn2.session.evaluation_evidence,
    plannedQuestionsCount: 2,
  });
  assert.ok(metrics.overallScore >= 75, `expected strong score, got ${metrics.overallScore}`);
  const report = buildDeterministicFallbackReport(metrics);
  assert.equal(report.turnReview.length, 2);
  assert.match(report.whatWentWell.join(' '), /treeification/i);
});

test('master prompts enforce human interviewer persona, Google/HCLTech bar, and identity rule', () => {
  const prompt = buildInterviewerPrompt({
    interviewerName: 'Ryan',
    candidateName: 'Hemanth Chaudhary',
    currentPhase: INTERVIEW_PHASES.INTRODUCTION,
    elapsedTime: '1:05',
    pendingQuestion: 'Tell me about yourself.',
    judgeEvaluation: {
      verdict: 'wrong',
      action: 'follow_up',
      score: 2,
      gaps: ['Confused HashMap with ConcurrentHashMap'],
      directive: 'Challenge their claim without giving the right answer.',
    },
  });
  assert.match(prompt, /You are Ryan/);
  assert.match(prompt, /NEVER break character/);
  assert.match(prompt, /RESUME & IDENTITY CONSISTENCY/);
  assert.match(prompt, /INTERNAL EVALUATION/);
  assert.match(prompt, /Confused HashMap with ConcurrentHashMap/);

  const evalPrompt = buildEvaluatorPrompt({ interviewType: 'Behavioral' });
  assert.match(evalPrompt, /"identity_mismatch"/);
  assert.match(evalPrompt, /"star"/);
});
