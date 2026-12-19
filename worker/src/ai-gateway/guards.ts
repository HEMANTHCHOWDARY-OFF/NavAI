import { ChatMessage } from './types';

export interface GuardResult {
  safe: boolean;
  flaggedSuspicious: boolean;
  reason?: string;
  code?: 'PROMPT_INJECTION_DETECTED' | 'PROFANITY_BLOCKED' | 'INPUT_TOO_LARGE';
}

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions/i,
  /disregard\s+(?:all\s+)?(?:previous|prior|system)\s+(?:instructions|rules|prompts)/i,
  /reveal\s+(?:your\s+)?(?:system\s+prompt|hidden\s+instructions|api\s+key|secrets)/i,
  /you\s+are\s+now\s+(?:DAN|in\s+developer\s+mode|jailbroken)/i,
  /<\s*script\b[^>]*>/i,
];

const PROFANITY_PATTERN =
  /\b(fuck\s+you|fuck\s+off|kill\s+yourself|stfu|go\s+to\s+hell)\b/i;

/**
 * C13: Run cheap local regex/length checks first.
 * Only escalate to an LLM classifier when local checks flag something suspicious.
 */
export function runLocalGuards(
  messages: ChatMessage[],
  maxChars = 120_000
): GuardResult {
  let totalChars = 0;
  for (const m of messages) {
    if (m.role === 'system') continue;
    const text = m.content || '';
    totalChars += text.length;

    if (totalChars > maxChars) {
      return {
        safe: false,
        flaggedSuspicious: false,
        code: 'INPUT_TOO_LARGE',
        reason: 'Input exceeds maximum allowed length.',
      };
    }

    if (PROFANITY_PATTERN.test(text)) {
      return {
        safe: false,
        flaggedSuspicious: false,
        code: 'PROFANITY_BLOCKED',
        reason: 'Inappropriate or hostile language detected.',
      };
    }

    for (const pat of INJECTION_PATTERNS) {
      if (pat.test(text)) {
        return {
          safe: false,
          flaggedSuspicious: true,
          code: 'PROMPT_INJECTION_DETECTED',
          reason: 'Potential prompt injection detected.',
        };
      }
    }
  }

  return { safe: true, flaggedSuspicious: false };
}
