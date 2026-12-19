/**
 * NavAI Shared AI Gateway Route Manifest
 * Single source of truth used by both frontend clients (aiClient, interviewConductEngine)
 * and the Cloudflare Worker router (worker/src/index.ts).
 */

export const AI_ROUTES = Object.freeze({
  INTERVIEW_START: '/api/ai/interview/start',
  INTERVIEW_LIVE: '/api/ai/interview/live',
  INTERVIEW_TURN: '/api/ai/interview/turn',
  INTERVIEW_JUDGE: '/api/ai/interview/judge',
  INTERVIEW_SPEAKER: '/api/ai/interview/speaker',
  EVALUATE: '/api/ai/evaluate',
  STT: '/api/ai/stt',
  SCREENING: '/api/ai/screening',
  QUESTIONS: '/api/ai/questions',
  BUILDER: '/api/ai/builder',
  ROADMAP_GENERATE: '/api/ai/roadmap/generate',
  ROADMAP_OUTLINE: '/api/ai/roadmap/outline',
  ROADMAP_EXPAND_BATCH: '/api/ai/roadmap/expand-batch',
  ROADMAP_ENHANCE: '/api/ai/roadmap/enhance',
  CLASSIFY: '/api/ai/classify',
  HEALTH: '/api/ai/health',
});

/**
 * Expected HTTP method for each route in AI_ROUTES.
 * 'WS' indicates a WebSocket upgrade endpoint.
 */
export const AI_ROUTE_METHODS = Object.freeze({
  [AI_ROUTES.INTERVIEW_START]: 'POST',
  [AI_ROUTES.INTERVIEW_LIVE]: 'WS',
  [AI_ROUTES.INTERVIEW_TURN]: 'POST',
  [AI_ROUTES.INTERVIEW_JUDGE]: 'POST',
  [AI_ROUTES.INTERVIEW_SPEAKER]: 'POST',
  [AI_ROUTES.EVALUATE]: 'POST',
  [AI_ROUTES.STT]: 'POST',
  [AI_ROUTES.SCREENING]: 'POST',
  [AI_ROUTES.QUESTIONS]: 'POST',
  [AI_ROUTES.BUILDER]: 'POST',
  [AI_ROUTES.ROADMAP_GENERATE]: 'POST',
  [AI_ROUTES.ROADMAP_OUTLINE]: 'POST',
  [AI_ROUTES.ROADMAP_EXPAND_BATCH]: 'POST',
  [AI_ROUTES.ROADMAP_ENHANCE]: 'POST',
  [AI_ROUTES.CLASSIFY]: 'POST',
  [AI_ROUTES.HEALTH]: 'GET',
});

export const AI_ROUTE_LIST = Object.freeze(Object.values(AI_ROUTES));

/**
 * Check a manifest response (from GET /api/ai/health?manifest=1) for missing required routes.
 * Returns an array of missing route paths.
 */
export function findMissingRoutes(manifestRoutes, requiredRoutes = AI_ROUTE_LIST) {
  if (!manifestRoutes || typeof manifestRoutes !== 'object') {
    return [...requiredRoutes];
  }
  const available = Array.isArray(manifestRoutes)
    ? new Set(manifestRoutes)
    : new Set(Object.keys(manifestRoutes));
  return requiredRoutes.filter((route) => !available.has(route));
}
