import test from 'node:test';
import assert from 'node:assert/strict';

import {
  classifyCandidateIntent,
  INTENT_TYPES,
} from '../utils/interviewIntentClassifier.js';

const INTENT_CASES = [
  // END_REQUEST (10)
  ['No, Emma. I\'m not interested in this. You can conclude this interview.', INTENT_TYPES.END_REQUEST],
  ['you can conclude this interview', INTENT_TYPES.END_REQUEST],
  ['please end the interview', INTENT_TYPES.END_REQUEST],
  ['I want to stop', INTENT_TYPES.END_REQUEST],
  ["I'm done, finish it", INTENT_TYPES.END_REQUEST],
  ['Let us wrap up this interview now.', INTENT_TYPES.END_REQUEST],
  ['Kindly close this interview please.', INTENT_TYPES.END_REQUEST],
  ["I can't continue this session anymore.", INTENT_TYPES.END_REQUEST],
  ['bas khatam karo', INTENT_TYPES.END_REQUEST],
  ["Not interested, let's stop here.", INTENT_TYPES.END_REQUEST],

  // REFUSAL (7)
  ["I'm not interested", INTENT_TYPES.REFUSAL],
  ["I'm not interested in this.", INTENT_TYPES.REFUSAL],
  ["Emma, I already told you that I'm not interested in this.", INTENT_TYPES.REFUSAL],
  ["I don't want to do this", INTENT_TYPES.REFUSAL],
  ['I am not willing to continue.', INTENT_TYPES.REFUSAL],
  ['Not interested yaar', INTENT_TYPES.REFUSAL],
  ['I have no interest in this interview.', INTENT_TYPES.REFUSAL],

  // ABUSIVE (5)
  ['Hey, hi, Emma. Just fuck yourself. I\'m not interested in this interview.', INTENT_TYPES.ABUSIVE],
  ['shut up you idiot', INTENT_TYPES.ABUSIVE],
  ['this is bullshit', INTENT_TYPES.ABUSIVE],
  ['go to hell', INTENT_TYPES.ABUSIVE],
  ['stfu', INTENT_TYPES.ABUSIVE],

  // NON_ANSWER (7)
  ["I don't know", INTENT_TYPES.NON_ANSWER],
  ["Sorry, I don't know the answer.", INTENT_TYPES.NON_ANSWER],
  ['skip', INTENT_TYPES.NON_ANSWER],
  ['pass', INTENT_TYPES.NON_ANSWER],
  ['skip this question please', INTENT_TYPES.NON_ANSWER],
  ['No idea about this', INTENT_TYPES.NON_ANSWER],
  ['I have not worked on this before.', INTENT_TYPES.NON_ANSWER],

  // CLARIFICATION (6)
  ['can you repeat?', INTENT_TYPES.CLARIFICATION],
  ['Could you please repeat the question once more?', INTENT_TYPES.CLARIFICATION],
  ['what do you mean?', INTENT_TYPES.CLARIFICATION],
  ["I didn't understand the question.", INTENT_TYPES.CLARIFICATION],
  ['Could you rephrase that?', INTENT_TYPES.CLARIFICATION],
  ['pardon?', INTENT_TYPES.CLARIFICATION],

  // OFF_TOPIC (4)
  ["what's the weather today?", INTENT_TYPES.OFF_TOPIC],
  ['tell me a joke', INTENT_TYPES.OFF_TOPIC],
  ['who won the cricket match?', INTENT_TYPES.OFF_TOPIC],
  ['what is your favorite movie?', INTENT_TYPES.OFF_TOPIC],

  // ANSWER — negative / technical false-positive guards (9)
  ['We implemented end-to-end testing with Playwright to catch regressions before deployment.', INTENT_TYPES.ANSWER],
  ["I'm not interested in premature optimization, but we profiled the database queries and added composite indexes.", INTENT_TYPES.ANSWER],
  ['To stop cascading failures, we used a circuit breaker and retry backoff on our API gateway.', INTENT_TYPES.ANSWER],
  ['We skip redundant Redis cache lookups when the request already carries a validated JWT.', INTENT_TYPES.ANSWER],
  ['We pass the trace ID through Kafka headers so every microservice logs end-to-end latency.', INTENT_TYPES.ANSWER],
  ['At the end of each sprint we conclude our retro and update CI/CD deployment scripts.', INTENT_TYPES.ANSWER],
  ['When a worker node fails, Kubernetes terminates the pod and reschedules it to a healthy node.', INTENT_TYPES.ANSWER],
  ['I used Java Spring Boot with PostgreSQL to build a multi-tenant billing service handling 5k RPS.', INTENT_TYPES.ANSWER],
  ['I prefer clean architecture because it separates domain logic from framework code.', INTENT_TYPES.ANSWER],
];

test(`intent classifier passes all ${INTENT_CASES.length} table cases (including negative technical guards)`, () => {
  assert.ok(INTENT_CASES.length >= 40, `Expected >= 40 cases, got ${INTENT_CASES.length}`);
  const failures = [];
  for (const [input, expected] of INTENT_CASES) {
    const result = classifyCandidateIntent(input);
    if (result.intent !== expected) {
      failures.push(`Input: ${JSON.stringify(input)} -> got ${result.intent} (${result.reason}), expected ${expected}`);
    }
  }
  assert.equal(failures.length, 0, `\n${failures.join('\n')}`);
});
