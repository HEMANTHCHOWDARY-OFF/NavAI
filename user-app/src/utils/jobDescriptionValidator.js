/**
 * NavAI Job Description Validation Engine
 * 
 * Enforces strict, multi-stage validation for job descriptions:
 * 1. Rejects empty, whitespace-only, and punctuation-only inputs (e.g. '.', '-', ',').
 * 2. Rejects random character sequences, symbol repetitions, and fragments (e.g. 'abc', 'asdf').
 * 3. Rejects known placeholder and filler text (e.g. 'N/A', 'test', 'job description', 'nothing').
 * 4. Rejects single isolated keywords without role or requirement context (e.g. 'Java' alone).
 * 5. Requires semantic adequacy: recognizable target role OR sufficient responsibilities and requirements.
 * 6. Ensures sufficient distinct requirements can be extracted to support a meaningful comparison.
 * 
 * Shared across frontend UI and backend proxy / API handlers.
 */

export const INVALID_JOB_DESCRIPTION_MESSAGE =
  'Please enter a valid job description containing the target role, responsibilities, and required skills. A meaningful job description is necessary for accurate resume screening.';

const PLACEHOLDER_TERMS = new Set([
  'n/a',
  'na',
  'test',
  'testing',
  'abc',
  'nothing',
  'job description',
  'job desc',
  'job',
  'description',
  'none',
  'asdf',
  'asdfg',
  'qwerty',
  'placeholder',
  'sample',
  'sample job',
  'sample description',
  'hello world',
  'null',
  'undefined',
  'lorem ipsum',
  'foo',
  'bar',
  'unknown',
  'tbd',
  'blank',
  'empty',
  'no description',
  'not applicable',
  'fake',
  'dummy',
]);

// Meta-documentation, developer instructions, code files, or system prompts that are not job postings
const META_AND_INSTRUCTION_PATTERNS = [
  /\bhow\s+(?:the\s+)?validation\s+works\b/i,
  /\b(?:frontend|service-level|backend)\s+safeguard\b/i,
  /\bresume(?:screener)?main\.(?:jsx?|tsx?)\b/i,
  /\b(?:geminiservice|jobdescriptionvalidator|resumevalidator)\.(?:jsx?|tsx?)\b/i,
  /\bwhat\s+it\s+validates\b/i,
  /\bclear\s+error\s+messaging\b/i,
  /\bstrictly\s+validated\s+before\s+any\s+screening\b/i,
  /\bplease\s+enter\s+a\s+valid\s+job\s+description\b/i,
  /\buser_request\b/i,
  /\bsystem\s+prompt\b/i,
  /\blaboratory\s+manual\b/i,
  /\baim\s*:\s*(?:to\s+write|to\s+implement|to\s+compare)\b/i,
  /\bthis\s+is\s+the\s+job\s+description\s+that\s+i\s+have\s+provided\b/i,
  /\bhere\s+is\s+how\s+the\s+validation\s+works\b/i,
];

// Recognizable job roles / titles keywords
const ROLE_INDICATORS = [
  'engineer',
  'developer',
  'programmer',
  'architect',
  'lead',
  'manager',
  'director',
  'analyst',
  'consultant',
  'specialist',
  'administrator',
  'coordinator',
  'designer',
  'scientist',
  'officer',
  'associate',
  'intern',
  'technician',
  'expert',
  'qa',
  'sre',
  'devops',
];

// Responsibility action keywords
const RESPONSIBILITY_INDICATORS = [
  'responsible',
  'responsibilities',
  'duties',
  'develop',
  'developing',
  'design',
  'designing',
  'build',
  'building',
  'maintain',
  'maintaining',
  'collaborate',
  'collaborating',
  'implement',
  'implementing',
  'lead',
  'leading',
  'manage',
  'managing',
  'create',
  'creating',
  'deliver',
  'delivering',
  'architect',
  'architecting',
  'support',
  'supporting',
  'test',
  'testing',
  'deploy',
  'deploying',
  'review',
  'reviewing',
  'optimize',
  'optimizing',
  'coordinate',
  'drive',
  'scale',
  'work with',
];

// Requirement and qualification markers
const REQUIREMENT_INDICATORS = [
  'require',
  'required',
  'requirements',
  'qualification',
  'qualifications',
  'skills',
  'experience',
  'experienced',
  'proficient',
  'proficiency',
  'knowledge',
  'must have',
  'years',
  'degree',
  'bachelor',
  'master',
  'phd',
  'familiar',
  'familiarity',
  'hands-on',
  'stack',
  'technologies',
  'framework',
  'tools',
  'competencies',
  'ability to',
  'background in',
  'expertise',
];

// Technical domain skills (used to detect meaningful technical requirements)
const DOMAIN_SKILL_INDICATORS = [
  'python',
  'java',
  'javascript',
  'typescript',
  'c++',
  'c#',
  'golang',
  'go',
  'rust',
  'ruby',
  'php',
  'swift',
  'kotlin',
  'react',
  'angular',
  'vue',
  'node',
  'nodejs',
  'spring',
  'django',
  'flask',
  'fastapi',
  'express',
  'sql',
  'mysql',
  'postgresql',
  'postgres',
  'mongodb',
  'redis',
  'aws',
  'gcp',
  'azure',
  'docker',
  'kubernetes',
  'git',
  'api',
  'apis',
  'rest',
  'graphql',
  'ci/cd',
  'html',
  'css',
  'linux',
  'microservices',
];

/**
 * Normalizes text for inspection
 */
export const normalizeJobDescriptionText = (text) => {
  if (typeof text !== 'string') return '';
  return text.trim().replace(/\s+/g, ' ');
};

/**
 * Validates whether a submitted job description is meaningful and adequate for screening.
 * 
 * @param {string} text - Raw job description text
 * @returns {{
 *   isValid: boolean,
 *   error: string | null,
 *   reason: string,
 *   extractedSummary?: {
 *     rolesFound: string[],
 *     responsibilitiesFound: string[],
 *     requirementsFound: string[],
 *     skillsFound: string[],
 *     wordCount: number
 *   }
 * }}
 */
export const validateJobDescription = (text) => {
  if (typeof text !== 'string') {
    return {
      isValid: false,
      error: INVALID_JOB_DESCRIPTION_MESSAGE,
      reason: 'Input is not a string.',
    };
  }

  const normalized = normalizeJobDescriptionText(text);

  // 1. Empty or whitespace-only
  if (!normalized || normalized.length === 0) {
    return {
      isValid: false,
      error: INVALID_JOB_DESCRIPTION_MESSAGE,
      reason: 'Job description is empty or whitespace-only.',
    };
  }

  // 2. Single character or single punctuation (e.g. '.', '-', ',', '!')
  if (normalized.length === 1) {
    return {
      isValid: false,
      error: INVALID_JOB_DESCRIPTION_MESSAGE,
      reason: 'Single character input is not a job description.',
    };
  }

  // 3. Punctuation, symbols, or numbers only without alphabetic words
  const lettersOnly = normalized.replace(/[^a-zA-Z]/g, '');
  if (lettersOnly.length < 3) {
    return {
      isValid: false,
      error: INVALID_JOB_DESCRIPTION_MESSAGE,
      reason: 'Input contains only symbols, punctuation, or numbers without words.',
    };
  }

  // 4. Check for known placeholder phrases (e.g. 'N/A', 'test', 'nothing', 'job description')
  const lower = normalized.toLowerCase();
  const lowerStripped = lower.replace(/[^\w\s]/g, '').trim();

  if (PLACEHOLDER_TERMS.has(lower) || PLACEHOLDER_TERMS.has(lowerStripped)) {
    return {
      isValid: false,
      error: INVALID_JOB_DESCRIPTION_MESSAGE,
      reason: `Input is a generic placeholder ('${normalized}').`,
    };
  }

  // 5. Check for repeated characters or repeated single-word gibberish (e.g. 'aaaa', 'developer developer')
  const words = normalized.split(/\s+/).filter(Boolean);
  const uniqueWords = new Set(words.map((w) => w.toLowerCase().replace(/[^\w]/g, '')));

  if (words.length > 3 && uniqueWords.size === 1) {
    return {
      isValid: false,
      error: INVALID_JOB_DESCRIPTION_MESSAGE,
      reason: 'Input consists of repeated duplicate words.',
    };
  }

  // Check for repeated random symbols (e.g. '.-.-.-.-' or '????!!!!')
  const nonLetterRatio = (normalized.length - lettersOnly.length) / normalized.length;
  if (normalized.length > 5 && nonLetterRatio > 0.7) {
    return {
      isValid: false,
      error: INVALID_JOB_DESCRIPTION_MESSAGE,
      reason: 'Input is predominantly symbols and punctuation.',
    };
  }

  // 6. Check single-word or short fragment input
  // e.g. 'abc', 'asdf', 'test1234'
  if (words.length === 1) {
    // A single word like 'Java' or 'Developer' is insufficient on its own for a complete job description
    return {
      isValid: false,
      error: INVALID_JOB_DESCRIPTION_MESSAGE,
      reason: `Single-word fragment '${normalized}' is insufficient on its own for a complete job description.`,
    };
  }

  // 7. Check for software meta-documentation, validation instructions, or non-job content
  for (const pattern of META_AND_INSTRUCTION_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        isValid: false,
        error: INVALID_JOB_DESCRIPTION_MESSAGE,
        reason: 'Input contains software meta-documentation or application instructions, not a job description.',
      };
    }
  }

  // 8. Semantic and structural inspection
  // Strip parenthetical example lists such as "(e.g., engineer, developer, manager, designer)" so examples don't count as real job roles
  const textWithoutExamples = lower.replace(/\((?:e\.g\.|such\s+as|for\s+example)[^)]*\)/gi, ' ');
  const rolesFound = ROLE_INDICATORS.filter((role) => {
    const roleRegex = new RegExp(`\\b${role}\\b`, 'i');
    return roleRegex.test(textWithoutExamples);
  });
  const responsibilitiesFound = RESPONSIBILITY_INDICATORS.filter((resp) => {
    const respRegex = new RegExp(`\\b${resp}\\b`, 'i');
    return respRegex.test(lower);
  });
  const requirementsFound = REQUIREMENT_INDICATORS.filter((req) => {
    const reqRegex = new RegExp(`\\b${req}\\b`, 'i');
    return reqRegex.test(lower);
  });
  const skillsFound = DOMAIN_SKILL_INDICATORS.filter((skill) => {
    const regex = new RegExp(`\\b${skill.replace(/[+]/g, '\\+')}\\b`, 'i');
    return regex.test(lower);
  });

  // Calculate semantic signal score:
  // - Recognizable role gives 2 points
  // - Each responsibility marker gives 1 point
  // - Each requirement marker gives 1 point
  // - Each technical skill gives 1 point
  const hasRole = rolesFound.length > 0;
  const hasResponsibilities = responsibilitiesFound.length > 0;
  const hasRequirements = requirementsFound.length > 0;
  const hasSkills = skillsFound.length > 0;

  const semanticSignalCount =
    (hasRole ? 2 : 0) +
    responsibilitiesFound.length +
    requirementsFound.length +
    skillsFound.length;

  // Word count check:
  // Realistic job descriptions need at least enough words to express a role and requirements.
  // Short descriptions (e.g. 8-15 words) are accepted ONLY IF they possess strong semantic signal
  // (e.g. "Java Developer — requires Java, Spring Boot, REST APIs, SQL, and two years of experience.")
  if (words.length < 5) {
    return {
      isValid: false,
      error: INVALID_JOB_DESCRIPTION_MESSAGE,
      reason: 'Input is too short to establish recognizable job requirements.',
    };
  }

  // If text is short (5 to 14 words), require both:
  // (role OR responsibilities) AND (skills OR requirements)
  if (words.length < 15) {
    const hasRoleOrResp = hasRole || hasResponsibilities;
    const hasReqOrSkill = hasRequirements || hasSkills || skillsFound.length >= 2;

    if (!hasRoleOrResp || !hasReqOrSkill || semanticSignalCount < 3) {
      return {
        isValid: false,
        error: INVALID_JOB_DESCRIPTION_MESSAGE,
        reason: 'Short job description lacks sufficient role, responsibility, or skill requirements.',
      };
    }
  }

  // For longer descriptions (15+ words), ensure it is not gibberish or filler text
  if (semanticSignalCount < 2) {
    return {
      isValid: false,
      error: INVALID_JOB_DESCRIPTION_MESSAGE,
      reason: 'Text does not describe recognizable job duties, qualifications, or skills.',
    };
  }

  // Must have at least 2 distinct extractable requirement signals
  const distinctRequirementSignals =
    requirementsFound.length + skillsFound.length + responsibilitiesFound.length;

  if (distinctRequirementSignals < 2 && !hasRole) {
    return {
      isValid: false,
      error: INVALID_JOB_DESCRIPTION_MESSAGE,
      reason: 'Insufficient extractable requirements to support meaningful comparison.',
    };
  }

  // Validation succeeded
  return {
    isValid: true,
    error: null,
    reason: 'Valid job description with identifiable role, responsibilities, and skills.',
    extractedSummary: {
      rolesFound,
      responsibilitiesFound,
      requirementsFound,
      skillsFound,
      wordCount: words.length,
    },
  };
};
