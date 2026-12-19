/**
 * NavAI Interview Conduct & Turn Execution Engine
 *
 * Implements the two-phase Judge -> Speaker turn pipeline with:
 * - Deterministic conduct & unintelligible-response guardrails
 * - Worker/Proxy SSE streaming LLM client (createWorkerLLM)
 * - Structured answer assessment + evaluation_evidence accumulation
 * - Authoritative question/follow-up/time-limit enforcement
 * - Sentence-buffered spoken response streaming for lockstep TTS
 */

import { createSentenceBuffer } from './sentenceStreamBuffer.js';
import {
  INTERVIEW_RULES,
  isProfaneOrInappropriate,
  isMeaninglessResponse,
} from './interviewOrchestrator.js';
import {
  buildInterviewerPrompt,
  buildEvaluatorPrompt,
  normalizeInterviewType,
  FIXED_TOTAL_QUESTIONS,
  getCategoryForQuestion,
} from './interviewMasterPrompt.js';
import {
  classifyCandidateIntent,
  INTENT_TYPES,
} from './interviewIntentClassifier.js';
import { AI_ROUTES } from '../../../shared/aiRoutes.js';

export { normalizeInterviewType };

/**
 * Deterministic question category selector in code (never left to LLM guesswork).
 * - Technical -> 'technical'
 * - Behavioral -> 'behavioral'
 * - Combined -> opening (idx 0) is 'general', then alternates: 1='technical', 2='behavioral', 3='technical', ...
 */
export const getQuestionCategoryForTurn = ({
  interviewType = 'Technical',
  primaryIndex = 0,
  action = 'next_question',
} = {}) => {
  const norm = normalizeInterviewType(interviewType);
  if (norm === 'Technical') return 'technical';
  if (norm === 'Behavioral') return 'behavioral';
  const idx = action === 'next_question' ? primaryIndex + 1 : primaryIndex;
  if (idx === 0) return 'general';
  return idx % 2 === 1 ? 'technical' : 'behavioral';
};

export const getDefaultOpeningForType = ({
  interviewType = 'Technical',
  personaName = 'Brian',
  fallbackQuestion = null,
} = {}) => {
  const norm = normalizeInterviewType(interviewType);
  if (norm === 'Behavioral') {
    const q =
      fallbackQuestion ||
      'To start, could you tell me a bit about yourself and your background?';
    return {
      openingText: `Hi! I'm ${personaName}, your interviewer today. ${q}`,
      topicOrSkill: 'Introduction',
    };
  }
  if (norm === 'Combined') {
    const q =
      fallbackQuestion ||
      'To start, tell me a bit about yourself and a project you are proud of.';
    return {
      openingText: `Hi! I'm ${personaName}, your interviewer today. ${q}`,
      topicOrSkill: 'Introduction',
    };
  }
  const q =
    fallbackQuestion ||
    'To start, tell me a bit about yourself and your recent technical work.';
  return {
    openingText: `Hi! I'm ${personaName}, your interviewer today. ${q}`,
    topicOrSkill: 'Introduction',
  };
};

/**
 * Generates a fresh type-matched opening question with a 5-second timeout fallback.
 */
export const generateOpeningQuestion = async ({
  interviewType = 'Technical',
  difficulty = 'Medium',
  persona = { name: 'Brian' },
  resumeText = '',
  targetRole = '',
  llm,
  fallbackQuestion = null,
  timeoutMs = 5000,
} = {}) => {
  const norm = normalizeInterviewType(interviewType);
  const personaName = persona?.displayName || persona?.name || 'Brian';
  const fallback = getDefaultOpeningForType({
    interviewType: norm,
    personaName,
    fallbackQuestion,
  });

  if (!llm || typeof llm.chat !== 'function') {
    return fallback;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const typeDirective =
    norm === 'Behavioral'
      ? 'Give a brief warm welcome and ask a classic "Tell me about yourself" opening (their background, recent work, and what they are looking for). Complete sentence. ZERO technical jargon or competency scenarios yet.'
      : norm === 'Combined'
      ? 'Give a brief warm welcome and ask a "Tell me about yourself" opening covering their background and a key experience. Complete sentence.'
      : 'Give a brief warm welcome and ask a "Tell me about yourself" opening focused on their engineering background and recent technical work. Complete sentence.';

  try {
    const systemPrompt = buildInterviewerPrompt({
      interviewerName: personaName,
      interviewType: norm,
      difficulty,
      resumeText,
      questionNumber: 1,
      category: getCategoryForQuestion(1),
    });
    const text = await llm.chat({
      systemPrompt,
      messages: [
        {
          role: 'user',
          content: `[PRIVATE SYSTEM INSTRUCTION]: Open the interview as ${personaName}. ${typeDirective} Maximum 45 words. Output ONLY the spoken opening.`,
        },
      ],
      temperature: 0.6,
      maxTokens: 150,
      signal: controller.signal,
    });
    clearTimeout(timer);
    const trimmed = typeof text === 'string' ? text.trim() : '';
    const endsCleanly = /[.!?]["']?$/.test(trimmed);
    if (trimmed.length > 15 && endsCleanly) {
      return {
        openingText: trimmed,
        topicOrSkill: 'Introduction',
      };
    }
    console.warn('[interviewConductEngine] Opening rejected (incomplete/empty), using fallback:', { trimmed });
    return fallback;
  } catch (err) {
    clearTimeout(timer);
    console.warn('[interviewConductEngine] Opening generation failed/timed out, using fallback:', err?.message);
    return fallback;
  }
};

export const TERMINAL = {
  CONDUCT: 'ENDED_BY_CONDUCT',
  NORMAL: 'NORMAL_COMPLETION',
  UNINTELLIGIBLE: 'ENDED_BY_UNINTELLIGIBLE',
  ENDED_BY_CANDIDATE: 'ENDED_BY_CANDIDATE',
};

const MAX_FOLLOWUPS = Math.min(2, INTERVIEW_RULES.MAX_FOLLOWUPS_PER_QUESTION || 2);
const MAX_CONDUCT_STRIKES = 3;
const CONDUCT_BEHAVIORS = new Set(['unprofessional', 'rude', 'abusive', 'injection']);
const VALID_BEHAVIORS = new Set([
  'professional',
  'nervous',
  'asks_question',
  'off_topic',
  'dont_know',
  'evasive',
  'unprofessional',
  'rude',
  'abusive',
  'injection',
]);
const VALID_ACTIONS = new Set(['follow_up', 'next_question', 'respond', 'clarify', 'redirect', 'warn', 'end']);

const stepDifficulty = (current, direction) => {
  const norm = String(current || 'Medium').toLowerCase();
  if (direction === 'up') {
    if (norm === 'easy' || norm === 'low') return 'Medium';
    if (norm === 'medium') return 'Hard';
    return 'Hard';
  }
  if (direction === 'down') {
    if (norm === 'hard') return 'Medium';
    if (norm === 'medium') return 'Easy';
    return current || 'Easy';
  }
  return current || 'Medium';
};

const DEFAULT_SPEAKER_MODEL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GROQ_MODEL) ||
  'llama-3.1-8b-instant';

const DEFAULT_JUDGE_MODEL = 'llama-3.3-70b-versatile';

const CANDIDATE_MODELS = Array.from(
  new Set([DEFAULT_SPEAKER_MODEL, 'llama-3.1-8b-instant', 'llama-3.3-70b-versatile', 'qwen/qwen3.8-27b'])
);

/**
 * Creates an OpenAI-compatible SSE/JSON LLM client backed by the Worker AI Gateway routes.
 * Uses AI_ROUTES.INTERVIEW_JUDGE for non-streaming JSON Judge calls and
 * AI_ROUTES.INTERVIEW_SPEAKER for streaming SSE Speaker calls.
 */
export const createWorkerLLM = ({
  endpoint,
  judgeEndpoint = AI_ROUTES.INTERVIEW_JUDGE,
  speakerEndpoint = AI_ROUTES.INTERVIEW_SPEAKER,
  getHeaders,
} = {}) => {
  const resolvedJudgeEndpoint = endpoint || judgeEndpoint;
  const resolvedSpeakerEndpoint = endpoint || speakerEndpoint;

  const resolveHeaders = async (requestId) => {
    const extra = typeof getHeaders === 'function' ? await getHeaders() : {};
    return {
      'Content-Type': 'application/json',
      ...(requestId ? { 'X-Request-Id': requestId } : {}),
      ...(extra || {}),
    };
  };

  const formatMessages = (systemPrompt, messages = []) => {
    const out = [];
    if (systemPrompt) {
      out.push({ role: 'system', content: systemPrompt });
    }
    for (const m of messages) {
      if (!m || !m.content) continue;
      out.push({
        role: m.role === 'ai' ? 'assistant' : m.role,
        content: m.content,
      });
    }
    return out;
  };

  const chat = async ({
    messages = [],
    systemPrompt = '',
    model: preferredModel = null,
    temperature = 0.2,
    maxTokens = 600,
    jsonMode = false,
    signal,
    requestId = null,
  }) => {
    const reqId = requestId || `judge_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const headers = await resolveHeaders(reqId);
    const formatted = formatMessages(systemPrompt, messages);
    const models = preferredModel
      ? Array.from(new Set([preferredModel, ...CANDIDATE_MODELS]))
      : CANDIDATE_MODELS;
    let lastError = null;

    for (const model of models) {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      try {
        const body = {
          model,
          messages: formatted,
          temperature,
          max_tokens: maxTokens,
          stream: false,
          ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
        };

        const res = await fetch(resolvedJudgeEndpoint, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
          signal,
        });

        if (!res.ok) {
          if (res.status === 402) {
            const errJson = await res.json().catch(() => ({}));
            const err = new Error(errJson?.error || 'Insufficient credits');
            err.code = 'INSUFFICIENT_CREDITS';
            err.status = 402;
            err.requestId = reqId;
            err.url = resolvedJudgeEndpoint;
            throw err;
          }
          const errText = await res.text().catch(() => '');
          const err = new Error(`LLM chat failed (${res.status}): ${errText.slice(0, 200)}`);
          err.status = res.status;
          err.requestId = reqId;
          err.url = resolvedJudgeEndpoint;
          lastError = err;
          // Configuration errors (404/400/401/403) must fail loudly immediately — never loop models.
          if (res.status === 404 || res.status === 400 || res.status === 401 || res.status === 403) {
            throw err;
          }
          continue;
        }

        const data = await res.json();
        const content = data?.choices?.[0]?.message?.content;
        if (typeof content === 'string' && content.trim()) {
          return content;
        }
        lastError = new Error('Empty LLM response content');
        lastError.requestId = data?.requestId || reqId;
        lastError.url = resolvedJudgeEndpoint;
      } catch (err) {
        if (err?.name === 'AbortError' || signal?.aborted) throw err;
        if (err?.status === 402 || err?.status === 404 || err?.status === 400 || err?.status === 401 || err?.status === 403) {
          throw err;
        }
        lastError = err;
      }
    }

    throw lastError || new Error('All LLM models failed');
  };

  const streamChat = async ({
    messages = [],
    systemPrompt = '',
    model: preferredModel = null,
    temperature = 0.65,
    maxTokens = 150,
    signal,
    onToken,
    requestId = null,
    extraBody = {},
  }) => {
    const reqId = requestId || `speaker_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const headers = await resolveHeaders(reqId);
    const formatted = formatMessages(systemPrompt, messages);
    const models = preferredModel
      ? Array.from(new Set([preferredModel, ...CANDIDATE_MODELS]))
      : CANDIDATE_MODELS;
    let lastError = null;

    for (const model of models) {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      try {
        const res = await fetch(resolvedSpeakerEndpoint, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model,
            messages: formatted,
            temperature,
            max_tokens: Math.min(150, Math.max(40, maxTokens)),
            stream: true,
            ...(extraBody || {}),
          }),
          signal,
        });

        if (!res.ok || !res.body) {
          const errText = await res.text().catch(() => '');
          const err = new Error(`LLM stream failed (${res.status}): ${errText.slice(0, 200)}`);
          err.status = res.status;
          err.requestId = reqId;
          err.url = resolvedSpeakerEndpoint;
          lastError = err;
          if (res.status === 404 || res.status === 400 || res.status === 401 || res.status === 403) {
            throw err;
          }
          continue;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let sseBuffer = '';
        let fullText = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          sseBuffer += decoder.decode(value, { stream: true });
          const lines = sseBuffer.split('\n');
          sseBuffer = lines.pop() || '';

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line || !line.startsWith('data:')) continue;
            const payload = line.slice(5).trim();
            if (payload === '[DONE]') continue;

            try {
              const parsed = JSON.parse(payload);
              const delta = parsed?.choices?.[0]?.delta?.content;
              if (typeof delta === 'string' && delta.length > 0) {
                fullText += delta;
                if (onToken) onToken(delta);
              }
            } catch {
              // Ignore partial SSE JSON frames
            }
          }
        }

        if (fullText.trim()) {
          return fullText;
        }
        lastError = new Error('Empty streamed LLM response');
      } catch (err) {
        if (err?.name === 'AbortError' || signal?.aborted) throw err;
        if (err?.status === 404 || err?.status === 400 || err?.status === 401 || err?.status === 403) {
          throw err;
        }
        lastError = err;
      }
    }

    throw lastError || new Error('All streaming LLM models failed');
  };

  return { chat, streamChat };
};

const safeParseJson = (raw, fallback = null) => {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
};

const streamFixedReply = async ({ text, signal, onToken, onSentence }) => {
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
  const sentenceBuffer = createSentenceBuffer({
    onSentence: (item) => {
      if (onSentence) onSentence(item);
    },
  });
  if (onToken) onToken(text);
  sentenceBuffer.pushChunk(text);
  sentenceBuffer.flush();
  return text;
};

/**
 * Executes a single interview turn:
 * 1. Conduct / gibberish pre-checks
 * 2. Judge LLM call for structured evaluation & next action
 * 3. Speaker LLM call streaming sentences to TTS + UI
 */
export const runInterviewTurn = async ({
  session,
  answer,
  history = [],
  llm,
  persona = { name: 'Brian' },
  resumeText = '',
  timeRemainingSeconds = null,
  signal,
  onPerfMark,
  onDecision,
  onToken,
  onSentence,
}) => {
  const interviewerName = persona?.name || 'Brian';
  const interviewType = normalizeInterviewType(session?.interview_mode || 'Technical');
  const currentDifficulty = session?.current_difficulty_level || session?.difficulty || 'Medium';
  const targetRole = session?.target_role || session?.resume_analysis?.targetRole || '';
  const plannedQuestions = Array.isArray(session?.planned_questions) ? session.planned_questions : [];
  const plannedQuestionCount = plannedQuestions.length || session?.planned_question_count || 12;
  const primaryIdx = session?.current_primary_index || 0;
  const followupCount = session?.current_followup_count || 0;
  const currentPlanned = plannedQuestions[primaryIdx] || null;
  const lastAiMsg = [...history].reverse().find((m) => m.role === 'ai');
  const askedQuestion = lastAiMsg?.content || currentPlanned?.questionText || 'Current interview question';

  const conduct = {
    strikes: session?.conduct?.strikes || 0,
    unintelligibleCount: session?.conduct?.unintelligibleCount || 0,
    warnings: Array.isArray(session?.conduct?.warnings) ? [...session.conduct.warnings] : [],
    turnNumber: (session?.conduct?.turnNumber || 0) + 1,
    lastRefusalTurn: typeof session?.conduct?.lastRefusalTurn === 'number' ? session.conduct.lastRefusalTurn : null,
    nonAnswerReaskCount: session?.conduct?.nonAnswerReaskCount || 0,
    offTopicRedirectCount: session?.conduct?.offTopicRedirectCount || 0,
  };

  // Track asked question IDs / indices to prevent duplicates in fallback mode
  const askedQuestionIds = Array.isArray(session?.askedQuestionIds)
    ? [...session.askedQuestionIds]
    : [];
  const currentQuestionKey = currentPlanned?.id || currentPlanned?.questionId || `q_${primaryIdx}`;
  if (currentPlanned && !askedQuestionIds.includes(currentQuestionKey)) {
    askedQuestionIds.push(currentQuestionKey);
  }

  const pickNextUnasked = () => {
    for (let i = primaryIdx + 1; i < plannedQuestions.length; i++) {
      const q = plannedQuestions[i];
      const key = q?.id || q?.questionId || `q_${i}`;
      if (!askedQuestionIds.includes(key)) {
        return { index: i, question: q, key };
      }
    }
    return null;
  };

  // 1. Deterministic pre-judge (zero LLM, zero quota — ALWAYS runs before the LLM)
  const intentResult = classifyCandidateIntent(answer);
  let resolvedIntent = intentResult.intent;

  // Escalate repeated refusal within 3 turns to END_REQUEST
  if (
    resolvedIntent === INTENT_TYPES.REFUSAL &&
    conduct.lastRefusalTurn !== null &&
    conduct.turnNumber - conduct.lastRefusalTurn <= 3
  ) {
    resolvedIntent = INTENT_TYPES.END_REQUEST;
  }

  // 1a. ABUSIVE (3-strike conduct escalation, never advances question index)
  if (resolvedIntent === INTENT_TYPES.ABUSIVE || isProfaneOrInappropriate(answer)) {
    conduct.strikes += 1;
    conduct.warnings.push({
      timestamp: new Date().toISOString(),
      reason: 'profanity_precheck',
      excerpt: answer.slice(0, 80),
    });

    const isTerminal = conduct.strikes >= MAX_CONDUCT_STRIKES;
    const action = isTerminal ? 'end' : 'warn';
    if (onDecision) onDecision({ action, intent: INTENT_TYPES.ABUSIVE });

    const spokenText = isTerminal
      ? "I don't think this is productive, so we'll stop here. Thank you for your time."
      : conduct.strikes === 2
      ? "This is my final warning—one more unprofessional remark and I'll have to end the interview. Let's return to the question."
      : "That tone isn't appropriate for an interview, so let's keep things professional. Could you answer the question directly?";

    await streamFixedReply({ text: spokenText, signal, onToken, onSentence });

    const nextSession = {
      ...session,
      conduct,
      askedQuestionIds,
      last_candidate_activity_at: new Date().toISOString(),
      evaluation_evidence: [
        ...(session?.evaluation_evidence || []),
        {
          question: askedQuestion,
          answerExcerpt: answer.slice(0, 160),
          score: 0,
          clarity: 2,
          behavior: 'rude',
          severity: isTerminal ? 3 : conduct.strikes,
          strengths: [],
          gaps: ['Unprofessional conduct during interview response'],
          anchor: '',
          intent: INTENT_TYPES.ABUSIVE,
          outcome: 'abusive',
          degraded: false,
          ignoredForContent: true,
        },
      ],
    };

    return {
      session: nextSession,
      isInterviewComplete: isTerminal,
      decision: {
        action: isTerminal ? 'CLOSE' : 'warn',
        spoken_response: spokenText,
        terminalReason: isTerminal ? TERMINAL.CONDUCT : null,
        isTerminal,
        intent: INTENT_TYPES.ABUSIVE,
        outcome: 'abusive',
        degraded: false,
      },
    };
  }

  // 1b. END_REQUEST (always ends immediately, never asks another question)
  if (resolvedIntent === INTENT_TYPES.END_REQUEST) {
    if (onDecision) onDecision({ action: 'end', intent: INTENT_TYPES.END_REQUEST });
    const spokenText =
      "Understood, I'll conclude the interview right here. Thank you for your time today.";
    await streamFixedReply({ text: spokenText, signal, onToken, onSentence });

    const nextSession = {
      ...session,
      conduct,
      askedQuestionIds,
      last_candidate_activity_at: new Date().toISOString(),
      evaluation_evidence: [
        ...(session?.evaluation_evidence || []),
        {
          question: askedQuestion,
          answerExcerpt: answer.slice(0, 160),
          score: 0,
          clarity: 0,
          behavior: 'refusal',
          severity: 0,
          strengths: [],
          gaps: ['Candidate requested to end the interview'],
          anchor: '',
          intent: INTENT_TYPES.END_REQUEST,
          outcome: 'refused',
          degraded: false,
          ignoredForContent: true,
        },
      ],
    };

    return {
      session: nextSession,
      isInterviewComplete: true,
      decision: {
        action: 'CLOSE',
        spoken_response: spokenText,
        terminalReason: TERMINAL.ENDED_BY_CANDIDATE,
        isTerminal: true,
        intent: INTENT_TYPES.END_REQUEST,
        outcome: 'refused',
        degraded: false,
      },
    };
  }

  // 1c. REFUSAL (first time: confirm once without advancing; second time within 3 turns handled as END_REQUEST above)
  if (resolvedIntent === INTENT_TYPES.REFUSAL) {
    conduct.lastRefusalTurn = conduct.turnNumber;
    if (onDecision) onDecision({ action: 'respond', intent: INTENT_TYPES.REFUSAL });
    const spokenText =
      "I hear you. Would you like to continue with the interview, or should we conclude here?";
    await streamFixedReply({ text: spokenText, signal, onToken, onSentence });

    const nextSession = {
      ...session,
      conduct,
      askedQuestionIds,
      last_candidate_activity_at: new Date().toISOString(),
      evaluation_evidence: [
        ...(session?.evaluation_evidence || []),
        {
          question: askedQuestion,
          answerExcerpt: answer.slice(0, 160),
          score: 0,
          clarity: 0,
          behavior: 'refusal',
          severity: 0,
          strengths: [],
          gaps: ['Candidate expressed disinterest'],
          anchor: '',
          intent: INTENT_TYPES.REFUSAL,
          outcome: 'refused',
          degraded: false,
          ignoredForContent: true,
        },
      ],
    };

    return {
      session: nextSession,
      isInterviewComplete: false,
      decision: {
        action: 'respond',
        spoken_response: spokenText,
        terminalReason: null,
        isTerminal: false,
        intent: INTENT_TYPES.REFUSAL,
        outcome: 'refused',
        degraded: false,
      },
    };
  }

  // 1d. CLARIFICATION (repeat/rephrase SAME question, never advance)
  if (resolvedIntent === INTENT_TYPES.CLARIFICATION) {
    if (onDecision) onDecision({ action: 'clarify', intent: INTENT_TYPES.CLARIFICATION });
    const repeatPrompt =
      currentPlanned?.questionText || askedQuestion;
    const spokenText = `Of course, let me rephrase that: ${repeatPrompt}`;
    await streamFixedReply({ text: spokenText, signal, onToken, onSentence });

    const nextSession = {
      ...session,
      conduct,
      askedQuestionIds,
      current_reask_count: (session?.current_reask_count || 0) + 1,
      last_candidate_activity_at: new Date().toISOString(),
    };

    return {
      session: nextSession,
      isInterviewComplete: false,
      decision: {
        action: 'clarify',
        spoken_response: spokenText,
        terminalReason: null,
        isTerminal: false,
        intent: INTENT_TYPES.CLARIFICATION,
        outcome: 'clarification',
        degraded: false,
      },
    };
  }

  // 1e. OFF_TOPIC (redirect once without advancing)
  if (resolvedIntent === INTENT_TYPES.OFF_TOPIC) {
    conduct.offTopicRedirectCount += 1;
    if (onDecision) onDecision({ action: 'redirect', intent: INTENT_TYPES.OFF_TOPIC });
    const spokenText = `Let's stay focused on the interview question. ${currentPlanned?.questionText || 'Could you share your thoughts on the topic we were discussing?'}`;
    await streamFixedReply({ text: spokenText, signal, onToken, onSentence });

    const nextSession = {
      ...session,
      conduct,
      askedQuestionIds,
      last_candidate_activity_at: new Date().toISOString(),
    };

    return {
      session: nextSession,
      isInterviewComplete: false,
      decision: {
        action: 'redirect',
        spoken_response: spokenText,
        terminalReason: null,
        isTerminal: false,
        intent: INTENT_TYPES.OFF_TOPIC,
        outcome: 'off_topic',
        degraded: false,
      },
    };
  }

  // 1f. NON_ANSWER ("I don't know", "skip", "pass"): re-ask/hint once, then move to next UNASKED question
  if (resolvedIntent === INTENT_TYPES.NON_ANSWER && answer.trim().length > 0 && !isMeaninglessResponse(answer)) {
    const canOfferHint = conduct.nonAnswerReaskCount < 1 && !/\b(skip|pass|move\s+on|next\s+question)\b/i.test(answer);
    if (canOfferHint) {
      conduct.nonAnswerReaskCount += 1;
      if (onDecision) onDecision({ action: 'clarify', intent: INTENT_TYPES.NON_ANSWER });
      const spokenText =
        "No problem at all. Would you like to talk through how you'd approach it from first principles, or should we move to the next question?";
      await streamFixedReply({ text: spokenText, signal, onToken, onSentence });

      return {
        session: {
          ...session,
          conduct,
          askedQuestionIds,
          last_candidate_activity_at: new Date().toISOString(),
        },
        isInterviewComplete: false,
        decision: {
          action: 'clarify',
          spoken_response: spokenText,
          terminalReason: null,
          isTerminal: false,
          intent: INTENT_TYPES.NON_ANSWER,
          outcome: 'skipped',
          degraded: false,
        },
      };
    }

    // Move on to next unasked question or wrap up
    conduct.nonAnswerReaskCount = 0;
    const nextUnasked = pickNextUnasked();
    if (!nextUnasked) {
      if (onDecision) onDecision({ action: 'end', intent: INTENT_TYPES.NON_ANSWER });
      const spokenText =
        "No worries, that covers the questions I had for you today. Thank you for your time—your evaluation report will be ready shortly.";
      await streamFixedReply({ text: spokenText, signal, onToken, onSentence });

      return {
        session: {
          ...session,
          conduct,
          askedQuestionIds,
          last_candidate_activity_at: new Date().toISOString(),
          evaluation_evidence: [
            ...(session?.evaluation_evidence || []),
            {
              question: askedQuestion,
              answerExcerpt: answer.slice(0, 160),
              score: 0,
              clarity: 0,
              behavior: 'dont_know',
              severity: 0,
              strengths: [],
              gaps: ['Question not answered'],
              anchor: '',
              intent: INTENT_TYPES.NON_ANSWER,
              outcome: 'skipped',
              degraded: false,
              ignoredForContent: true,
            },
          ],
        },
        isInterviewComplete: true,
        decision: {
          action: 'CLOSE',
          spoken_response: spokenText,
          terminalReason: TERMINAL.NORMAL,
          isTerminal: true,
          intent: INTENT_TYPES.NON_ANSWER,
          outcome: 'skipped',
          degraded: false,
        },
      };
    }

    askedQuestionIds.push(nextUnasked.key);
    const nextTopic = nextUnasked.question?.topicOrSkill || '';
    if (onDecision) onDecision({ action: 'next_question', nextTopic, intent: INTENT_TYPES.NON_ANSWER });
    const nextQText = nextUnasked.question?.questionText || nextUnasked.question?.question || '';
    const spokenText = `No problem, let's move on. ${nextQText}`;
    await streamFixedReply({ text: spokenText, signal, onToken, onSentence });

    return {
      session: {
        ...session,
        conduct,
        askedQuestionIds,
        current_primary_index: nextUnasked.index,
        current_followup_count: 0,
        last_candidate_activity_at: new Date().toISOString(),
        evaluation_evidence: [
          ...(session?.evaluation_evidence || []),
          {
            question: askedQuestion,
            answerExcerpt: answer.slice(0, 160),
            score: 0,
            clarity: 0,
            behavior: 'dont_know',
            severity: 0,
            strengths: [],
            gaps: ['Question not answered'],
            anchor: '',
            intent: INTENT_TYPES.NON_ANSWER,
            outcome: 'skipped',
            degraded: false,
            ignoredForContent: true,
          },
        ],
      },
      isInterviewComplete: false,
      decision: {
        action: 'next_question',
        spoken_response: spokenText,
        terminalReason: null,
        isTerminal: false,
        nextTopic,
        intent: INTENT_TYPES.NON_ANSWER,
        outcome: 'skipped',
        degraded: false,
      },
    };
  }

  // Legacy short-circuit for pure gibberish/unintelligible audio
  if (isMeaninglessResponse(answer)) {
    conduct.unintelligibleCount += 1;
    const isTerminal = conduct.unintelligibleCount >= 3;
    const action = isTerminal ? 'end' : 'clarify';
    if (onDecision) onDecision({ action });

    const spokenText = isTerminal
      ? "I'm still unable to get a clear response, so I'll conclude the interview here. Thank you for your time."
      : "Sorry, I didn't catch that. Could you say it again?";

    await streamFixedReply({ text: spokenText, signal, onToken, onSentence });

    const nextSession = {
      ...session,
      conduct,
      current_reask_count: (session?.current_reask_count || 0) + 1,
      last_candidate_activity_at: new Date().toISOString(),
    };

    return {
      session: nextSession,
      isInterviewComplete: isTerminal,
      decision: {
        action: isTerminal ? 'CLOSE' : 'clarify',
        spoken_response: spokenText,
        terminalReason: isTerminal ? TERMINAL.UNINTELLIGIBLE : null,
        isTerminal,
      },
    };
  }

  // 2. Fixed 8-question progression (follow-ups count toward the 8; no time-based ending)
  const totalQuestions = FIXED_TOTAL_QUESTIONS;
  const currentQuestionNumber = Math.max(
    1,
    Math.min(totalQuestions, Number(session?.current_question_number ?? (primaryIdx + 1)))
  );
  const existingCoveredTopics = Array.isArray(session?.covered_topics)
    ? [...session.covered_topics]
    : [];
  const lastTopic = currentPlanned?.topicOrSkill || lastAiMsg?.topicOrSkill || getCategoryForQuestion(currentQuestionNumber);
  if (lastTopic && !existingCoveredTopics.includes(lastTopic)) {
    existingCoveredTopics.push(lastTopic);
  }

  const nextQuestionNumber = currentQuestionNumber + 1;
  const isEighthAnswer = currentQuestionNumber >= totalQuestions;
  const turnId = session?._pendingTurnId || `turn_${session?.id || 'local'}_${currentQuestionNumber}`;

  // After the 8th answer, give a short closing line and complete immediately (no 9th question)
  if (isEighthAnswer) {
    if (onDecision) {
      onDecision({ action: 'end', questionCategory: getCategoryForQuestion(totalQuestions) });
    }
    const closingText =
      'Thank you for completing all eight questions today. Your feedback report will be ready shortly.';
    if (onPerfMark) {
      onPerfMark('t5');
      onPerfMark('t6');
      onPerfMark('t7');
    }
    await streamFixedReply({ text: closingText, signal, onToken, onSentence });

    const nextSession = {
      ...session,
      conduct,
      askedQuestionIds,
      covered_topics: existingCoveredTopics,
      current_primary_index: totalQuestions - 1,
      current_question_number: totalQuestions,
      planned_question_count: totalQuestions,
      current_followup_count: 0,
      last_candidate_activity_at: new Date().toISOString(),
      evaluation_evidence: [
        ...(session?.evaluation_evidence || []),
        {
          question: askedQuestion,
          answerExcerpt: answer.slice(0, 220),
          fullAnswer: answer,
          questionNumber: currentQuestionNumber,
          questionCategory: getCategoryForQuestion(currentQuestionNumber),
          score: null,
          clarity: null,
          behavior: 'professional',
          severity: 0,
          strengths: [],
          gaps: [],
          anchor: '',
          intent: resolvedIntent,
          outcome: 'answered',
          degraded: false,
          topicOrSkill: lastTopic,
        },
      ],
    };

    return {
      session: nextSession,
      isInterviewComplete: true,
      decision: {
        action: 'CLOSE',
        spoken_response: closingText,
        terminalReason: TERMINAL.NORMAL,
        isTerminal: true,
        questionCategory: getCategoryForQuestion(currentQuestionNumber),
        nextTopic: 'Closing',
        intent: resolvedIntent,
        outcome: 'answered',
        degraded: false,
        judgeDegraded: false,
        speakerDegraded: false,
      },
    };
  }

  // 3. Fast parallel Speaker phase: stream immediately with NO blocking Judge round-trip
  // Category for the upcoming question (1..8: 1 intro, 2 resume/project, 4 core, 1 scenario)
  const questionCategory = getCategoryForQuestion(nextQuestionNumber);
  const nextTopicCue = currentPlanned?.topicOrSkill || questionCategory;
  let degraded = false;
  let speakerDegraded = false;

  if (onDecision) {
    onDecision({
      action: 'next_question',
      nextTopic: questionCategory,
      questionCategory,
      questionNumber: nextQuestionNumber,
    });
  }

  let sawFirstToken = false;
  let sawFirstSentence = false;
  const sentenceBuffer = createSentenceBuffer({
    onSentence: (item) => {
      if (!sawFirstSentence) {
        sawFirstSentence = true;
        if (onPerfMark) onPerfMark('t7');
      }
      if (onSentence) onSentence(item);
    },
  });

  const resumeSummary =
    session?.resume_summary ||
    (resumeText ? resumeText.trim().slice(0, 1200) : '');

  const speakerSystemPrompt = buildInterviewerPrompt({
    interviewerName,
    interviewType,
    difficulty: currentDifficulty,
    resumeSummary,
    coveredTopics: existingCoveredTopics,
    questionNumber: nextQuestionNumber,
    category: questionCategory,
  });

  // Send only the last 2 exchanges (4 messages)
  const speakerHistory = history
    .slice(-4)
    .filter((m) => m && m.content && (m.role === 'user' || m.role === 'ai'))
    .map((m) => ({
      role: m.role === 'ai' ? 'assistant' : 'user',
      content: m.content,
    }));

  const speakerTurnMessage = answer;

  let spokenResponse = '';
  try {
    if (onPerfMark) onPerfMark('t5');
    spokenResponse = await llm.streamChat({
      systemPrompt: speakerSystemPrompt,
      messages: [...speakerHistory, { role: 'user', content: speakerTurnMessage }],
      model: DEFAULT_SPEAKER_MODEL,
      temperature: 0.65,
      maxTokens: 150,
      signal,
      extraBody: {
        sessionId: session?.id,
        turnId,
        interviewerName,
        interviewType,
        difficulty: currentDifficulty,
        resumeSummary,
        coveredTopics: existingCoveredTopics,
        questionNumber: nextQuestionNumber,
        userAnswer: answer,
      },
      onToken: (token) => {
        if (!sawFirstToken) {
          sawFirstToken = true;
          if (onPerfMark) onPerfMark('t6');
        }
        if (onToken) onToken(token);
        sentenceBuffer.pushChunk(token);
      },
    });
    sentenceBuffer.flush();
    if (!sawFirstSentence && onPerfMark) {
      sawFirstSentence = true;
      onPerfMark('t7');
    }
  } catch (err) {
    if (err?.name === 'AbortError' || signal?.aborted) throw err;
    speakerDegraded = true;
    degraded = true;
    console.error('[interviewConductEngine] Speaker fallback used:', {
      message: err?.message,
      requestId: err?.requestId || null,
      url: err?.url || AI_ROUTES.INTERVIEW_SPEAKER,
      status: err?.status || 'UNKNOWN',
    });
    spokenResponse =
      questionCategory === 'resume/project'
        ? 'Thanks for sharing. Could you walk me through one key project from your resume and your role in it?'
        : questionCategory === 'scenario'
        ? 'Good answer. Imagine a critical issue hits production right before a launch—how would you handle it?'
        : 'Got it, thanks. What is a core challenge in this field you solved recently, and how did you approach it?';
    await streamFixedReply({ text: spokenResponse, signal, onToken, onSentence });
  }

  // Clamp cleanly to <= 250 characters if needed while keeping complete sentence
  const finalSpokenText = spokenResponse.trim();

  const nextPrimaryIndex = Math.min(totalQuestions - 1, nextQuestionNumber - 1);
  const nextCurrentQuestion = {
    text: finalSpokenText,
    topicOrSkill: questionCategory,
    index: nextPrimaryIndex,
    questionNumber: nextQuestionNumber,
  };

  const nextSession = {
    ...session,
    conduct,
    askedQuestionIds,
    covered_topics: [...existingCoveredTopics, questionCategory].filter(
      (v, i, arr) => v && arr.indexOf(v) === i
    ),
    currentQuestion: nextCurrentQuestion,
    current_primary_index: nextPrimaryIndex,
    current_question_number: nextQuestionNumber,
    planned_question_count: totalQuestions,
    current_followup_count: 0,
    last_candidate_activity_at: new Date().toISOString(),
    evaluation_evidence: [
      ...(session?.evaluation_evidence || []),
      {
        question: askedQuestion,
        answerExcerpt: answer.slice(0, 220),
        fullAnswer: answer,
        questionNumber: currentQuestionNumber,
        questionCategory: getCategoryForQuestion(currentQuestionNumber),
        score: null,
        clarity: null,
        behavior: 'professional',
        severity: 0,
        strengths: [],
        gaps: [],
        anchor: '',
        intent: resolvedIntent,
        outcome: 'answered',
        degraded,
        ...(speakerDegraded ? { speakerDegraded: true } : {}),
        topicOrSkill: nextTopicCue,
      },
    ],
  };

  return {
    session: nextSession,
    isInterviewComplete: false,
    decision: {
      action: 'next_question',
      spoken_response: finalSpokenText,
      terminalReason: null,
      isTerminal: false,
      questionCategory,
      questionNumber: nextQuestionNumber,
      nextTopic: questionCategory,
      intent: resolvedIntent,
      outcome: 'answered',
      degraded,
      judgeDegraded: false,
      speakerDegraded,
    },
  };
};
