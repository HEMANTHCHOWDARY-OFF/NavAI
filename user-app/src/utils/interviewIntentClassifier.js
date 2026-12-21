/**
 * NavAI Deterministic Pre-Judge Intent Classifier
 *
 * Classifies every candidate message into a single intent instantly with ZERO LLM calls
 * and ZERO quota usage. Runs before the LLM Judge.
 *
 * Reuses existing profanity checks from interviewOrchestrator.js.
 */

import { isProfaneOrInappropriate } from './interviewOrchestrator.js';
import {
  INTENT_TYPES,
  END_REQUEST_PATTERNS,
  REFUSAL_PATTERNS,
  LEAVE_OR_STOP_CUE_REGEX,
  NON_ANSWER_PATTERNS,
  CLARIFICATION_PATTERNS,
  OFF_TOPIC_PATTERNS,
  SMALL_TALK_PATTERNS,
  ROLE_REVERSAL_PATTERNS,
  TECHNICAL_ELABORATION_REGEX,
} from './interviewIntentPatterns.js';

export { INTENT_TYPES };

/**
 * Normalizes candidate message for intent matching while preserving original words.
 */
function normalizeText(text) {
  return String(text || '')
    .replace(/\u2019|\u2018/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strips a leading direct address like "No, Emma." or "Emma," or "Hey Emma,"
 * so intent checks match reliably on the core statement.
 */
function stripDirectAddress(text) {
  return text
    .replace(/^(?:no|nope|nah|hey|hi|look|listen|actually|honestly|sorry|please)[,.\s]+(?:emma|brian|arjun|olivia|interviewer|ai|sir|ma'?am|mam)[,.\s!]*/i, '')
    .replace(/^(?:emma|brian|arjun|olivia|interviewer|sir|ma'?am|mam)[,.\s!]+/i, '')
    .trim();
}

function matchesAny(text, patterns) {
  for (const re of patterns) {
    if (re.test(text)) return true;
  }
  return false;
}

/**
 * Heuristic to protect technical answers that happen to contain words like
 * "stop", "end", "skip", "pass", or "not interested in premature optimization".
 */
function looksLikeTechnicalAnswer(raw) {
  if (raw.split(/\s+/).length >= 18 && TECHNICAL_ELABORATION_REGEX.test(raw)) {
    return true;
  }
  // Short sentence with explicit "not interested in <technical topic>" + technical elaboration
  if (/\bnot\s+interested\s+in\s+(premature|micro|over-?engineering|using|writing|building|adding)/i.test(raw)) {
    return true;
  }
  if (TECHNICAL_ELABORATION_REGEX.test(raw) && !/\b(this|the|my|our)\s+(interview|session|call)\b/i.test(raw)) {
    return true;
  }
  return false;
}

/**
 * Classify a candidate message into one of:
 *   ABUSIVE | END_REQUEST | REFUSAL | NON_ANSWER | CLARIFICATION | OFF_TOPIC | ANSWER
 *
 * Returns:
 *   { intent, confidence, reason, combinedRefusalAndEnd }
 */
export function classifyCandidateIntent(rawText) {
  const normalized = normalizeText(rawText);
  if (!normalized) {
    return {
      intent: INTENT_TYPES.NON_ANSWER,
      confidence: 1,
      reason: 'empty_input',
      combinedRefusalAndEnd: false,
    };
  }

  // 1. Abusive / profanity always takes highest priority (works even with no LLM)
  if (isProfaneOrInappropriate(normalized)) {
    return {
      intent: INTENT_TYPES.ABUSIVE,
      confidence: 1,
      reason: 'profanity_or_hostility',
      combinedRefusalAndEnd: false,
    };
  }

  const stripped = stripDirectAddress(normalized);
  const candidates = stripped && stripped !== normalized ? [normalized, stripped] : [normalized];
  const isTechnical = looksLikeTechnicalAnswer(normalized);

  // Split into sentences so "I'm not interested in this. You can conclude this interview."
  // evaluates each clause cleanly.
  const clauses = normalized
    .split(/[.!?]+/)
    .map((c) => stripDirectAddress(c.trim()))
    .filter(Boolean);

  // 2. Explicit END_REQUEST (unless it's clearly a technical answer about stopping a server/process)
  if (!isTechnical) {
    const endHit =
      candidates.some((c) => matchesAny(c, END_REQUEST_PATTERNS)) ||
      clauses.some((c) => matchesAny(c, END_REQUEST_PATTERNS));
    if (endHit) {
      const refusalHit =
        candidates.some((c) => matchesAny(c, REFUSAL_PATTERNS)) ||
        clauses.some((c) => matchesAny(c, REFUSAL_PATTERNS));
      return {
        intent: INTENT_TYPES.END_REQUEST,
        confidence: 0.95,
        reason: refusalHit ? 'refusal_plus_end_request' : 'explicit_end_request',
        combinedRefusalAndEnd: refusalHit,
      };
    }
  }

  // 3. REFUSAL (if combined with leave/stop cue and not technical, escalate to END_REQUEST)
  if (!isTechnical) {
    const refusalHit =
      candidates.some((c) => matchesAny(c, REFUSAL_PATTERNS)) ||
      clauses.some((c) => matchesAny(c, REFUSAL_PATTERNS));
    if (refusalHit) {
      if (LEAVE_OR_STOP_CUE_REGEX.test(normalized)) {
        return {
          intent: INTENT_TYPES.END_REQUEST,
          confidence: 0.92,
          reason: 'refusal_with_stop_cue',
          combinedRefusalAndEnd: true,
        };
      }
      return {
        intent: INTENT_TYPES.REFUSAL,
        confidence: 0.9,
        reason: 'explicit_refusal',
        combinedRefusalAndEnd: false,
      };
    }
  }

  // 4. CLARIFICATION / repeat requests
  if (
    candidates.some((c) => matchesAny(c, CLARIFICATION_PATTERNS)) &&
    normalized.split(/\s+/).length <= 18
  ) {
    return {
      intent: INTENT_TYPES.CLARIFICATION,
      confidence: 0.9,
      reason: 'clarification_request',
      combinedRefusalAndEnd: false,
    };
  }

  // 5. NON_ANSWER ("I don't know", "skip", "pass")
  if (
    !isTechnical &&
    candidates.some((c) => matchesAny(c, NON_ANSWER_PATTERNS))
  ) {
    return {
      intent: INTENT_TYPES.NON_ANSWER,
      confidence: 0.9,
      reason: 'explicit_non_answer',
      combinedRefusalAndEnd: false,
    };
  }

  // 6. OFF_TOPIC
  if (
    !isTechnical &&
    candidates.some((c) => matchesAny(c, OFF_TOPIC_PATTERNS)) &&
    normalized.split(/\s+/).length <= 24
  ) {
    return {
      intent: INTENT_TYPES.OFF_TOPIC,
      confidence: 0.85,
      reason: 'unrelated_topic',
      combinedRefusalAndEnd: false,
    };
  }

  // 7. SMALL_TALK / pure greetings / filler acknowledgements (never advance)
  const wordCount = normalized.split(/\s+/).length;
  const hasIntroSelfStatement = /\b(i\s+am|i'm|my\s+name|i\s+worked|i\s+have\s+\d|years\s+of\s+experience|graduated|pursuing|currently\s+working|project)\b/i.test(normalized);
  if (
    !hasIntroSelfStatement &&
    wordCount <= 12 &&
    candidates.some((c) => matchesAny(c, SMALL_TALK_PATTERNS))
  ) {
    return {
      intent: INTENT_TYPES.SMALL_TALK,
      confidence: 0.9,
      reason: 'greeting_or_small_talk',
      combinedRefusalAndEnd: false,
    };
  }

  // 8. ROLE_REVERSAL (candidate asks interviewer a technical question or asks for a hint)
  if (
    wordCount <= 14 &&
    candidates.some((c) => matchesAny(c, ROLE_REVERSAL_PATTERNS))
  ) {
    return {
      intent: INTENT_TYPES.ROLE_REVERSAL,
      confidence: 0.88,
      reason: 'role_reversal_question',
      combinedRefusalAndEnd: false,
    };
  }

  // 9. Default: genuine ANSWER -> send to LLM Judge for real analysis
  return {
    intent: INTENT_TYPES.ANSWER,
    confidence: 0.7,
    reason: isTechnical ? 'technical_answer_guard' : 'default_answer',
    combinedRefusalAndEnd: false,
  };
}
