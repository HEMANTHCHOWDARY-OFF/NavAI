export declare const AI_ROUTES: Readonly<{
  readonly INTERVIEW_START: '/api/ai/interview/start';
  readonly INTERVIEW_LIVE: '/api/ai/interview/live';
  readonly INTERVIEW_TURN: '/api/ai/interview/turn';
  readonly INTERVIEW_JUDGE: '/api/ai/interview/judge';
  readonly INTERVIEW_SPEAKER: '/api/ai/interview/speaker';
  readonly EVALUATE: '/api/ai/evaluate';
  readonly STT: '/api/ai/stt';
  readonly SCREENING: '/api/ai/screening';
  readonly QUESTIONS: '/api/ai/questions';
  readonly BUILDER: '/api/ai/builder';
  readonly ROADMAP_GENERATE: '/api/ai/roadmap/generate';
  readonly ROADMAP_OUTLINE: '/api/ai/roadmap/outline';
  readonly ROADMAP_EXPAND_BATCH: '/api/ai/roadmap/expand-batch';
  readonly ROADMAP_ENHANCE: '/api/ai/roadmap/enhance';
  readonly CLASSIFY: '/api/ai/classify';
  readonly HEALTH: '/api/ai/health';
}>;

export type AiRoutePath = (typeof AI_ROUTES)[keyof typeof AI_ROUTES];
export type AiRouteMethod = 'GET' | 'POST' | 'WS';

export declare const AI_ROUTE_METHODS: Readonly<Record<AiRoutePath, AiRouteMethod>>;
export declare const AI_ROUTE_LIST: readonly AiRoutePath[];
export declare function findMissingRoutes(
  manifestRoutes: Record<string, unknown> | readonly string[] | null | undefined,
  requiredRoutes?: readonly string[]
): string[];
