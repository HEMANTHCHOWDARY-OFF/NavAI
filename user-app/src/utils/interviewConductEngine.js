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
  INTERVIEW_PHASES,
  formatElapsedTime,
  getPhaseForElapsedSeconds,
  buildOpeningLine,
  isRepeatedInterviewerQuestion,
  buildNonRepeatingTopicQuestion,
  stripReasoningTags,
} from './interviewMasterPrompt.js';
import {
  classifyCandidateIntent,
  INTENT_TYPES,
} from './interviewIntentClassifier.js';
import {
  parseResumeDeterministically,
  mergeResumeProfiles,
  buildInterviewTopicBlueprint,
  pickNextBlueprintTopic,
  normalizeDifficulty,
} from './resumeInterviewBlueprint.js';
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
  personaName = 'Ryan',
  candidateName = '',
  fallbackQuestion = null,
} = {}) => {
  const norm = normalizeInterviewType(interviewType);
  if (fallbackQuestion) {
    return {
      openingText: `Hello${candidateName ? ' ' + candidateName : ''}, good morning. I'm ${personaName}, I'll be taking your technical interview today. It'll be around 15 minutes. ${fallbackQuestion}`,
      topicOrSkill: 'Introduction',
    };
  }
  if (norm === 'Behavioral') {
    return {
      openingText: `Hello${candidateName ? ' ' + candidateName : ''}, good morning. I'm ${personaName}, I'll be taking your interview today. It'll be around 15 minutes. So, to start, could you tell me a bit about yourself and your background?`,
      topicOrSkill: 'Introduction',
    };
  }
  return {
    openingText: buildOpeningLine({ candidateName, interviewerName: personaName }),
    topicOrSkill: 'Introduction',
  };
};

const NON_NAME_TOKENS = new Set([
  'a', 'an', 'the', 'ready', 'good', 'fine', 'sorry', 'currently', 'working', 'pursuing',
  'from', 'here', 'not', 'interested', 'done', 'confused', 'sure', 'student', 'developer',
  'engineer', 'fresher', 'experienced', 'based', 'frontend', 'backend', 'fullstack', 'full',
  'java', 'python', 'react', 'node', 'software', 'senior', 'junior', 'computer', 'final',
  'third', 'second', 'first', 'graduate', 'graduated', 'living', 'looking', 'applying',
  'happy', 'glad', 'excited', 'nervous', 'honestly', 'actually', 'basically', 'telling',
  'asking', 'saying', 'doing', 'trying', 'able', 'unable', 'very', 'quite', 'also', 'just',
  'front', 'back', 'sir', 'mam', 'maam', 'speaking', 'calling', 'introducing', 'myself',
  'available', 'prepared', 'okay', 'ok', 'yes', 'no', 'well', 'great', 'greatly', 'passionate',
  'enthusiastic', 'skilled', 'proficient', 'familiar', 'comfortable', 'focused', 'building',
  'learning', 'studying', 'completed', 'btech', 'mtech', 'bca', 'mca', 'bsc', 'msc', 'be',
  'computer', 'science', 'information', 'technology', 'data', 'ai', 'ml', 'web', 'mobile',
]);

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

/**
 * Extracts a candidate name heuristically from the top lines of resume text
 * when structured resume analysis has not yet completed.
 */
export function extractNameFromResume(resumeText = '') {
  const lines = String(resumeText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 5);
  const rejectWords = /(@|http|www|phone|mobile|email|resume|curriculum|vitae|summary|objective|education|skills|experience|projects|linkedin|github|\d{4,})/i;
  for (const line of lines) {
    if (rejectWords.test(line)) continue;
    const cleaned = line.replace(/[^a-zA-Z.\s'-]/g, ' ').replace(/\s+/g, ' ').trim();
    const parts = cleaned.split(' ').filter(Boolean);
    if (parts.length >= 2 && parts.length <= 4 && cleaned.length >= 5 && cleaned.length <= 45) {
      const looksLikeName = parts.every((p) => /^[A-Z][a-zA-Z.'-]*$/.test(p) || /^[A-Z]\.?$/.test(p));
      if (looksLikeName) return cleaned;
    }
  }
  return '';
}

/**
 * Deterministic backup check for candidate identity/name mismatch against resume name.
 * Minor STT typos (e.g., "Hemant" vs "Hemanth") are tolerated; clearly different names
 * (e.g., "D. Himesh" vs "Hemanth Chaudhary") return { mismatch: true, spokenName, resumeName }.
 */
export function detectIdentityMismatch(answer = '', resumeCandidateName = '') {
  const resumeName = String(resumeCandidateName || '').trim();
  if (!resumeName || resumeName.toLowerCase() === 'candidate') {
    return { mismatch: false, spokenName: '', resumeName: '' };
  }

  const text = String(answer || '').replace(/\u2019|\u2018/g, "'").trim();
  const patterns = [
    /\b(?:my\s+name\s+is|i\s+am|i'm|this\s+is)\s+([a-zA-Z](?:\.?)\s+[a-zA-Z]{2,20}|[a-zA-Z]{2,20}(?:\s+[a-zA-Z]{2,20}){0,2})\b/i,
  ];

  let rawCandidate = '';
  for (const re of patterns) {
    const m = text.match(re);
    if (m && m[1]) {
      rawCandidate = m[1].trim();
      break;
    }
  }
  if (!rawCandidate) {
    return { mismatch: false, spokenName: '', resumeName };
  }

  // Trim trailing non-name words ("D Himesh in front of you" -> "D Himesh")
  const rawTokens = rawCandidate.split(/\s+/).filter(Boolean);
  const kept = [];
  for (const tok of rawTokens) {
    const low = tok.toLowerCase().replace(/[^a-z]/g, '');
    if (!low) continue;
    if (low === 'in' || low === 'from' || low === 'here' || low === 'and' || low === 'with' || low === 'currently' || low === 'working') {
      break;
    }
    if (low.length === 1) {
      kept.push(tok);
      continue;
    }
    if (NON_NAME_TOKENS.has(low)) {
      break;
    }
    kept.push(tok);
  }

  const significantSpoken = kept
    .map((t) => t.toLowerCase().replace(/[^a-z]/g, ''))
    .filter((t) => t.length >= 3);

  if (significantSpoken.length === 0) {
    return { mismatch: false, spokenName: '', resumeName };
  }

  const resumeTokens = resumeName
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.replace(/[^a-z]/g, ''))
    .filter((t) => t.length >= 3);

  if (resumeTokens.length === 0) {
    return { mismatch: false, spokenName: '', resumeName };
  }

  const matchesResume = significantSpoken.some((s) =>
    resumeTokens.some((r) => {
      if (s === r) return true;
      if (s.length >= 4 && r.length >= 4 && levenshtein(s, r) <= 1) return true;
      if (s.length >= 5 && r.length >= 5 && (s.startsWith(r.slice(0, 5)) || r.startsWith(s.slice(0, 5)))) return true;
      return false;
    })
  );

  if (matchesResume) {
    return { mismatch: false, spokenName: kept.join(' '), resumeName };
  }

  return {
    mismatch: true,
    spokenName: kept.join(' '),
    resumeName,
  };
}

/**
 * Runs the silent Judge LLM with a strict timeout so live voice turns stay responsive.
 * Returns { judgment, degraded }.
 */
async function runJudgeWithTimeout({
  llm,
  systemPrompt,
  userPrompt,
  timeoutMs = 4500,
  signal,
}) {
  if (!llm || typeof llm.chat !== 'function') {
    return { judgment: null, degraded: true };
  }

  const controller = new AbortController();
  const onParentAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) return { judgment: null, degraded: true };
    signal.addEventListener('abort', onParentAbort, { once: true });
  }
  const timer = setTimeout(() => {
    try {
      controller.abort();
    } catch {}
  }, timeoutMs);

  try {
    const raw = await llm.chat({
      systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
      model: DEFAULT_JUDGE_MODEL,
      temperature: 0.15,
      maxTokens: 360,
      jsonMode: true,
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onParentAbort);

    const parsed = safeParseJson(raw, null);
    if (!parsed || typeof parsed !== 'object') {
      return { judgment: null, degraded: true };
    }

    let score = typeof parsed.score === 'number' && !Number.isNaN(parsed.score) ? parsed.score : 5;
    if (score > 10) score = Math.round(score / 10);
    score = Math.max(0, Math.min(10, Math.round(score * 10) / 10));

    let clarity = typeof parsed.clarity === 'number' && !Number.isNaN(parsed.clarity) ? parsed.clarity : 5;
    if (clarity > 10) clarity = Math.round(clarity / 10);
    clarity = Math.max(0, Math.min(10, Math.round(clarity * 10) / 10));

    const behavior = VALID_BEHAVIORS.has(parsed.behavior) ? parsed.behavior : 'professional';
    const action = VALID_ACTIONS.has(parsed.action) ? parsed.action : 'follow_up';
    const severity = Math.max(0, Math.min(3, Number(parsed.severity) || 0));

    return {
      degraded: false,
      judgment: {
        behavior,
        verdict: typeof parsed.verdict === 'string' && parsed.verdict.trim() ? parsed.verdict.trim() : behavior,
        severity,
        score,
        clarity,
        identity_mismatch: Boolean(parsed.identity_mismatch),
        spoken_name: typeof parsed.spoken_name === 'string' ? parsed.spoken_name.trim() : '',
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths.filter(Boolean).slice(0, 3) : [],
        gaps: Array.isArray(parsed.gaps) ? parsed.gaps.filter(Boolean).slice(0, 3) : [],
        anchor: typeof parsed.anchor === 'string' ? parsed.anchor.trim() : '',
        misconduct_quote: typeof parsed.misconduct_quote === 'string' ? parsed.misconduct_quote.trim() : '',
        action,
        next_topic: typeof parsed.next_topic === 'string' ? parsed.next_topic.trim() : '',
        directive: typeof parsed.directive === 'string' ? parsed.directive.trim() : '',
        ...(parsed.star && typeof parsed.star === 'object' ? { star: parsed.star } : {}),
      },
    };
  } catch (err) {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onParentAbort);
    if (signal?.aborted) throw err;
    console.warn('[interviewConductEngine] Judge call degraded:', err?.message);
    return { judgment: null, degraded: true };
  }
}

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
            max_tokens: Math.min(512, Math.max(40, maxTokens)),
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
  persona = { name: 'Ryan' },
  resumeText = '',
  timeRemainingSeconds = null,
  elapsedSeconds: elapsedSecondsArg = null,
  signal,
  onPerfMark,
  onDecision,
  onToken,
  onSentence,
}) => {
  const interviewerName = persona?.name || 'Ryan';
  const interviewType = normalizeInterviewType(session?.interview_mode || 'Technical');
  const currentDifficulty = normalizeDifficulty(session?.current_difficulty_level || session?.difficulty || 'Medium');

  // Build / merge full resume profile (skills, languages, frameworks, projects, experience, certifications, achievements)
  const deterministicProfile = parseResumeDeterministically(resumeText || session?.resume_summary || '');
  const mergedProfile = mergeResumeProfiles(
    session?.resume_profile || deterministicProfile,
    session?.resume_analysis || null
  );
  const targetRole =
    (session?.target_role && session.target_role !== 'Software Engineer' ? session.target_role : '') ||
    mergedProfile.targetRole ||
    session?.target_role ||
    'Software Engineer';
  const candidateName = session?.candidate_name || mergedProfile.candidateName || '';
  const skillsSummary = session?.skills || mergedProfile.skills.join(', ');
  const projectsSummary =
    session?.projects ||
    mergedProfile.projects.map((p) => p.details || p.name).filter(Boolean).join(' | ');
  const experienceSummary =
    session?.experience ||
    mergedProfile.experience.map((e) => e.details || e.label).filter(Boolean).join(' | ');
  const certificationsSummary =
    session?.certifications || mergedProfile.certifications.join(' | ');
  const achievementsSummary =
    session?.achievements || mergedProfile.achievements.join(' | ');

  // Build or reuse the dynamic resume + beyond-resume topic blueprint
  const topicBlueprint =
    Array.isArray(session?.topic_blueprint) && session.topic_blueprint.length > 0
      ? session.topic_blueprint
      : buildInterviewTopicBlueprint({
          resumeProfile: { ...mergedProfile, targetRole },
          interviewType,
          difficulty: currentDifficulty,
        });
  const coveredBlueprintIds = Array.isArray(session?.covered_blueprint_ids)
    ? [...session.covered_blueprint_ids]
    : [];
  const activeBlueprintId = session?.active_blueprint_id || null;

  const plannedQuestions = Array.isArray(session?.planned_questions) ? session.planned_questions : [];
  const primaryIdx = session?.current_primary_index || 0;
  const followupCount = session?.current_followup_count || 0;
  const currentPlanned = plannedQuestions[primaryIdx] || null;
  const lastAiMsg = [...history].reverse().find((m) => m.role === 'ai');
  const askedQuestion = lastAiMsg?.content || currentPlanned?.questionText || 'Tell me about yourself and your recent technical work.';
  const pendingQuestion = session?.pending_question || askedQuestion;

  const computedElapsed =
    typeof elapsedSecondsArg === 'number' && !Number.isNaN(elapsedSecondsArg)
      ? Math.max(0, elapsedSecondsArg)
      : typeof session?.elapsed_seconds === 'number'
      ? Math.max(0, session.elapsed_seconds)
      : typeof timeRemainingSeconds === 'number'
      ? Math.max(0, 900 - timeRemainingSeconds)
      : session?.created_at
      ? Math.max(0, Math.floor((Date.now() - new Date(session.created_at).getTime()) / 1000))
      : 0;
  const introAnswered = Boolean(session?.intro_answered);
  const currentPhase = session?.closing_asked
    ? INTERVIEW_PHASES.CLOSING
    : getPhaseForElapsedSeconds(computedElapsed, introAnswered);
  const elapsedTimeStr = formatElapsedTime(computedElapsed);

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

  // If the interviewer just asked whether to end/conclude and the candidate confirms, end immediately
  const interviewerAskedToEnd =
    /\b(?:should\s+we|would\s+you\s+like\s+to|do\s+you\s+want\s+to)\s+(?:end|conclude|stop|wrap\s+up)\b/i.test(askedQuestion) ||
    /\b(?:or\s+(?:should|shall)\s+we\s+(?:end|conclude|stop)\s+(?:the\s+interview\s+)?now)\b/i.test(askedQuestion);
  if (
    interviewerAskedToEnd &&
    /^(?:yes|yeah|yep|sure|ok|okay|alright|fine|end|end\s+then|end\s+it|conclude|stop|please)(?:\s+(?:please|then|now|sir|ma'?am|mam))?\s*[.!?]*$/i.test(answer.trim())
  ) {
    resolvedIntent = INTENT_TYPES.END_REQUEST;
  }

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

  // Also handle explicit refusal or technical questions inside SMALL_TALK? Wait: if candidate explicitly asks a question or gives a name mismatch, do NOT skip!
  const smallTalkMismatch =
    !session?.identity_mismatch_resolved
      ? detectIdentityMismatch(answer, candidateName || session?.resume_analysis?.candidateName || extractNameFromResume(resumeText || ''))
      : { mismatch: false };
  // 1e-bis. SMALL_TALK / pure greetings / filler acknowledgements (NEVER advance phase or pending question)
  if (resolvedIntent === INTENT_TYPES.SMALL_TALK && !smallTalkMismatch.mismatch) {
    if (onDecision) {
      onDecision({
        action: 'redirect',
        intent: INTENT_TYPES.SMALL_TALK,
        questionCategory: currentPhase,
        nextTopic: currentPhase,
      });
    }

    const resumeSummary =
      session?.resume_summary ||
      (resumeText ? resumeText.trim().slice(0, 1200) : '');
    const existingCoveredTopics = Array.isArray(session?.covered_topics) ? [...session.covered_topics] : [];
    const speakerSystemPrompt = buildInterviewerPrompt({
      interviewerName,
      candidateName,
      targetRole,
      experienceLevel: currentDifficulty,
      interviewType,
      difficulty: currentDifficulty,
      resumeSummary,
      projects: projectsSummary,
      skills: skillsSummary,
      elapsedTime: elapsedTimeStr,
      elapsedSeconds: computedElapsed,
      currentPhase,
      pendingQuestion,
      followUpCount: followupCount,
      coveredTopics: existingCoveredTopics,
      introAnswered,
    });

    const speakerHistory = history
      .slice(-4)
      .filter((m) => m && m.content && (m.role === 'user' || m.role === 'ai'))
      .map((m) => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.content,
      }));

    let spokenText = '';
    if (llm && typeof llm.streamChat === 'function') {
      try {
        const sentenceBuffer = createSentenceBuffer({
          onSentence: (item) => {
            if (onSentence) onSentence(item);
          },
        });
        spokenText = await llm.streamChat({
          systemPrompt: speakerSystemPrompt,
          messages: [...speakerHistory, { role: 'user', content: answer }],
          model: DEFAULT_SPEAKER_MODEL,
          temperature: 0.5,
          maxTokens: 150,
          signal,
          extraBody: {
            sessionId: session?.id,
            interviewerName,
            candidateName,
            targetRole,
            experienceLevel: currentDifficulty,
            interviewType,
            difficulty: currentDifficulty,
            resumeSummary,
            projects: projectsSummary,
            skills: skillsSummary,
            elapsedTime: elapsedTimeStr,
            elapsedSeconds: computedElapsed,
            currentPhase,
            pendingQuestion,
            followUpCount: followupCount,
            coveredTopics: existingCoveredTopics,
            introAnswered,
            userAnswer: answer,
          },
          onToken: (token) => {
            if (onToken) onToken(token);
            sentenceBuffer.pushChunk(token);
          },
        });
        sentenceBuffer.flush();
      } catch (err) {
        if (err?.name === 'AbortError' || signal?.aborted) throw err;
        spokenText = '';
      }
    }

    if (!spokenText || !spokenText.trim()) {
      const isLunchOrMeal = /\b(lunch|breakfast|dinner|eat|eaten|tea|coffee)\b/i.test(answer);
      const ack = isLunchOrMeal
        ? 'Not yet, will have it after this.'
        : "I'm doing well, thank you.";
      spokenText = `${ack} So, coming back, ${pendingQuestion}`;
      await streamFixedReply({ text: spokenText, signal, onToken, onSentence });
    }

    return {
      session: {
        ...session,
        conduct,
        askedQuestionIds,
        current_phase: currentPhase,
        pending_question: pendingQuestion,
        intro_answered: introAnswered,
        last_candidate_activity_at: new Date().toISOString(),
      },
      isInterviewComplete: false,
      decision: {
        action: 'redirect',
        spoken_response: spokenText.trim(),
        terminalReason: null,
        isTerminal: false,
        questionCategory: currentPhase,
        nextTopic: currentPhase,
        intent: INTENT_TYPES.SMALL_TALK,
        outcome: 'small_talk',
        degraded: false,
      },
    };
  }

  // 1e-ter. ROLE_REVERSAL (candidate asks interviewer a technical question or asks for a hint)
  if (resolvedIntent === INTENT_TYPES.ROLE_REVERSAL) {
    if (onDecision) {
      onDecision({
        action: 'redirect',
        intent: INTENT_TYPES.ROLE_REVERSAL,
        questionCategory: currentPhase,
        nextTopic: currentPhase,
      });
    }

    const spokenText = /\b(hint|answer)\b/i.test(answer)
      ? 'Try with whatever you know, I want to understand your thinking.'
      : "That's a good question to discuss, but in this interview I want to hear it from you. Tell me what you know about it, or let's return to my question.";

    await streamFixedReply({ text: spokenText, signal, onToken, onSentence });

    return {
      session: {
        ...session,
        conduct,
        askedQuestionIds,
        current_phase: currentPhase,
        pending_question: pendingQuestion,
        intro_answered: introAnswered,
        last_candidate_activity_at: new Date().toISOString(),
      },
      isInterviewComplete: false,
      decision: {
        action: 'redirect',
        spoken_response: spokenText,
        terminalReason: null,
        isTerminal: false,
        questionCategory: currentPhase,
        nextTopic: currentPhase,
        intent: INTENT_TYPES.ROLE_REVERSAL,
        outcome: 'role_reversal',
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

  // 2. Time-based 15-minute progression (not fixed to 8 or 10 questions)
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  const nextIntroAnswered =
    introAnswered ||
    (currentPhase === INTERVIEW_PHASES.INTRODUCTION && wordCount >= 5);
  const nextPhase = session?.closing_asked
    ? INTERVIEW_PHASES.CLOSING
    : getPhaseForElapsedSeconds(computedElapsed, nextIntroAnswered);

  const currentQuestionNumber = Math.max(1, Number(session?.current_question_number ?? 1));
  const existingCoveredTopics = Array.isArray(session?.covered_topics)
    ? [...session.covered_topics]
    : [];
  const lastTopic = currentPlanned?.topicOrSkill || lastAiMsg?.topicOrSkill || currentPhase;
  if (lastTopic && !existingCoveredTopics.includes(lastTopic)) {
    existingCoveredTopics.push(lastTopic);
  }

  const nextQuestionNumber = currentQuestionNumber + 1;
  const turnId = session?._pendingTurnId || `turn_${session?.id || 'local'}_${currentQuestionNumber}`;

  // Closing sequence (14:30 - 15:15): first ask if candidate has questions, then close after reply
  if (session?.closing_asked) {
    if (onDecision) {
      onDecision({ action: 'end', questionCategory: INTERVIEW_PHASES.CLOSING });
    }
    const closingText =
      'Thank you for your time. Our team will get back to you with the next steps. All the best.';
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
      current_phase: INTERVIEW_PHASES.CLOSING,
      intro_answered: nextIntroAnswered,
      closing_asked: true,
      current_question_number: currentQuestionNumber,
      current_followup_count: 0,
      last_candidate_activity_at: new Date().toISOString(),
      evaluation_evidence: [
        ...(session?.evaluation_evidence || []),
        {
          question: askedQuestion,
          answerExcerpt: answer.slice(0, 220),
          fullAnswer: answer,
          questionNumber: currentQuestionNumber,
          questionCategory: INTERVIEW_PHASES.CLOSING,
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
        questionCategory: INTERVIEW_PHASES.CLOSING,
        nextTopic: 'Closing',
        intent: resolvedIntent,
        outcome: 'answered',
        degraded: false,
        judgeDegraded: false,
        speakerDegraded: false,
      },
    };
  }

  if (computedElapsed >= 870 && !session?.closing_asked) {
    if (onDecision) {
      onDecision({ action: 'next_question', questionCategory: INTERVIEW_PHASES.CLOSING, nextTopic: INTERVIEW_PHASES.CLOSING });
    }
    const nameSuffix = candidateName ? `, ${candidateName}` : '';
    const preClosingText = `That brings us to the end of our discussion${nameSuffix}. Before we close, do you have any questions for me?`;
    if (onPerfMark) {
      onPerfMark('t5');
      onPerfMark('t6');
      onPerfMark('t7');
    }
    await streamFixedReply({ text: preClosingText, signal, onToken, onSentence });

    return {
      session: {
        ...session,
        conduct,
        askedQuestionIds,
        covered_topics: existingCoveredTopics,
        current_phase: INTERVIEW_PHASES.CLOSING,
        pending_question: preClosingText,
        intro_answered: nextIntroAnswered,
        closing_asked: true,
        current_question_number: nextQuestionNumber,
        current_followup_count: 0,
        last_candidate_activity_at: new Date().toISOString(),
        evaluation_evidence: [
          ...(session?.evaluation_evidence || []),
          {
            question: askedQuestion,
            answerExcerpt: answer.slice(0, 220),
            fullAnswer: answer,
            questionNumber: currentQuestionNumber,
            questionCategory: currentPhase,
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
      },
      isInterviewComplete: false,
      decision: {
        action: 'next_question',
        spoken_response: preClosingText,
        terminalReason: null,
        isTerminal: false,
        questionCategory: INTERVIEW_PHASES.CLOSING,
        questionNumber: nextQuestionNumber,
        nextTopic: INTERVIEW_PHASES.CLOSING,
        intent: resolvedIntent,
        outcome: 'answered',
        degraded: false,
        judgeDegraded: false,
        speakerDegraded: false,
      },
    };
  }

  // 3. Two-phase Judge -> Speaker evaluation pipeline (real human hiring bar)
  const resumeSummary =
    mergedProfile.summary ||
    session?.resume_summary ||
    (resumeText ? resumeText.trim().slice(0, 2600) : '');
  const effectiveCandidateName =
    candidateName ||
    mergedProfile.candidateName ||
    extractNameFromResume(resumeText || resumeSummary) ||
    '';

  const identityCheck =
    !session?.identity_mismatch_resolved
      ? detectIdentityMismatch(answer, effectiveCandidateName)
      : { mismatch: false, spokenName: '', resumeName: effectiveCandidateName };

  // Build concise Judge prompt with full structured resume & difficulty context
  const recentForJudge = history
    .slice(-6)
    .filter((m) => m && m.content && (m.role === 'user' || m.role === 'ai'))
    .map((m) => `${m.role === 'ai' ? 'Interviewer' : 'Candidate'}: ${m.content}`)
    .join('\n');

  const uncoveredLabels = topicBlueprint
    .filter((item) => !coveredBlueprintIds.includes(item.id) && item.id !== activeBlueprintId)
    .map((item) => item.label);

  const judgeSystemPrompt = buildEvaluatorPrompt({ interviewType, difficulty: currentDifficulty });
  const judgeUserPrompt = `INTERVIEW CONTEXT:
- Type: ${interviewType} | Difficulty: ${currentDifficulty} | Target Role: ${targetRole}
- Elapsed Time: ${elapsedTimeStr} | Phase: ${currentPhase} | Follow-ups Already Asked On This Question: ${followupCount}
- Resume Candidate Name: ${effectiveCandidateName || 'Unknown'}
- Skills / Languages / Frameworks: ${skillsSummary || 'None listed'}
- Projects: ${projectsSummary || 'None listed'}
- Experience: ${experienceSummary || 'None listed'}
- Certifications & Courses: ${certificationsSummary || 'None listed'}
- Resume Summary: ${resumeSummary || 'None provided'}
- Already Covered Topics: ${existingCoveredTopics.join(', ') || 'None yet'}
- Uncovered Resume Blueprint Queue: ${uncoveredLabels.slice(0, 6).join(' | ') || 'All core items sampled — move beyond resume'}

RECENT CONVERSATION:
${recentForJudge || '(Start of interview)'}

PENDING QUESTION BEING ANSWERED:
${pendingQuestion}

CANDIDATE'S LATEST MESSAGE:
${answer}`;

  if (onPerfMark) onPerfMark('t3');
  const { judgment: rawJudgment, degraded: judgeDegraded } = await runJudgeWithTimeout({
    llm,
    systemPrompt: judgeSystemPrompt,
    userPrompt: judgeUserPrompt,
    timeoutMs: 4500,
    signal,
  });
  if (onPerfMark) onPerfMark('t4');

  let judgment = rawJudgment || {
    behavior: 'professional',
    verdict: 'partial',
    severity: 0,
    score: null,
    clarity: null,
    identity_mismatch: false,
    spoken_name: '',
    strengths: [],
    gaps: [],
    anchor: '',
    misconduct_quote: '',
    action: followupCount < MAX_FOLLOWUPS ? 'follow_up' : 'next_question',
    next_topic: '',
    directive: '',
  };

  // Apply deterministic identity-mismatch backup if not already resolved
  if (
    !session?.identity_mismatch_resolved &&
    (identityCheck.mismatch || judgment.identity_mismatch)
  ) {
    const mismatchSpoken = identityCheck.spokenName || judgment.spoken_name || 'a different name';
    const mismatchResume = effectiveCandidateName || 'the resume name';
    judgment = {
      ...judgment,
      identity_mismatch: true,
      spoken_name: mismatchSpoken,
      verdict: 'identity_mismatch',
      action: 'follow_up',
      directive: `Politely point out that the resume lists "${mismatchResume}" while the candidate introduced themselves as "${mismatchSpoken}". Ask them to clarify why the names differ before continuing. Do NOT call them "${mismatchResume}" yet.`,
    };
  }

  const identityMismatchTriggered = Boolean(judgment.identity_mismatch);
  const nextIdentityResolved =
    Boolean(session?.identity_mismatch_resolved) ||
    (Boolean(session?.identity_mismatch_asked) && !identityMismatchTriggered);
  const nextIdentityAsked = Boolean(session?.identity_mismatch_asked) || identityMismatchTriggered;

  // Handle Judge-detected conduct violations (rude / abusive / unprofessional / injection)
  if (CONDUCT_BEHAVIORS.has(judgment.behavior) && (judgment.severity >= 1 || judgment.behavior === 'abusive' || judgment.behavior === 'injection')) {
    conduct.strikes += 1;
    conduct.warnings.push({
      timestamp: new Date().toISOString(),
      reason: judgment.behavior,
      excerpt: (judgment.misconduct_quote || answer).slice(0, 80),
    });

    const isTerminal = conduct.strikes >= MAX_CONDUCT_STRIKES || judgment.severity >= 3;
    const action = isTerminal ? 'end' : 'warn';
    if (onDecision) onDecision({ action, intent: judgment.behavior });

    const spokenText = isTerminal
      ? "I don't think this is productive, so we'll stop here. Thank you for your time."
      : conduct.strikes === 2
      ? "This is my final warning—one more unprofessional remark and I'll have to end the interview. Let's stay focused on the question."
      : "Let's keep the conversation professional and respectful. Please answer the question directly.";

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
            answerExcerpt: answer.slice(0, 220),
            fullAnswer: answer,
            score: 0,
            clarity: judgment.clarity ?? 0,
            verdict: judgment.behavior,
            behavior: judgment.behavior,
            severity: isTerminal ? 3 : Math.max(1, judgment.severity),
            strengths: [],
            gaps: ['Unprofessional conduct during interview response'],
            anchor: '',
            misconduct_quote: judgment.misconduct_quote || answer.slice(0, 100),
            intent: resolvedIntent,
            outcome: 'abusive',
            degraded: judgeDegraded,
            judgeDegraded,
            ignoredForContent: true,
          },
        ],
      },
      isInterviewComplete: isTerminal,
      decision: {
        action: isTerminal ? 'CLOSE' : 'warn',
        spoken_response: spokenText,
        terminalReason: isTerminal ? TERMINAL.CONDUCT : null,
        isTerminal,
        intent: resolvedIntent,
        outcome: 'abusive',
        degraded: judgeDegraded,
        judgeDegraded,
        speakerDegraded: false,
      },
    };
  }

  // Enforce action & follow-up caps in code (never exceed MAX_FOLLOWUPS per question)
  let resolvedAction = judgment.action || 'next_question';
  let nextFollowupCount = followupCount;
  let consecutiveDontKnows = session?.consecutive_dont_knows || 0;

  if (judgment.behavior === 'dont_know' || judgment.verdict === 'dont_know') {
    consecutiveDontKnows += 1;
    if (consecutiveDontKnows >= 2) {
      resolvedAction = 'next_question';
      consecutiveDontKnows = 0;
    }
  } else {
    consecutiveDontKnows = 0;
  }

  if (identityMismatchTriggered) {
    resolvedAction = 'follow_up';
  } else if (resolvedAction === 'follow_up' && followupCount >= MAX_FOLLOWUPS) {
    resolvedAction = 'next_question';
  }

  if (resolvedAction === 'follow_up') {
    nextFollowupCount = followupCount + 1;
  } else if (resolvedAction === 'next_question') {
    nextFollowupCount = 0;
  }

  // Track intro completion strictly: don't leave INTRODUCTION until answered AND mismatch cleared
  const resolvedIntroAnswered =
    !identityMismatchTriggered &&
    (introAnswered ||
      (currentPhase === INTERVIEW_PHASES.INTRODUCTION &&
        wordCount >= 5 &&
        judgment.behavior !== 'off_topic' &&
        judgment.behavior !== 'evasive' &&
        judgment.verdict !== 'non_answer' &&
        judgment.verdict !== 'identity_mismatch'));

  const effectiveNextPhase = session?.closing_asked
    ? INTERVIEW_PHASES.CLOSING
    : getPhaseForElapsedSeconds(computedElapsed, resolvedIntroAnswered);

  // Adaptive difficulty in code
  let consecutiveStrong = session?.consecutive_strong_answers || 0;
  let consecutiveWeak = session?.consecutive_weak_answers || 0;
  let nextDifficulty = currentDifficulty;
  if (typeof judgment.score === 'number') {
    if (judgment.score >= 7) {
      consecutiveStrong += 1;
      consecutiveWeak = 0;
      if (consecutiveStrong >= 2) {
        nextDifficulty = stepDifficulty(currentDifficulty, 'up');
        consecutiveStrong = 0;
      }
    } else if (judgment.score <= 3) {
      consecutiveWeak += 1;
      consecutiveStrong = 0;
      if (consecutiveWeak >= 2) {
        nextDifficulty = stepDifficulty(currentDifficulty, 'down');
        consecutiveWeak = 0;
      }
    } else {
      consecutiveStrong = 0;
      consecutiveWeak = 0;
    }
  }

  // Select next blueprint topic when advancing (keeps active topic on follow_up / clarify / redirect)
  const nextCoveredBlueprintIds = [...coveredBlueprintIds];
  if (
    resolvedAction === 'next_question' &&
    activeBlueprintId &&
    !nextCoveredBlueprintIds.includes(activeBlueprintId)
  ) {
    nextCoveredBlueprintIds.push(activeBlueprintId);
  }

  const nextBlueprintItem =
    resolvedAction === 'next_question' || !activeBlueprintId
      ? pickNextBlueprintTopic({
          blueprint: topicBlueprint,
          coveredBlueprintIds: nextCoveredBlueprintIds,
          elapsedSeconds: computedElapsed,
          introAnswered: resolvedIntroAnswered,
          targetRole,
          difficulty: nextDifficulty,
          interviewType,
        })
      : topicBlueprint.find((b) => b.id === activeBlueprintId) ||
        pickNextBlueprintTopic({
          blueprint: topicBlueprint,
          coveredBlueprintIds: nextCoveredBlueprintIds,
          elapsedSeconds: computedElapsed,
          introAnswered: resolvedIntroAnswered,
          targetRole,
          difficulty: nextDifficulty,
          interviewType,
        });

  const nextActiveBlueprintId =
    resolvedAction === 'next_question' || !activeBlueprintId
      ? nextBlueprintItem?.id || activeBlueprintId
      : activeBlueprintId;

  const upcomingUncoveredLabels = topicBlueprint
    .filter((b) => !nextCoveredBlueprintIds.includes(b.id) && b.id !== nextActiveBlueprintId)
    .map((b) => b.label);

  const questionCategory = nextBlueprintItem?.section || effectiveNextPhase;
  const nextTopicCue = nextBlueprintItem?.label || effectiveNextPhase;
  let speakerDegraded = false;

  if (onDecision) {
    onDecision({
      action: resolvedAction,
      nextTopic: nextTopicCue,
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

  const previousQuestions = Array.from(
    new Set([
      ...history
        .filter((m) => m && m.role === 'ai' && !m.isPresenceCheck && !m.isSystemAlert && typeof m.content === 'string' && m.content.trim())
        .map((m) => m.content.trim()),
      ...(pendingQuestion && pendingQuestion.trim() ? [pendingQuestion.trim()] : []),
    ])
  ).slice(-8);

  const speakerSystemPrompt = buildInterviewerPrompt({
    interviewerName,
    candidateName: effectiveCandidateName,
    targetRole,
    experienceLevel: nextDifficulty,
    interviewType,
    difficulty: nextDifficulty,
    resumeSummary,
    projects: projectsSummary,
    skills: skillsSummary,
    experience: experienceSummary,
    certifications: certificationsSummary,
    achievements: achievementsSummary,
    elapsedTime: elapsedTimeStr,
    elapsedSeconds: computedElapsed,
    currentPhase: effectiveNextPhase,
    pendingQuestion,
    followUpCount: nextFollowupCount,
    coveredTopics: existingCoveredTopics,
    previousQuestions,
    nextTopic: nextBlueprintItem,
    uncoveredTopics: upcomingUncoveredLabels,
    introAnswered: resolvedIntroAnswered,
    judgeEvaluation: { ...judgment, action: resolvedAction },
  });

  // Send last 8 exchanges (16 messages) so interviewer remembers earlier turns & names
  const speakerHistory = history
    .slice(-16)
    .filter((m) => m && m.content && (m.role === 'user' || m.role === 'ai'))
    .map((m) => ({
      role: m.role === 'ai' ? 'assistant' : 'user',
      content: m.content,
    }));

  const speakerTurnMessage = answer;
  const shouldGuardRepeat =
    !identityMismatchTriggered &&
    (resolvedAction === 'next_question' || resolvedAction === 'follow_up');

  const emitAcceptedReply = (text) => {
    const clean = stripReasoningTags(text);
    if (!clean) return '';
    if (!sawFirstToken) {
      sawFirstToken = true;
      if (onPerfMark) onPerfMark('t6');
    }
    if (onToken) onToken(clean);
    sentenceBuffer.pushChunk(clean);
    sentenceBuffer.flush();
    if (!sawFirstSentence && onPerfMark) {
      sawFirstSentence = true;
      onPerfMark('t7');
    }
    return clean;
  };

  let spokenResponse = '';
  try {
    if (onPerfMark) onPerfMark('t5');
    const sharedExtraBody = {
      sessionId: session?.id,
      turnId,
      interviewerName,
      candidateName: effectiveCandidateName,
      targetRole,
      experienceLevel: nextDifficulty,
      interviewType,
      difficulty: nextDifficulty,
      resumeSummary,
      projects: projectsSummary,
      skills: skillsSummary,
      experience: experienceSummary,
      certifications: certificationsSummary,
      achievements: achievementsSummary,
      elapsedTime: elapsedTimeStr,
      elapsedSeconds: computedElapsed,
      currentPhase: effectiveNextPhase,
      pendingQuestion,
      followUpCount: nextFollowupCount,
      coveredTopics: existingCoveredTopics,
      previousQuestions,
      nextTopic: nextBlueprintItem,
      uncoveredTopics: upcomingUncoveredLabels,
      introAnswered: resolvedIntroAnswered,
      judgeEvaluation: { ...judgment, action: resolvedAction },
      userAnswer: answer,
    };

    const rawFirst = await llm.streamChat({
      systemPrompt: speakerSystemPrompt,
      messages: [...speakerHistory, { role: 'user', content: speakerTurnMessage }],
      model: DEFAULT_SPEAKER_MODEL,
      temperature: 0.5,
      maxTokens: 512,
      signal,
      extraBody: sharedExtraBody,
      onToken: (token) => {
        if (shouldGuardRepeat) return;
        if (!sawFirstToken) {
          sawFirstToken = true;
          if (onPerfMark) onPerfMark('t6');
        }
        if (onToken) onToken(token);
        sentenceBuffer.pushChunk(token);
      },
    });

    let candidateReply = stripReasoningTags(rawFirst);

    if (shouldGuardRepeat) {
      if (isRepeatedInterviewerQuestion(candidateReply, previousQuestions, resolvedAction)) {
        console.warn('[interviewConductEngine] Detected repeated interviewer question; retrying once with anti-repetition constraint.', {
          action: resolvedAction,
          nextTopic: nextTopicCue,
        });
        const retryPrompt = `${speakerSystemPrompt}\n\n[CRITICAL CORRECTION]\nYour previous draft repeated a question that was already asked. Do NOT repeat or paraphrase any previous question. Ask ONE completely new, complete, concise question strictly about: ${nextTopicCue}. End with a complete question sentence.\n[/CRITICAL CORRECTION]`;
        try {
          const rawRetry = await llm.streamChat({
            systemPrompt: retryPrompt,
            messages: [...speakerHistory, { role: 'user', content: speakerTurnMessage }],
            model: DEFAULT_SPEAKER_MODEL,
            temperature: 0.8,
            maxTokens: 512,
            signal,
            extraBody: {
              ...sharedExtraBody,
              turnId: `${turnId}_retry`,
              forceFreshQuestion: true,
            },
            onToken: () => {},
          });
          candidateReply = stripReasoningTags(rawRetry);
        } catch (retryErr) {
          if (retryErr?.name === 'AbortError' || signal?.aborted) throw retryErr;
          candidateReply = '';
        }

        if (!candidateReply || isRepeatedInterviewerQuestion(candidateReply, previousQuestions, resolvedAction)) {
          console.warn('[interviewConductEngine] Retry still repeated previous question; using topic-grounded non-repeating fallback.');
          candidateReply = buildNonRepeatingTopicQuestion({
            nextTopic: nextBlueprintItem,
            currentPhase: effectiveNextPhase,
            targetRole,
            action: resolvedAction,
            judgeEvaluation: judgment,
          });
        }
      }
      spokenResponse = emitAcceptedReply(candidateReply);
    } else {
      spokenResponse = candidateReply;
      sentenceBuffer.flush();
      if (!sawFirstSentence && onPerfMark) {
        sawFirstSentence = true;
        onPerfMark('t7');
      }
    }
  } catch (err) {
    if (err?.name === 'AbortError' || signal?.aborted) throw err;
    speakerDegraded = true;
    console.error('[interviewConductEngine] Speaker fallback used:', {
      message: err?.message,
      requestId: err?.requestId || null,
      url: err?.url || AI_ROUTES.INTERVIEW_SPEAKER,
      status: err?.status || 'UNKNOWN',
    });
    if (identityMismatchTriggered) {
      spokenResponse = `Before we continue, I noticed the resume here lists ${effectiveCandidateName}, while you introduced yourself as ${judgment.spoken_name || 'someone else'}. Could you clarify that for me?`;
    } else if (effectiveNextPhase === INTERVIEW_PHASES.INTRODUCTION) {
      spokenResponse = `Thanks for that. Could you tell me a bit more about your recent technical work?`;
    } else {
      spokenResponse = buildNonRepeatingTopicQuestion({
        nextTopic: nextBlueprintItem,
        currentPhase: effectiveNextPhase,
        targetRole,
        action: resolvedAction,
        judgeEvaluation: judgment,
      });
    }
    await streamFixedReply({ text: spokenResponse, signal, onToken, onSentence });
  }

  const degraded = judgeDegraded || speakerDegraded;
  const finalSpokenText = spokenResponse.trim();

  // If the LLM itself explicitly concluded the interview, mark terminal so the UI concludes immediately
  const llmExplicitlyConcluded =
    /\b(?:this\s+concludes\s+(?:our|the)\s+interview|our\s+interview\s+(?:is\s+now\s+over|has\s+concluded|ends\s+here)|we(?:'ll|\s+will)\s+(?:stop|end|conclude)\s+(?:here|the\s+interview\s*(?:here|now)?)|our\s+team\s+will\s+get\s+back\s+to\s+you\s+with\s+the\s+next\s+steps\.?\s*all\s+the\s+best)\b/i.test(finalSpokenText);

  const nextPrimaryIndex =
    resolvedAction === 'next_question' ? Math.max(0, nextQuestionNumber - 1) : primaryIdx;
  const updatedPendingQuestion =
    resolvedAction === 'clarify' || resolvedAction === 'redirect'
      ? pendingQuestion
      : finalSpokenText;
  const nextCurrentQuestion = {
    text: updatedPendingQuestion,
    topicOrSkill: nextTopicCue,
    index: nextPrimaryIndex,
    questionNumber: nextQuestionNumber,
  };

  const nextSession = {
    ...session,
    conduct,
    askedQuestionIds,
    resume_profile: { ...mergedProfile, targetRole },
    topic_blueprint: topicBlueprint,
    covered_blueprint_ids: nextCoveredBlueprintIds,
    active_blueprint_id: nextActiveBlueprintId,
    covered_topics:
      resolvedAction === 'next_question'
        ? [...existingCoveredTopics, nextTopicCue].filter((v, i, arr) => v && arr.indexOf(v) === i)
        : existingCoveredTopics,
    current_phase: llmExplicitlyConcluded ? INTERVIEW_PHASES.CLOSING : effectiveNextPhase,
    pending_question: updatedPendingQuestion,
    intro_answered: resolvedIntroAnswered,
    identity_mismatch_asked: nextIdentityAsked,
    identity_mismatch_resolved: nextIdentityResolved,
    consecutive_dont_knows: consecutiveDontKnows,
    consecutive_strong_answers: consecutiveStrong,
    consecutive_weak_answers: consecutiveWeak,
    current_difficulty_level: nextDifficulty,
    currentQuestion: nextCurrentQuestion,
    current_primary_index: nextPrimaryIndex,
    current_question_number: nextQuestionNumber,
    current_followup_count: nextFollowupCount,
    last_candidate_activity_at: new Date().toISOString(),
    evaluation_evidence: [
      ...(session?.evaluation_evidence || []),
      {
        question: askedQuestion,
        answerExcerpt: answer.slice(0, 220),
        fullAnswer: answer,
        questionNumber: currentQuestionNumber,
        questionCategory: currentPhase,
        score: judgment.score,
        clarity: judgment.clarity,
        verdict: judgment.verdict,
        behavior: judgment.behavior,
        severity: judgment.severity,
        strengths: judgment.strengths,
        gaps: judgment.gaps,
        anchor: judgment.anchor,
        misconduct_quote: judgment.misconduct_quote || '',
        ...(judgment.star ? { star: judgment.star } : {}),
        intent: resolvedIntent,
        outcome: identityMismatchTriggered ? 'identity_mismatch' : resolvedAction === 'follow_up' ? 'probed' : 'answered',
        degraded,
        judgeDegraded,
        speakerDegraded,
        topicOrSkill: nextTopicCue,
      },
    ],
  };

  return {
    session: nextSession,
    isInterviewComplete: llmExplicitlyConcluded,
    decision: {
      action: llmExplicitlyConcluded ? 'CLOSE' : resolvedAction,
      spoken_response: finalSpokenText,
      terminalReason: llmExplicitlyConcluded ? TERMINAL.ENDED_BY_CANDIDATE : null,
      isTerminal: llmExplicitlyConcluded,
      questionCategory,
      questionNumber: nextQuestionNumber,
      nextTopic: llmExplicitlyConcluded ? 'Closing' : nextTopicCue,
      intent: resolvedIntent,
      outcome: identityMismatchTriggered ? 'identity_mismatch' : 'answered',
      degraded,
      judgeDegraded,
      speakerDegraded,
      verdict: judgment.verdict,
      score: judgment.score,
    },
  };
};
