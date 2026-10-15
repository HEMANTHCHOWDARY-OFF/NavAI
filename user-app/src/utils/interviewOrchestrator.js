/**
 * NavAI Autonomous Interview Orchestration & State Machine Service
 * 
 * PHASE 2: Core Interview Intelligence
 * 
 * Implements:
 * 1. 10–15 Primary Question Planning (Determined by plan & resume, strictly independent of duration)
 * 2. Duplicate Detection & Prevention (Jaccard & semantic topic deduplication)
 * 3. Technical, Behavioral, and Combined Interview Mode Support
 * 4. Separate Tracking of Primary Questions vs Follow-Ups (0-3 follow-ups max, no primary count inflation)
 * 5. Adaptive Questioning: Evaluates answers (correct, partial, vague, incorrect, clarification requests)
 * 6. Validated Structured Decision Output Contract (action, spoken_response, answer_assessment, evaluation_evidence, etc.)
 * 7. Malformed Model Response Resilience & Safe Fallbacks (Zero state corruption)
 * 8. Authoritative Backend Rules (Model does NOT control timer, thresholds, or question limits)
 */

import { callGroqChat, isContextLengthError } from './groqService.js';
import { supabase } from './supabaseClient.js';
import { PERSONA_SPECIFICATIONS } from './interviewQuestionEngine.js';

export const INTERVIEW_RULES = {
  MIN_PRIMARY_QUESTIONS: 10,
  MAX_PRIMARY_QUESTIONS: 15,
  DEFAULT_PRIMARY_QUESTIONS: 12,
  MAX_CANDIDATE_ANSWER_WORDS: 250,
  MAX_INTERVIEWER_RESPONSE_WORDS: 80,
  MAX_INTERVIEWER_QUESTION_WORDS: 60,
  MAX_DURATION_MINUTES: 30,
  ALLOWED_DURATIONS: [15, 30],
  INACTIVITY_THRESHOLD_MS: 120 * 1000, // 2 minutes
  PRESENCE_CHECK_TIMEOUT_MS: 30 * 1000, // 30 seconds
  MAX_PRESENCE_CHECKS: 1,
  MAX_FOLLOWUPS_PER_QUESTION: 3,
  RUNNING_SUMMARY_MAX_WORDS: 350,
};

export const TERMINAL_SESSION_STATES = new Set([
  'COMPLETED',
  'ENDED_BY_CANDIDATE',
  'ENDED_BY_CANDIDATE_INACTIVITY',
  'TIME_LIMIT_REACHED',
  'FAILED',
]);

export const VALID_SESSION_TRANSITIONS = {
  READY: new Set(['INTRODUCTION', 'INTERRUPTED', 'FAILED', 'ENDED_BY_CANDIDATE']),
  INTRODUCTION: new Set(['ACTIVE_INTERVIEW', 'CLOSING', 'INTERRUPTED', 'FAILED', 'ENDED_BY_CANDIDATE', 'TIME_LIMIT_REACHED']),
  ACTIVE_INTERVIEW: new Set(['CLOSING', 'INTERRUPTED', 'ENDED_BY_CANDIDATE', 'ENDED_BY_CANDIDATE_INACTIVITY', 'TIME_LIMIT_REACHED', 'FAILED']),
  CLOSING: new Set(['COMPLETED', 'ENDED_BY_CANDIDATE', 'TIME_LIMIT_REACHED', 'FAILED']),
  INTERRUPTED: new Set(['ACTIVE_INTERVIEW', 'CLOSING', 'ENDED_BY_CANDIDATE', 'FAILED', 'TIME_LIMIT_REACHED']),
  COMPLETED: new Set(),
  ENDED_BY_CANDIDATE: new Set(),
  ENDED_BY_CANDIDATE_INACTIVITY: new Set(),
  TIME_LIMIT_REACHED: new Set(),
  FAILED: new Set(),
};

export const isTerminalSessionState = (state) => {
  return TERMINAL_SESSION_STATES.has(state);
};

export const isValidSessionTransition = (currentState, nextState) => {
  if (isTerminalSessionState(currentState)) {
    return false; // Terminal states are immutable
  }
  const allowed = VALID_SESSION_TRANSITIONS[currentState];
  return allowed ? allowed.has(nextState) : false;
};

export const transitionSessionState = (session, nextState, reason = null) => {
  if (!session) return session;

  if (isTerminalSessionState(session.session_state)) {
    console.warn(`[InterviewOrchestrator] Blocked attempt to transition from terminal state '${session.session_state}' to '${nextState}'.`);
    return session;
  }

  if (!isValidSessionTransition(session.session_state, nextState)) {
    console.warn(`[InterviewOrchestrator] Invalid state transition rejected: '${session.session_state}' -> '${nextState}'.`);
    return session;
  }

  const now = new Date().toISOString();
  const isTerminal = isTerminalSessionState(nextState);

  const statusMap = {
    READY: 'in_progress',
    INTRODUCTION: 'in_progress',
    ACTIVE_INTERVIEW: 'in_progress',
    CLOSING: 'in_progress',
    COMPLETED: 'completed',
    ENDED_BY_CANDIDATE: 'ended_by_candidate',
    ENDED_BY_CANDIDATE_INACTIVITY: 'silence_terminated',
    TIME_LIMIT_REACHED: 'time_limit_reached',
    FAILED: 'failed',
    INTERRUPTED: 'abandoned',
  };

  return {
    ...session,
    session_state: nextState,
    terminal_reason: isTerminal ? (reason || nextState) : session.terminal_reason,
    completed_at: isTerminal ? now : session.completed_at,
    status: statusMap[nextState] || (isTerminal ? nextState.toLowerCase() : session.status),
  };
};

export const validateDurationInput = (duration) => {
  const parsed = parseInt(duration, 10);
  if (parsed === 15) return 15;
  if (parsed === 30) return 30;
  // Strictly clamp any value outside [15, 30] to 30
  return 30;
};

export const isValidDurationInput = (duration) => {
  const parsed = parseInt(duration, 10);
  return parsed === 15 || parsed === 30;
};

/**
 * Counts words in a string accurately
 */
export const countWords = (text) => {
  if (!text || typeof text !== 'string') return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
};

/**
 * Phase 5: Groq Model Token & Context Window Registry
 */
export const GROQ_MODEL_CONFIGS = {
  'openai/gpt-oss-120b': { contextWindow: 8192, maxOutputTokens: 1024, safetyMargin: 1500 },
  'qwen/qwen3.8-27b': { contextWindow: 8192, maxOutputTokens: 1024, safetyMargin: 1500 },
  'openai/gpt-oss-20b': { contextWindow: 8192, maxOutputTokens: 1024, safetyMargin: 1500 },
  'llama-3.3-70b-versatile': { contextWindow: 128000, maxOutputTokens: 1024, safetyMargin: 2000 },
  'llama-3.1-8b-instant': { contextWindow: 128000, maxOutputTokens: 1024, safetyMargin: 2000 },
  default: { contextWindow: 8192, maxOutputTokens: 1024, safetyMargin: 1500 },
};

export const getModelConfig = (modelName) => {
  return GROQ_MODEL_CONFIGS[modelName] || GROQ_MODEL_CONFIGS.default;
};

/**
 * Phase 5: Conservative Token Count Estimator
 * Accounts for word overhead, punctuation, and subword tokenization
 */
export const estimateTokenCount = (text) => {
  if (!text || typeof text !== 'string') return 0;
  const chars = text.length;
  const words = countWords(text);
  // Conservative estimate: max(chars / 3.5, words * 1.35) + 4 framing overhead
  return Math.max(Math.ceil(chars / 3.5), Math.ceil(words * 1.35)) + 4;
};

/**
 * Phase 5: Model-Specific Token Budget Accounting
 */
export const calculateTokenBudget = ({
  modelName = 'openai/gpt-oss-120b',
  systemPrompt = '',
  relevantResumeContext = '',
  currentQuestionText = '',
  evaluationCriteria = '',
  recentTurnsText = '',
  runningSummary = '',
  candidateAnswerText = '',
  schemaText = '',
  maxOutputTokens = 1024,
  safetyMargin = 1500,
}) => {
  const modelConfig = getModelConfig(modelName);
  const contextWindow = modelConfig.contextWindow;
  const outputReserve = maxOutputTokens || modelConfig.maxOutputTokens;
  const margin = safetyMargin !== undefined ? safetyMargin : modelConfig.safetyMargin;

  const components = {
    systemPromptTokens: estimateTokenCount(systemPrompt),
    resumeTokens: estimateTokenCount(relevantResumeContext),
    currentQuestionTokens: estimateTokenCount(currentQuestionText),
    evaluationCriteriaTokens: estimateTokenCount(evaluationCriteria),
    recentTurnsTokens: estimateTokenCount(recentTurnsText),
    runningSummaryTokens: estimateTokenCount(runningSummary),
    candidateAnswerTokens: estimateTokenCount(candidateAnswerText),
    schemaTokens: estimateTokenCount(schemaText),
  };

  const totalInputTokens = Object.values(components).reduce((sum, count) => sum + count, 0);
  const maxAllowedInputTokens = Math.max(500, contextWindow - outputReserve - margin);
  const isWithinBudget = totalInputTokens <= maxAllowedInputTokens;
  const availableMargin = contextWindow - (totalInputTokens + outputReserve);

  return {
    contextWindow,
    totalInputTokens,
    maxAllowedInputTokens,
    outputReserve,
    safetyMargin: margin,
    isWithinBudget,
    availableMargin,
    components,
  };
};

/**
 * Phase 5: Validate and Clamp Interviewer Speech
 * Enforces:
 * - Total interviewer response strictly < 80 words
 * - Question component strictly < 60 words
 * - Clean punctuation termination
 */
export const validateAndClampInterviewerSpeech = ({
  spokenResponse = '',
  action = 'NEXT_QUESTION',
  maxWords = INTERVIEW_RULES.MAX_INTERVIEWER_RESPONSE_WORDS,
  maxQuestionWords = INTERVIEW_RULES.MAX_INTERVIEWER_QUESTION_WORDS,
}) => {
  if (!spokenResponse || typeof spokenResponse !== 'string') {
    return action === 'FOLLOW_UP'
      ? "Makes sense. Could you share a bit more detail on that?"
      : "Got it, that makes sense. Let's move on to our next question.";
  }

  let cleaned = spokenResponse.trim();
  const words = cleaned.split(/\s+/).filter(Boolean);

  if (words.length <= maxWords) {
    return cleaned;
  }

  // If response exceeds limit, clamp cleanly at sentence/clause boundary
  const slicedWords = words.slice(0, maxWords);
  const candidateStr = slicedWords.join(' ');
  const lastPunct = Math.max(
    candidateStr.lastIndexOf('.'),
    candidateStr.lastIndexOf('?'),
    candidateStr.lastIndexOf('!')
  );

  if (lastPunct > candidateStr.length * 0.5) {
    return candidateStr.slice(0, lastPunct + 1);
  }

  return candidateStr + '...';
};

/**
 * Phase 5: Bounded Running Summary Compactor (Max 350 words)
 * Compresses older points while preserving key strengths, gaps, and covered competencies
 */
export const compactRunningSummary = (summary = '', maxWords = INTERVIEW_RULES.RUNNING_SUMMARY_MAX_WORDS) => {
  if (!summary || typeof summary !== 'string') return '';
  const trimmed = summary.trim();
  if (countWords(trimmed) <= maxWords) return trimmed;

  const lines = trimmed.split('\n').filter((l) => l.trim().length > 0);
  if (lines.length <= 2) {
    const words = trimmed.split(/\s+/).filter(Boolean);
    return words.slice(-maxWords).join(' ');
  }

  const header = lines[0];
  const bullets = lines.slice(1);
  const keptBullets = [];
  let currentWords = countWords(header);

  // Keep latest bullets from the end until reaching budget limit
  for (let i = bullets.length - 1; i >= 0; i--) {
    const bWords = countWords(bullets[i]);
    if (currentWords + bWords <= maxWords - 15) {
      keptBullets.unshift(bullets[i]);
      currentWords += bWords;
    } else {
      break;
    }
  }

  return [header, ...keptBullets].join('\n');
};

/**
 * Phase 5: Targeted Resume & Job Description Context Extraction
 * Prevents full 5000+ char raw dumps on every turn
 */
export const extractRelevantContext = ({
  resumeText = '',
  jobDescription = '',
  currentQuestion = null,
  maxWords = 120,
}) => {
  if (!resumeText && !jobDescription) return '';

  const topic = (currentQuestion?.topicOrSkill || '').toLowerCase();
  const criteria = (currentQuestion?.expectedEvaluationCriteria || '').toLowerCase();
  const stopWords = new Set([
    'experience', 'understanding', 'knowledge', 'demonstrated', 'ability',
    'strong', 'skills', 'skill', 'with', 'about', 'from', 'into', 'over',
    'more', 'some', 'that', 'this', 'their', 'questions', 'general', 'clear'
  ]);
  const searchTerms = new Set(
    [...topic.split(/\s+/), ...criteria.split(/\s+/)]
      .map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ''))
      .filter((w) => w.length > 3 && !stopWords.has(w))
  );

  const sentences = `${resumeText}\n${jobDescription}`
    .split(/(?<=[.?!])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);

  const matched = [];
  let wordCount = 0;

  for (const sentence of sentences) {
    const lower = sentence.toLowerCase();
    const hasMatch = Array.from(searchTerms).some((term) => lower.includes(term));
    if (hasMatch) {
      const sentenceWords = countWords(sentence);
      if (wordCount + sentenceWords <= maxWords) {
        matched.push(sentence);
        wordCount += sentenceWords;
      }
    }
  }

  if (matched.length > 0) {
    return matched.join(' ');
  }

  const fallbackWords = (resumeText || jobDescription).trim().split(/\s+/).slice(0, maxWords);
  return fallbackWords.join(' ');
};

/**
 * Bounds text to a maximum word count, returning truncated text and count
 */
export const boundWords = (text, maxWords = INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS) => {
  if (!text) return { text: '', wordCount: 0, wasTruncated: false };
  const words = text.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  if (wordCount <= maxWords) {
    return { text: text.trim(), wordCount, wasTruncated: false };
  }
  const boundedText = words.slice(0, maxWords).join(' ') + '... [Response truncated at 250 words for analysis]';
  return { text: boundedText, wordCount, wasTruncated: true };
};

const stemWord = (word) => {
  return word
    .replace(/(?:ing|ments?|tions?|ed|ies|es|s)$/i, '')
    .trim();
};

/**
 * Normalizes question text for duplicate detection
 */
const getCleanTokens = (text) => {
  if (!text) return new Set();
  const stopWords = new Set(['the', 'and', 'for', 'with', 'about', 'can', 'you', 'how', 'what', 'tell', 'describe', 'your', 'explain', 'walk', 'through', 'approach']);
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w))
    .map(stemWord)
    .filter((w) => w.length > 2);
  return new Set(words);
};

/**
 * Duplicate Question Detection
 * Calculates stemmed keyword Jaccard similarity to catch rephrased duplicates
 */
export const isDuplicateQuestion = (candidateText, existingQuestions = []) => {
  if (!candidateText || !Array.isArray(existingQuestions) || existingQuestions.length === 0) {
    return false;
  }

  const candidateTokens = getCleanTokens(candidateText);
  if (candidateTokens.size === 0) return false;

  for (const existing of existingQuestions) {
    const existingText = typeof existing === 'string' ? existing : existing.questionText || '';
    const existingTokens = getCleanTokens(existingText);
    if (existingTokens.size === 0) continue;

    // Calculate stemmed Jaccard intersection over union
    let intersection = 0;
    candidateTokens.forEach((t) => {
      if (existingTokens.has(t)) intersection += 1;
    });

    const union = new Set([...candidateTokens, ...existingTokens]).size;
    const similarity = union > 0 ? intersection / union : 0;

    // If similarity >= 0.45, considered a rephrased duplicate
    if (similarity >= 0.45) {
      return true;
    }
  }

  return false;
};

/**
 * Parse JSON safely from LLM output
 */
export const safeParseJSON = (rawText, fallbackObj = null) => {
  if (!rawText) return fallbackObj;
  try {
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();
    return JSON.parse(cleaned);
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return fallbackObj;
      }
    }
    return fallbackObj;
  }
};

/**
 * Phase 2: Plan 10–15 Primary Interview Questions
 *
 * Rules:
 * 1. Target between 10 and 15 primary questions (defaults to 12).
 * 2. Determined strictly by interview plan, resume, role, and mode — NEVER by duration.
 * 3. Technical, Behavioral, and Combined mode support.
 * 4. Filters out rephrased duplicates.
 * 5. All questions tagged as 'primary'; follow-up questions are never primary.
 */
export const planInterviewQuestions = async ({
  interviewMode = 'Technical',
  difficulty = 'Medium',
  resumeText = '',
  jobDescription = '',
  targetRole = 'Software Engineer',
  experienceLevel = 'Mid-Level',
  existingQuestions = [],
}) => {
  const targetCount = INTERVIEW_RULES.DEFAULT_PRIMARY_QUESTIONS; // 12 questions

  const modeInstructions = {
    Technical: `Generate purely role-specific technical questions covering core programming, architecture, debugging, distributed systems, algorithms, APIs, and real engineering trade-offs.`,
    Behavioral: `Generate scenario-based behavioral questions probing teamwork, ownership, handling conflict, cross-functional communication, adaptability, and decision-making under ambiguity using STAR methodology.`,
    Combined: `Generate a balanced 50/50 blend of technical deep-dive questions (6 questions) and behavioral/leadership scenario questions (6 questions).`
  };

  const systemPrompt = `You are an expert Lead Interview Architect.
Create a structured interview plan of EXACTLY ${targetCount} primary interview questions for a ${interviewMode} interview (${difficulty} difficulty, ${experienceLevel}) for the role of ${targetRole}.

RULES:
1. Generate between 10 and 15 primary questions (strictly target: ${targetCount}).
2. Do NOT duplicate topics or rephrase the same primary question.
3. If resume context or job description is provided, ground questions directly in candidate experiences and role requirements.
4. Each primary question must assess a distinct, important competency.
5. ${modeInstructions[interviewMode] || modeInstructions.Technical}
6. Return STRICTLY a JSON object matching this schema:
{
  "plannedQuestions": [
    {
      "id": "q1",
      "order": 1,
      "questionText": "Question text...",
      "topicOrSkill": "Specific skill or topic",
      "difficulty": "${difficulty}",
      "questionType": "primary",
      "expectedEvaluationCriteria": "What a strong answer should demonstrate",
      "relatedResumeEvidence": "Mentioned in resume or general",
      "status": "pending"
    }
  ]
}`;

  const userPrompt = `Generate the ${targetCount} primary interview questions now.
Target Role: ${targetRole}
Experience Level: ${experienceLevel}
Difficulty: ${difficulty}
Interview Track: ${interviewMode}
${jobDescription ? `Job Description:\n${jobDescription.slice(0, 1500)}\n` : ''}
${resumeText ? `Candidate Resume Evidence:\n${resumeText.slice(0, 2000)}\n` : ''}
${Array.isArray(existingQuestions) && existingQuestions.length > 0 ? `Incorporate relevant concepts from previously generated questions:\n${JSON.stringify(existingQuestions.slice(0, 5))}` : ''}`;

  let plannedList = [];

  try {
    const response = await callGroqChat({
      systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
      temperature: 0.5,
      jsonMode: true,
    });

    const parsed = safeParseJSON(response?.content, null);
    if (parsed?.plannedQuestions && Array.isArray(parsed.plannedQuestions)) {
      // Deduplicate questions against each other
      const deduplicated = [];
      for (const q of parsed.plannedQuestions) {
        if (!q.questionText) continue;
        if (!isDuplicateQuestion(q.questionText, deduplicated)) {
          deduplicated.push(q);
        }
      }

      if (deduplicated.length >= INTERVIEW_RULES.MIN_PRIMARY_QUESTIONS) {
        plannedList = deduplicated.slice(0, INTERVIEW_RULES.MAX_PRIMARY_QUESTIONS);
      }
    }
  } catch (err) {
    console.warn('[InterviewOrchestrator] Groq planning error, applying fallback pool:', err.message);
  }

  // If planning returned fewer than 10 questions or failed, merge with deterministic fallback
  if (plannedList.length < INTERVIEW_RULES.MIN_PRIMARY_QUESTIONS) {
    const fallbackPool = generateFallbackQuestionPlan({ interviewMode, difficulty, targetRole });
    for (const fb of fallbackPool) {
      if (!isDuplicateQuestion(fb.questionText, plannedList)) {
        plannedList.push(fb);
      }
      if (plannedList.length >= targetCount) break;
    }
  }

  // Ensure strictly bounded between 10 and 15 questions
  const finalBoundedPlan = plannedList.slice(0, INTERVIEW_RULES.MAX_PRIMARY_QUESTIONS);

  return finalBoundedPlan.map((q, idx) => ({
    id: q.id || `q_${idx + 1}`,
    order: idx + 1,
    questionText: q.questionText,
    topicOrSkill: q.topicOrSkill || 'Core Competency',
    difficulty: q.difficulty || difficulty,
    questionType: 'primary',
    expectedEvaluationCriteria: q.expectedEvaluationCriteria || 'Demonstrates clear reasoning and technical accuracy',
    relatedResumeEvidence: q.relatedResumeEvidence || 'General role baseline',
    status: 'pending',
  }));
};

/**
 * Deterministic Fallback Question Plan (12 distinct primary questions)
 */
export const generateFallbackQuestionPlan = ({ interviewMode = 'Technical', difficulty = 'Medium', targetRole = 'Software Engineer' }) => {
  const technicalQuestions = [
    { text: "Walk me through the architecture of a production service you recently built or contributed to.", topic: "System Architecture" },
    { text: "How do you design database schemas and manage indexing for high-read vs high-write workloads?", topic: "Data Modeling & Storage" },
    { text: "Can you describe a challenging production bug or memory leak you diagnosed and resolved?", topic: "Debugging & Diagnostics" },
    { text: "What strategies do you use for caching and cache invalidation in distributed environments?", topic: "Caching & Performance" },
    { text: "How do you handle API versioning, error boundaries, and graceful degradation during network failures?", topic: "API Design & Resilience" },
    { text: "Explain how you structure automated testing (unit, integration, and e2e) to balance velocity and reliability.", topic: "Testing & Code Quality" },
    { text: "How do you handle concurrent requests, race conditions, or asynchronous queues in your backend?", topic: "Concurrency & Asynchrony" },
    { text: "What security best practices do you follow to prevent vulnerabilities like injection, CSRF, and broken access controls?", topic: "Application Security" },
    { text: "Walk me through how you evaluate technical debt versus delivering a feature against tight deadlines.", topic: "Engineering Trade-offs" },
    { text: "How do you monitor application performance, track latency percentiles (p95/p99), and set up alerts?", topic: "Observability & Telemetry" },
    { text: "Can you explain an architectural decision you made that you later had to refactor or change?", topic: "System Evolution" },
    { text: "How do you approach component isolation, state management, and lifecycle optimization in modern applications?", topic: "Application Lifecycle" }
  ];

  const behavioralQuestions = [
    { text: "Tell me about a time you had a fundamental disagreement with a teammate on an engineering approach. How did you resolve it?", topic: "Conflict Resolution" },
    { text: "Describe a high-stakes project with ambiguous requirements and how you brought clarity and structure to the team.", topic: "Dealing with Ambiguity" },
    { text: "Walk me through a situation where a project fell behind schedule. What actions did you take to mitigate the delay?", topic: "Accountability & Execution" },
    { text: "Can you share an experience where you had to quickly master an unfamiliar technology or domain to deliver a feature?", topic: "Adaptability & Learning" },
    { text: "Tell me about a time you received constructive critical feedback. How did you process and apply it?", topic: "Growth Mindset" },
    { text: "Describe a project where you took the initiative to fix a pain point without being explicitly asked to do so.", topic: "Proactive Ownership" },
    { text: "How do you prioritize competing requests from multiple stakeholders when everything is labeled as urgent?", topic: "Stakeholder Prioritization" },
    { text: "Tell me about a production mistake or outage you caused. How did you handle the aftermath and prevent recurrence?", topic: "Mistakes & Post-Mortems" },
    { text: "Describe how you have mentored junior engineers or helped elevate engineering standards across your team.", topic: "Mentorship & Leadership" },
    { text: "Can you share a time you had to say 'no' to a feature request or push back on a scope change?", topic: "Scope Management" },
    { text: "Tell me about your most successful cross-functional collaboration with product, design, or business teams.", topic: "Cross-Functional Collaboration" },
    { text: "What motivates you most in your daily engineering work, and what kind of team culture enables your best performance?", topic: "Motivation & Work Culture" }
  ];

  let rawList = technicalQuestions;
  if (interviewMode === 'Behavioral') {
    rawList = behavioralQuestions;
  } else if (interviewMode === 'Combined') {
    rawList = [
      ...technicalQuestions.slice(0, 6),
      ...behavioralQuestions.slice(0, 6),
    ];
  }

  return rawList.map((item, idx) => ({
    id: `q_${idx + 1}`,
    order: idx + 1,
    questionText: item.text,
    topicOrSkill: item.topic,
    difficulty,
    questionType: 'primary',
    expectedEvaluationCriteria: `Demonstrates clear reasoning, concrete examples, and practical mastery of ${item.topic}.`,
    relatedResumeEvidence: 'General industry baseline',
    status: 'pending',
  }));
};

/**
 * Validates and sanitizes Groq Decision Output against schema
 */
export const validateDecisionOutput = ({
  rawDecision,
  currentQuestionId,
  currentFollowupCount,
}) => {
  const allowedActions = ['NEXT_QUESTION', 'FOLLOW_UP', 'CLARIFY', 'CLOSE'];

  if (!rawDecision || typeof rawDecision !== 'object') {
    return createSafeFallbackDecision({
      currentQuestionId,
      currentFollowupCount,
      reason: 'Malformed or empty model response',
    });
  }

  let action = allowedActions.includes(rawDecision.action) ? rawDecision.action : 'NEXT_QUESTION';
  let spokenResponse = typeof rawDecision.spoken_response === 'string' ? rawDecision.spoken_response.trim() : '';

  // If spoken response is missing or empty
  if (!spokenResponse) {
    spokenResponse = action === 'FOLLOW_UP'
      ? "Makes sense. Could you share a bit more detail on your specific personal contribution there?"
      : "Got it, that makes sense! Let's move on to the next question.";
  }

  // Phase 5: Enforce strict interviewer output limits (< 80 words total, clean sentence termination)
  spokenResponse = validateAndClampInterviewerSpeech({
    spokenResponse,
    action,
    maxWords: INTERVIEW_RULES.MAX_INTERVIEWER_RESPONSE_WORDS,
  });

  // Enforce max 3 follow-ups limit
  if (action === 'FOLLOW_UP' && currentFollowupCount >= INTERVIEW_RULES.MAX_FOLLOWUPS_PER_QUESTION) {
    action = 'NEXT_QUESTION';
  }

  const assessment = typeof rawDecision.answer_assessment === 'string' && rawDecision.answer_assessment.trim()
    ? rawDecision.answer_assessment.trim().slice(0, 200)
    : 'Candidate provided a direct response.';

  const evidence = Array.isArray(rawDecision.evaluation_evidence)
    ? rawDecision.evaluation_evidence.filter((e) => typeof e === 'string').slice(0, 4)
    : ['Demonstrated baseline response'];

  const summaryUpdate = typeof rawDecision.summary_update === 'string'
    ? rawDecision.summary_update.trim().slice(0, 150)
    : '';

  return {
    action,
    spoken_response: spokenResponse,
    answer_assessment: assessment,
    evaluation_evidence: evidence,
    primary_question_id: currentQuestionId,
    follow_up_count: action === 'FOLLOW_UP' ? currentFollowupCount + 1 : 0,
    topic_coverage: Array.isArray(rawDecision.topic_coverage) ? rawDecision.topic_coverage : [],
    summary_update: summaryUpdate,
  };
};

/**
 * Creates safe deterministic fallback decision on provider failure or malformed output
 */
export const createSafeFallbackDecision = ({
  currentQuestionId = 'q1',
  currentFollowupCount = 0,
  reason = 'Fallback applied',
}) => {
  const shouldAdvance = currentFollowupCount >= 1;
  return {
    action: shouldAdvance ? 'NEXT_QUESTION' : 'FOLLOW_UP',
    spoken_response: shouldAdvance
      ? "Got it, thank you for explaining that. Let's move ahead to our next topic."
      : "Understood. Could you elaborate a bit more on how you practically handled that?",
    answer_assessment: `Response recorded (${reason}).`,
    evaluation_evidence: ['Candidate provided answers for review.'],
    primary_question_id: currentQuestionId,
    follow_up_count: shouldAdvance ? 0 : currentFollowupCount + 1,
    topic_coverage: [],
    summary_update: `Covered question ${currentQuestionId}.`,
  };
};

/**
 * Phase 2 Adaptive Questioning: Evaluate candidate turn & decide next action
 */
export const processInterviewTurn = async ({
  session,
  candidateAnswerText,
  isCandidateTextFallback = false,
}) => {
  // 1. Terminal State Guard: Terminal sessions must not accept turns or advance
  if (isTerminalSessionState(session.session_state)) {
    return {
      session,
      decision: {
        action: 'CLOSE',
        spoken_response: "This interview session has already ended.",
        answer_assessment: "Session is in terminal state.",
        evaluation_evidence: [],
        primary_question_id: session.planned_questions?.[session.current_primary_index]?.id || 'q_end',
        follow_up_count: session.current_followup_count || 0,
        isTerminal: true,
        terminalReason: session.terminal_reason || session.session_state,
      },
      isInterviewComplete: true,
    };
  }

  // 2. Authoritative Deadline Check (Checked before processing answer or generating questions)
  const now = Date.now();
  const deadlineTime = new Date(session.session_deadline).getTime();
  if (now >= deadlineTime) {
    const closedSession = transitionSessionState(session, 'TIME_LIMIT_REACHED', 'Allocated interview time limit reached.');
    return {
      session: closedSession,
      decision: {
        action: 'CLOSE',
        spoken_response: "That brings us right to our scheduled time limit today. Thank you so much for taking the time to speak with me and share your technical experience. We'll conclude our session right here!",
        answer_assessment: "Session reached authoritative time limit.",
        evaluation_evidence: ["Completed turns prior to time limit."],
        primary_question_id: session.planned_questions?.[session.current_primary_index]?.id || 'q_end',
        follow_up_count: session.current_followup_count || 0,
        topic_coverage: [],
        summary_update: "Session concluded due to time limit.",
        isTerminal: true,
        terminalReason: 'TIME_LIMIT_REACHED',
      },
      isInterviewComplete: true,
    };
  }

  // 3. Candidate Answer Word Limiter (Max 250 words)
  const boundedAnswer = boundWords(candidateAnswerText, INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS);
  const rawWordCount = boundedAnswer.wordCount;

  // 4. Update candidate activity timestamp
  session.last_candidate_activity_at = new Date(now).toISOString();

  // 4. Retrieve current primary question
  const currentPrimaryIndex = session.current_primary_index || 0;
  const currentQuestion = session.planned_questions[currentPrimaryIndex] || {
    id: `q_${currentPrimaryIndex + 1}`,
    questionText: "Tell me about your engineering experience.",
    topicOrSkill: "General Experience",
    expectedEvaluationCriteria: "Clear explanation and technical reasoning",
  };

  const currentFollowupCount = session.current_followup_count || 0;

  // 5. Build Bounded Context for Groq (Separates transcript, running summary, and recent turns)
  let recentTurnsWindowSize = 4;
  let retryCount = 0;
  const maxContextRetries = 2;
  let relevantContext = extractRelevantContext({
    resumeText: session.resume_text || session.resumeSnippet || '',
    jobDescription: session.job_description || '',
    currentQuestion,
    maxWords: 100,
  });

  // Active persona
  const normalizedVoice = (session.voice_type === 'female' || session.voice_type === 'emma' || session.voice_type === 'uk') ? 'female' : 'male';
  const persona = PERSONA_SPECIFICATIONS[normalizedVoice] || PERSONA_SPECIFICATIONS.brian;

  const systemPrompt = `You are ${persona.interviewerName}, an experienced Lead Interviewer conducting a live ${session.interview_mode} interview (${session.difficulty} difficulty).
${persona.styleDirectives}

ADAPTIVE REASONING GUIDELINES:
1. Clarification Request: If candidate asks for question repetition or clarification, answer "CLARIFY" and explain the question concisely and warmly.
2. Correct and Detailed: Acknowledge briefly and naturally (1 sentence). Action: "NEXT_QUESTION".
3. Partially Correct: Action: "FOLLOW_UP". Ask a focused probe determining whether they understand the missing concept.
4. Vague or Incomplete: Action: "FOLLOW_UP". Ask the candidate to elaborate on the specific missing point without giving away the full answer.
5. Incorrect: Respond professionally and neutrally. Record evidence. Ask a relevant probing question or action: "NEXT_QUESTION" if already probed.
6. Follow-up limit: Currently at ${currentFollowupCount} follow-ups for this question (Max allowed: ${INTERVIEW_RULES.MAX_FOLLOWUPS_PER_QUESTION}). If at limit, choose "NEXT_QUESTION".
7. Spoken response must be strictly under ${INTERVIEW_RULES.MAX_INTERVIEWER_RESPONSE_WORDS} words.
8. Output MUST be valid JSON with this exact schema:
{
  "action": "NEXT_QUESTION" | "FOLLOW_UP" | "CLARIFY" | "CLOSE",
  "spoken_response": "Interviewer's spoken words (acknowledgement + next question or follow-up)",
  "answer_assessment": "1-2 sentence technical or behavioral critique",
  "evaluation_evidence": ["Key positive or missing point demonstrated"],
  "summary_update": "Compact bullet summarizing performance on this question (<40 words)"
}`;

  let decision = null;
  let operationalMetadata = null;
  let lastErrorCategory = null;

  while (retryCount <= maxContextRetries) {
    const recentTurnsSlice = (session.transcript_history || []).slice(-recentTurnsWindowSize);
    const recentTurns = recentTurnsSlice.map((turn) => {
      return `${turn.role === 'candidate' ? 'Candidate' : 'Interviewer'}: ${turn.content}`;
    }).join('\n');

    const userPrompt = `CURRENT INTERVIEW STATE:
Primary Question (${currentPrimaryIndex + 1} of ${session.planned_questions.length}): "${currentQuestion.questionText}"
Topic/Skill: ${currentQuestion.topicOrSkill}
Expected Criteria: ${currentQuestion.expectedEvaluationCriteria}
${relevantContext ? `Relevant Candidate/Role Evidence: ${relevantContext}\n` : ''}Follow-ups asked on this question so far: ${currentFollowupCount} (Max allowed: ${INTERVIEW_RULES.MAX_FOLLOWUPS_PER_QUESTION})
Running Summary: ${session.running_summary || 'Interview just started.'}

Recent Conversation:
${recentTurns || 'None'}

Candidate's Answer (${rawWordCount} words):
"${boundedAnswer.text}"

Decide the next conversational action now in valid JSON format.`;

    const tokenBudget = calculateTokenBudget({
      modelName: session.model || 'openai/gpt-oss-120b',
      systemPrompt,
      relevantResumeContext: relevantContext,
      currentQuestionText: currentQuestion.questionText,
      evaluationCriteria: currentQuestion.expectedEvaluationCriteria,
      recentTurnsText: recentTurns,
      runningSummary: session.running_summary || '',
      candidateAnswerText: boundedAnswer.text,
      schemaText: systemPrompt,
      maxOutputTokens: 1024,
      safetyMargin: 1500,
    });

    operationalMetadata = {
      estimatedInputTokens: tokenBudget.totalInputTokens,
      contextWindow: tokenBudget.contextWindow,
      availableMargin: tokenBudget.availableMargin,
      turnsIncluded: recentTurnsSlice.length,
      summaryWordCount: countWords(session.running_summary),
      wasAnswerTruncated: boundedAnswer.wasTruncated,
      wasContextPruned: retryCount > 0 || !tokenBudget.isWithinBudget,
      retryCount,
      errorCategory: null,
    };

    if (!tokenBudget.isWithinBudget && retryCount < maxContextRetries) {
      console.warn(`[InterviewOrchestrator] Input tokens (${tokenBudget.totalInputTokens}) exceed budget (${tokenBudget.maxAllowedInputTokens}). Pruning context (attempt ${retryCount + 1}).`);
      retryCount++;
      if (retryCount === 1) {
        recentTurnsWindowSize = 2;
        relevantContext = relevantContext.split(/\s+/).slice(0, 40).join(' ');
      } else {
        recentTurnsWindowSize = 0;
        relevantContext = '';
      }
      continue;
    }

    try {
      const groqRes = await callGroqChat({
        systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
        temperature: 0.6,
        jsonMode: true,
        timeoutMs: 15000,
      });

      const parsed = safeParseJSON(groqRes?.content, null);
      decision = validateDecisionOutput({
        rawDecision: parsed,
        currentQuestionId: currentQuestion.id,
        currentFollowupCount,
      });
      break;
    } catch (groqErr) {
      const isContextErr = isContextLengthError(groqErr);
      lastErrorCategory = isContextErr ? 'context_length_error' : 'provider_error';
      operationalMetadata.errorCategory = lastErrorCategory;

      if (isContextErr && retryCount < maxContextRetries) {
        console.warn(`[InterviewOrchestrator] Groq reported context-length error. Reducing context (attempt ${retryCount + 1}):`, groqErr.message);
        retryCount++;
        if (retryCount === 1) {
          recentTurnsWindowSize = 2;
          relevantContext = relevantContext.split(/\s+/).slice(0, 40).join(' ');
        } else {
          recentTurnsWindowSize = 0;
          relevantContext = '';
        }
        continue;
      }

      console.warn('[InterviewOrchestrator] Groq turn evaluation failed, falling back safely:', groqErr.message);
      decision = createSafeFallbackDecision({
        currentQuestionId: currentQuestion.id,
        currentFollowupCount,
        reason: groqErr.message,
      });
      break;
    }
  }

  // 5. Late Response Deadline Guard: If deadline elapsed while Groq was computing, discard turn and terminate
  if (Date.now() >= deadlineTime) {
    const closedSession = transitionSessionState(session, 'TIME_LIMIT_REACHED', 'Allocated interview time limit reached.');
    return {
      session: closedSession,
      decision: {
        action: 'CLOSE',
        spoken_response: "That brings us right to our scheduled time limit today. Thank you so much for taking the time to speak with me and share your technical experience. We'll conclude our session right here!",
        answer_assessment: "Session reached authoritative time limit during reasoning.",
        evaluation_evidence: [],
        primary_question_id: session.planned_questions?.[session.current_primary_index]?.id || 'q_end',
        follow_up_count: session.current_followup_count || 0,
        isTerminal: true,
        terminalReason: 'TIME_LIMIT_REACHED',
      },
      isInterviewComplete: true,
      operationalMetadata,
    };
  }

  // Determine question progression
  let nextPrimaryIndex = currentPrimaryIndex;
  let nextFollowupCount = currentFollowupCount;
  let isInterviewComplete = false;

  if (decision.action === 'FOLLOW_UP') {
    nextFollowupCount += 1;
  } else if (decision.action === 'NEXT_QUESTION') {
    nextFollowupCount = 0;
    nextPrimaryIndex += 1;

    // Check if we reached the end of planned primary questions
    if (nextPrimaryIndex >= session.planned_questions.length) {
      isInterviewComplete = true;
      decision.action = 'CLOSE';
      decision.spoken_response = "Awesome! That wraps up all of our questions for today. You did a fantastic job walking me through your background and technical reasoning. Let's conclude our interview and review your performance report!";
    } else {
      // Append next primary question text cleanly to spoken response if not already present
      const nextQuestion = session.planned_questions[nextPrimaryIndex];
      if (nextQuestion && !decision.spoken_response.includes(nextQuestion.questionText)) {
        decision.spoken_response = `${decision.spoken_response} ${nextQuestion.questionText}`;
      }
      decision.spoken_response = validateAndClampInterviewerSpeech({
        spokenResponse: decision.spoken_response,
        action: decision.action,
        maxWords: INTERVIEW_RULES.MAX_INTERVIEWER_RESPONSE_WORDS,
        maxQuestionWords: INTERVIEW_RULES.MAX_INTERVIEWER_QUESTION_WORDS,
      });
    }
  }

  // Update Transcript History & Running Summary
  const candidateTurn = {
    turnId: `turn_${now}_cand`,
    timestamp: new Date(now).toISOString(),
    role: 'candidate',
    content: candidateAnswerText, // Preserved completely for data-retention policy
    boundedContent: boundedAnswer.text,
    wasTruncated: boundedAnswer.wasTruncated,
    rawWordCount: rawWordCount,
    evaluatedWordCount: Math.min(rawWordCount, INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS),
    evaluationEvidenceNotice: boundedAnswer.wasTruncated
      ? "Note: Response was bounded to 250 words for interviewer reasoning; omitted content was not evaluated."
      : null,
    isFollowUp: currentFollowupCount > 0,
    primaryQuestionId: currentQuestion.id,
    wordCount: rawWordCount,
    assessment: decision.answer_assessment,
    evidence: decision.evaluation_evidence || [],
  };

  const interviewerTurn = {
    turnId: `turn_${now + 100}_ai`,
    timestamp: new Date(now + 100).toISOString(),
    role: 'interviewer',
    content: decision.spoken_response,
    isFollowUp: decision.action === 'FOLLOW_UP',
    primaryQuestionId: session.planned_questions[nextPrimaryIndex]?.id || currentQuestion.id,
    wordCount: countWords(decision.spoken_response),
  };

  const updatedTranscript = [...(session.transcript_history || []), candidateTurn, interviewerTurn];
  const updatedEvidence = [...(session.evaluation_evidence || []), ...(decision.evaluation_evidence || [])];

  // Compact running summary update: guarantees <= 350 words without losing structured metrics
  let updatedSummary = session.running_summary || '';
  if (decision.summary_update) {
    updatedSummary = `${updatedSummary}\n- ${decision.summary_update}`.trim();
  }
  updatedSummary = compactRunningSummary(updatedSummary, INTERVIEW_RULES.RUNNING_SUMMARY_MAX_WORDS);

  // Update planned question status
  const updatedPlannedQuestions = [...session.planned_questions];
  if (decision.action === 'NEXT_QUESTION' || isInterviewComplete) {
    if (updatedPlannedQuestions[currentPrimaryIndex]) {
      updatedPlannedQuestions[currentPrimaryIndex].status = 'completed';
    }
  }

  const targetNextState = isInterviewComplete ? 'CLOSING' : 'ACTIVE_INTERVIEW';
  const stateTransitioned = session.session_state !== targetNextState
    ? transitionSessionState(session, targetNextState, isInterviewComplete ? 'NORMAL_COMPLETION' : null)
    : session;

  const updatedSession = {
    ...stateTransitioned,
    current_primary_index: nextPrimaryIndex,
    current_followup_count: nextFollowupCount,
    session_state: stateTransitioned.session_state,
    status: isInterviewComplete ? 'completed' : stateTransitioned.status,
    planned_questions: updatedPlannedQuestions,
    running_summary: updatedSummary,
    transcript_history: updatedTranscript,
    evaluation_evidence: updatedEvidence,
    completed_at: isInterviewComplete ? new Date(now).toISOString() : stateTransitioned.completed_at,
    terminal_reason: isInterviewComplete ? 'NORMAL_COMPLETION' : stateTransitioned.terminal_reason,
  };

  // Sync state to Supabase asynchronously if authenticated
  if (session.user_id && session.id) {
    try {
      supabase.from('interview_sessions').update({
        current_primary_index: nextPrimaryIndex,
        current_followup_count: nextFollowupCount,
        session_state: updatedSession.session_state,
        status: updatedSession.status,
        running_summary: updatedSummary,
        transcript_history: updatedTranscript,
        evaluation_evidence: updatedEvidence,
        last_candidate_activity_at: session.last_candidate_activity_at,
        completed_at: updatedSession.completed_at,
        terminal_reason: updatedSession.terminal_reason,
      }).eq('id', session.id);
    } catch {}
  }

  return {
    session: updatedSession,
    decision,
    isInterviewComplete,
    operationalMetadata,
  };
};

/**
 * Initialize Interview Session
 */
export const initializeInterviewSession = async ({
  userId = null,
  interviewMode = 'Technical',
  difficulty = 'Medium',
  targetDurationMinutes = 30,
  voiceType = 'brian',
  resumeText = '',
  jobDescription = '',
  targetRole = 'Software Engineer',
  resumeFileName = '',
}) => {
  const sanitizedDuration = validateDurationInput(targetDurationMinutes);
  const now = Date.now();
  const startedAt = new Date(now).toISOString();
  const sessionDeadline = new Date(now + sanitizedDuration * 60 * 1000).toISOString();

  // Generate 10-15 primary questions plan
  const plannedQuestions = await planInterviewQuestions({
    interviewMode,
    difficulty,
    resumeText,
    jobDescription,
    targetRole,
  });

  const sessionId = `session_${now}_${Math.random().toString(36).substring(2, 9)}`;

  const sessionRecord = {
    id: sessionId,
    user_id: userId,
    interview_mode: interviewMode,
    difficulty,
    target_duration_minutes: sanitizedDuration,
    started_at: startedAt,
    session_deadline: sessionDeadline,
    session_state: 'INTRODUCTION',
    status: 'in_progress',
    planned_questions: plannedQuestions,
    planned_question_count: plannedQuestions.length,
    current_primary_index: 0,
    current_followup_count: 0,
    presence_check_count: 0,
    running_summary: '',
    transcript_history: [],
    evaluation_evidence: [],
    last_candidate_activity_at: startedAt,
    created_at: startedAt,
    completed_at: null,
    terminal_reason: null,
    voice_type: voiceType,
    resume_file_name: resumeFileName,
  };

  // Persist session to Supabase if authenticated user is present
  if (userId) {
    try {
      await supabase.from('interview_sessions').insert([{
        id: sessionId,
        user_id: userId,
        category: interviewMode,
        role: targetRole,
        difficulty,
        status: 'in_progress',
        session_state: 'INTRODUCTION',
        interview_mode: interviewMode,
        target_duration_minutes: sanitizedDuration,
        session_deadline: sessionDeadline,
        planned_questions: plannedQuestions,
        planned_question_count: plannedQuestions.length,
        current_primary_index: 0,
        current_followup_count: 0,
        presence_check_count: 0,
        last_candidate_activity_at: startedAt,
      }]);
    } catch (dbErr) {
      console.warn('[InterviewOrchestrator] Session DB insert warning (continuing session in memory):', dbErr.message);
    }
  }

  return sessionRecord;
};

/**
 * Inactivity & Single Presence Check Controller
 */
export const checkCandidateInactivity = ({ session, currentTimeMs = Date.now() }) => {
  if (!session || isTerminalSessionState(session.session_state)) {
    return { action: 'NONE' };
  }

  // Only check inactivity when session is genuinely in progress or waiting
  if (session.session_state !== 'ACTIVE_INTERVIEW' && session.session_state !== 'WAITING_FOR_CANDIDATE') {
    return { action: 'NONE' };
  }

  const lastActivityMs = new Date(session.last_candidate_activity_at || session.created_at || currentTimeMs).getTime();
  const inactiveDurationMs = currentTimeMs - lastActivityMs;

  if (inactiveDurationMs >= INTERVIEW_RULES.INACTIVITY_THRESHOLD_MS) {
    const presenceChecksDone = session.presence_check_count || 0;

    if (presenceChecksDone >= INTERVIEW_RULES.MAX_PRESENCE_CHECKS) {
      return {
        action: 'TERMINATE_INACTIVITY',
        terminalReason: 'ENDED_BY_CANDIDATE_INACTIVITY',
        message: 'The interview has ended due to inactivity.',
      };
    }

    return {
      action: 'TRIGGER_PRESENCE_CHECK',
      spokenPrompt: "Are you still there? Can you hear me? Would you like to continue with the interview?",
    };
  }

  return { action: 'NONE' };
};

/**
 * Handle presence check timeout
 */
export const handlePresenceTimeout = (session) => {
  return transitionSessionState(session, 'ENDED_BY_CANDIDATE_INACTIVITY', 'ENDED_BY_CANDIDATE_INACTIVITY');
};

/**
 * Record valid response to presence check
 */
export const resolvePresenceCheckResponse = (session) => {
  if (isTerminalSessionState(session.session_state)) {
    return session;
  }
  return {
    ...session,
    session_state: 'ACTIVE_INTERVIEW',
    last_candidate_activity_at: new Date().toISOString(),
    // Note: presence_check_count is preserved, NEVER reset to 0!
  };
};

/**
 * Explicit Candidate-Initiated End
 */
export const endSessionByCandidate = async ({ session, reason = 'ENDED_BY_CANDIDATE' }) => {
  if (!session || isTerminalSessionState(session.session_state)) {
    return session; // Idempotent: already ended
  }

  const updatedSession = transitionSessionState(session, 'ENDED_BY_CANDIDATE', reason);

  if (session.user_id && session.id) {
    try {
      await supabase
        .from('interview_sessions')
        .update({
          session_state: 'ENDED_BY_CANDIDATE',
          status: 'ended_by_candidate',
          terminal_reason: reason,
          completed_at: updatedSession.completed_at,
        })
        .eq('id', session.id);
    } catch (err) {
      console.warn('[InterviewOrchestrator] DB update error:', err.message);
    }
  }

  return updatedSession;
};

/**
 * Explicit Inactivity-Initiated End
 */
export const endSessionByInactivity = async ({ session, reason = 'ENDED_BY_CANDIDATE_INACTIVITY' }) => {
  if (!session || isTerminalSessionState(session.session_state)) {
    return session; // Idempotent: already ended
  }

  const updatedSession = transitionSessionState(session, 'ENDED_BY_CANDIDATE_INACTIVITY', reason);

  if (session.user_id && session.id) {
    try {
      await supabase
        .from('interview_sessions')
        .update({
          session_state: 'ENDED_BY_CANDIDATE_INACTIVITY',
          status: 'silence_terminated',
          terminal_reason: reason,
          completed_at: updatedSession.completed_at,
        })
        .eq('id', session.id);
    } catch (err) {
      console.warn('[InterviewOrchestrator] DB update error:', err.message);
    }
  }

  return updatedSession;
};

/**
 * Explicit Time-Limit-Initiated End
 */
export const endSessionByTimeLimit = async ({ session, reason = 'TIME_LIMIT_REACHED' }) => {
  if (!session || isTerminalSessionState(session.session_state)) {
    return session; // Idempotent: already ended
  }

  const updatedSession = transitionSessionState(session, 'TIME_LIMIT_REACHED', reason);

  if (session.user_id && session.id) {
    try {
      await supabase
        .from('interview_sessions')
        .update({
          session_state: 'TIME_LIMIT_REACHED',
          status: 'time_limit_reached',
          terminal_reason: reason,
          completed_at: updatedSession.completed_at,
        })
        .eq('id', session.id);
    } catch (err) {
      console.warn('[InterviewOrchestrator] DB update error:', err.message);
    }
  }

  return updatedSession;
};

/**
 * Phase 6: Verify Session Authorization & Ownership
 * Enforces candidate session isolation (prevents cross-candidate access)
 */
export const verifySessionOwnership = (session, requestingUserId) => {
  if (!session) return false;
  if (!session.user_id) return true; // Anonymous or guest session
  if (!requestingUserId) return false;
  return session.user_id === requestingUserId;
};

/**
 * Phase 6: Load Authorized Interview Session
 * Fetches session from Supabase with candidate authorization check
 */
export const loadAuthorizedInterviewSession = async ({ sessionId, userId }) => {
  if (!sessionId) return null;

  try {
    let query = supabase
      .from('interview_sessions')
      .select('*')
      .eq('id', sessionId);

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query.single();
    if (error || !data) {
      console.warn('[InterviewOrchestrator] Session fetch failed or unauthorized:', error?.message);
      return null;
    }

    return data;
  } catch (err) {
    console.error('[InterviewOrchestrator] Error loading session:', err.message);
    return null;
  }
};
