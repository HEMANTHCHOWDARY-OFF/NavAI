import test from 'node:test';
import assert from 'node:assert/strict';

import {
  runInterviewTurn,
  TERMINAL,
} from '../utils/interviewConductEngine.js';

function makeSession(overrides = {}) {
  return {
    id: 'replay-session',
    interview_mode: 'Technical',
    difficulty: 'Medium',
    current_difficulty_level: 'Medium',
    target_role: 'Backend Engineer',
    planned_question_count: 3,
    planned_questions: [
      { id: 'q1', questionText: 'Tell me about yourself and your recent technical work.', topicOrSkill: 'Introduction' },
      { id: 'q2', questionText: 'Walk me through the architecture of a production service you built.', topicOrSkill: 'System Architecture' },
      { id: 'q3', questionText: 'How do you handle database migrations at scale?', topicOrSkill: 'Databases' },
    ],
    current_primary_index: 0,
    current_followup_count: 0,
    askedQuestionIds: ['q1'],
    evaluation_evidence: [],
    ...overrides,
  };
}

function makeMockLLM(mode) {
  let judgeCalls = 0;
  let speakerCalls = 0;
  return {
    get counts() {
      return { judgeCalls, speakerCalls };
    },
    chat: async () => {
      judgeCalls += 1;
      if (mode === '404') {
        const err = new Error('LLM chat failed (404): {"error":"Not Found","message":"Endpoint not found"}');
        err.status = 404;
        err.requestId = 'req_404_judge';
        err.url = '/api/ai/interview/judge';
        throw err;
      }
      if (mode === 'timeout') {
        const err = new Error('LLM chat failed (504): Gateway Timeout');
        err.status = 504;
        err.requestId = 'req_timeout_judge';
        err.url = '/api/ai/interview/judge';
        throw err;
      }
      if (mode === 'invalid_json') {
        return 'not valid json at all';
      }
      return JSON.stringify({
        behavior: 'professional',
        severity: 0,
        score: 7,
        clarity: 8,
        strengths: ['Clear structure'],
        gaps: [],
        anchor: 'architecture',
        action: 'next_question',
        next_topic: 'System Architecture',
        directive: 'Transition smoothly.',
      });
    },
    streamChat: async ({ onToken }) => {
      speakerCalls += 1;
      if (mode === '404') {
        const err = new Error('LLM stream failed (404): {"error":"Not Found","message":"Endpoint not found"}');
        err.status = 404;
        err.requestId = 'req_404_speaker';
        err.url = '/api/ai/interview/speaker';
        throw err;
      }
      if (mode === 'timeout') {
        const err = new Error('LLM stream failed (504): Gateway Timeout');
        err.status = 504;
        err.requestId = 'req_timeout_speaker';
        err.url = '/api/ai/interview/speaker';
        throw err;
      }
      const text = 'Walk me through the architecture of a production service you built.';
      if (onToken) onToken(text);
      return text;
    },
  };
}

for (const mode of ['working', '404', 'timeout']) {
  test(`screenshot replay passes identically with LLM mode=${mode}`, async () => {
    const llm = makeMockLLM(mode);
    let session = makeSession();

    // Turn 1: Abusive message -> strike 1 warning, no question advance, zero LLM calls
    const turn1 = await runInterviewTurn({
      session,
      answer: "Hey, hi, Emma. Just fuck yourself. I'm not interested in this interview.",
      history: [{ role: 'ai', content: 'Hi! I am Emma. Tell me about yourself.' }],
      llm,
      persona: { name: 'Emma' },
    });

    assert.equal(turn1.isInterviewComplete, false);
    assert.equal(turn1.decision.action, 'warn');
    assert.equal(turn1.session.current_primary_index, 0, 'Abuse must not advance question index');
    assert.equal(llm.counts.judgeCalls, 0, 'Abusive guard must not call LLM Judge');

    session = turn1.session;

    // Turn 2: Explicit end request -> immediate conclusion, zero LLM calls, no extra question
    const turn2 = await runInterviewTurn({
      session,
      answer: "No, Emma. I'm not interested in this. You can conclude this interview.",
      history: [
        { role: 'ai', content: 'Hi! I am Emma. Tell me about yourself.' },
        { role: 'user', content: "Hey, hi, Emma. Just fuck yourself. I'm not interested in this interview." },
        { role: 'ai', content: turn1.decision.spoken_response },
      ],
      llm,
      persona: { name: 'Emma' },
    });

    assert.equal(turn2.isInterviewComplete, true);
    assert.equal(turn2.decision.terminalReason, TERMINAL.ENDED_BY_CANDIDATE);
    assert.equal(turn2.decision.action, 'CLOSE');
    assert.equal(turn2.session.current_primary_index, 0, 'End request must not advance question index');
    assert.equal(turn2.decision.spoken_response.includes('?'), false, 'Closing line must not ask another question');
    assert.equal(llm.counts.judgeCalls, 0, 'END_REQUEST guard must not call LLM Judge');
  });
}

test('Judge invalid JSON retries once, then falls back marked degraded with console.error', async () => {
  const llm = makeMockLLM('invalid_json');
  const errors = [];
  const origError = console.error;
  console.error = (...args) => errors.push(args);

  try {
    const res = await runInterviewTurn({
      session: makeSession(),
      answer: 'I designed a distributed caching layer using Redis with read-through semantics.',
      history: [{ role: 'ai', content: 'Tell me about yourself.' }],
      llm,
      persona: { name: 'Emma' },
    });

    assert.equal(llm.counts.judgeCalls, 2, 'Judge must retry exactly once on invalid JSON');
    assert.equal(res.decision.degraded, true);
    assert.equal(res.decision.judgeDegraded, true);
    const lastEvidence = res.session.evaluation_evidence.at(-1);
    assert.equal(lastEvidence.degraded, true);
    assert.equal(lastEvidence.score, null, 'Degraded fallback must not invent a numeric score');
    assert.ok(errors.length >= 1, 'Expected console.error on Judge fallback');
  } finally {
    console.error = origError;
  }
});

test('repeated refusal within 3 turns escalates to END_REQUEST without advancing progress', async () => {
  const llm = makeMockLLM('404');
  const session = makeSession();

  const r1 = await runInterviewTurn({
    session,
    answer: "I'm not interested",
    history: [{ role: 'ai', content: 'Tell me about yourself.' }],
    llm,
    persona: { name: 'Emma' },
  });

  assert.equal(r1.isInterviewComplete, false);
  assert.equal(r1.session.current_primary_index, 0);

  const r2 = await runInterviewTurn({
    session: r1.session,
    answer: "Emma, I already told you that I'm not interested in this.",
    history: [
      { role: 'ai', content: 'Tell me about yourself.' },
      { role: 'user', content: "I'm not interested" },
      { role: 'ai', content: r1.decision.spoken_response },
    ],
    llm,
    persona: { name: 'Emma' },
  });

  assert.equal(r2.isInterviewComplete, true);
  assert.equal(r2.decision.terminalReason, TERMINAL.ENDED_BY_CANDIDATE);
  assert.equal(r2.session.current_primary_index, 0);
});

test('clarification never advances and skip picks next unasked question without duplicates', async () => {
  const llm = makeMockLLM('404');
  let session = makeSession();

  const c1 = await runInterviewTurn({
    session,
    answer: 'can you repeat?',
    history: [{ role: 'ai', content: 'Tell me about yourself.' }],
    llm,
    persona: { name: 'Emma' },
  });
  assert.equal(c1.session.current_primary_index, 0);
  session = c1.session;

  const s1 = await runInterviewTurn({
    session,
    answer: 'skip',
    history: [{ role: 'ai', content: 'Tell me about yourself.' }],
    llm,
    persona: { name: 'Emma' },
  });
  assert.equal(s1.session.current_primary_index, 1);
  assert.ok(s1.session.askedQuestionIds.includes('q2'));
  assert.equal(s1.session.evaluation_evidence.at(-1).outcome, 'skipped');
});
