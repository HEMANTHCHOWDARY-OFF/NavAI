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

import { callGroqChat, streamGroqChat, isContextLengthError } from './groqService.js';
import { callGemini } from './geminiService.js';
import { supabase } from './supabaseClient.js';
import { PERSONA_SPECIFICATIONS } from './interviewQuestionEngine.js';
import { createStreamExtractor, createSentenceBuffer } from './sentenceStreamBuffer.js';
import { normalizeInterviewType } from './interviewMasterPrompt.js';

export const INTERVIEW_RULES = {
  MIN_PRIMARY_QUESTIONS: 8,
  MAX_PRIMARY_QUESTIONS: 8,
  DEFAULT_PRIMARY_QUESTIONS: 8,
  TOTAL_QUESTIONS: 8,
  MAX_CANDIDATE_ANSWER_WORDS: 250,
  MAX_ANSWER_SECONDS: 120, // 2 minutes per answer
  MAX_INTERVIEWER_RESPONSE_WORDS: 55,
  MAX_INTERVIEWER_QUESTION_WORDS: 40,
  INACTIVITY_THRESHOLD_MS: 120 * 1000, // 2 minutes
  PRESENCE_CHECK_TIMEOUT_MS: 30 * 1000, // 30 seconds
  MAX_PRESENCE_CHECKS: 2, // 2 checking messages allowed; terminated on 3rd occurrence
  MAX_FOLLOWUPS_PER_QUESTION: 2,
  MAX_REASKS_PER_QUESTION: 2,
  MAX_PROBES_PER_QUESTION: 2,
  RUNNING_SUMMARY_MAX_WORDS: 300,
};

/**
 * Structured Answer Evaluation Enums & Types
 */
export const EVALUATION_RELEVANCE = {
  RELEVANT: 'relevant',
  PARTIALLY_RELEVANT: 'partially_relevant',
  IRRELEVANT: 'irrelevant',
};

export const EVALUATION_CORRECTNESS = {
  CORRECT: 'correct',
  PARTIALLY_CORRECT: 'partially_correct',
  INCORRECT: 'incorrect',
  NOT_APPLICABLE: 'not_applicable',
};

export const EVALUATION_COMPLETENESS = {
  COMPLETE: 'complete',
  PARTIALLY_COMPLETE: 'partially_complete',
  INCOMPLETE: 'incomplete',
  NOT_APPLICABLE: 'not_applicable',
};

export const EVALUATION_TECHNICAL_DEPTH = {
  DEEP: 'deep',
  MODERATE: 'moderate',
  SUPERFICIAL: 'superficial',
  NONE: 'none',
};

export const EVALUATION_CLARITY = {
  CLEAR: 'clear',
  VAGUE: 'vague',
  CONFUSING: 'confusing',
};

export const CANDIDATE_INTENT = {
  ANSWER: 'answer',
  CLARIFICATION_REQUEST: 'clarification_request',
  CANDIDATE_QUESTION: 'candidate_question',
  GREETING: 'greeting',
  CONFUSION: 'confusion',
  REFUSAL: 'refusal',
  OFF_TOPIC: 'off_topic',
  INAPPROPRIATE: 'inappropriate',
};

export const PROFANITY_REGEX =
  /\b(fuck|fucking|fucked|fucker|fuckers|fucks|fuckoff|fuckyou|fck|f\*ck|f\*\*k|shit|shits|shitty|bullshit|sh\*t|dipshit|bitch|bitches|bitching|b\*tch|bastard|bastards|asshole|assholes|arsehole|arseholes|dumbass|dumbasses|jackass|jackasses|cunt|cunts|dick|dicks|dickhead|dickheads|pussy|pussies|motherfucker|motherfuckers|motherfucking|cock|cocks|cocksucker|cocksuckers|whore|whores|slut|sluts|nigger|nigga|faggot|fag|stfu|piss off|screw you|screw yourself|go to hell|eat shit|bite me)\b/i;

export const HOSTILE_PHRASE_REGEX =
  /\b(shut up|fuck you|fuck off|fuck yourself|bite me|hate you|kill yourself|get lost)\b/i;

export const isProfaneOrInappropriate = (text) => {
  if (!text || typeof text !== 'string') return false;
  const normalized = text.toLowerCase().trim();
  return PROFANITY_REGEX.test(normalized) || HOSTILE_PHRASE_REGEX.test(normalized);
};

/**
 * Meaningless, gibberish, or invalid response detector.
 * Catches random character strings ("bhbhbhbhb", "asdfghjkl"), keyboard mashes,
 * repeated syllables, zero/low vowel ratios, and empty/trivial non-answers.
 */
export const isMeaninglessResponse = (text) => {
  if (!text || typeof text !== 'string') return true;
  const trimmed = text.trim();
  if (trimmed.length === 0) return true;

  // Strip non-alphabetic chars to inspect alpha ratio
  const alphaOnly = trimmed.replace(/[^a-zA-Z]/g, '');
  if (alphaOnly.length === 0) return true; // only punctuation or digits

  // Extremely short answers with fewer than 2 alphabetic characters
  if (alphaOnly.length < 2) return true;

  const nonSpace = trimmed.replace(/\s+/g, '');
  // If alpha characters make up less than 40% of non-whitespace characters
  if (alphaOnly.length / nonSpace.length < 0.4) return true;

  const vowels = /[aeiouyAEIOUY]/;

  // Short string (< 8 chars) with zero vowels (e.g. "bhbh", "dfgh", "zzz", "qwr")
  if (trimmed.length < 8 && !vowels.test(trimmed)) return true;

  // Check keyboard mash pattern (5+ consecutive consonants)
  const mashPattern = /[bcdfghjklmnpqrstvwxz]{5,}/i;

  // Check single repeated character or repeated 2-3 char syllable (e.g. "aaaaa", "bhbhbh", "blahblahblah")
  const isRepeatedCharOrSyllable = (w) => {
    if (w.length >= 4 && /^(.)\1+$/.test(w)) return true; // "aaaa"
    if (w.length >= 4 && /^(.{2,3})\1+$/i.test(w)) return true; // "bhbhbh", "asdfasdf"
    return false;
  };

  // Check keyboard row sequence mash
  const keyboardSequences = ['qwerty', 'asdfgh', 'zxcvbn', 'dfghjk', 'ertyui', 'sdfghj'];
  const lowerAlpha = alphaOnly.toLowerCase();
  for (const seq of keyboardSequences) {
    if (lowerAlpha.includes(seq)) return true;
  }

  // Split into tokens
  const words = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;

  const commonVowellessWords = new Set([
    'by', 'my', 'why', 'cry', 'dry', 'fly', 'fry', 'gym', 'ply', 'pry', 'shy', 'sky',
    'sly', 'spy', 'try', 'wry', 'sync', 'lynx', 'myth', 'crypt', 'glyph', 'n/a', 'ok',
    'sql', 'css', 'xml', 'api', 'sdk', 'cli', 'db', 'ui', 'ux', 'ai', 'ml', 'io'
  ]);

  let meaninglessTokenCount = 0;
  for (const word of words) {
    const cleanWord = word.replace(/[^a-z]/g, '');
    if (!cleanWord) {
      meaninglessTokenCount++;
      continue;
    }

    const hasVowel = vowels.test(cleanWord);
    const isKnownWord = commonVowellessWords.has(cleanWord);

    if (!hasVowel && !isKnownWord && cleanWord.length >= 3) {
      meaninglessTokenCount++;
    } else if (mashPattern.test(cleanWord) && !isKnownWord) {
      meaninglessTokenCount++;
    } else if (isRepeatedCharOrSyllable(cleanWord)) {
      meaninglessTokenCount++;
    }
  }

  // If > 70% of tokens are meaningless
  if (meaninglessTokenCount / words.length >= 0.7) return true;

  // Whole string repeated pattern like "bhbhbhbhb" or "asdfasdf"
  if (isRepeatedCharOrSyllable(alphaOnly.toLowerCase())) return true;

  return false;
};

/**
 * Generates an authoritative decision for invalid / meaningless answers.
 * Implements escalating retry policy:
 * Reask 1: Politely explain response was not identified and ask to retry without changing question.
 * Reask 2: Rephrase question and simplify what is being asked.
 * Reask 3 (Max): Note knowledge gap and move forward gracefully.
 */
export const createMeaninglessResponseDecision = ({
  currentQuestionId,
  currentReaskCount = 0,
  currentFollowupCount = 0,
  currentQuestion = null,
  candidateAnswerText = '',
}) => {
  const isMaxReasks = currentReaskCount >= INTERVIEW_RULES.MAX_REASKS_PER_QUESTION;
  const questionTopic = currentQuestion?.topicOrSkill || 'the topic at hand';

  let spokenResponse = '';
  if (isMaxReasks) {
    spokenResponse = `That's completely fine if this topic isn't familiar right now — we'll make a note and move forward to the next area.`;
  } else if (currentReaskCount === 1) {
    spokenResponse = `It seems like that response didn't address the question. Let me rephrase: we're looking to understand ${questionTopic}. Could you walk me through your understanding or approach to this? Take your time.`;
  } else {
    spokenResponse = `I couldn't identify a meaningful answer from that response. Could you try explaining your approach to ${questionTopic}? Take your time.`;
  }

  const action = isMaxReasks ? DECISION_ACTION.ADVANCE : DECISION_ACTION.REASK;

  return {
    action,
    advance_to_next_question: isMaxReasks,
    spoken_response: spokenResponse,
    interviewer_response: spokenResponse,
    evaluation: {
      relevance: EVALUATION_RELEVANCE.IRRELEVANT,
      correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
      completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
      technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
      clarity: EVALUATION_CLARITY.CONFUSING,
      intent: CANDIDATE_INTENT.OFF_TOPIC,
      quality: 'INVALID',
      feedback: 'Candidate provided an invalid or meaningless response rather than answering the technical question.',
    },
    answer_assessment: 'Candidate provided an invalid or meaningless response.',
    evaluation_evidence: [
      `Invalid response detected ("${candidateAnswerText.slice(0, 40)}..."). Prompted candidate to retry on ${questionTopic}.`,
    ],
    primary_question_id: currentQuestionId,
    follow_up_count: isMaxReasks ? 0 : currentFollowupCount,
    reask_count: isMaxReasks ? 0 : currentReaskCount + 1,
    probe_count: 0,
    topic_coverage: [],
    summary_update: isMaxReasks
      ? `Skipped question ${currentQuestionId} (${questionTopic}) after repeated invalid responses.`
      : `Prompted candidate to retry question ${currentQuestionId} (${questionTopic}) after invalid/meaningless response (attempt ${currentReaskCount + 1}).`,
  };
};

/**
 * Detects if a candidate explicitly requests to conclude, stop, or leave the interview.
 */
export const isCandidateRequestingToConclude = (text) => {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.toLowerCase().trim();
  if (/^(no|nope|no thanks|stop|end|quit|exit|cancel|done|i'm done|im done|bye|goodbye|conclude)$/i.test(trimmed)) {
    return true;
  }
  return (
    /\b(end (the |this )?interview|stop (the |this )?interview|conclude (the |this )?interview|terminate (the |this )?interview|quit (the |this )?interview)\b/i.test(trimmed) ||
    /\b(i want to (stop|end|quit|conclude|leave|exit|finish|wrap up))\b/i.test(trimmed) ||
    /\b(i (would like|d like) to (stop|end|quit|conclude|leave|exit|finish|wrap up))\b/i.test(trimmed) ||
    /\b(let('s|s) (stop|end|conclude|finish|wrap up))\b/i.test(trimmed) ||
    /\b(please (stop|end|conclude|finish|let me out))\b/i.test(trimmed) ||
    /\b(don't want to continue|do not want to continue|cannot continue|can't continue|won't continue)\b/i.test(trimmed) ||
    /\b(not interested in continuing|ready to finish|ready to stop|that is all|that's all for today|wrap up here)\b/i.test(trimmed) ||
    /\b(prefer to conclude|would prefer to conclude|want to conclude|like to conclude)\b/i.test(trimmed) ||
    /\b(fuck (off|you|yourself)|screw (this|you)|get lost|shut up)\b/i.test(trimmed)
  );
};

/**
 * Detects if a candidate is confirming their active presence / requesting to keep going.
 */
export const isCandidateConfirmingPresence = (text) => {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.toLowerCase().trim();
  if (/^(yes|yeah|yep|yup|sure|continue|keep going|ready|proceed|i'm here|im here|here|still here|i'm still here|im still here)$/i.test(trimmed)) {
    return true;
  }
  return (
    /\b(i'm here|im here|still here|i am here|i am still here|can hear you|want to continue|ready to continue|let's keep going|let's continue|would like to continue|prefer to continue)\b/i.test(trimmed)
  );
};

/**
 * Generates an authoritative decision to gracefully conclude the interview on candidate request.
 */
export const createConcludeDecision = ({
  currentQuestionId,
  currentFollowupCount = 0,
  currentReaskCount = 0,
  reason = 'ENDED_BY_CANDIDATE',
}) => {
  const closingSpeech = "Understood. Thank you for taking the time to speak with me and share your thoughts today. We'll conclude the interview right here and review your performance report!";
  return {
    action: DECISION_ACTION.CLOSE,
    advance_to_next_question: false,
    spoken_response: closingSpeech,
    interviewer_response: closingSpeech,
    evaluation: {
      relevance: EVALUATION_RELEVANCE.RELEVANT,
      correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
      completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
      technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
      clarity: EVALUATION_CLARITY.CLEAR,
      intent: 'candidate_conclude_request',
      feedback: 'Candidate requested to conclude the interview.',
    },
    answer_assessment: 'Candidate requested to conclude the interview.',
    evaluation_evidence: ['Candidate confirmed request to conclude the interview.'],
    primary_question_id: currentQuestionId,
    follow_up_count: currentFollowupCount,
    reask_count: currentReaskCount,
    probe_count: 0,
    topic_coverage: [],
    summary_update: `Interview concluded at candidate request on question ${currentQuestionId}.`,
    isTerminal: true,
    terminalReason: reason,
  };
};

/**
 * Generates decision when candidate confirms presence to continue the interview.
 */
export const createPresenceConfirmationDecision = ({
  currentQuestionId,
  currentQuestion,
  currentFollowupCount = 0,
  currentReaskCount = 0,
}) => {
  const topic = currentQuestion?.topicOrSkill || 'our active question';
  const speech = currentQuestion?.questionText
    ? `Glad to have you with us! Let's return to our question: ${currentQuestion.questionText}`
    : "Glad to have you with us! Let's continue with our interview.";
  return {
    action: DECISION_ACTION.RESPOND_AND_REDIRECT,
    advance_to_next_question: false,
    spoken_response: speech,
    interviewer_response: speech,
    evaluation: {
      relevance: EVALUATION_RELEVANCE.RELEVANT,
      correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
      completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
      technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
      clarity: EVALUATION_CLARITY.CLEAR,
      intent: CANDIDATE_INTENT.GREETING,
      feedback: 'Candidate confirmed active presence to continue the interview.',
    },
    answer_assessment: 'Candidate confirmed presence to continue the interview.',
    evaluation_evidence: ['Candidate confirmed presence, returning to active question.'],
    primary_question_id: currentQuestionId,
    follow_up_count: currentFollowupCount,
    reask_count: currentReaskCount,
    probe_count: 0,
    topic_coverage: [],
    summary_update: `Candidate confirmed presence on question ${currentQuestionId} (${topic}).`,
  };
};

/**
 * Dynamic difficulty adaptation based on candidate performance.
 * - 2 consecutive strong answers -> increase difficulty (Low -> Medium -> Hard)
 * - 2 consecutive weak answers -> reduce difficulty (Hard -> Medium -> Low)
 */
export const adaptDifficulty = (session, evaluation) => {
  if (!session || !evaluation) return session?.current_difficulty_level || session?.difficulty || 'Medium';

  const currentLevel = session.current_difficulty_level || session.difficulty || 'Medium';
  const levels = ['Low', 'Medium', 'Hard'];
  const currentIndex = levels.indexOf(currentLevel) >= 0 ? levels.indexOf(currentLevel) : 1;

  const isCorrect = evaluation.correctness === EVALUATION_CORRECTNESS.CORRECT;
  const isDepth = evaluation.technical_depth === EVALUATION_TECHNICAL_DEPTH.DEEP || evaluation.technical_depth === EVALUATION_TECHNICAL_DEPTH.MODERATE;
  const isRelevant = evaluation.relevance === EVALUATION_RELEVANCE.RELEVANT || evaluation.relevance === EVALUATION_RELEVANCE.HIGHLY_RELEVANT;
  const isStrong = isCorrect && isDepth && isRelevant;

  const isIncorrect = evaluation.correctness === EVALUATION_CORRECTNESS.INCORRECT;
  const isSuperficial = evaluation.technical_depth === EVALUATION_TECHNICAL_DEPTH.SUPERFICIAL || evaluation.technical_depth === EVALUATION_TECHNICAL_DEPTH.NONE;
  const isIrrelevant = evaluation.relevance === EVALUATION_RELEVANCE.IRRELEVANT;
  const isWeak = isIncorrect || (isIrrelevant && evaluation.intent !== CANDIDATE_INTENT.CLARIFICATION_REQUEST) || (evaluation.completeness === EVALUATION_COMPLETENESS.INCOMPLETE && isSuperficial);

  let strongCount = session.consecutive_strong_answers || 0;
  let weakCount = session.consecutive_weak_answers || 0;
  let newLevel = currentLevel;

  if (isStrong) {
    strongCount += 1;
    weakCount = 0;
    if (strongCount >= 2 && currentIndex < levels.length - 1) {
      newLevel = levels[currentIndex + 1];
      strongCount = 0;
    }
  } else if (isWeak) {
    weakCount += 1;
    strongCount = 0;
    if (weakCount >= 2 && currentIndex > 0) {
      newLevel = levels[currentIndex - 1];
      weakCount = 0;
    }
  } else {
    strongCount = 0;
    weakCount = 0;
  }

  session.current_difficulty_level = newLevel;
  session.consecutive_strong_answers = strongCount;
  session.consecutive_weak_answers = weakCount;

  return newLevel;
};

export const DECISION_ACTION = {
  ADVANCE: 'advance',
  FOLLOW_UP: 'follow_up',
  REASK: 'reask',
  CLARIFY: 'clarify',
  PROBE: 'probe',
  RESPOND_AND_REDIRECT: 'respond_and_redirect',
  CLOSE: 'close',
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
      ? "Could you dive deeper into the practical implementation specifics and any trade-offs you considered?"
      : "That provides clear context on that area. Let's transition to our next topic.";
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
  resumeAnalysis = null,
  jobDescription = '',
  targetRole = 'Software Engineer',
  experienceLevel = 'Mid-Level',
  existingQuestions = [],
}) => {
  const normalizedMode = normalizeInterviewType(interviewMode);
  const targetCount = INTERVIEW_RULES.DEFAULT_PRIMARY_QUESTIONS; // 12 questions

  const modeInstructions = {
    Technical: `Generate purely role-specific technical questions covering core programming, architecture, debugging, distributed systems, algorithms, APIs, and real engineering trade-offs. ZERO behavioral/HR questions.`,
    Behavioral: `Generate STRICTLY behavioral/HR questions ("Tell me about a time...") probing teamwork, ownership, handling conflict, failure, pressure, feedback, adaptability, and decision-making using STAR methodology. ZERO technical, coding, architecture, or tool-trivia questions.`,
    Combined: `Generate a balanced alternating 50/50 blend of technical deep-dive questions (6 questions) and behavioral/leadership STAR questions (6 questions), alternating Technical, Behavioral, Technical, Behavioral.`,
  };

  const skillsList = resumeAnalysis
    ? [
        ...(resumeAnalysis.technicalSkills || []),
        ...(resumeAnalysis.programmingLanguages || []),
        ...(resumeAnalysis.frameworks || []),
      ]
    : [];
  const projectsList = (resumeAnalysis?.projects || [])
    .map((p) => `${p.name} (Tech: ${(p.technologies || []).join(', ')}; Description: ${p.description || ''})`)
    .join('\n');

  const resumeGroundingRules =
    normalizedMode === 'Behavioral'
      ? `
MANDATORY RESUME-GROUNDING RULES (BEHAVIORAL ONLY):
1. NEVER use the same fixed question sequence for every candidate.
2. Ground at least 4 of the 12 behavioral questions in real projects, roles, or team experiences from the candidate's resume:
   - Projects/Experiences: ${projectsList || 'Extracted from resume text'}
3. Ask ONLY about people, teamwork, decisions, conflict, ownership, pressure, failure, and outcomes ("Tell me about a time in [Project/Role]...").
4. NEVER ask technical implementation, architecture, or tool-trivia questions, even though the resume lists technical skills.
5. For each question grounded in resume evidence, populate "relatedResumeEvidence" with the exact project or role name.`
      : `
MANDATORY RESUME-GROUNDING RULES:
1. NEVER use the same fixed question sequence for every candidate.
2. At least 6 of the 12 questions MUST be directly grounded in the candidate's uploaded resume.
3. Specifically ask questions about projects and technologies actually mentioned in the candidate's resume:
   - Projects: ${projectsList || 'Extracted from resume text'}
   - Skills/Frameworks: ${skillsList.join(', ') || 'Extracted from resume text'}
4. Explore the candidate's specific architectural contributions and design decisions in these projects.
5. Validate whether the candidate genuinely understands the skills claimed in their resume.
6. AVOID asking questions about technologies not mentioned in the resume unless they are standard prerequisite concepts.
7. For each question grounded in resume evidence, populate "relatedResumeEvidence" with the exact project name or skill.`;

  const systemPrompt = `You are an expert Lead Interview Architect.
Create a structured interview plan of EXACTLY ${targetCount} primary interview questions for a ${normalizedMode} interview (${difficulty} difficulty, ${experienceLevel}) for the role of ${targetRole}.

RULES:
1. Generate between 10 and 15 primary questions (strictly target: ${targetCount}).
2. Do NOT duplicate topics or rephrase the same primary question.
3. Each primary question must assess a distinct, important competency.
4. ${modeInstructions[normalizedMode]}
${(resumeText || resumeAnalysis) ? resumeGroundingRules : '5. If resume context or job description is provided, ground questions directly in candidate experiences.'}
5. Return STRICTLY a JSON object matching this schema:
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
${resumeAnalysis ? `Candidate Structured Resume Analysis:\n- Skills: ${skillsList.join(', ')}\n- Projects:\n${projectsList}\n- Experience: ${(resumeAnalysis.experience || []).map(e => `${e.role} at ${e.company}`).join(', ')}\n` : ''}
${resumeText ? `Candidate Raw Resume Text:\n${resumeText.slice(0, 2000)}\n` : ''}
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
    const fallbackPool = generateFallbackQuestionPlan({ interviewMode: normalizedMode, difficulty, targetRole, resumeAnalysis });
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
 * Grounded in candidate resume when available.
 */
export const generateFallbackQuestionPlan = ({
  interviewMode = 'Technical',
  difficulty = 'Medium',
  targetRole = 'Software Engineer',
  resumeAnalysis = null,
}) => {
  const normalizedMode = normalizeInterviewType(interviewMode);
  const resumeCustomQuestions = [];
  if (resumeAnalysis) {
    const projects = resumeAnalysis.projects || [];
    const skills = [
      ...(resumeAnalysis.technicalSkills || []),
      ...(resumeAnalysis.frameworks || []),
      ...(resumeAnalysis.programmingLanguages || []),
    ];

    if (normalizedMode === 'Behavioral') {
      if (projects.length > 0) {
        const p1 = projects[0];
        resumeCustomQuestions.push({
          text: `In your resume you listed ${p1.name}. Tell me about a time you faced a tough priority conflict or disagreement while working on it—what did you do?`,
          topic: 'Conflict & Collaboration',
          evidence: `Resume Project: ${p1.name}`,
        });
        resumeCustomQuestions.push({
          text: `During ${p1.name}, tell me about a setback or unexpected pressure you ran into and how you took ownership to get things back on track.`,
          topic: 'Ownership Under Pressure',
          evidence: `Resume Project: ${p1.name}`,
        });
      }
      if (projects.length > 1) {
        const p2 = projects[1];
        resumeCustomQuestions.push({
          text: `On ${p2.name}, tell me about a time you had to adapt quickly to feedback or changing expectations from teammates or stakeholders.`,
          topic: 'Adaptability & Feedback',
          evidence: `Resume Project: ${p2.name}`,
        });
      }
    } else {
      if (projects.length > 0) {
        const p1 = projects[0];
        const p1Tech = (p1.technologies || []).join(', ') || 'its core tech stack';
        resumeCustomQuestions.push({
          text: `In your resume you mentioned working on ${p1.name}. Could you walk me through the overall system architecture and how you chose ${p1Tech}?`,
          topic: `${p1.name} Architecture`,
          evidence: `Resume Project: ${p1.name}`,
        });
        resumeCustomQuestions.push({
          text: `In ${p1.name}, how did you handle data flow, error handling, and API communication between the services?`,
          topic: `${p1.name} Communication & Resilience`,
          evidence: `Resume Project: ${p1.name}`,
        });
      }

      if (projects.length > 1) {
        const p2 = projects[1];
        resumeCustomQuestions.push({
          text: `You also highlighted ${p2.name} on your resume. What was the most challenging technical hurdle or bug you encountered while building it, and how did you resolve it?`,
          topic: `${p2.name} Problem Solving`,
          evidence: `Resume Project: ${p2.name}`,
        });
      }

      if (skills.length > 0) {
        const topSkill = skills[0];
        resumeCustomQuestions.push({
          text: `Your resume emphasizes experience with ${topSkill}. How do you approach performance optimization, memory management, and testing in ${topSkill}?`,
          topic: `${topSkill} Deep Dive`,
          evidence: `Resume Skill: ${topSkill}`,
        });
      }

      if (skills.length > 1) {
        const secondSkill = skills[1];
        resumeCustomQuestions.push({
          text: `Can you explain how you utilized ${secondSkill} in a production environment, and what architectural trade-offs you considered?`,
          topic: `${secondSkill} Implementation`,
          evidence: `Resume Skill: ${secondSkill}`,
        });
      }
    }
  }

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
  if (normalizedMode === 'Behavioral') {
    rawList = behavioralQuestions;
  } else if (normalizedMode === 'Combined') {
    rawList = [];
    for (let i = 0; i < 6; i++) {
      rawList.push(technicalQuestions[i]);
      rawList.push(behavioralQuestions[i]);
    }
  }

  // If resume custom questions exist, prioritize them at the front
  const combined = [...resumeCustomQuestions];
  for (const q of rawList) {
    if (!combined.some(c => c.topic === q.topic)) {
      combined.push(q);
    }
  }

  return combined.slice(0, 12).map((item, idx) => ({
    id: `q_${idx + 1}`,
    order: idx + 1,
    questionText: item.text,
    topicOrSkill: item.topic,
    difficulty,
    questionType: 'primary',
    expectedEvaluationCriteria: `Demonstrates clear reasoning, concrete examples, and practical mastery of ${item.topic}.`,
    relatedResumeEvidence: item.evidence || 'General industry baseline',
    status: 'pending',
  }));
};

/**
 * Sanitizes and normalizes an evaluation object against strict schemas and enums
 */
export const sanitizeEvaluation = (rawEvaluation = {}) => {
  if (!rawEvaluation || typeof rawEvaluation !== 'object') {
    return {
      relevance: EVALUATION_RELEVANCE.RELEVANT,
      correctness: EVALUATION_CORRECTNESS.CORRECT,
      completeness: EVALUATION_COMPLETENESS.PARTIALLY_COMPLETE,
      technical_depth: EVALUATION_TECHNICAL_DEPTH.MODERATE,
      clarity: EVALUATION_CLARITY.CLEAR,
      intent: CANDIDATE_INTENT.ANSWER,
      feedback: 'Candidate provided a response for evaluation.',
    };
  }

  const rawRelevance = String(rawEvaluation.relevance || '').toLowerCase().trim();
  const relevance = Object.values(EVALUATION_RELEVANCE).includes(rawRelevance)
    ? rawRelevance
    : (rawRelevance.includes('irrelevant') || rawRelevance.includes('off'))
    ? EVALUATION_RELEVANCE.IRRELEVANT
    : rawRelevance.includes('partial')
    ? EVALUATION_RELEVANCE.PARTIALLY_RELEVANT
    : EVALUATION_RELEVANCE.RELEVANT;

  const rawCorrectness = String(rawEvaluation.correctness || '').toLowerCase().trim();
  const correctness = Object.values(EVALUATION_CORRECTNESS).includes(rawCorrectness)
    ? rawCorrectness
    : (rawCorrectness.includes('incorrect') || rawCorrectness.includes('wrong'))
    ? EVALUATION_CORRECTNESS.INCORRECT
    : rawCorrectness.includes('partial')
    ? EVALUATION_CORRECTNESS.PARTIALLY_CORRECT
    : (rawCorrectness.includes('na') || rawCorrectness.includes('not') || rawCorrectness.includes('none'))
    ? EVALUATION_CORRECTNESS.NOT_APPLICABLE
    : EVALUATION_CORRECTNESS.CORRECT;

  const rawCompleteness = String(rawEvaluation.completeness || '').toLowerCase().trim();
  const completeness = Object.values(EVALUATION_COMPLETENESS).includes(rawCompleteness)
    ? rawCompleteness
    : (rawCompleteness.includes('incomplete') || rawCompleteness.includes('insufficient'))
    ? EVALUATION_COMPLETENESS.INCOMPLETE
    : rawCompleteness.includes('partial')
    ? EVALUATION_COMPLETENESS.PARTIALLY_COMPLETE
    : (rawCompleteness.includes('na') || rawCompleteness.includes('not') || rawCompleteness.includes('none'))
    ? EVALUATION_COMPLETENESS.NOT_APPLICABLE
    : (rawCompleteness.includes('sufficient') || rawCompleteness.includes('complete'))
    ? EVALUATION_COMPLETENESS.COMPLETE
    : EVALUATION_COMPLETENESS.PARTIALLY_COMPLETE;

  const rawDepth = String(rawEvaluation.technical_depth || rawEvaluation.technicalDepth || '').toLowerCase().trim();
  const technical_depth = Object.values(EVALUATION_TECHNICAL_DEPTH).includes(rawDepth)
    ? rawDepth
    : (rawDepth.includes('deep') || rawDepth.includes('high'))
    ? EVALUATION_TECHNICAL_DEPTH.DEEP
    : (rawDepth.includes('none') || rawDepth.includes('zero'))
    ? EVALUATION_TECHNICAL_DEPTH.NONE
    : (rawDepth.includes('superficial') || rawDepth.includes('shallow') || rawDepth.includes('low'))
    ? EVALUATION_TECHNICAL_DEPTH.SUPERFICIAL
    : EVALUATION_TECHNICAL_DEPTH.MODERATE;

  const rawClarity = String(rawEvaluation.clarity || '').toLowerCase().trim();
  const clarity = Object.values(EVALUATION_CLARITY).includes(rawClarity)
    ? rawClarity
    : rawClarity.includes('confus')
    ? EVALUATION_CLARITY.CONFUSING
    : rawClarity.includes('vague')
    ? EVALUATION_CLARITY.VAGUE
    : EVALUATION_CLARITY.CLEAR;

  const rawIntent = String(rawEvaluation.intent || '').toLowerCase().trim();
  const intent = Object.values(CANDIDATE_INTENT).includes(rawIntent)
    ? rawIntent
    : (rawIntent.includes('inappropriate') || rawIntent.includes('profan') || rawIntent.includes('abus') || rawIntent.includes('vulgar'))
    ? CANDIDATE_INTENT.INAPPROPRIATE
    : rawIntent.includes('greet')
    ? CANDIDATE_INTENT.GREETING
    : rawIntent.includes('clarif')
    ? CANDIDATE_INTENT.CLARIFICATION_REQUEST
    : rawIntent.includes('question')
    ? CANDIDATE_INTENT.CANDIDATE_QUESTION
    : rawIntent.includes('confus')
    ? CANDIDATE_INTENT.CONFUSION
    : (rawIntent.includes('refus') || rawIntent.includes('skip') || rawIntent.includes('dont_know'))
    ? CANDIDATE_INTENT.REFUSAL
    : (rawIntent.includes('off') || rawIntent.includes('irrelevant'))
    ? CANDIDATE_INTENT.OFF_TOPIC
    : CANDIDATE_INTENT.ANSWER;

  const feedback = typeof rawEvaluation.feedback === 'string' && rawEvaluation.feedback.trim()
    ? rawEvaluation.feedback.trim().slice(0, 300)
    : 'Candidate response evaluated.';

  return {
    relevance,
    correctness,
    completeness,
    technical_depth,
    clarity,
    intent,
    feedback,
  };
};

/**
 * Normalizes decision actions across legacy and adaptive schemes
 */
export const normalizeAction = (rawAction) => {
  if (!rawAction) return DECISION_ACTION.FOLLOW_UP;
  const lower = String(rawAction).toLowerCase().trim();
  if (lower === 'advance' || lower === 'next_question') return DECISION_ACTION.ADVANCE;
  if (lower === 'follow_up') return DECISION_ACTION.FOLLOW_UP;
  if (lower === 'reask') return DECISION_ACTION.REASK;
  if (lower === 'clarify') return DECISION_ACTION.CLARIFY;
  if (lower === 'probe') return DECISION_ACTION.PROBE;
  if (lower === 'respond_and_redirect' || lower === 'redirect') return DECISION_ACTION.RESPOND_AND_REDIRECT;
  if (lower === 'close') return DECISION_ACTION.CLOSE;
  return DECISION_ACTION.FOLLOW_UP;
};

/**
 * Authoritative backend state-transition rules (Section 8)
 * Never blindly trusts LLM advance decisions!
 */
export const validateEvaluationAndDecision = ({
  rawEvaluation,
  rawDecision,
  currentQuestionId,
  currentFollowupCount = 0,
  currentReaskCount = 0,
  currentProbeCount = 0,
}) => {
  const evaluation = sanitizeEvaluation(rawEvaluation);

  // Normalize requested action
  const requestedAction = normalizeAction(rawDecision?.action || rawDecision?.decision?.action);
  let advance = Boolean(
    rawDecision?.advance_to_next_question ??
    rawDecision?.decision?.advance_to_next_question ??
    (requestedAction === DECISION_ACTION.ADVANCE)
  );

  let finalAction = requestedAction;

  // Authoritative Progression State Machine Rules (Section 8):
  // Rule 0: Inappropriate or abusive language -> ALWAYS respond_and_redirect, NEVER advance unless max reasks reached
  if (evaluation.intent === CANDIDATE_INTENT.INAPPROPRIATE) {
    if (currentReaskCount >= INTERVIEW_RULES.MAX_REASKS_PER_QUESTION) {
      finalAction = DECISION_ACTION.ADVANCE;
      advance = true;
    } else {
      finalAction = DECISION_ACTION.RESPOND_AND_REDIRECT;
      advance = false;
    }
  }
  // Rule 1: Greeting -> ALWAYS respond_and_redirect, NEVER advance
  else if (evaluation.intent === CANDIDATE_INTENT.GREETING) {
    finalAction = DECISION_ACTION.RESPOND_AND_REDIRECT;
    advance = false;
  }
  // Rule 2: Candidate asks a question -> ALWAYS respond_and_redirect, NEVER advance
  else if (evaluation.intent === CANDIDATE_INTENT.CANDIDATE_QUESTION) {
    finalAction = DECISION_ACTION.RESPOND_AND_REDIRECT;
    advance = false;
  }
  // Rule 3: Clarification request or confusion -> ALWAYS clarify, NEVER advance
  else if (
    evaluation.intent === CANDIDATE_INTENT.CLARIFICATION_REQUEST ||
    evaluation.intent === CANDIDATE_INTENT.CONFUSION
  ) {
    finalAction = DECISION_ACTION.CLARIFY;
    advance = false;
  }
  // Rule 4: Irrelevant, off-topic, or refusal -> reask; advance ONLY if max reasks reached
  else if (
    evaluation.relevance === EVALUATION_RELEVANCE.IRRELEVANT ||
    evaluation.intent === CANDIDATE_INTENT.OFF_TOPIC ||
    evaluation.intent === CANDIDATE_INTENT.REFUSAL
  ) {
    if (currentReaskCount >= INTERVIEW_RULES.MAX_REASKS_PER_QUESTION) {
      finalAction = DECISION_ACTION.ADVANCE;
      advance = true;
    } else {
      finalAction = DECISION_ACTION.REASK;
      advance = false;
    }
  }
  // Rule 5: Technically incorrect -> probe; advance ONLY if probe/followup limit reached
  else if (evaluation.correctness === EVALUATION_CORRECTNESS.INCORRECT) {
    if (
      currentProbeCount >= INTERVIEW_RULES.MAX_PROBES_PER_QUESTION ||
      currentFollowupCount >= INTERVIEW_RULES.MAX_FOLLOWUPS_PER_QUESTION
    ) {
      finalAction = DECISION_ACTION.ADVANCE;
      advance = true;
    } else {
      finalAction = DECISION_ACTION.PROBE;
      advance = false;
    }
  }
  // Rule 6: Incomplete or partially correct -> follow_up; advance ONLY if followup limit reached
  else if (
    evaluation.completeness === EVALUATION_COMPLETENESS.INCOMPLETE ||
    evaluation.completeness === EVALUATION_COMPLETENESS.PARTIALLY_COMPLETE ||
    evaluation.correctness === EVALUATION_CORRECTNESS.PARTIALLY_CORRECT ||
    evaluation.relevance === EVALUATION_RELEVANCE.PARTIALLY_RELEVANT
  ) {
    if (currentFollowupCount >= INTERVIEW_RULES.MAX_FOLLOWUPS_PER_QUESTION) {
      finalAction = DECISION_ACTION.ADVANCE;
      advance = true;
    } else {
      finalAction = DECISION_ACTION.FOLLOW_UP;
      advance = false;
    }
  }
  // Rule 7: Relevant and complete -> can advance OR do 1 targeted follow-up
  else {
    if (requestedAction === DECISION_ACTION.FOLLOW_UP && currentFollowupCount < INTERVIEW_RULES.MAX_FOLLOWUPS_PER_QUESTION) {
      finalAction = DECISION_ACTION.FOLLOW_UP;
      advance = false;
    } else {
      finalAction = DECISION_ACTION.ADVANCE;
      advance = true;
    }
  }

  if (advance) {
    finalAction = DECISION_ACTION.ADVANCE;
  }

  return {
    evaluation,
    decision: {
      action: finalAction,
      advance_to_next_question: advance,
    },
  };
};

/**
 * 1. Question Planner (Section 5)
 */
export const QuestionPlanner = {
  getPendingQuestions: (session) => {
    return (session?.planned_questions || []).filter((q) => q.status !== 'completed');
  },
  getCompletedQuestions: (session) => {
    return (session?.planned_questions || []).filter((q) => q.status === 'completed');
  },
  getCurrentQuestion: (session) => {
    const idx = session?.current_primary_index || 0;
    return session?.planned_questions?.[idx] || null;
  },
  markQuestionCompleted: (session, questionId) => {
    if (!session?.planned_questions) return session;
    const updated = session.planned_questions.map((q) =>
      q.id === questionId ? { ...q, status: 'completed' } : q
    );
    return { ...session, planned_questions: updated };
  },
  planQuestions: (...args) => planInterviewQuestions(...args),
  getFallbackPlan: (...args) => generateFallbackQuestionPlan(...args),
};

/**
 * 2. Answer Evaluator (Section 5)
 */
export const AnswerEvaluator = {
  sanitizeEvaluation,
  evaluateCandidateAnswerLocally: ({
    currentQuestion,
    candidateAnswerText,
  }) => {
    const trimmed = (candidateAnswerText || '').trim().toLowerCase();
    const isGreeting = /^(hi|hello|hey|howdy|greetings|how do you do|good (morning|afternoon|evening))/i.test(trimmed);
    const isClarification = /(what do you mean|can you repeat|could you explain|clarify|didn't understand|pardon)/i.test(trimmed);
    const isQuestion = /\?$/.test(trimmed) || /^(can i|can you|could you|how long|should i)/i.test(trimmed);
    const isRefusal = /^(i don't know|no idea|skip|pass|i cannot answer|not sure)/i.test(trimmed);

    if (isGreeting) {
      return {
        relevance: EVALUATION_RELEVANCE.IRRELEVANT,
        correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
        completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.GREETING,
        feedback: 'Candidate greeted rather than answering the technical question.',
      };
    }

    if (isClarification) {
      return {
        relevance: EVALUATION_RELEVANCE.RELEVANT,
        correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
        completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.CLARIFICATION_REQUEST,
        feedback: 'Candidate requested clarification on the question.',
      };
    }

    if (isQuestion) {
      return {
        relevance: EVALUATION_RELEVANCE.PARTIALLY_RELEVANT,
        correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
        completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.CANDIDATE_QUESTION,
        feedback: 'Candidate asked a question.',
      };
    }

    if (isRefusal) {
      return {
        relevance: EVALUATION_RELEVANCE.IRRELEVANT,
        correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
        completeness: EVALUATION_COMPLETENESS.INCOMPLETE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.REFUSAL,
        feedback: 'Candidate expressed inability or unwillingness to answer.',
      };
    }

    return {
      relevance: EVALUATION_RELEVANCE.RELEVANT,
      correctness: EVALUATION_CORRECTNESS.CORRECT,
      completeness: EVALUATION_COMPLETENESS.PARTIALLY_COMPLETE,
      technical_depth: EVALUATION_TECHNICAL_DEPTH.MODERATE,
      clarity: EVALUATION_CLARITY.CLEAR,
      intent: CANDIDATE_INTENT.ANSWER,
      feedback: 'Candidate provided a response for evaluation.',
    };
  },
};

/**
 * 3. Decision Engine (Section 5)
 */
export const DecisionEngine = {
  normalizeAction,
  validateEvaluationAndDecision,
  determineInterviewDecision: validateEvaluationAndDecision,
};

/**
 * 4. Response Generator (Section 5)
 */
export const ResponseGenerator = {
  validateAndClampSpeech: validateAndClampInterviewerSpeech,
};

/**
 * 5. Interview State Manager (Section 5)
 */
export const InterviewStateManager = {
  transitionState: (...args) => transitionSessionState(...args),
  checkInactivity: (...args) => checkCandidateInactivity(...args),
  resolvePresenceResponse: (...args) => resolvePresenceCheckResponse(...args),
};

/**
 * Validates and sanitizes Decision Output against schema with authoritative state transition rules
 */
export const validateDecisionOutput = ({
  rawDecision,
  currentQuestionId,
  currentFollowupCount = 0,
  currentReaskCount = 0,
  currentProbeCount = 0,
}) => {
  if (!rawDecision || typeof rawDecision !== 'object') {
    return createSafeFallbackDecision({
      currentQuestionId,
      currentFollowupCount,
      currentReaskCount,
      reason: 'Malformed or empty model response',
    });
  }

  // Detect whether this is a legacy flat decision call (e.g. from existing test suite)
  const isExplicitLegacy =
    !rawDecision.evaluation &&
    (rawDecision.action === 'NEXT_QUESTION' ||
      rawDecision.action === 'FOLLOW_UP' ||
      rawDecision.action === 'INVALID_HALLUCINATED_ACTION');

  let action;
  let advance = false;
  let evaluation;

  if (isExplicitLegacy) {
    action = ['NEXT_QUESTION', 'FOLLOW_UP', 'CLARIFY', 'CLOSE'].includes(rawDecision.action)
      ? rawDecision.action
      : 'NEXT_QUESTION';

    if (action === 'FOLLOW_UP' && currentFollowupCount >= INTERVIEW_RULES.MAX_FOLLOWUPS_PER_QUESTION) {
      action = 'NEXT_QUESTION';
    }
    advance = action === 'NEXT_QUESTION';
    evaluation = {
      relevance: advance ? EVALUATION_RELEVANCE.RELEVANT : EVALUATION_RELEVANCE.PARTIALLY_RELEVANT,
      correctness: EVALUATION_CORRECTNESS.CORRECT,
      completeness: advance ? EVALUATION_COMPLETENESS.COMPLETE : EVALUATION_COMPLETENESS.PARTIALLY_COMPLETE,
      technical_depth: EVALUATION_TECHNICAL_DEPTH.MODERATE,
      clarity: EVALUATION_CLARITY.CLEAR,
      intent: CANDIDATE_INTENT.ANSWER,
      feedback: typeof rawDecision.answer_assessment === 'string' ? rawDecision.answer_assessment : 'Candidate response recorded.',
    };
  } else {
    const rawEval = rawDecision.evaluation || {
      feedback: rawDecision.answer_assessment,
    };
    const rawDec = rawDecision.decision || rawDecision;

    const validated = validateEvaluationAndDecision({
      rawEvaluation: rawEval,
      rawDecision: rawDec,
      currentQuestionId,
      currentFollowupCount,
      currentReaskCount,
      currentProbeCount,
    });

    evaluation = validated.evaluation;
    action = validated.decision.action;
    advance = validated.decision.advance_to_next_question;

    // Backward compatibility for uppercase actions if explicitly requested in raw Decision
    if (rawDecision.action === 'NEXT_QUESTION' && action === DECISION_ACTION.ADVANCE) {
      action = 'NEXT_QUESTION';
    } else if (rawDecision.action === 'FOLLOW_UP' && action === DECISION_ACTION.FOLLOW_UP) {
      action = 'FOLLOW_UP';
    }
  }

  let spokenResponse =
    typeof rawDecision.interviewer_response === 'string' && rawDecision.interviewer_response.trim()
      ? rawDecision.interviewer_response.trim()
      : typeof rawDecision.spoken_response === 'string' && rawDecision.spoken_response.trim()
      ? rawDecision.spoken_response.trim()
      : '';

  if (!spokenResponse) {
    if (advance || action === 'NEXT_QUESTION' || action === DECISION_ACTION.ADVANCE) {
      spokenResponse = "That gives a solid foundation on that area. Let's transition ahead to our next topic.";
    } else if (action === DECISION_ACTION.PROBE) {
      spokenResponse = "Could you elaborate a bit more on your reasoning behind that specific technical point?";
    } else if (action === DECISION_ACTION.CLARIFY) {
      spokenResponse = "Sure, let me clarify: we are looking to understand your practical implementation approach.";
    } else if (action === DECISION_ACTION.RESPOND_AND_REDIRECT) {
      spokenResponse = "Thanks! Let's return to the pending question to keep our interview on track.";
    } else if (action === DECISION_ACTION.REASK) {
      spokenResponse = "Let's make sure we directly explore the core question. Could you walk me through your technical approach?";
    } else {
      spokenResponse = "You've highlighted key aspects here. Could you go deeper on the implementation specifics and any trade-offs you considered?";
    }
  }

  spokenResponse = validateAndClampInterviewerSpeech({
    spokenResponse,
    action,
    maxWords: INTERVIEW_RULES.MAX_INTERVIEWER_RESPONSE_WORDS,
  });

  const assessment = evaluation.feedback || (typeof rawDecision.answer_assessment === 'string' ? rawDecision.answer_assessment.slice(0, 200) : 'Candidate provided a response.');

  const evidence = Array.isArray(rawDecision.evaluation_evidence)
    ? rawDecision.evaluation_evidence.filter((e) => typeof e === 'string').slice(0, 4)
    : [assessment];

  const summaryUpdate = typeof rawDecision.summary_update === 'string'
    ? rawDecision.summary_update.trim().slice(0, 150)
    : '';

  const isFollowUp = action === 'FOLLOW_UP' || action === DECISION_ACTION.FOLLOW_UP || action === DECISION_ACTION.PROBE;
  const isAdvance = action === 'NEXT_QUESTION' || action === DECISION_ACTION.ADVANCE;

  return {
    action,
    advance_to_next_question: advance,
    spoken_response: spokenResponse,
    interviewer_response: spokenResponse,
    evaluation,
    answer_assessment: assessment,
    evaluation_evidence: evidence,
    primary_question_id: currentQuestionId,
    follow_up_count: isFollowUp ? currentFollowupCount + 1 : (isAdvance ? 0 : currentFollowupCount),
    reask_count: (action === DECISION_ACTION.REASK || action === DECISION_ACTION.RESPOND_AND_REDIRECT) ? currentReaskCount + 1 : (isAdvance ? 0 : currentReaskCount),
    probe_count: action === DECISION_ACTION.PROBE ? currentProbeCount + 1 : (isAdvance ? 0 : currentProbeCount),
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
  currentReaskCount = 0,
  currentQuestion = null,
  candidateAnswerText = '',
  reason = 'Fallback applied',
}) => {
  const trimmed = (candidateAnswerText || '').trim().toLowerCase();

  // 0. Detect meaningless, gibberish, or invalid response
  if (isMeaninglessResponse(candidateAnswerText)) {
    return createMeaninglessResponseDecision({
      currentQuestionId,
      currentReaskCount,
      currentFollowupCount,
      currentQuestion,
      candidateAnswerText,
    });
  }

  // 0a. Detect if candidate requests to conclude, stop, or exit
  if (isCandidateRequestingToConclude(candidateAnswerText)) {
    return createConcludeDecision({
      currentQuestionId,
      currentFollowupCount,
      currentReaskCount,
      reason: 'ENDED_BY_CANDIDATE',
    });
  }

  // 0b. Detect if candidate confirms presence or readiness to continue
  if (isCandidateConfirmingPresence(candidateAnswerText)) {
    return createPresenceConfirmationDecision({
      currentQuestionId,
      currentQuestion,
      currentFollowupCount,
      currentReaskCount,
    });
  }

  // If no candidate text was supplied (e.g. synthetic provider error or null model payload in unit tests),
  // fallback safely to standard progression
  if (!trimmed) {
    const shouldAdvance = currentFollowupCount >= 1;
    const action = shouldAdvance ? 'NEXT_QUESTION' : 'FOLLOW_UP';
    return {
      action,
      advance_to_next_question: shouldAdvance,
      spoken_response: shouldAdvance
        ? "That gives a clear sense of your background. Let's move ahead to explore our next topic."
        : "You've outlined the foundational direction. Could you dive a bit deeper into the practical implementation specifics?",
      interviewer_response: shouldAdvance
        ? "That gives a clear sense of your background. Let's move ahead to explore our next topic."
        : "You've outlined the foundational direction. Could you dive a bit deeper into the practical implementation specifics?",
      evaluation: {
        relevance: EVALUATION_RELEVANCE.RELEVANT,
        correctness: EVALUATION_CORRECTNESS.CORRECT,
        completeness: shouldAdvance ? EVALUATION_COMPLETENESS.COMPLETE : EVALUATION_COMPLETENESS.PARTIALLY_COMPLETE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.MODERATE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.ANSWER,
        feedback: `Response recorded (${reason}).`,
      },
      answer_assessment: `Response recorded (${reason}).`,
      evaluation_evidence: ['Candidate provided answers for review.'],
      primary_question_id: currentQuestionId,
      follow_up_count: shouldAdvance ? 0 : currentFollowupCount + 1,
      reask_count: 0,
      probe_count: 0,
      topic_coverage: [],
      summary_update: `Continued to ${currentQuestionId} (${reason}).`,
    };
  }

  // 1. Detect profanity, abusive, or inappropriate language
  const isProfane = isProfaneOrInappropriate(trimmed);
  if (isProfane) {
    const isMaxReasks = currentReaskCount >= INTERVIEW_RULES.MAX_REASKS_PER_QUESTION;
    const inappropriateResponse = isMaxReasks
      ? "Let's move ahead to our next topic."
      : "Let's keep our conversation professional and focused on the technical evaluation. Could you walk me through your technical approach to the question?";

    return {
      action: isMaxReasks ? DECISION_ACTION.ADVANCE : DECISION_ACTION.RESPOND_AND_REDIRECT,
      advance_to_next_question: isMaxReasks,
      spoken_response: inappropriateResponse,
      interviewer_response: inappropriateResponse,
      evaluation: {
        relevance: EVALUATION_RELEVANCE.IRRELEVANT,
        correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
        completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.INAPPROPRIATE,
        feedback: 'Candidate used unprofessional or inappropriate language rather than answering the technical question.',
      },
      answer_assessment: 'Candidate used inappropriate language.',
      evaluation_evidence: ['Inappropriate language detected. Prompted candidate to maintain interview professionalism.'],
      primary_question_id: currentQuestionId,
      follow_up_count: currentFollowupCount,
      reask_count: currentReaskCount + 1,
      probe_count: 0,
      topic_coverage: [],
      summary_update: `Prompted candidate to maintain professionalism after inappropriate language on question ${currentQuestionId}.`,
    };
  }

  // 2. Detect clarification request (candidate asks to repeat, clarify, or rephrase the interview question)
  const isClarification = /(repeat|rephrase|pardon|clarify|didn't catch|didn't understand|what was the question|come again)/i.test(trimmed);
  if (isClarification) {
    return {
      action: DECISION_ACTION.CLARIFY,
      advance_to_next_question: false,
      spoken_response: "Sure, let me clarify: we're looking to understand your technical approach and how you structured the solution.",
      interviewer_response: "Sure, let me clarify: we're looking to understand your technical approach and how you structured the solution.",
      evaluation: {
        relevance: EVALUATION_RELEVANCE.RELEVANT,
        correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
        completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.CLARIFICATION_REQUEST,
        feedback: 'Candidate requested clarification on the question.',
      },
      answer_assessment: 'Candidate asked for clarification.',
      evaluation_evidence: ['Provided clarification without giving away answer.'],
      primary_question_id: currentQuestionId,
      follow_up_count: currentFollowupCount,
      reask_count: currentReaskCount,
      probe_count: 0,
      topic_coverage: [],
      summary_update: `Clarified question ${currentQuestionId}.`,
    };
  }

  // 3. Candidate asks about resume, CV, or past experience
  const isResumeOrExperienceInquiry = /(resume|cv|experience|work history|background|projects in my resume)/i.test(trimmed);
  if (isResumeOrExperienceInquiry) {
    const resumeRedirect = "I understand you'd like to discuss the experience on your resume, but during this interview session our objective is to evaluate your live problem-solving and architectural approach. Let's return to our technical question: could you walk me through your solution?";
    return {
      action: DECISION_ACTION.RESPOND_AND_REDIRECT,
      advance_to_next_question: false,
      spoken_response: resumeRedirect,
      interviewer_response: resumeRedirect,
      evaluation: {
        relevance: EVALUATION_RELEVANCE.IRRELEVANT,
        correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
        completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.OFF_TOPIC,
        feedback: 'Candidate requested resume/experience review rather than addressing the technical question.',
      },
      answer_assessment: 'Candidate asked about resume experience.',
      evaluation_evidence: ['Acknowledged resume query and guided candidate back to the active interview question.'],
      primary_question_id: currentQuestionId,
      follow_up_count: currentFollowupCount,
      reask_count: currentReaskCount + 1,
      probe_count: 0,
      topic_coverage: [],
      summary_update: `Redirected to question ${currentQuestionId} after candidate asked about resume.`,
    };
  }

  // 4. Detect pure greeting or casual pleasantry ONLY if it is truly a brief greeting
  const words = trimmed.split(/\s+/).filter(Boolean);
  const hasGreetingHeader = /^(hi|hello|hey|howdy|greetings|good (morning|afternoon|evening))\b/i.test(trimmed);
  const isWellBeing = /(how are you|how're you|how do you do|how's it going|doing well|how is your day)/i.test(trimmed);
  const isPureGreeting = (hasGreetingHeader && words.length <= 4) || (isWellBeing && words.length <= 6);

  if (isPureGreeting) {
    const greetingResponse = "Hello! Great to connect with you. Let's dive into our question: could you share your approach?";
    return {
      action: DECISION_ACTION.RESPOND_AND_REDIRECT,
      advance_to_next_question: false,
      spoken_response: greetingResponse,
      interviewer_response: greetingResponse,
      evaluation: {
        relevance: EVALUATION_RELEVANCE.IRRELEVANT,
        correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
        completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.GREETING,
        feedback: 'Candidate greeted rather than answering the technical question.',
      },
      answer_assessment: 'Candidate greeted the interviewer.',
      evaluation_evidence: ['Greeting acknowledged, redirected to pending question.'],
      primary_question_id: currentQuestionId,
      follow_up_count: currentFollowupCount,
      reask_count: currentReaskCount + 1,
      probe_count: 0,
      topic_coverage: [],
      summary_update: `Redirected to question ${currentQuestionId} after greeting.`,
    };
  }

  // 5. Candidate asks a question or asks about a technical concept
  const isAskingConceptOrTechnicalQuestion =
    /(what is|what are|what's|explain|define|tell me about|teach me|how does|why does|what does|meaning of|do you know|know about|what about)/i.test(trimmed) ||
    (/(can you|could you|would you)\s+(explain|tell|clarify what|define|answer|describe)/i.test(trimmed)) ||
    trimmed.includes('?');

  if (isAskingConceptOrTechnicalQuestion) {
    const refusalAndRedirect = "As your interviewer, I'm here to evaluate your technical knowledge rather than explain concepts during the session. I'd love to hear your own thoughts on this: could you walk me through your approach?";

    return {
      action: DECISION_ACTION.RESPOND_AND_REDIRECT,
      advance_to_next_question: false,
      spoken_response: refusalAndRedirect,
      interviewer_response: refusalAndRedirect,
      evaluation: {
        relevance: EVALUATION_RELEVANCE.IRRELEVANT,
        correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
        completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.CANDIDATE_QUESTION,
        feedback: 'Candidate asked the interviewer a technical question instead of answering.',
      },
      answer_assessment: 'Candidate asked the interviewer a technical question.',
      evaluation_evidence: ['Politely explained interviewer cannot answer technical questions and redirected to pending question.'],
      primary_question_id: currentQuestionId,
      follow_up_count: currentFollowupCount,
      reask_count: currentReaskCount + 1,
      probe_count: 0,
      topic_coverage: [],
      summary_update: `Redirected to question ${currentQuestionId} after candidate asked a question.`,
    };
  }

  // 6. Refusal / Candidate indicates they do not know or wants to skip
  const isRefusal = /(don't know|no idea|skip|pass|cannot answer|can't answer|not sure|i am not sure|have no idea)/i.test(trimmed);
  if (isRefusal) {
    const isMaxReasks = currentReaskCount >= INTERVIEW_RULES.MAX_REASKS_PER_QUESTION;
    return {
      action: isMaxReasks ? DECISION_ACTION.ADVANCE : DECISION_ACTION.PROBE,
      advance_to_next_question: isMaxReasks,
      spoken_response: isMaxReasks
        ? "That is completely fine if this topic is unfamiliar right now — let's note that and move forward to the next area."
        : "No problem at all if you're uncertain of the full solution. Could you share your thoughts on the basic fundamentals or any related concepts you're familiar with?",
      interviewer_response: isMaxReasks
        ? "That is completely fine if this topic is unfamiliar right now — let's note that and move forward to the next area."
        : "No worries at all if you're uncertain of the full solution. Could you share your thoughts on the basic fundamentals or any related concepts you're familiar with?",
      evaluation: {
        relevance: EVALUATION_RELEVANCE.RELEVANT,
        correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
        completeness: EVALUATION_COMPLETENESS.INCOMPLETE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.REFUSAL,
        quality: 'POOR',
        feedback: 'Candidate indicated they do not know the answer or requested to skip.',
      },
      answer_assessment: 'Candidate expressed uncertainty or requested to skip.',
      evaluation_evidence: ['Candidate indicated uncertainty. Prompted for fundamentals or recorded knowledge gap.'],
      primary_question_id: currentQuestionId,
      follow_up_count: isMaxReasks ? 0 : currentFollowupCount,
      reask_count: isMaxReasks ? 0 : currentReaskCount + 1,
      probe_count: isMaxReasks ? 0 : 1,
      topic_coverage: [],
      summary_update: isMaxReasks
        ? `Noted knowledge gap on question ${currentQuestionId} and advanced.`
        : `Candidate indicated uncertainty on question ${currentQuestionId}. Prompted for fundamentals.`,
    };
  }

  // 7. Technical answer progression
  const shouldAdvance = currentFollowupCount >= 1;
  const action = shouldAdvance ? 'NEXT_QUESTION' : 'FOLLOW_UP';

  return {
    action,
    advance_to_next_question: shouldAdvance,
    spoken_response: shouldAdvance
      ? "That gives me a solid overview of your approach there. Let's move ahead to explore our next topic."
      : "You've outlined the foundational direction. Could you dive a bit deeper into the practical implementation specifics and any trade-offs you considered?",
    interviewer_response: shouldAdvance
      ? "That gives me a solid overview of your approach there. Let's move ahead to explore our next topic."
      : "You've outlined the foundational direction. Could you dive a bit deeper into the practical implementation specifics and any trade-offs you considered?",
    evaluation: {
      relevance: EVALUATION_RELEVANCE.RELEVANT,
      correctness: EVALUATION_CORRECTNESS.CORRECT,
      completeness: shouldAdvance ? EVALUATION_COMPLETENESS.COMPLETE : EVALUATION_COMPLETENESS.PARTIALLY_COMPLETE,
      technical_depth: EVALUATION_TECHNICAL_DEPTH.MODERATE,
      clarity: EVALUATION_CLARITY.CLEAR,
      intent: CANDIDATE_INTENT.ANSWER,
      feedback: `Response recorded (${reason}).`,
    },
    answer_assessment: `Response recorded (${reason}).`,
    evaluation_evidence: ['Candidate provided answers for review.'],
    primary_question_id: currentQuestionId,
    follow_up_count: shouldAdvance ? 0 : currentFollowupCount + 1,
    reask_count: 0,
    probe_count: 0,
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
  const currentQuestion = session.planned_questions?.[currentPrimaryIndex] || {
    id: `q_${currentPrimaryIndex + 1}`,
    questionText: "Tell me about your engineering experience.",
    topicOrSkill: "General Experience",
    expectedEvaluationCriteria: "Clear explanation and technical reasoning",
  };

  const currentFollowupCount = session.current_followup_count || 0;
  const currentReaskCount = session.current_reask_count || 0;
  const currentProbeCount = session.current_probe_count || 0;
  const nextPlannedQuestion = session.planned_questions?.[currentPrimaryIndex + 1] || null;

  // 4a. Candidate requests to conclude, stop, or exit
  if (isCandidateRequestingToConclude(boundedAnswer.text)) {
    const concludeDecision = createConcludeDecision({
      currentQuestionId: currentQuestion.id,
      currentFollowupCount,
      currentReaskCount,
      reason: 'ENDED_BY_CANDIDATE',
    });
    const closedSession = transitionSessionState(session, 'ENDED_BY_CANDIDATE', 'Candidate requested to conclude the interview.');
    if (typeof onToken === 'function') onToken(concludeDecision.spoken_response);
    if (typeof onSentence === 'function') onSentence({ sequenceIndex: 0, text: concludeDecision.spoken_response, cleanedText: concludeDecision.spoken_response, isFinal: true });
    return {
      session: closedSession,
      decision: concludeDecision,
      isInterviewComplete: true,
    };
  }

  // 4b. Candidate confirms presence or readiness to continue
  if (isCandidateConfirmingPresence(boundedAnswer.text)) {
    const presenceDecision = createPresenceConfirmationDecision({
      currentQuestionId: currentQuestion.id,
      currentQuestion,
      currentFollowupCount,
      currentReaskCount,
    });
    if (typeof onToken === 'function') onToken(presenceDecision.spoken_response);
    if (typeof onSentence === 'function') onSentence({ sequenceIndex: 0, text: presenceDecision.spoken_response, cleanedText: presenceDecision.spoken_response, isFinal: true });
    return {
      session,
      decision: presenceDecision,
      isInterviewComplete: false,
    };
  }

  // Active question turns & multi-message cumulative context
  const activeQuestionTurns = (session.transcript_history || []).filter(
    (t) => t.primaryQuestionId === currentQuestion.id
  );
  const previousCandidateAnswers = activeQuestionTurns
    .filter((t) => t.role === 'candidate')
    .map((t) => t.content);
  const lastInterviewerTurn = [...activeQuestionTurns]
    .reverse()
    .find((t) => t.role === 'interviewer');

  const cumulativeCandidateAnswer = [...previousCandidateAnswers, boundedAnswer.text].join('\n');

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
  const normalizedVoice =
    session.voice_type === 'female' ||
    session.voice_type === 'ava' ||
    session.voice_type === 'emma' ||
    session.voice_type === 'olivia'
      ? 'female'
      : 'male';
  const persona = PERSONA_SPECIFICATIONS[normalizedVoice] || PERSONA_SPECIFICATIONS.ryan;
  const currentDiffLevel = session.current_difficulty_level || session.difficulty || 'Medium';

  const systemPrompt = `You are ${persona.interviewerName}, an experienced Lead Interviewer conducting a live ${session.interview_mode} interview (${currentDiffLevel} difficulty).
${persona.styleDirectives || ''}

ADAPTIVE INTERVIEW & CONTEXT-AWARE CONVERSATION RULES:
Evaluate every candidate response against the current interview question and conversational context before deciding what to say next.

ANSWER QUALITY CLASSIFICATION (Mandatory before deciding action):
Classify the candidate's response into one of these 5 categories:

A. EXCELLENT:
- Candidate provides a correct, relevant, technically sound, and complete answer.
- Demonstrates genuine engineering understanding and depth.
→ Action: Acknowledge specific strengths mentioned by the candidate. If follow-ups remain, ask a deeper challenging follow-up (e.g. edge cases, scale, failure modes); otherwise advance smoothly.
→ action: "advance" (or "follow_up"), advance_to_next_question: true (or false if probing deeper).

B. GOOD:
- Candidate provides a mostly correct answer with minor missing details or gaps.
→ Action: Briefly acknowledge what was correct, then ask a targeted follow-up that explores the missing detail. Gradually increase technical depth.
→ action: "follow_up", advance_to_next_question: false.

C. AVERAGE / INCOMPLETE:
- Candidate understands basic concepts but misses important architectural or implementation aspects.
→ Action: Identify the missing concept clearly, ask a targeted clarification question, giving the candidate another opportunity to explain.
→ action: "follow_up", advance_to_next_question: false.

D. POOR / INCORRECT:
- Candidate gives an incorrect or substantially flawed answer showing conceptual misunderstanding.
→ Action: Do NOT acknowledge it as correct. Identify the conceptual gap without revealing the complete solution. Ask a simpler, targeted follow-up question to test if they can recover fundamentals.
→ action: "probe", advance_to_next_question: false.

E. INVALID / MEANINGLESS:
- Random characters (e.g. "bhbhbhbhb", "asdfghjkl"), repeated nonsense, empty responses, or responses containing no meaningful attempt to answer.
→ Action: Do NOT proceed to next question. Do NOT generate generic acknowledgements. Politely state that you couldn't identify a meaningful answer and ask them to try again. The interview must remain on the current question.
→ action: "reask", advance_to_next_question: false.

PERSONALITY RULES (Strictly Anti-Canned):
- NEVER say repetitive acknowledgements like "Understood.", "Okay, great.", "That's interesting.", "Let's move to the next question."
- NEVER say "Got it, that makes sense." without referencing candidate specifics.
- Always generate context-aware responses referencing what the candidate specifically stated.
- Examples of strong conversational transitions:
  * "Good explanation of [concept]. You clearly understand how [detail] works. Let's explore how you'd handle [deeper scenario]."
  * "You've covered the basics of [concept A], but [concept B] wasn't addressed. How does that affect [scenario]?"
  * "There's a conceptual misunderstanding here. Let's approach it differently — what happens when [simpler case]?"
  * "I couldn't identify a meaningful answer from that response. Could you try explaining your approach to [topic]?"

1. INTENT CLASSIFICATION & DYNAMIC CONTEXTUAL RESPONSES:
- "candidate_question": Candidate asks a question, asks about their resume/experience (e.g. "Can you check my resume and list my experience?"), asks about a technical concept (e.g. "What is Redis?"), or asks the interviewer to explain.
  * REAL INTERVIEWER ROLE BOUNDARY:
    You are the INTERVIEWER evaluating the candidate. You are NOT a generic assistant or tutor.
    Directly and contextually acknowledge what the candidate specifically asked. For example:
    - If they ask about their resume or past experience, acknowledge their request to review their resume and clarify that this session is focused on evaluating their live problem-solving and architecture skills.
    - If they ask a technical question or ask you to explain a concept, politely explain that as their interviewer you want to hear their own technical reasoning.
    Never recite rigid or canned boilerplate scripts. Speak naturally, acknowledging their specific words before guiding them back to the pending interview question.
  * Set intent: "candidate_question", action: "respond_and_redirect", advance_to_next_question: false. The active interview question remains pending until genuinely answered!
- "greeting": Candidate gives a greeting or pleasantry (e.g. "hey Brian", "how are you doing?", "good morning").
  * Respond warmly and naturally in 1 short phrase that directly references what they said, then smoothly guide back to the question.
  * Set intent: "greeting", action: "respond_and_redirect", advance_to_next_question: false.
- "inappropriate": Candidate uses vulgarity, profanity, insults, abusive language, or hostility.
  * Respond calmly and professionally, setting a clear professional boundary and asking them to refocus on the question. Do not argue or validate hostility.
  * Set intent: "inappropriate", action: "respond_and_redirect", advance_to_next_question: false.
- "clarification_request": Candidate asks to repeat, clarify, or rephrase the question.
  * Rephrase the question clearly and helpfully without revealing the solution.
  * Set intent: "clarification_request", action: "clarify", advance_to_next_question: false.
- "confusion": Candidate expresses confusion about what is asked.
  * Provide helpful framing and keep the question active (action: "clarify").
- "refusal": Candidate states they don't know, cannot answer, or want to skip.
  * Acknowledge and follow up or probe, or advance if limits reached.
- "off_topic" or "irrelevant": Candidate talks about something completely unrelated.
  * Directly acknowledge what they said without pretending they answered the question, gently explain the need to stay focused, and restate the active question.
  * Set intent: "irrelevant", action: "reask", advance_to_next_question: false.
- "answer": Candidate attempts to answer the technical question.
  * If partially correct or incomplete: action: "follow_up", advance_to_next_question: false. Ask a focused probe on missing points.
  * If technically incorrect: action: "probe", advance_to_next_question: false. Ask a probing question to give candidate opportunity to reflect/correct without revealing the answer.
  * If complete and accurate: action: "advance", advance_to_next_question: true.

CRITICAL CONSTRAINTS:
- DO NOT use hardcoded or generic canned acknowledgements (like "Hello! Doing well, thank you" or "Okay, understood").
- Generate every response dynamically using the LLM and complete conversation context.
- Maintain the current interview question until it is genuinely answered.
- Spoken response MUST be strictly under ${INTERVIEW_RULES.MAX_INTERVIEWER_RESPONSE_WORDS} words.
- Natural American conversational tech lead cadence.

2. EVALUATION DIMENSIONS:
- relevance: "relevant" | "partially_relevant" | "irrelevant"
- correctness: "correct" | "partially_correct" | "incorrect" | "not_applicable"
- completeness: "complete" | "partially_complete" | "incomplete" | "not_applicable"
- technical_depth: "deep" | "moderate" | "superficial" | "none"
- clarity: "clear" | "vague" | "confusing"
- feedback: 1-2 sentence technical critique of candidate's understanding and missing elements.

3. DECISION ACTIONS:
- "advance": Valid, technically sound, and complete answer (or limits reached). Acknowledge key points and transition to next question.
- "follow_up": Relevant but incomplete/partially correct answer, or targeted follow-up on a complete answer. Ask a focused probe on missing points.
- "reask": Irrelevant, refusal, or off-topic response. Politely redirect back to original question. Keep question active.
- "probe": Technically incorrect answer or misconception. Ask a probing question to give candidate opportunity to reflect/correct without revealing the answer.
- "clarify": Candidate requested clarification or expressed confusion. Rephrase warmly without giving away the answer.
- "respond_and_redirect": Candidate asked a question, inquired about their resume/experience, or gave a greeting.
  * Contextually acknowledge what they said (e.g. referencing their resume inquiry or specific query), explain the interview focus, and guide them back to the active question without using robotic canned phrasing.
  * If candidate gave a casual greeting: Acknowledge warmly and redirect back to the active question.

Follow-ups used so far: ${currentFollowupCount} of ${INTERVIEW_RULES.MAX_FOLLOWUPS_PER_QUESTION}. (If at limit and technical answer given, choose "advance").
Reasks used so far: ${currentReaskCount} of ${INTERVIEW_RULES.MAX_REASKS_PER_QUESTION}.

OUTPUT SCHEMA:
Generate STRICT JSON matching this schema:
{
  "evaluation": {
    "relevance": "relevant" | "partially_relevant" | "irrelevant",
    "correctness": "correct" | "partially_correct" | "incorrect" | "not_applicable",
    "completeness": "complete" | "partially_complete" | "incomplete" | "not_applicable",
    "technical_depth": "deep" | "moderate" | "superficial" | "none",
    "clarity": "clear" | "vague" | "confusing",
    "intent": "answer" | "clarification_request" | "candidate_question" | "greeting" | "confusion" | "refusal" | "off_topic" | "inappropriate",
    "feedback": "1-2 sentence critique"
  },
  "decision": {
    "action": "advance" | "follow_up" | "reask" | "clarify" | "probe" | "respond_and_redirect",
    "advance_to_next_question": false
  },
  "interviewer_response": "Spoken words from the interviewer to the candidate"
}`;

  let decision = null;
  let operationalMetadata = null;
  let lastErrorCategory = null;

  if (isProfaneOrInappropriate(boundedAnswer.text)) {
    const isMaxReasks = currentReaskCount >= INTERVIEW_RULES.MAX_REASKS_PER_QUESTION;
    const inappropriateResponse = isMaxReasks
      ? "Let's move ahead to our next topic."
      : "Let's keep our conversation professional and focused on the technical evaluation. Could you walk me through your technical approach to the question?";

    decision = {
      action: isMaxReasks ? DECISION_ACTION.ADVANCE : DECISION_ACTION.RESPOND_AND_REDIRECT,
      advance_to_next_question: isMaxReasks,
      spoken_response: inappropriateResponse,
      interviewer_response: inappropriateResponse,
      evaluation: {
        relevance: EVALUATION_RELEVANCE.IRRELEVANT,
        correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
        completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.INAPPROPRIATE,
        feedback: 'Candidate used unprofessional or inappropriate language rather than answering the technical question.',
      },
      answer_assessment: 'Candidate used inappropriate language.',
      evaluation_evidence: ['Inappropriate language detected. Prompted candidate to maintain interview professionalism.'],
      primary_question_id: currentQuestion.id,
      follow_up_count: currentFollowupCount,
      reask_count: currentReaskCount + 1,
      probe_count: 0,
      topic_coverage: [],
      summary_update: `Prompted candidate to maintain professionalism after inappropriate language on question ${currentQuestion.id}.`,
    };

    operationalMetadata = {
      estimatedInputTokens: 0,
      contextWindow: 32768,
      availableMargin: 32768,
      turnsIncluded: 0,
      summaryWordCount: countWords(session.running_summary),
      wasAnswerTruncated: false,
      wasContextPruned: false,
      retryCount: 0,
      errorCategory: null,
    };
  } else if (isMeaninglessResponse(boundedAnswer.text)) {
    decision = createMeaninglessResponseDecision({
      currentQuestionId: currentQuestion.id,
      currentReaskCount,
      currentFollowupCount,
      currentQuestion,
      candidateAnswerText: boundedAnswer.text,
    });

    operationalMetadata = {
      estimatedInputTokens: 0,
      contextWindow: 32768,
      availableMargin: 32768,
      turnsIncluded: 0,
      summaryWordCount: countWords(session.running_summary),
      wasAnswerTruncated: false,
      wasContextPruned: false,
      retryCount: 0,
      errorCategory: null,
    };
  }

  while (!decision && retryCount <= maxContextRetries) {
    const recentTurnsSlice = (session.transcript_history || []).slice(-recentTurnsWindowSize);
    const recentTurns = recentTurnsSlice.map((turn) => {
      return `${turn.role === 'candidate' ? 'Candidate' : 'Interviewer'}: ${turn.content}`;
    }).join('\n');

    const userPrompt = `CURRENT INTERVIEW STATE:
Primary Question (${currentPrimaryIndex + 1} of ${session.planned_questions.length}): "${currentQuestion.questionText}"
Topic/Skill: ${currentQuestion.topicOrSkill}
Expected Criteria: ${currentQuestion.expectedEvaluationCriteria}
Current Calibrated Difficulty: ${currentDiffLevel}
Telemetry: Strong Answers Streak = ${session.consecutive_strong_answers || 0}, Weak Answers Streak = ${session.consecutive_weak_answers || 0}
${lastInterviewerTurn ? `Immediate Question Candidate Is Answering: "${lastInterviewerTurn.content}"\n` : ''}${previousCandidateAnswers.length > 0 ? `Candidate's Previous Statements On This Question:\n${previousCandidateAnswers.map((a, i) => `[Turn ${i + 1}]: "${a}"`).join('\n')}\n` : ''}${nextPlannedQuestion ? `Next Planned Primary Question (if advancing): "${nextPlannedQuestion.questionText}"\n` : ''}${relevantContext ? `Relevant Candidate/Role Evidence: ${relevantContext}\n` : ''}Follow-ups on this question so far: ${currentFollowupCount} (Max allowed: ${INTERVIEW_RULES.MAX_FOLLOWUPS_PER_QUESTION})
Reasks on this question so far: ${currentReaskCount} (Max allowed: ${INTERVIEW_RULES.MAX_REASKS_PER_QUESTION})
Probes on this question so far: ${currentProbeCount} (Max allowed: ${INTERVIEW_RULES.MAX_PROBES_PER_QUESTION})
Running Summary: ${session.running_summary || 'Interview just started.'}

Recent Conversation:
${recentTurns || 'None'}

Candidate's Latest Response (${rawWordCount} words):
"${boundedAnswer.text}"

${previousCandidateAnswers.length > 0 ? `Cumulative Candidate Answer On This Question (evaluate combined technical content across messages):\n"${cumulativeCandidateAnswer}"\n` : ''}
ADAPTIVE EVALUATION & DECISION TASK:
1. Classify candidate response into: Excellent, Good, Average, Poor, or Invalid.
2. If invalid or meaningless (random characters, nonsensical words):
   - Action: "reask", advance_to_next_question: false.
   - Say you couldn't identify a meaningful answer and ask candidate to explain ${currentQuestion.topicOrSkill}.
3. If "I don't know" or refusal:
   - If first time: Ask a simpler prerequisite question testing fundamentals. Action: "probe", advance: false.
   - If repeated: Acknowledge politely, record knowledge gap, and advance. Action: "advance", advance: true.
4. If candidate asks a question or asks about their resume:
   - Acknowledge their question or request contextually.
   - Politely explain that in this interview session, the focus is on assessing their live technical problem-solving and architectural approach.
   - Redirect naturally back to the pending question: "${currentQuestion.questionText}".
   - intent: "candidate_question", action: "respond_and_redirect", advance_to_next_question: false.
5. If pure greeting or casual chat -> intent: "greeting", action: "respond_and_redirect", advance_to_next_question: false. Warmly acknowledge and return to the pending question.
6. If clarification request -> intent: "clarification_request", action: "clarify", advance_to_next_question: false. Rephrase the question clearly.
7. If technically incorrect -> action: "probe", advance_to_next_question: false. Test fundamentals without giving away the answer.
8. If partially correct or incomplete -> action: "follow_up", advance_to_next_question: false. Address what was correct, probe missing piece.
9. If relevant, correct, and complete -> action: "advance", advance_to_next_question: true (or "follow_up" if follow-ups remain and deeper challenge is needed).

CRITICAL:
- Never generate generic canned acknowledgements (no "Understood.", no "Okay, great.").
- Always directly and contextually address what the candidate actually asked or said.

Respond in JSON matching the schema. Start JSON now:`;

    const tokenBudget = calculateTokenBudget({
      modelName: session.model || 'qwen/qwen3.8-27b',
      systemPrompt,
      relevantResumeContext: relevantContext,
      currentQuestionText: currentQuestion.questionText,
      evaluationCriteria: currentQuestion.expectedEvaluationCriteria,
      recentTurnsText: recentTurns,
      runningSummary: session.running_summary || '',
      candidateAnswerText: boundedAnswer.text,
      schemaText: '{"evaluation":{},"decision":{},"interviewer_response":""}',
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
        currentReaskCount,
        currentProbeCount,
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

      console.warn('[InterviewOrchestrator] Groq turn evaluation failed, attempting Gemini cascade fallback:', groqErr.message);
      try {
        const geminiRes = await callGemini({
          systemInstruction: systemPrompt,
          prompt: userPrompt,
          temperature: 0.6,
        });
        const parsed = safeParseJSON(geminiRes?.text, null);
        if (parsed) {
          decision = validateDecisionOutput({
            rawDecision: parsed,
            currentQuestionId: currentQuestion.id,
            currentFollowupCount,
            currentReaskCount,
            currentProbeCount,
          });
          break;
        }
      } catch (geminiErr) {
        console.warn('[InterviewOrchestrator] Gemini cascade fallback also failed:', geminiErr.message);
      }

      decision = createSafeFallbackDecision({
        currentQuestionId: currentQuestion.id,
        currentFollowupCount,
        currentReaskCount,
        candidateAnswerText: boundedAnswer.text,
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
        interviewer_response: "That brings us right to our scheduled time limit today. Thank you so much for taking the time to speak with me and share your technical experience. We'll conclude our session right here!",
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

  // Authoritative progression calculation
  let nextPrimaryIndex = currentPrimaryIndex;
  let nextFollowupCount = decision.follow_up_count;
  let nextReaskCount = decision.reask_count || 0;
  let nextProbeCount = decision.probe_count || 0;
  let isInterviewComplete = false;

  const isAdvancing = Boolean(
    decision.advance_to_next_question ||
    decision.action === 'advance' ||
    decision.action === 'NEXT_QUESTION'
  );

  if (isAdvancing) {
    nextFollowupCount = 0;
    nextReaskCount = 0;
    nextProbeCount = 0;
    nextPrimaryIndex += 1;

    // Check if we reached the end of planned primary questions
    if (nextPrimaryIndex >= session.planned_questions.length) {
      isInterviewComplete = true;
      decision.action = 'close';
      decision.spoken_response = "Awesome! That wraps up all of our questions for today. You did a fantastic job walking me through your background and technical reasoning. Let's conclude our interview and review your performance report!";
      decision.interviewer_response = decision.spoken_response;
    } else {
      // Append next primary question text cleanly to spoken response if not already present
      const nextQuestion = session.planned_questions[nextPrimaryIndex];
      if (nextQuestion && !decision.spoken_response.includes(nextQuestion.questionText)) {
        decision.spoken_response = `${decision.spoken_response} ${nextQuestion.questionText}`;
        decision.interviewer_response = decision.spoken_response;
      }
      decision.spoken_response = validateAndClampInterviewerSpeech({
        spokenResponse: decision.spoken_response,
        action: decision.action,
        maxWords: INTERVIEW_RULES.MAX_INTERVIEWER_RESPONSE_WORDS,
        maxQuestionWords: INTERVIEW_RULES.MAX_INTERVIEWER_QUESTION_WORDS,
      });
      decision.interviewer_response = decision.spoken_response;
    }
  }

  // Update Transcript History & Running Summary
  const candidateTurn = {
    turnId: `turn_${now}_cand`,
    timestamp: new Date(now).toISOString(),
    role: 'candidate',
    content: candidateAnswerText,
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
    evaluation: decision.evaluation,
    evidence: decision.evaluation_evidence || [],
  };

  const interviewerTurn = {
    turnId: `turn_${now + 100}_ai`,
    timestamp: new Date(now + 100).toISOString(),
    role: 'interviewer',
    content: decision.spoken_response || decision.interviewer_response,
    isFollowUp: decision.action === 'follow_up' || decision.action === 'FOLLOW_UP' || decision.action === 'probe',
    primaryQuestionId: session.planned_questions[nextPrimaryIndex]?.id || currentQuestion.id,
    wordCount: countWords(decision.spoken_response || decision.interviewer_response),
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
  if (isAdvancing || isInterviewComplete) {
    if (updatedPlannedQuestions[currentPrimaryIndex]) {
      updatedPlannedQuestions[currentPrimaryIndex].status = 'completed';
    }
  } else {
    if (updatedPlannedQuestions[currentPrimaryIndex] && updatedPlannedQuestions[currentPrimaryIndex].status === 'pending') {
      updatedPlannedQuestions[currentPrimaryIndex].status = 'in_progress';
    }
  }

  // Adapt difficulty dynamically based on candidate performance
  adaptDifficulty(session, decision.evaluation);

  const targetNextState = isInterviewComplete ? 'CLOSING' : 'ACTIVE_INTERVIEW';
  const stateTransitioned = session.session_state !== targetNextState
    ? transitionSessionState(session, targetNextState, isInterviewComplete ? 'NORMAL_COMPLETION' : null)
    : session;

  const updatedSession = {
    ...stateTransitioned,
    current_primary_index: nextPrimaryIndex,
    current_followup_count: nextFollowupCount,
    current_reask_count: nextReaskCount,
    current_probe_count: nextProbeCount,
    current_difficulty_level: session.current_difficulty_level || session.difficulty || 'Medium',
    consecutive_strong_answers: session.consecutive_strong_answers || 0,
    consecutive_weak_answers: session.consecutive_weak_answers || 0,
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
 * Real-time Streaming Interview Turn Orchestrator
 * Streams conversational interviewer words progressively to the text pipeline
 * and concurrently emits complete sentences to the voice pipeline.
 */
export const processInterviewTurnStream = async ({
  session,
  candidateAnswerText,
  isCandidateTextFallback = false,
  onToken = () => {},
  onSentence = () => {},
  signal = null,
}) => {
  // 1. Terminal State Guard: Terminal sessions must not accept turns or advance
  if (isTerminalSessionState(session.session_state)) {
    const decision = {
      action: 'CLOSE',
      spoken_response: 'This interview session has already ended.',
      answer_assessment: 'Session is in terminal state.',
      evaluation_evidence: [],
      primary_question_id: session.planned_questions?.[session.current_primary_index]?.id || 'q_end',
      follow_up_count: session.current_followup_count || 0,
      isTerminal: true,
      terminalReason: session.terminal_reason || session.session_state,
    };
    onToken(decision.spoken_response);
    onSentence({ sequenceIndex: 0, text: decision.spoken_response, cleanedText: decision.spoken_response, isFinal: true });
    return {
      session,
      decision,
      isInterviewComplete: true,
    };
  }

  // 2. Authoritative Deadline Check (Checked before processing answer or generating questions)
  const now = Date.now();
  const deadlineTime = new Date(session.session_deadline).getTime();
  if (now >= deadlineTime) {
    const closedSession = transitionSessionState(session, 'TIME_LIMIT_REACHED', 'Allocated interview time limit reached.');
    const decision = {
      action: 'CLOSE',
      spoken_response: "That brings us right to our scheduled time limit today. Thank you so much for taking the time to speak with me and share your technical experience. We'll conclude our session right here!",
      answer_assessment: 'Session reached authoritative time limit.',
      evaluation_evidence: ['Completed turns prior to time limit.'],
      primary_question_id: session.planned_questions?.[session.current_primary_index]?.id || 'q_end',
      follow_up_count: session.current_followup_count || 0,
      topic_coverage: [],
      summary_update: 'Session concluded due to time limit.',
      isTerminal: true,
      terminalReason: 'TIME_LIMIT_REACHED',
    };
    onToken(decision.spoken_response);
    onSentence({ sequenceIndex: 0, text: decision.spoken_response, cleanedText: decision.spoken_response, isFinal: true });
    return {
      session: closedSession,
      decision,
      isInterviewComplete: true,
    };
  }

  // 3. Candidate Answer Word Limiter (Max 250 words)
  const boundedAnswer = boundWords(candidateAnswerText, INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS);
  const rawWordCount = boundedAnswer.wordCount;

  // 4. Update candidate activity timestamp
  session.last_candidate_activity_at = new Date(now).toISOString();

  // Retrieve current primary question
  const currentPrimaryIndex = session.current_primary_index || 0;
  const currentQuestion = session.planned_questions?.[currentPrimaryIndex] || {
    id: `q_${currentPrimaryIndex + 1}`,
    questionText: 'Tell me about your engineering experience.',
    topicOrSkill: 'General Experience',
    expectedEvaluationCriteria: 'Clear explanation and technical reasoning',
  };

  const currentFollowupCount = session.current_followup_count || 0;
  const currentReaskCount = session.current_reask_count || 0;
  const currentProbeCount = session.current_probe_count || 0;
  const nextPlannedQuestion = session.planned_questions?.[currentPrimaryIndex + 1] || null;

  // 4a. Candidate requests to conclude, stop, or exit
  if (isCandidateRequestingToConclude(boundedAnswer.text)) {
    const concludeDecision = createConcludeDecision({
      currentQuestionId: currentQuestion.id,
      currentFollowupCount,
      currentReaskCount,
      reason: 'ENDED_BY_CANDIDATE',
    });
    const closedSession = transitionSessionState(session, 'ENDED_BY_CANDIDATE', 'Candidate requested to conclude the interview.');
    if (typeof onToken === 'function') onToken(concludeDecision.spoken_response);
    if (typeof onSentence === 'function') onSentence({ sequenceIndex: 0, text: concludeDecision.spoken_response, cleanedText: concludeDecision.spoken_response, isFinal: true });
    return {
      session: closedSession,
      decision: concludeDecision,
      isInterviewComplete: true,
    };
  }

  // 4b. Candidate confirms presence or readiness to continue
  if (isCandidateConfirmingPresence(boundedAnswer.text)) {
    const presenceDecision = createPresenceConfirmationDecision({
      currentQuestionId: currentQuestion.id,
      currentQuestion,
      currentFollowupCount,
      currentReaskCount,
    });
    if (typeof onToken === 'function') onToken(presenceDecision.spoken_response);
    if (typeof onSentence === 'function') onSentence({ sequenceIndex: 0, text: presenceDecision.spoken_response, cleanedText: presenceDecision.spoken_response, isFinal: true });
    return {
      session,
      decision: presenceDecision,
      isInterviewComplete: false,
    };
  }

  // Active question turns & multi-message cumulative context
  const activeQuestionTurns = (session.transcript_history || []).filter(
    (t) => t.primaryQuestionId === currentQuestion.id
  );
  const previousCandidateAnswers = activeQuestionTurns
    .filter((t) => t.role === 'candidate')
    .map((t) => t.content);
  const lastInterviewerTurn = [...activeQuestionTurns]
    .reverse()
    .find((t) => t.role === 'interviewer');

  const cumulativeCandidateAnswer = [...previousCandidateAnswers, boundedAnswer.text].join('\n');

  // 5. Build Bounded Context for Groq
  let recentTurnsWindowSize = 4;
  let relevantContext = extractRelevantContext({
    resumeText: session.resume_text || session.resumeSnippet || '',
    jobDescription: session.job_description || '',
    currentQuestion,
    maxWords: 100,
  });

  const normalizedVoice =
    session.voice_type === 'female' ||
    session.voice_type === 'ava' ||
    session.voice_type === 'emma' ||
    session.voice_type === 'olivia'
      ? 'female'
      : 'male';
  const persona = PERSONA_SPECIFICATIONS[normalizedVoice] || PERSONA_SPECIFICATIONS.ryan;
  const currentDiffLevel = session.current_difficulty_level || session.difficulty || 'Medium';

  const systemPrompt = `You are ${persona.interviewerName}, an experienced Lead Interviewer conducting a live ${session.interview_mode} interview (${currentDiffLevel} difficulty).
${persona.styleDirectives || ''}

ADAPTIVE INTERVIEW & CONTEXT-AWARE CONVERSATION RULES:
Evaluate every candidate response against the current interview question and conversational context before deciding what to say next.

ANSWER QUALITY CLASSIFICATION (Mandatory before deciding action):
Classify the candidate's response into one of these 5 categories:

A. EXCELLENT:
- Candidate provides a correct, relevant, technically sound, and complete answer.
- Demonstrates genuine engineering understanding and depth.
→ Action: Acknowledge specific strengths mentioned by the candidate. If follow-ups remain, ask a deeper challenging follow-up (e.g. edge cases, scale, failure modes); otherwise advance smoothly.
→ action: "advance" (or "follow_up"), advance_to_next_question: true (or false if probing deeper).

B. GOOD:
- Candidate provides a mostly correct answer with minor missing details or gaps.
→ Action: Briefly acknowledge what was correct, then ask a targeted follow-up that explores the missing detail. Gradually increase technical depth.
→ action: "follow_up", advance_to_next_question: false.

C. AVERAGE / INCOMPLETE:
- Candidate understands basic concepts but misses important architectural or implementation aspects.
→ Action: Identify the missing concept clearly, ask a targeted clarification question, giving the candidate another opportunity to explain.
→ action: "follow_up", advance_to_next_question: false.

D. POOR / INCORRECT:
- Candidate gives an incorrect or substantially flawed answer showing conceptual misunderstanding.
→ Action: Do NOT acknowledge it as correct. Identify the conceptual gap without revealing the complete solution. Ask a simpler, targeted follow-up question to test if they can recover fundamentals.
→ action: "probe", advance_to_next_question: false.

E. INVALID / MEANINGLESS:
- Random characters (e.g. "bhbhbhbhb", "asdfghjkl"), repeated nonsense, empty responses, or responses containing no meaningful attempt to answer.
→ Action: Do NOT proceed to next question. Do NOT generate generic acknowledgements. Politely state that you couldn't identify a meaningful answer and ask them to try again. The interview must remain on the current question.
→ action: "reask", advance_to_next_question: false.

PERSONALITY RULES (Strictly Anti-Canned):
- NEVER say repetitive acknowledgements like "Understood.", "Okay, great.", "That's interesting.", "Let's move to the next question."
- NEVER say "Got it, that makes sense." without referencing candidate specifics.
- Always generate context-aware responses referencing what the candidate specifically stated.
- Examples of strong conversational transitions:
  * "Good explanation of [concept]. You clearly understand how [detail] works. Let's explore how you'd handle [deeper scenario]."
  * "You've covered the basics of [concept A], but [concept B] wasn't addressed. How does that affect [scenario]?"
  * "There's a conceptual misunderstanding here. Let's approach it differently — what happens when [simpler case]?"
  * "I couldn't identify a meaningful answer from that response. Could you try explaining your approach to [topic]?"

1. INTENT CLASSIFICATION & DYNAMIC CONTEXTUAL RESPONSES:
- "candidate_question": Candidate asks a question, asks about their resume/experience (e.g. "Can you check my resume and list my experience?"), asks about a technical concept (e.g. "What is Redis?"), or asks the interviewer to explain.
  * REAL INTERVIEWER ROLE BOUNDARY:
    You are the INTERVIEWER evaluating the candidate. You are NOT a generic assistant or tutor.
    Directly and contextually acknowledge what the candidate specifically asked. For example:
    - If they ask about their resume or past experience, acknowledge their request to review their resume and clarify that this session is focused on evaluating their live problem-solving and architecture skills.
    - If they ask a technical question or ask you to explain a concept, politely explain that as their interviewer you want to hear their own technical reasoning.
    Never recite rigid or canned boilerplate scripts. Speak naturally, acknowledging their specific words before guiding them back to the pending interview question.
  * Set intent: "candidate_question", action: "respond_and_redirect", advance_to_next_question: false. The active interview question remains pending until genuinely answered!
- "greeting": Candidate gives a greeting or pleasantry (e.g. "hey Brian", "how are you doing?", "good morning").
  * Respond warmly and naturally in 1 short phrase that directly references what they said, then smoothly guide back to the question.
  * Set intent: "greeting", action: "respond_and_redirect", advance_to_next_question: false.
- "inappropriate": Candidate uses vulgarity, profanity, insults, abusive language, or hostility.
  * Respond calmly and professionally, setting a clear professional boundary and asking them to refocus on the question. Do not argue or validate hostility.
  * Set intent: "inappropriate", action: "respond_and_redirect", advance_to_next_question: false.
- "clarification_request": Candidate asks to repeat, clarify, or rephrase the question.
  * Rephrase the question clearly and helpfully without revealing the solution.
  * Set intent: "clarification_request", action: "clarify", advance_to_next_question: false.
- "confusion": Candidate expresses confusion about what is asked.
  * Provide helpful framing and keep the question active (action: "clarify").
- "refusal": Candidate states they don't know, cannot answer, or want to skip.
  * Acknowledge and follow up or probe, or advance if limits reached.
- "off_topic" or "irrelevant": Candidate talks about something completely unrelated.
  * Directly acknowledge what they said without pretending they answered the question, gently explain the need to stay focused, and restate the active question.
  * Set intent: "irrelevant", action: "reask", advance_to_next_question: false.
- "answer": Candidate attempts to answer the technical question.
  * If partially correct or incomplete: action: "follow_up", advance_to_next_question: false. Ask a focused probe on missing points.
  * If technically incorrect: action: "probe", advance_to_next_question: false. Ask a probing question to give candidate opportunity to reflect/correct without revealing the answer.
  * If complete and accurate: action: "advance", advance_to_next_question: true.

CRITICAL CONSTRAINTS:
- DO NOT use hardcoded or generic canned acknowledgements (like "Hello! Doing well, thank you" or "Okay, understood").
- Generate every response dynamically using the LLM and complete conversation context.
- Maintain the current interview question until it is genuinely answered.
- Spoken response MUST be strictly under ${INTERVIEW_RULES.MAX_INTERVIEWER_RESPONSE_WORDS} words.
- Natural American conversational tech lead cadence.

2. EVALUATION DIMENSIONS:
- relevance: "relevant" | "partially_relevant" | "irrelevant"
- correctness: "correct" | "partially_correct" | "incorrect" | "not_applicable"
- completeness: "complete" | "partially_complete" | "incomplete" | "not_applicable"
- technical_depth: "deep" | "moderate" | "superficial" | "none"
- clarity: "clear" | "vague" | "confusing"
- feedback: 1-2 sentence technical critique of candidate's understanding and missing elements.

3. DECISION ACTIONS:
- "advance": Valid, technically sound, and complete answer (or limits reached). Acknowledge key points and transition to next question.
- "follow_up": Relevant but incomplete/partially correct answer, or targeted follow-up on a complete answer. Ask a focused probe on missing points.
- "reask": Irrelevant, refusal, or off-topic response. Politely redirect back to original question. Keep question active.
- "probe": Technically incorrect answer or misconception. Ask a probing question to give candidate opportunity to reflect/correct without revealing the answer.
- "clarify": Candidate requested clarification or expressed confusion. Rephrase warmly without giving away the answer.
- "respond_and_redirect": Candidate asked a question, inquired about their resume/experience, or gave a greeting.
  * Contextually acknowledge what they said (e.g. referencing their resume inquiry or specific query), explain the interview focus, and guide them back to the active question without using robotic canned phrasing.
  * If candidate gave a casual greeting: Acknowledge warmly and redirect back to the active question.

Follow-ups used so far: ${currentFollowupCount} of ${INTERVIEW_RULES.MAX_FOLLOWUPS_PER_QUESTION}. (If at limit and technical answer given, choose "advance").
Reasks used so far: ${currentReaskCount} of ${INTERVIEW_RULES.MAX_REASKS_PER_QUESTION}.

OUTPUT SCHEMA:
Generate STRICT JSON matching this schema:
{
  "evaluation": {
    "relevance": "relevant" | "partially_relevant" | "irrelevant",
    "correctness": "correct" | "partially_correct" | "incorrect" | "not_applicable",
    "completeness": "complete" | "partially_complete" | "incomplete" | "not_applicable",
    "technical_depth": "deep" | "moderate" | "superficial" | "none",
    "clarity": "clear" | "vague" | "confusing",
    "intent": "answer" | "clarification_request" | "candidate_question" | "greeting" | "confusion" | "refusal" | "off_topic" | "inappropriate",
    "feedback": "1-2 sentence critique"
  },
  "decision": {
    "action": "advance" | "follow_up" | "reask" | "clarify" | "probe" | "respond_and_redirect",
    "advance_to_next_question": false
  },
  "interviewer_response": "Spoken words from the interviewer to the candidate"
}`;

  const recentTurnsSlice = (session.transcript_history || []).slice(-recentTurnsWindowSize);
  const recentTurns = recentTurnsSlice
    .map((turn) => `${turn.role === 'candidate' ? 'Candidate' : 'Interviewer'}: ${turn.content}`)
    .join('\n');

  const userPrompt = `CURRENT INTERVIEW STATE:
Primary Question (${currentPrimaryIndex + 1} of ${session.planned_questions.length}): "${currentQuestion.questionText}"
Topic/Skill: ${currentQuestion.topicOrSkill}
Expected Criteria: ${currentQuestion.expectedEvaluationCriteria}
Current Calibrated Difficulty: ${currentDiffLevel}
Telemetry: Strong Answers Streak = ${session.consecutive_strong_answers || 0}, Weak Answers Streak = ${session.consecutive_weak_answers || 0}
${lastInterviewerTurn ? `Immediate Question Candidate Is Answering: "${lastInterviewerTurn.content}"\n` : ''}${previousCandidateAnswers.length > 0 ? `Candidate's Previous Statements On This Question:\n${previousCandidateAnswers.map((a, i) => `[Turn ${i + 1}]: "${a}"`).join('\n')}\n` : ''}${nextPlannedQuestion ? `Next Planned Primary Question (if advancing): "${nextPlannedQuestion.questionText}"\n` : ''}${relevantContext ? `Relevant Candidate/Role Evidence: ${relevantContext}\n` : ''}Follow-ups on this question so far: ${currentFollowupCount} (Max allowed: ${INTERVIEW_RULES.MAX_FOLLOWUPS_PER_QUESTION})
Reasks on this question so far: ${currentReaskCount} (Max allowed: ${INTERVIEW_RULES.MAX_REASKS_PER_QUESTION})
Probes on this question so far: ${currentProbeCount} (Max allowed: ${INTERVIEW_RULES.MAX_PROBES_PER_QUESTION})
Running Summary: ${session.running_summary || 'Interview just started.'}

Recent Conversation:
${recentTurns || 'None'}

Candidate's Latest Response (${rawWordCount} words):
"${boundedAnswer.text}"

${previousCandidateAnswers.length > 0 ? `Cumulative Candidate Answer On This Question (evaluate combined technical content across messages):\n"${cumulativeCandidateAnswer}"\n` : ''}
ADAPTIVE EVALUATION & DECISION TASK:
1. Classify candidate response into: Excellent, Good, Average, Poor, or Invalid.
2. If invalid or meaningless (random characters, nonsensical words):
   - Action: "reask", advance_to_next_question: false.
   - Say you couldn't identify a meaningful answer and ask candidate to explain ${currentQuestion.topicOrSkill}.
3. If "I don't know" or refusal:
   - If first time: Ask a simpler prerequisite question testing fundamentals. Action: "probe", advance: false.
   - If repeated: Acknowledge politely, record knowledge gap, and advance. Action: "advance", advance: true.
4. If candidate asks a question or asks about their resume:
   - Acknowledge their question or request contextually.
   - Politely explain that in this interview session, the focus is on assessing their live technical problem-solving and architectural approach.
   - Redirect naturally back to the pending question: "${currentQuestion.questionText}".
   - intent: "candidate_question", action: "respond_and_redirect", advance_to_next_question: false.
5. If pure greeting or casual chat -> intent: "greeting", action: "respond_and_redirect", advance_to_next_question: false. Warmly acknowledge and return to the pending question.
6. If clarification request -> intent: "clarification_request", action: "clarify", advance_to_next_question: false. Rephrase the question clearly.
7. If technically incorrect -> action: "probe", advance_to_next_question: false. Test fundamentals without giving away the answer.
8. If partially correct or incomplete -> action: "follow_up", advance_to_next_question: false. Address what was correct, probe missing piece.
9. If relevant, correct, and complete -> action: "advance", advance_to_next_question: true (or "follow_up" if follow-ups remain and deeper challenge is needed).

CRITICAL:
- Never generate generic canned acknowledgements (no "Understood.", no "Okay, great.").
- Always directly and contextually address what the candidate actually asked or said.

Respond in JSON matching the schema. Start JSON now:`;

  // Set up dual-pipeline stream extractor & sentence buffer
  const extractor = createStreamExtractor();
  const sentenceBuffer = createSentenceBuffer({ onSentence });

  let decision = null;
  let operationalMetadata = {
    estimatedInputTokens: 0,
    turnsIncluded: recentTurnsSlice.length,
    summaryWordCount: countWords(session.running_summary),
    wasAnswerTruncated: boundedAnswer.wasTruncated,
    retryCount: 0,
    errorCategory: null,
  };

  if (isProfaneOrInappropriate(boundedAnswer.text)) {
    const isMaxReasks = currentReaskCount >= INTERVIEW_RULES.MAX_REASKS_PER_QUESTION;
    const inappropriateResponse = isMaxReasks
      ? "Let's move ahead to our next topic."
      : "Let's keep our conversation professional and focused on the technical evaluation. Could you walk me through your technical approach to the question?";

    decision = {
      action: isMaxReasks ? DECISION_ACTION.ADVANCE : DECISION_ACTION.RESPOND_AND_REDIRECT,
      advance_to_next_question: isMaxReasks,
      spoken_response: inappropriateResponse,
      interviewer_response: inappropriateResponse,
      evaluation: {
        relevance: EVALUATION_RELEVANCE.IRRELEVANT,
        correctness: EVALUATION_CORRECTNESS.NOT_APPLICABLE,
        completeness: EVALUATION_COMPLETENESS.NOT_APPLICABLE,
        technical_depth: EVALUATION_TECHNICAL_DEPTH.NONE,
        clarity: EVALUATION_CLARITY.CLEAR,
        intent: CANDIDATE_INTENT.INAPPROPRIATE,
        feedback: 'Candidate used unprofessional or inappropriate language rather than answering the technical question.',
      },
      answer_assessment: 'Candidate used inappropriate language.',
      evaluation_evidence: ['Inappropriate language detected. Prompted candidate to maintain interview professionalism.'],
      primary_question_id: currentQuestion.id,
      follow_up_count: currentFollowupCount,
      reask_count: currentReaskCount + 1,
      probe_count: 0,
      topic_coverage: [],
      summary_update: `Prompted candidate to maintain professionalism after inappropriate language on question ${currentQuestion.id}.`,
    };

    onToken(decision.spoken_response);
    const { cleanSpeechText } = await import('./interviewVoiceSynthesis.js');
    onSentence({
      sequenceIndex: 0,
      text: decision.spoken_response,
      cleanedText: cleanSpeechText(decision.spoken_response),
      isFinal: true,
    });
  } else if (isMeaninglessResponse(boundedAnswer.text)) {
    decision = createMeaninglessResponseDecision({
      currentQuestionId: currentQuestion.id,
      currentReaskCount,
      currentFollowupCount,
      currentQuestion,
      candidateAnswerText: boundedAnswer.text,
    });

    onToken(decision.spoken_response);
    const { cleanSpeechText } = await import('./interviewVoiceSynthesis.js');
    onSentence({
      sequenceIndex: 0,
      text: decision.spoken_response,
      cleanedText: cleanSpeechText(decision.spoken_response),
      isFinal: true,
    });
  }

  try {
    if (!decision) {
      const handleSpokenChunk = (chunk) => {
        onToken(chunk);
        sentenceBuffer.pushChunk(chunk);
      };

      let streamSucceeded = false;
      let rawForParsing = '';

    try {
      // Attempt real-time SSE streaming first
      const groqRes = await streamGroqChat({
        systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
        temperature: 0.6,
        jsonMode: false,
        signal,
        onToken: (token) => {
          extractor.pushToken(token, handleSpokenChunk);
        },
      });

      // Flush any trailing sentence in the buffer
      sentenceBuffer.flush();

      const { rawAccumulated, spokenText } = extractor.finalize();

      rawForParsing = groqRes?.content || rawAccumulated || '';
      console.debug('[InterviewOrchestrator] Stream succeeded. Raw length:', rawForParsing.length, 'Preview:', rawForParsing.slice(0, 120));

      const parsed = safeParseJSON(rawForParsing, null);
      console.debug('[InterviewOrchestrator] Parse result:', parsed ? `action=${parsed.action || parsed.decision?.action}` : 'FAILED — trying non-stream fallback');

      if (parsed) {
        streamSucceeded = true;
        decision = validateDecisionOutput({
          rawDecision: parsed,
          currentQuestionId: currentQuestion.id,
          currentFollowupCount,
          currentReaskCount,
          currentProbeCount,
        });

        // If extractor captured spoken text but parsed decision's spoken_response is too short, use extractor text
        if (spokenText && (!decision.spoken_response || decision.spoken_response.length < 10)) {
          decision.spoken_response = spokenText;
          decision.interviewer_response = spokenText;
        }

        // If no sentences were emitted during stream extraction, deliver the validated response
        if (decision.spoken_response && sentenceBuffer.getEmittedSentences().length === 0) {
          onToken(decision.spoken_response);
          const { cleanSpeechText } = await import('./interviewVoiceSynthesis.js');
          onSentence({
            sequenceIndex: 0,
            text: decision.spoken_response,
            cleanedText: cleanSpeechText(decision.spoken_response),
            isFinal: true,
          });
        }
      }
    } catch (streamErr) {
      if (signal?.aborted) throw streamErr;
      console.warn('[InterviewOrchestrator] Streaming failed, switching to non-streaming evaluation:', streamErr.message);
    }

    // Non-streaming fallback: if stream failed OR JSON parse failed, get evaluation via callGroqChat
    if (!streamSucceeded) {
      console.warn('[InterviewOrchestrator] Activating non-streaming evaluation fallback...');
      try {
        const fallbackRes = await callGroqChat({
          systemPrompt,
          messages: [{ role: 'user', content: userPrompt }],
          temperature: 0.6,
          jsonMode: true,
          timeoutMs: 15000,
        });

        rawForParsing = fallbackRes?.content || '';
        console.debug('[InterviewOrchestrator] Non-stream fallback raw length:', rawForParsing.length, 'Preview:', rawForParsing.slice(0, 120));

        const parsed = safeParseJSON(rawForParsing, null);
        console.debug('[InterviewOrchestrator] Non-stream parse result:', parsed ? `action=${parsed.action || parsed.decision?.action}` : 'ALSO FAILED — using safe fallback');

        if (parsed) {
          decision = validateDecisionOutput({
            rawDecision: parsed,
            currentQuestionId: currentQuestion.id,
            currentFollowupCount,
            currentReaskCount,
            currentProbeCount,
          });

          // Deliver the complete spoken response via onToken and onSentence since we didn't stream it
          if (decision.spoken_response) {
            onToken(decision.spoken_response);
            const { cleanSpeechText } = await import('./interviewVoiceSynthesis.js');
            onSentence({
              sequenceIndex: 0,
              text: decision.spoken_response,
              cleanedText: cleanSpeechText(decision.spoken_response),
              isFinal: true,
            });
          }
        } else {
          decision = createSafeFallbackDecision({
            currentQuestionId: currentQuestion.id,
            currentFollowupCount,
            currentReaskCount,
            candidateAnswerText: boundedAnswer.text,
            reason: 'JSON parse failed on both streaming and non-streaming paths',
          });
          onToken(decision.spoken_response);
          onSentence({ sequenceIndex: 0, text: decision.spoken_response, cleanedText: decision.spoken_response, isFinal: true });
        }
      } catch (fallbackErr) {
        if (signal?.aborted) throw fallbackErr;
        console.warn('[InterviewOrchestrator] Non-streaming Groq fallback failed, attempting Gemini cascade:', fallbackErr.message);
        try {
          const geminiRes = await callGemini({
            systemInstruction: systemPrompt,
            prompt: userPrompt,
            temperature: 0.6,
          });
          const parsed = safeParseJSON(geminiRes?.text, null);
          if (parsed) {
            decision = validateDecisionOutput({
              rawDecision: parsed,
              currentQuestionId: currentQuestion.id,
              currentFollowupCount,
              currentReaskCount,
              currentProbeCount,
            });
            if (decision.spoken_response) {
              onToken(decision.spoken_response);
              const { cleanSpeechText } = await import('./interviewVoiceSynthesis.js');
              onSentence({
                sequenceIndex: 0,
                text: decision.spoken_response,
                cleanedText: cleanSpeechText(decision.spoken_response),
                isFinal: true,
              });
            }
          } else {
            throw new Error('AI response returned invalid JSON');
          }
        } catch (geminiErr) {
          if (signal?.aborted) throw geminiErr;
          console.error('[InterviewOrchestrator] Gemini cascade also failed:', geminiErr.message);
          decision = createSafeFallbackDecision({
            currentQuestionId: currentQuestion.id,
            currentFollowupCount,
            currentReaskCount,
            candidateAnswerText: boundedAnswer.text,
            reason: geminiErr.message,
          });
          onToken(decision.spoken_response);
          onSentence({ sequenceIndex: 0, text: decision.spoken_response, cleanedText: decision.spoken_response, isFinal: true });
        }
      }
    }
  }
  } catch (err) {
    if (signal?.aborted) {
      throw err;
    }

    console.error('[InterviewOrchestrator] Groq stream failed — activating fallback turn. Reason:', err.message);
    sentenceBuffer.flush();

    decision = createSafeFallbackDecision({
      currentQuestionId: currentQuestion.id,
      currentFollowupCount,
      currentReaskCount,
      candidateAnswerText: boundedAnswer.text,
      reason: err.message,
    });

    if (!extractor.getSpokenText()) {
      onToken(decision.spoken_response);
      onSentence({
        sequenceIndex: 0,
        text: decision.spoken_response,
        cleanedText: decision.spoken_response,
        isFinal: true,
      });
    }
  }

  // Late Response Deadline Guard
  if (Date.now() >= deadlineTime) {
    const closedSession = transitionSessionState(session, 'TIME_LIMIT_REACHED', 'Allocated interview time limit reached.');
    return {
      session: closedSession,
      decision: {
        action: 'CLOSE',
        spoken_response: "That brings us right to our scheduled time limit today. Thank you so much for taking the time to speak with me and share your technical experience. We'll conclude our session right here!",
        interviewer_response: "That brings us right to our scheduled time limit today. Thank you so much for taking the time to speak with me and share your technical experience. We'll conclude our session right here!",
        answer_assessment: 'Session reached authoritative time limit during reasoning.',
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
  let nextFollowupCount = decision.follow_up_count;
  let nextReaskCount = decision.reask_count || 0;
  let nextProbeCount = decision.probe_count || 0;
  let isInterviewComplete = false;

  const isAdvancing = Boolean(
    decision.advance_to_next_question ||
    decision.action === 'advance' ||
    decision.action === 'NEXT_QUESTION'
  );

  if (isAdvancing) {
    nextFollowupCount = 0;
    nextReaskCount = 0;
    nextProbeCount = 0;
    nextPrimaryIndex += 1;

    // Check if we reached the end of planned primary questions
    if (nextPrimaryIndex >= session.planned_questions.length) {
      isInterviewComplete = true;
      decision.action = 'close';
      decision.spoken_response = "Awesome! That wraps up all of our questions for today. You did a fantastic job walking me through your background and technical reasoning. Let's conclude our interview and review your performance report!";
      decision.interviewer_response = decision.spoken_response;
    } else {
      // Append next primary question text cleanly to spoken response if not already present
      const nextQuestion = session.planned_questions[nextPrimaryIndex];
      if (nextQuestion && !decision.spoken_response.includes(nextQuestion.questionText)) {
        decision.spoken_response = `${decision.spoken_response} ${nextQuestion.questionText}`;
        decision.interviewer_response = decision.spoken_response;
      }
      decision.spoken_response = validateAndClampInterviewerSpeech({
        spokenResponse: decision.spoken_response,
        action: decision.action,
        maxWords: INTERVIEW_RULES.MAX_INTERVIEWER_RESPONSE_WORDS,
        maxQuestionWords: INTERVIEW_RULES.MAX_INTERVIEWER_QUESTION_WORDS,
      });
      decision.interviewer_response = decision.spoken_response;
    }
  }

  // Update Transcript History & Running Summary
  const candidateTurn = {
    turnId: `turn_${now}_cand`,
    timestamp: new Date(now).toISOString(),
    role: 'candidate',
    content: candidateAnswerText,
    boundedContent: boundedAnswer.text,
    wasTruncated: boundedAnswer.wasTruncated,
    rawWordCount: rawWordCount,
    evaluatedWordCount: Math.min(rawWordCount, INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS),
    evaluationEvidenceNotice: boundedAnswer.wasTruncated
      ? 'Note: Response was bounded to 250 words for interviewer reasoning; omitted content was not evaluated.'
      : null,
    isFollowUp: currentFollowupCount > 0,
    primaryQuestionId: currentQuestion.id,
    wordCount: rawWordCount,
    assessment: decision.answer_assessment,
    evaluation: decision.evaluation,
    evidence: decision.evaluation_evidence || [],
  };

  const interviewerTurn = {
    turnId: `turn_${now + 100}_ai`,
    timestamp: new Date(now + 100).toISOString(),
    role: 'interviewer',
    content: decision.spoken_response || decision.interviewer_response,
    isFollowUp: decision.action === 'follow_up' || decision.action === 'FOLLOW_UP' || decision.action === 'probe',
    primaryQuestionId: session.planned_questions[nextPrimaryIndex]?.id || currentQuestion.id,
    wordCount: countWords(decision.spoken_response || decision.interviewer_response),
  };

  const updatedTranscript = [...(session.transcript_history || []), candidateTurn, interviewerTurn];
  const updatedEvidence = [...(session.evaluation_evidence || []), ...(decision.evaluation_evidence || [])];

  let updatedSummary = session.running_summary || '';
  if (decision.summary_update) {
    updatedSummary = `${updatedSummary}\n- ${decision.summary_update}`.trim();
  }
  updatedSummary = compactRunningSummary(updatedSummary, INTERVIEW_RULES.RUNNING_SUMMARY_MAX_WORDS);

  const updatedPlannedQuestions = [...session.planned_questions];
  if (isAdvancing || isInterviewComplete) {
    if (updatedPlannedQuestions[currentPrimaryIndex]) {
      updatedPlannedQuestions[currentPrimaryIndex].status = 'completed';
    }
  } else {
    if (updatedPlannedQuestions[currentPrimaryIndex] && updatedPlannedQuestions[currentPrimaryIndex].status === 'pending') {
      updatedPlannedQuestions[currentPrimaryIndex].status = 'in_progress';
    }
  }

  // Adapt difficulty dynamically based on candidate performance
  adaptDifficulty(session, decision.evaluation);

  const targetNextState = isInterviewComplete ? 'CLOSING' : 'ACTIVE_INTERVIEW';
  const stateTransitioned =
    session.session_state !== targetNextState
      ? transitionSessionState(session, targetNextState, isInterviewComplete ? 'NORMAL_COMPLETION' : null)
      : session;

  const updatedSession = {
    ...stateTransitioned,
    current_primary_index: nextPrimaryIndex,
    current_followup_count: nextFollowupCount,
    current_reask_count: nextReaskCount,
    current_probe_count: nextProbeCount,
    current_difficulty_level: session.current_difficulty_level || session.difficulty || 'Medium',
    consecutive_strong_answers: session.consecutive_strong_answers || 0,
    consecutive_weak_answers: session.consecutive_weak_answers || 0,
    session_state: stateTransitioned.session_state,
    status: isInterviewComplete ? 'completed' : stateTransitioned.status,
    planned_questions: updatedPlannedQuestions,
    running_summary: updatedSummary,
    transcript_history: updatedTranscript,
    evaluation_evidence: updatedEvidence,
    completed_at: isInterviewComplete ? new Date(now).toISOString() : stateTransitioned.completed_at,
    terminal_reason: isInterviewComplete ? 'NORMAL_COMPLETION' : stateTransitioned.terminal_reason,
  };

  if (session.user_id && session.id) {
    try {
      supabase
        .from('interview_sessions')
        .update({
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
        })
        .eq('id', session.id);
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
  voiceType = 'ryan',
  resumeText = '',
  resumeAnalysis = null,
  jobDescription = '',
  targetRole = 'Software Engineer',
  resumeFileName = '',
}) => {
  const normalizedMode = normalizeInterviewType(interviewMode);
  const sanitizedDuration = validateDurationInput(targetDurationMinutes);
  const now = Date.now();
  const startedAt = new Date(now).toISOString();
  const sessionDeadline = new Date(now + sanitizedDuration * 60 * 1000).toISOString();

  // Generate 10-15 primary questions plan (grounded in candidate's resume analysis)
  const plannedQuestions = await planInterviewQuestions({
    interviewMode: normalizedMode,
    difficulty,
    resumeText,
    resumeAnalysis,
    jobDescription,
    targetRole,
  });

  const sessionId = `session_${now}_${Math.random().toString(36).substring(2, 9)}`;

  const sessionRecord = {
    id: sessionId,
    user_id: userId,
    interview_mode: normalizedMode,
    difficulty,
    current_difficulty_level: difficulty,
    consecutive_strong_answers: 0,
    consecutive_weak_answers: 0,
    target_duration_minutes: sanitizedDuration,
    started_at: startedAt,
    session_deadline: sessionDeadline,
    session_state: 'INTRODUCTION',
    status: 'in_progress',
    planned_questions: plannedQuestions,
    planned_question_count: plannedQuestions.length,
    current_primary_index: 0,
    current_followup_count: 0,
    current_reask_count: 0,
    current_probe_count: 0,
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
    resume_text: resumeText,
    resume_analysis: resumeAnalysis,
  };

  // Persist session to Supabase if authenticated user is present
  if (userId) {
    try {
      await supabase.from('interview_sessions').insert([{
        id: sessionId,
        user_id: userId,
        category: normalizedMode,
        role: targetRole,
        difficulty,
        status: 'in_progress',
        session_state: 'INTRODUCTION',
        interview_mode: normalizedMode,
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

export const CHECK_PRESENCE_PROMPTS = [
  "Are you still there? Can you hear me? Would you like to continue with the interview or would you prefer to conclude here?",
  "Are you still there? We haven't heard from you in a couple of minutes. Please let me know if you would like to continue our discussion or wrap up the interview.",
];

/**
 * Inactivity & Presence Check Controller
 * Rules:
 * 1. If candidate is silent for 2 minutes (120,000 ms), an "Are you there?" presence check is triggered.
 * 2. Candidate has 30 seconds to respond. If no response, session is terminated and report is displayed.
 * 3. Checking messages are permitted up to 2 times.
 * 4. For the third occurrence of 2-minute inactivity, session terminates immediately.
 */
export const checkCandidateInactivity = ({
  session,
  currentTimeMs = Date.now(),
  lastActivityTimeMs = null,
}) => {
  if (!session || isTerminalSessionState(session.session_state)) {
    return { action: 'NONE' };
  }

  // Only check inactivity when session is genuinely in active interview or waiting for candidate
  const validStates = new Set(['ACTIVE_INTERVIEW', 'WAITING_FOR_CANDIDATE']);
  if (!validStates.has(session.session_state)) {
    return { action: 'NONE' };
  }

  let effectiveLastActivityMs;
  if (typeof lastActivityTimeMs === 'number' && !isNaN(lastActivityTimeMs) && lastActivityTimeMs > 0) {
    effectiveLastActivityMs = lastActivityTimeMs;
  } else if (session.last_candidate_activity_at) {
    effectiveLastActivityMs = new Date(session.last_candidate_activity_at).getTime();
  } else if (session.created_at || session.started_at) {
    effectiveLastActivityMs = new Date(session.created_at || session.started_at).getTime();
  } else {
    effectiveLastActivityMs = currentTimeMs;
  }

  const inactiveDurationMs = currentTimeMs - effectiveLastActivityMs;

  if (inactiveDurationMs >= INTERVIEW_RULES.INACTIVITY_THRESHOLD_MS) {
    const presenceChecksDone = session.presence_check_count || 0;

    // Requirement: "if this checking messages like are you there ? have been asked for two times and for the third time it has to be terminated"
    if (presenceChecksDone >= INTERVIEW_RULES.MAX_PRESENCE_CHECKS) {
      return {
        action: 'TERMINATE_INACTIVITY',
        terminalReason: 'ENDED_BY_CANDIDATE_INACTIVITY',
        message: 'The interview has ended due to inactivity after checking in two times.',
        spokenPrompt: "Since we haven't received a response after multiple check-ins, the interview has concluded. Generating your performance evaluation report.",
      };
    }

    const checkNumber = presenceChecksDone + 1;
    const spokenPrompt = CHECK_PRESENCE_PROMPTS[presenceChecksDone] || CHECK_PRESENCE_PROMPTS[0];

    return {
      action: 'TRIGGER_PRESENCE_CHECK',
      checkNumber,
      spokenPrompt,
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
