/**
 * NavAI Shared Domain & Security Types
 * Canonical contracts shared across Worker backend and Frontends.
 * NEVER put backend secrets or private keys in this directory.
 */

export type AdminRole = 'super_admin' | 'admin' | 'support_admin' | 'analyst' | 'billing_admin';

export type AdminPermission =
  | 'all'
  | 'dashboard.read'
  | 'users.read'
  | 'users.update'
  | 'users.suspend'
  | 'resumes.read'
  | 'resumes.download'
  | 'screenings.read'
  | 'interviews.read'
  | 'questions.read'
  | 'ai.read'
  | 'billing.read'
  | 'billing.update'
  | 'analytics.read'
  | 'analytics.export'
  | 'support.read'
  | 'support.write'
  | 'audit.read'
  | 'roles.manage'
  | 'settings.read'
  | 'settings.update';

export interface AdminUserRecord {
  id: string;
  email: string;
  full_name?: string;
  role: AdminRole;
  is_active: boolean;
  permissions: string[];
  granted_at: string;
}

export type AccountStatus = 'active' | 'suspended' | 'deactivated';

export interface UserSummary {
  id: string;
  email: string;
  full_name: string;
  role: string;
  account_status: AccountStatus;
  created_at: string;
  last_sign_in_at?: string | null;
  onboarding_completed: boolean;
  target_role?: string | null;
  career_stage?: string | null;
  experience_level?: string | null;
  resumes_count: number;
  screenings_count: number;
  interviews_count: number;
  credits_remaining: number;
  plan_type: string;
}

export interface DashboardKPIs {
  totalUsers: number;
  newUsersPeriod: number;
  activeUsersPeriod: number;
  totalResumes: number;
  totalScreenings: number;
  totalInterviews: number;
  completedInterviews: number;
  abandonedInterviews: number;
  questionGenerations: number;
  totalCreditsConsumed: number;
  apiSuccessRate: number;
  aiProviderErrors: number;
  recentSecurityEvents: number;
  timeRange: string;
}

export interface AuditLogEntry {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  outcome: 'SUCCESS' | 'FAILURE' | 'DENIED' | 'ERROR';
  ip_address?: string | null;
  user_agent?: string | null;
  correlation_id?: string | null;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface SystemSettingItem {
  key: string;
  value: Record<string, unknown>;
  description?: string;
  updated_at: string;
  updated_by?: string | null;
}

export interface AIUsageMetrics {
  totalRequests: number;
  requestsByFeature: Record<string, number>;
  providerDistribution: Record<string, number>;
  modelDistribution: Record<string, number>;
  averageLatencyMs: number;
  errorRatePercentage: number;
  estimatedTokens: number;
}

// ==============================================================================
// AI INTERVIEW DOMAIN & STATE MACHINE CONTRACTS
// ==============================================================================

export type InterviewMode = 'Technical' | 'Behavioral' | 'Combined';

export type InterviewDifficulty = 'Low' | 'Medium' | 'Hard';

export type InterviewSessionState =
  | 'READY'
  | 'INTRODUCTION'
  | 'ACTIVE_INTERVIEW'
  | 'CLOSING'
  | 'COMPLETED'
  | 'ENDED_BY_CANDIDATE'
  | 'ENDED_BY_CANDIDATE_INACTIVITY'
  | 'TIME_LIMIT_REACHED'
  | 'INTERRUPTED'
  | 'FAILED';

export type InterviewDecisionAction = 'FOLLOW_UP' | 'NEXT_QUESTION' | 'CLARIFY' | 'CLOSE';

export interface PlannedQuestion {
  id: string;
  order: number;
  questionText: string;
  topicOrSkill: string;
  difficulty: InterviewDifficulty;
  questionType: 'primary';
  expectedEvaluationCriteria: string;
  relatedResumeEvidence?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
}

export interface GroqInterviewDecision {
  action: InterviewDecisionAction;
  spoken_response: string;
  answer_assessment: string;
  evaluation_evidence: string[];
  primary_question_id: string;
  follow_up_count: number;
  topic_coverage: string[];
  summary_update: string;
}

export interface InterviewTurnRecord {
  turnId: string;
  timestamp: string;
  role: 'interviewer' | 'candidate';
  content: string;
  isFollowUp: boolean;
  primaryQuestionId: string;
  wordCount: number;
  assessment?: string;
  evidence?: string[];
}

export const INTERVIEW_RULES = {
  MIN_PRIMARY_QUESTIONS: 10,
  MAX_PRIMARY_QUESTIONS: 15,
  MAX_CANDIDATE_ANSWER_WORDS: 250,
  MAX_INTERVIEWER_RESPONSE_WORDS: 80,
  MAX_INTERVIEWER_QUESTION_WORDS: 60,
  MAX_DURATION_MINUTES: 30,
  ALLOWED_DURATIONS: [15, 30] as const,
  INACTIVITY_THRESHOLD_MS: 120 * 1000, // 2 minutes
  PRESENCE_CHECK_TIMEOUT_MS: 30 * 1000, // 30 seconds
  MAX_PRESENCE_CHECKS: 1,
  MAX_FOLLOWUPS_PER_QUESTION: 3,
  RUNNING_SUMMARY_MAX_WORDS: 350,
} as const;

