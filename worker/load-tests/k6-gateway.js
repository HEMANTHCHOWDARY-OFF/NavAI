/**
 * NavAI AI Gateway Load Test (Staging Only, Mocked AI)
 * Usage: k6 run -e BASE_URL=https://staging-api.navai.com -e TEST_JWT=... worker/load-tests/k6-gateway.js
 * NEVER run against production.
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '30s', target: 30 },
    { duration: '30s', target: 60 },
    { duration: '30s', target: 100 },
    { duration: '2m', target: 100 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<800'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:8787';
const JWT = __ENV.TEST_JWT || '';

export default function () {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${JWT}`,
    'x-mock-ai': 'true',
  };

  const r = Math.random();
  if (r < 0.4) {
    const res = http.get(`${BASE_URL}/api/health`);
    check(res, { 'health 200': (x) => x.status === 200 });
  } else if (r < 0.7) {
    const res = http.post(
      `${BASE_URL}/api/ai/screening`,
      JSON.stringify({
        resumeText: 'Software Engineer with 4 years React and TypeScript experience.',
        jobDescription: 'Looking for a Senior Frontend Engineer skilled in React and TypeScript.',
      }),
      { headers }
    );
    check(res, { 'screening ok': (x) => x.status === 200 || x.status === 402 });
  } else {
    const res = http.post(
      `${BASE_URL}/api/ai/questions`,
      JSON.stringify({ role: 'Frontend Developer', level: 'Medium', count: 10 }),
      { headers }
    );
    check(res, { 'questions ok': (x) => x.status === 200 || x.status === 402 });
  }

  sleep(1);
}
