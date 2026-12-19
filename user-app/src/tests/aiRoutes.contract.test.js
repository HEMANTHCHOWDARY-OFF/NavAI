import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  AI_ROUTES,
  AI_ROUTE_METHODS,
  AI_ROUTE_LIST,
  findMissingRoutes,
} from '../../../shared/aiRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('AI_ROUTES manifest has consistent methods for every route', () => {
  assert.ok(AI_ROUTE_LIST.length >= 10, 'Expected at least 10 AI routes in manifest');
  for (const route of AI_ROUTE_LIST) {
    assert.ok(route.startsWith('/api/ai/'), `Route must start with /api/ai/: ${route}`);
    assert.ok(
      ['GET', 'POST', 'WS'].includes(AI_ROUTE_METHODS[route]),
      `Route ${route} must declare a valid method`
    );
  }
});

test('every route in AI_ROUTES is registered in worker/src/index.ts', () => {
  const workerIndex = fs.readFileSync(path.join(REPO_ROOT, 'worker/src/index.ts'), 'utf8');

  for (const [key, routePath] of Object.entries(AI_ROUTES)) {
    const usesManifestKey = workerIndex.includes(`AI_ROUTES.${key}`);
    const usesLiteralPath = workerIndex.includes(`'${routePath}'`);
    assert.ok(
      usesManifestKey || usesLiteralPath,
      `Worker router is missing route AI_ROUTES.${key} (${routePath})`
    );
  }
});

test('no interview client defaults to removed legacy route /api/ai/groq/chat', () => {
  const conductEngine = fs.readFileSync(
    path.join(REPO_ROOT, 'user-app/src/utils/interviewConductEngine.js'),
    'utf8'
  );
  const interviewSession = fs.readFileSync(
    path.join(REPO_ROOT, 'user-app/src/components/AIInterviewSession.jsx'),
    'utf8'
  );

  assert.equal(
    conductEngine.includes('/api/ai/groq/chat'),
    false,
    'interviewConductEngine.js must not reference /api/ai/groq/chat'
  );
  assert.equal(
    interviewSession.includes('/api/ai/groq/chat'),
    false,
    'AIInterviewSession.jsx must not reference /api/ai/groq/chat'
  );
});

test('findMissingRoutes flags missing interview gateway routes', () => {
  const partialManifest = {
    [AI_ROUTES.INTERVIEW_START]: 'POST',
    [AI_ROUTES.INTERVIEW_TURN]: 'POST',
    [AI_ROUTES.HEALTH]: 'GET',
  };
  const missing = findMissingRoutes(partialManifest, [
    AI_ROUTES.INTERVIEW_JUDGE,
    AI_ROUTES.INTERVIEW_SPEAKER,
    AI_ROUTES.INTERVIEW_START,
  ]);
  assert.deepEqual(missing, [AI_ROUTES.INTERVIEW_JUDGE, AI_ROUTES.INTERVIEW_SPEAKER]);
  assert.deepEqual(findMissingRoutes(AI_ROUTE_METHODS, AI_ROUTE_LIST), []);
});
