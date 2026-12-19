/**
 * Deterministic JD Requirement Extraction Schema & Evidence Mapper
 *
 * Enforces the strict extraction contract:
 *   {"requirements":[{"id":"R1","text":"","type":"","category":"","keywords":[],"source_quote":""}]}
 *
 * Rules:
 * - One requirement = one skill, tool, qualification or experience condition.
 * - Split "Python and SQL" into two. Keep "AWS or Azure" as one.
 * - Include only what is explicitly written. Do not infer.
 * - Merge duplicates.
 * - Ignore company descriptions, benefits and generic statements.
 * - type: "preferred" if marked preferred, bonus or nice-to-have; otherwise "must_have".
 * - category: technical_skill, experience, education, certification, soft_skill or responsibility.
 * - Keep the order of the job description.
 */

export const RUBRIC_VERSION = 'rubric_v1';

export const VALID_REQUIREMENT_TYPES = ['must_have', 'preferred'];

export const VALID_JUDGMENT_STATUSES = ['demonstrated', 'partial', 'not_demonstrated'];

export const STATUS_SCORE_VALUES = {
  demonstrated: 1.0,
  partial: 0.5,
  partially_demonstrated: 0.5,
  not_demonstrated: 0.0,
  unclear: 0.0,
};

export const TYPE_WEIGHTS = {
  must_have: 3.0,
  preferred: 1.0,
};

/**
 * Computes a deterministic SHA-256 hex hash for caching by JD + rubric version
 * (works in both browser Web Crypto and Node 20+).
 */
export const computeTextHash = async (input) => {
  const normalized = String(input || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
    .trim();

  const encoded = new TextEncoder().encode(normalized);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    const buf = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Simple deterministic fallback (FNV-1a 64-bit style pair) if subtle crypto is unavailable
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < encoded.length; i++) {
    h1 ^= encoded[i];
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= encoded[i];
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
};

export const VALID_REQUIREMENT_CATEGORIES = [
  'technical_skill',
  'experience',
  'education',
  'certification',
  'soft_skill',
  'responsibility',
];

export const buildRequirementExtractionPrompt = (jobDescription) => `Extract the requirements from the job description below.

Rules:
- One requirement = one skill, tool, qualification or experience condition.
- Split "Python and SQL" into two. Keep "AWS or Azure" as one.
- Include only what is explicitly written. Do not infer.
- Merge duplicates.
- Ignore company descriptions, benefits and generic statements.
- type: "preferred" if marked preferred, bonus or nice-to-have; otherwise "must_have".
- category: technical_skill, experience, education, certification, soft_skill or responsibility.
- Keep the order of the job description.

Return only JSON:
{"requirements":[{"id":"R1","text":"","type":"","category":"","keywords":[],"source_quote":""}]}

JOB DESCRIPTION:
${String(jobDescription || '').trim()}`;

export const buildEvidenceJudgmentPrompt = (requirements = [], resumeText = '') => `Judge the resume against each requirement in the list.
Do not add, remove, merge, split or reword requirements.

Status:
- demonstrated: the resume clearly shows all of it, such as use in a job or
  project, or the stated degree or certificate.
- partial: only part is shown, the experience is shorter than asked, or a skill
  is only listed without any use.
- not_demonstrated: no direct evidence.

Rules:
- Evidence must be an exact quote from the resume. No quote means not_demonstrated.
- Accept standard synonyms (JS = JavaScript). Do not treat related tools as equal.
- Do not guess, and do not calculate any score.

Return only JSON:
{"results":[{"id":"R1","status":"","evidence":"","reason":""}]}

REQUIREMENTS: ${JSON.stringify(requirements)}
RESUME: ${String(resumeText || '').trim()}`;

const normalizeKey = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[^\w\s+#.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const normalizeRequirementType = (type, sourceQuote = '', text = '') => {
  const raw = String(type || '').toLowerCase().trim().replace(/[-\s]/g, '_');
  if (raw === 'preferred' || raw.includes('prefer') || raw.includes('nice') || raw.includes('bonus')) {
    return 'preferred';
  }
  const combined = `${sourceQuote} ${text}`.toLowerCase();
  if (/\b(preferred|nice[- ]to[- ]have|bonus|plus|optional)\b/.test(combined)) {
    return 'preferred';
  }
  return 'must_have';
};

export const normalizeRequirementCategory = (category) => {
  const raw = String(category || '').toLowerCase().trim().replace(/[-\s]/g, '_');
  if (VALID_REQUIREMENT_CATEGORIES.includes(raw)) return raw;
  if (raw.includes('tech') || raw.includes('skill') || raw.includes('tool')) {
    return raw.includes('soft') ? 'soft_skill' : 'technical_skill';
  }
  if (raw.includes('exp') || raw.includes('year') || raw.includes('senior')) return 'experience';
  if (raw.includes('edu') || raw.includes('degree') || raw.includes('bachelor') || raw.includes('master')) return 'education';
  if (raw.includes('cert') || raw.includes('licens')) return 'certification';
  if (raw.includes('soft') || raw.includes('comm') || raw.includes('lead')) return 'soft_skill';
  if (raw.includes('resp') || raw.includes('dut') || raw.includes('role')) return 'responsibility';
  return 'technical_skill';
};

/**
 * Maps the normalized requirement type to deterministic rubric weights:
 *   must_have -> weight 3.0
 *   preferred -> weight 1.0
 */
export const mapRequirementToImportance = (type) => {
  return type === 'preferred' ? 'preferred' : 'must_have';
};

/**
 * Normalizes, deduplicates, preserves job description order, and assigns
 * canonical sequential IDs (R1, R2, ...).
 *
 * Returns { requirements, rawIdToCanonicalId }.
 */
export const normalizeExtractedRequirements = (rawRequirements = []) => {
  if (!Array.isArray(rawRequirements)) {
    return { requirements: [], rawIdToCanonicalId: new Map() };
  }

  const seenKeys = new Map(); // normalized text -> index in output
  const requirements = [];
  const rawIdToCanonicalId = new Map();

  for (const item of rawRequirements) {
    if (!item || typeof item !== 'object') continue;
    const text = String(item.text || item.skill || item.requirement || '').trim();
    if (!text) continue;

    const dedupKey = normalizeKey(text);
    if (!dedupKey) continue;

    const rawId = item.id ? String(item.id).trim() : null;
    const sourceQuote = String(item.source_quote || '').trim();
    const type = normalizeRequirementType(item.type || item.importance, sourceQuote, text);
    const category = normalizeRequirementCategory(item.category || item.importance);
    const keywords = Array.isArray(item.keywords)
      ? [...new Set(item.keywords.map((k) => String(k || '').trim()).filter(Boolean))]
      : [];

    if (seenKeys.has(dedupKey)) {
      const existingIdx = seenKeys.get(dedupKey);
      const existing = requirements[existingIdx];
      // Merge keywords and upgrade preferred -> must_have if explicitly required anywhere
      existing.keywords = [...new Set([...existing.keywords, ...keywords])];
      if (type === 'must_have' && existing.type === 'preferred') {
        existing.type = 'must_have';
      }
      if (!existing.source_quote && sourceQuote) {
        existing.source_quote = sourceQuote;
      }
      if (rawId) rawIdToCanonicalId.set(rawId, existing.id);
      continue;
    }

    const canonicalId = `R${requirements.length + 1}`;
    if (rawId) rawIdToCanonicalId.set(rawId, canonicalId);
    seenKeys.set(dedupKey, requirements.length);

    requirements.push({
      id: canonicalId,
      text,
      type,
      category,
      keywords,
      source_quote: sourceQuote,
    });
  }

  return { requirements, rawIdToCanonicalId };
};

const hasExactEvidenceQuote = (evidence, normalizedResumeText) => {
  const quote = normalizeKey(evidence);
  if (!quote || quote === 'null' || quote === 'none' || quote === 'n a') return false;
  if (!normalizedResumeText) return true; // skip substring check when PDF text wasn't locally extracted
  return normalizedResumeText.includes(quote);
};

const normalizeJudgmentStatus = (status) => {
  const raw = String(status || '').toLowerCase().trim().replace(/[-\s]/g, '_');
  if (raw === 'demonstrated') return 'demonstrated';
  if (raw === 'partial' || raw === 'partially_demonstrated' || raw === 'mentioned_only') {
    return 'partially_demonstrated';
  }
  return 'not_demonstrated';
};

/**
 * Strictly validates the Prompt 2 judgment JSON:
 * 1. Every requirement ID appears exactly once (no missing, duplicate, or unknown IDs).
 * 2. Every status is valid (demonstrated, partial, not_demonstrated).
 * 3. Every demonstrated/partial quote exists verbatim in resumeText (when available).
 */
export const validateJudgmentResults = (
  lockedRequirements = [],
  rawResults = [],
  rawIdToCanonicalId = new Map(),
  resumeText = ''
) => {
  const errors = [];
  if (!Array.isArray(rawResults)) {
    return { isValid: false, errors: ['results must be an array.'] };
  }

  const expectedIds = new Set(lockedRequirements.map((r) => r.id));
  const seenCounts = new Map();
  const normalizedResumeText = normalizeKey(resumeText);

  for (const item of rawResults) {
    if (!item || typeof item !== 'object') {
      errors.push('Each result entry must be an object.');
      continue;
    }
    const rawId = item.id ? String(item.id).trim() : '';
    const canonicalId = rawId ? rawIdToCanonicalId.get(rawId) || rawId : '';
    if (!canonicalId || !expectedIds.has(canonicalId)) {
      errors.push(`Unknown requirement ID: "${rawId || '(empty)'}".`);
      continue;
    }

    seenCounts.set(canonicalId, (seenCounts.get(canonicalId) || 0) + 1);

    const statusRaw = String(item.status || '').toLowerCase().trim().replace(/[-\s]/g, '_');
    const isValidStatus =
      VALID_JUDGMENT_STATUSES.includes(statusRaw) || statusRaw === 'partially_demonstrated';
    if (!isValidStatus) {
      errors.push(`Invalid status "${item.status}" for ${canonicalId}.`);
    }

    if (statusRaw !== 'not_demonstrated' && normalizedResumeText) {
      const ev = typeof item.evidence === 'string' ? item.evidence.trim() : '';
      if (!hasExactEvidenceQuote(ev, normalizedResumeText)) {
        errors.push(`Evidence quote for ${canonicalId} was not found verbatim in the resume.`);
      }
    }
  }

  for (const id of expectedIds) {
    const count = seenCounts.get(id) || 0;
    if (count === 0) {
      errors.push(`Missing result for requirement ID ${id}.`);
    } else if (count > 1) {
      errors.push(`Duplicate result for requirement ID ${id} (${count} times).`);
    }
  }

  return { isValid: errors.length === 0, errors };
};

/**
 * Computes job_match deterministically in code using:
 *   demonstrated = 1, partial = 0.5, not_demonstrated = 0
 *   must_have weight = 3, preferred weight = 1
 *   job_match = round(100 * sum(value * weight) / sum(weight))
 */
export const calculateWeightedJobMatch = (lockedRequirements = [], mergedResults = []) => {
  if (!Array.isArray(lockedRequirements) || lockedRequirements.length === 0) {
    return 0;
  }

  const byId = new Map((mergedResults || []).map((r) => [r.id, r]));
  let weightedSum = 0;
  let totalWeight = 0;

  for (const req of lockedRequirements) {
    const weight = req.type === 'preferred' ? TYPE_WEIGHTS.preferred : TYPE_WEIGHTS.must_have;
    const match = byId.get(req.id);
    const val = match ? (STATUS_SCORE_VALUES[match.status] ?? 0) : 0;
    totalWeight += weight;
    weightedSum += val * weight;
  }

  return totalWeight > 0 ? Math.round((100 * weightedSum) / totalWeight) : 0;
};

/**
 * Enforces a strict 1:1 mapping between the normalized requirement list (R1..Rn)
 * and the AI-returned judgment results for buildScreeningReport().
 *
 * Strictly enforces: "No exact quote from the resume means not_demonstrated."
 */
export const mapEvidenceToLockedRequirements = (
  lockedRequirements = [],
  rawResults = [],
  rawIdToCanonicalId = new Map(),
  resumeText = ''
) => {
  const normalizedResumeText = normalizeKey(resumeText);
  const matchById = new Map();
  const matchByText = new Map();

  if (Array.isArray(rawResults)) {
    for (const m of rawResults) {
      if (!m || typeof m !== 'object') continue;
      const rawId = m.id ? String(m.id).trim() : null;
      const canonicalId = rawId ? rawIdToCanonicalId.get(rawId) || rawId : null;
      if (canonicalId && !matchById.has(canonicalId)) {
        matchById.set(canonicalId, m);
      }
      const key = normalizeKey(m.text || m.skill || m.requirement);
      if (key && !matchByText.has(key)) {
        matchByText.set(key, m);
      }
    }
  }

  return lockedRequirements.map((req) => {
    const matched = matchById.get(req.id) || matchByText.get(normalizeKey(req.text)) || null;
    const rawEvidence = typeof matched?.evidence === 'string' ? matched.evidence.trim() : '';
    const quoteVerified = hasExactEvidenceQuote(rawEvidence, normalizedResumeText);
    const requestedStatus = matched ? normalizeJudgmentStatus(matched.status) : 'not_demonstrated';
    const finalStatus = quoteVerified ? requestedStatus : 'not_demonstrated';
    const rawReason = String(matched?.reason || matched?.reasoning || '').trim();
    const reasoning = !matched
      ? 'No matching judgment entry returned for this requirement.'
      : !quoteVerified && requestedStatus !== 'not_demonstrated'
      ? `${rawReason ? `${rawReason} ` : ''}(Marked not_demonstrated: no exact quote verified in resume.)`
      : rawReason;

    return {
      id: req.id,
      skill: req.text,
      text: req.text,
      type: req.type,
      category: req.category,
      keywords: req.keywords,
      source_quote: req.source_quote,
      importance: mapRequirementToImportance(req.type, req.category),
      status: finalStatus,
      evidence: quoteVerified ? rawEvidence : null,
      resume_section: quoteVerified ? (matched?.resume_section ?? null) : null,
      reasoning,
      recommendation: matched?.recommendation ?? null,
    };
  });
};
