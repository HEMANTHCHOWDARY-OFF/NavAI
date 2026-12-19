import { ChatMessage } from './types';

export interface RedactionResult {
  text: string;
  redactionCount: number;
  redactedTypes: string[];
}

const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const PHONE_REGEX = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4}\b/g;
const AADHAAR_REGEX = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g;
const PAN_REGEX = /\b[A-Z]{5}\d{4}[A-Z]\b/g;
const URL_REGEX = /\bhttps?:\/\/(?:www\.)?(?:linkedin\.com\/in|github\.com|gitlab\.com|twitter\.com|x\.com|facebook\.com|instagram\.com|linktr\.ee)\/[^\s,;)]+/gi;
const DOB_REGEX = /\b(?:DOB|Date of Birth|Birth\s*Date)\s*[:\-]?\s*\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\b/gi;
const ADDRESS_LINE_REGEX = /^(?:Address|Residence|Location|Home Address)\s*[:\-].+$/gim;
const NAME_HEADER_REGEX = /^(?:Name|Full Name|Candidate Name)\s*[:\-].+$/gim;

/**
 * Redacts PII (name headers, email, phone, address, personal URLs, Aadhaar, PAN, DOB)
 * while preserving skills, job roles, employment dates, and education for screening.
 */
export function redactPII(input: string): RedactionResult {
  if (!input) {
    return { text: '', redactionCount: 0, redactedTypes: [] };
  }

  let text = input;
  let count = 0;
  const types = new Set<string>();

  const apply = (regex: RegExp, label: string, replacement: string) => {
    text = text.replace(regex, () => {
      count += 1;
      types.add(label);
      return replacement;
    });
  };

  apply(AADHAAR_REGEX, 'aadhaar', '[REDACTED_AADHAAR]');
  apply(PAN_REGEX, 'pan', '[REDACTED_PAN]');
  apply(EMAIL_REGEX, 'email', '[REDACTED_EMAIL]');
  apply(URL_REGEX, 'personal_url', '[REDACTED_URL]');
  apply(DOB_REGEX, 'dob', '[REDACTED_DOB]');
  apply(ADDRESS_LINE_REGEX, 'address', 'Address: [REDACTED_ADDRESS]');
  apply(NAME_HEADER_REGEX, 'name', 'Name: [REDACTED_NAME]');
  apply(PHONE_REGEX, 'phone', '[REDACTED_PHONE]');

  return {
    text,
    redactionCount: count,
    redactedTypes: Array.from(types),
  };
}

export function redactMessages(messages: ChatMessage[]): {
  messages: ChatMessage[];
  redacted: boolean;
} {
  let totalCount = 0;
  const redactedMessages = messages.map((m) => {
    if (m.role === 'system') return m;
    const res = redactPII(m.content);
    totalCount += res.redactionCount;
    return { ...m, content: res.text };
  });

  return {
    messages: redactedMessages,
    redacted: totalCount > 0 || messages.length > 0,
  };
}
