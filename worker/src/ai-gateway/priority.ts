import { PriorityClass, TaskType } from './types';

export interface SheddingThresholds {
  freeQuestionGenMinRpd: number; // default 100
  freeGlobalMinRpd: number;      // default 50
}

export const DEFAULT_SHEDDING_THRESHOLDS: SheddingThresholds = {
  freeQuestionGenMinRpd: 100,
  freeGlobalMinRpd: 50,
};

export function resolvePriorityClass(
  task: TaskType,
  userPlan = 'FREE',
  isActiveInterview = false
): PriorityClass {
  if (isActiveInterview || task === 'interview' || task === 'interviewVoice' || task === 'stt') {
    return 'P0_ACTIVE_INTERVIEW';
  }
  const normalizedPlan = userPlan.trim().toUpperCase();
  if (normalizedPlan !== 'FREE' && normalizedPlan !== '') {
    return 'P1_PAID';
  }
  if (task === 'screening' || task === 'evaluation' || task === 'builder') {
    return 'P2_FREE_SCREENING';
  }
  return 'P3_FREE_LOW';
}

export interface SheddingDecision {
  allowed: boolean;
  errorCode?: 'FREE_QUOTA_PAUSED' | 'AI_AT_CAPACITY';
  retryInSeconds?: number;
  reason?: string;
}

/**
 * Priority & Shedding (Section 9D / 10.3):
 * P0 (active interviews) and P1 (paid users) ALWAYS pass.
 * P3 (free question gen) sheds first at < 100 RPD.
 * P2/P3 (all free users) shed at < 50 RPD.
 */
export function evaluateShedding(
  priority: PriorityClass,
  task: TaskType,
  totalRemainingRpd: number,
  thresholds: SheddingThresholds = DEFAULT_SHEDDING_THRESHOLDS
): SheddingDecision {
  if (priority === 'P0_ACTIVE_INTERVIEW' || priority === 'P1_PAID') {
    return { allowed: true };
  }

  if (task === 'questions' && totalRemainingRpd < thresholds.freeQuestionGenMinRpd) {
    return {
      allowed: false,
      errorCode: 'FREE_QUOTA_PAUSED',
      retryInSeconds: 900,
      reason: 'Free question generation is temporarily paused due to high demand. Try again in 15 minutes.',
    };
  }

  if (totalRemainingRpd < thresholds.freeGlobalMinRpd) {
    return {
      allowed: false,
      errorCode: 'AI_AT_CAPACITY',
      retryInSeconds: 600,
      reason: 'Free AI capacity is currently full. No credits were charged. Please try again in 10 minutes.',
    };
  }

  return { allowed: true };
}
