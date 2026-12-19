import test from 'node:test';
import assert from 'node:assert/strict';

import { buildCacheKey } from '../cache';
import { evaluateShedding, resolvePriorityClass } from '../priority';
import { InMemoryWaitQueue, QUEUE_MAX_LENGTH } from '../queue';
import { isMockAiAllowed } from '../index';
import { TASK_POLICIES } from '../providerConfig';
import { Env } from '../../config';

test('Cache key determinism and never-cache-interview rule', async () => {
  const k1 = await buildCacheKey('screening', ['user:resumeA', 'jd:python']);
  const k2 = await buildCacheKey('screening', ['user:resumeA', 'jd:python']);
  const k3 = await buildCacheKey('screening', ['user:resumeB', 'jd:python']);

  assert.equal(k1, k2);
  assert.notEqual(k1, k3);
  assert.equal(TASK_POLICIES.interview.cacheTtlSeconds, 0);
  assert.equal(TASK_POLICIES.interviewVoice.cacheTtlSeconds, 0);
  assert.equal(TASK_POLICIES.stt.cacheTtlSeconds, 0);
  assert.equal(TASK_POLICIES.screening.cacheTtlSeconds, 86400);
});

test('Priority & Shedding: P0/P1 always pass, P3 sheds at < 100 RPD, free sheds at < 50 RPD', () => {
  const p0 = resolvePriorityClass('interview', 'FREE', true);
  const p1 = resolvePriorityClass('questions', 'PRO_200', false);
  const p2 = resolvePriorityClass('screening', 'FREE', false);
  const p3 = resolvePriorityClass('questions', 'FREE', false);

  assert.equal(p0, 'P0_ACTIVE_INTERVIEW');
  assert.equal(p1, 'P1_PAID');
  assert.equal(p2, 'P2_FREE_SCREENING');
  assert.equal(p3, 'P3_FREE_LOW');

  // P0 and P1 pass even at 10 RPD left
  assert.equal(evaluateShedding(p0, 'interview', 10).allowed, true);
  assert.equal(evaluateShedding(p1, 'questions', 10).allowed, true);

  // P3 free question gen sheds at 90 RPD (< 100)
  const shedQ = evaluateShedding(p3, 'questions', 90);
  assert.equal(shedQ.allowed, false);
  assert.equal(shedQ.errorCode, 'FREE_QUOTA_PAUSED');

  // P2 free screening passes at 90 RPD, sheds at 40 RPD (< 50)
  assert.equal(evaluateShedding(p2, 'screening', 90).allowed, true);
  const shedScreen = evaluateShedding(p2, 'screening', 40);
  assert.equal(shedScreen.allowed, false);
  assert.equal(shedScreen.errorCode, 'AI_AT_CAPACITY');
});

test('Wait Queue enforces max length 200 and 30s TTL', () => {
  const q = new InMemoryWaitQueue(QUEUE_MAX_LENGTH, 30_000);
  const t0 = 1_000_000;

  for (let i = 1; i <= QUEUE_MAX_LENGTH; i++) {
    const res = q.enqueue(`req-${i}`, t0);
    assert.equal(res.enqueued, true);
    assert.equal(res.position, i);
  }

  // 201st request rejected immediately
  const overflow = q.enqueue('req-201', t0);
  assert.equal(overflow.enqueued, false);
  assert.equal(overflow.reason, 'QUEUE_FULL');

  // After 31s, expired entries are pruned and new request succeeds
  const afterTtl = q.enqueue('req-201', t0 + 31_000);
  assert.equal(afterTtl.enqueued, true);
  assert.equal(afterTtl.position, 1);
});

test('C14: x-mock-ai is honored in staging and ignored in production', () => {
  const stagingEnv = { ENVIRONMENT: 'staging' } as Env;
  const prodEnv = { ENVIRONMENT: 'production' } as Env;

  assert.equal(isMockAiAllowed(stagingEnv, 'true'), true);
  assert.equal(isMockAiAllowed(prodEnv, 'true'), false);
  assert.equal(isMockAiAllowed(prodEnv, '1'), false);
  assert.equal(isMockAiAllowed(stagingEnv, null), false);
});
