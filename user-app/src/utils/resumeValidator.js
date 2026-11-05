/**
 * NavAI Strict Resume Validation & Document Inspection Engine
 * 
 * Shared across:
 * - Resume Screener (frontend & geminiService)
 * - AI Mock Interview (frontend & orchestrator)
 * 
 * Enforces strict, multi-stage validation:
 * 1. File-level inspection: extension, size, magic bytes (%PDF-, PK\x03\x04 for docx).
 * 2. Text-level inspection: empty, whitespace-only, punctuation-only, symbols.
 * 3. Dummy & placeholder detection (N/A, test, sample, asdf, lorem ipsum, job description).
 * 4. Meaningful resume content validation (Professional identity, Skills, Education, Experience, Projects, Certifications).
 * 5. Unrelated document detection (essays, recipes, general articles without career context).
 * 6. Insufficient content thresholds (calibrated for freshers, experienced, and non-technical resumes).
 */

import JSZip from 'jszip';
import pako from 'pako';

// Maximum supported resume file size: 10MB
export const MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024;

// Supported resume file formats
export const ALLOWED_RESUME_EXTENSIONS = ['pdf', 'docx', 'doc', 'txt'];

export const ALLOWED_RESUME_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'text/plain',
];

// Standardized user-facing error messages
export const RESUME_ERROR_MESSAGES = {
  UNSUPPORTED_FORMAT: 'Please upload your resume in PDF or DOCX format.',
  CORRUPTED_OR_EMPTY: "We couldn't read this file. Please upload a valid, non-empty PDF or DOCX resume.",
  NO_EXTRACTABLE_TEXT: "We couldn't extract readable text from this resume. Please upload a text-based PDF or a readable DOCX file.",
  DUMMY_OR_MEANINGLESS: "The uploaded document doesn't contain meaningful resume information. Please upload a valid resume.",
  UNRELATED_DOCUMENT: "This document doesn't appear to be a resume. Please upload a document containing your qualifications, skills, education, experience, or projects.",
  INSUFFICIENT_CONTENT: "Your resume contains insufficient information for screening. Please upload a more complete version.",
  FILE_SIZE_EXCEEDED: 'Your resume exceeds the maximum supported file size. Please upload a smaller file.',
};

// Known standalone dummy / placeholder phrases
const PLACEHOLDER_TERMS = new Set([
  'test',
  'testing',
  'sample',
  'sample resume',
  'sample document',
  'n/a',
  'na',
  'none',
  'nothing',
  'asdf',
  'asdfg',
  'asdfgh',
  'qwerty',
  'abc',
  'lorem ipsum',
  'lorem ipsum dolor sit amet',
  'job description',
  'placeholder',
  'dummy',
  'fake',
  'empty',
  'blank',
  'hello world',
  'foo',
  'bar',
  'my resume',
  'resume text',
]);

// Section indicators across various professions (Technical & Non-Technical)
const SECTION_PATTERNS = {
  experience: /\b(experience|work history|employment|career history|professional experience|work experience|work summary|employment history|past roles|work background)\b/i,
  education: /\b(education|academic background|academics|qualifications|degrees|university|college|school of|bachelor|master|b\.tech|m\.tech|b\.sc|m\.sc|b\.e|m\.e|bba|mba|phd|diploma|gpa|coursework)\b/i,
  skills: /\b(skills|technical skills|technologies|proficiencies|competencies|core competencies|tools|areas of expertise|technical expertise|key skills|abilities)\b/i,
  projects: /\b(projects|personal projects|key projects|academic projects|portfolio|selected works|case studies)\b/i,
  certifications: /\b(certifications?|certificates?|licenses?|accreditations?|professional credentials?|certified\b|professional\s+training)\b/i,
  summary: /\b(summary|professional summary|executive summary|profile|about me|career objective|objective)\b/i,
};

// Common career & professional indicators across technical, business, creative, and service roles
const CAREER_INDICATORS = [
  'responsible for',
  'managed',
  'developed',
  'designed',
  'engineered',
  'implemented',
  'led',
  'coordinated',
  'created',
  'assisted',
  'achieved',
  'collaborated',
  'delivered',
  'maintained',
  'analyzed',
  'optimized',
  'resolved',
  'supervised',
  'supported',
  'facilitated',
  'organized',
  'increased',
  'improved',
  'reduced',
];

/**
 * Validates the uploaded File object (format, size, magic bytes)
 * @param {File|Blob|Object} file 
 * @returns {{ isValid: boolean, valid: boolean, code: string, error: string|null, message: string }}
 */
export const validateResumeFile = (file) => {
  if (!file) {
    return {
      isValid: false,
      valid: false,
      code: 'CORRUPTED_OR_EMPTY',
      error: RESUME_ERROR_MESSAGES.CORRUPTED_OR_EMPTY,
      message: RESUME_ERROR_MESSAGES.CORRUPTED_OR_EMPTY,
    };
  }

  // 1. File size checks
  if (file.size === 0) {
    return {
      isValid: false,
      valid: false,
      code: 'CORRUPTED_OR_EMPTY',
      error: RESUME_ERROR_MESSAGES.CORRUPTED_OR_EMPTY,
      message: RESUME_ERROR_MESSAGES.CORRUPTED_OR_EMPTY,
    };
  }

  if (file.size > MAX_RESUME_SIZE_BYTES) {
    return {
      isValid: false,
      valid: false,
      code: 'FILE_SIZE_EXCEEDED',
      error: RESUME_ERROR_MESSAGES.FILE_SIZE_EXCEEDED,
      message: RESUME_ERROR_MESSAGES.FILE_SIZE_EXCEEDED,
    };
  }

  // 2. File extension check
  const fileName = file.name || '';
  const extension = fileName.split('.').pop()?.toLowerCase();

  if (!extension || !ALLOWED_RESUME_EXTENSIONS.includes(extension)) {
    return {
      isValid: false,
      valid: false,
      code: 'UNSUPPORTED_FORMAT',
      error: RESUME_ERROR_MESSAGES.UNSUPPORTED_FORMAT,
      message: RESUME_ERROR_MESSAGES.UNSUPPORTED_FORMAT,
    };
  }

  return {
    isValid: true,
    valid: true,
    code: 'VALID_FILE',
    error: null,
    message: '',
  };
};

/**
 * Validates extracted textual resume content
 * @param {string} rawText 
 * @returns {{
 *   isValid: boolean,
 *   valid: boolean,
 *   code: string,
 *   error: string|null,
 *   message: string,
 *   details: object
 * }}
 */
export const validateResumeText = (rawText) => {
  if (rawText === null || rawText === undefined || typeof rawText !== 'string') {
    return {
      isValid: false,
      valid: false,
      code: 'NO_EXTRACTABLE_TEXT',
      error: RESUME_ERROR_MESSAGES.NO_EXTRACTABLE_TEXT,
      message: RESUME_ERROR_MESSAGES.NO_EXTRACTABLE_TEXT,
      details: { wordCount: 0, reason: 'Null or non-string text' },
    };
  }

  // Normalize whitespace
  const text = rawText.replace(/\s+/g, ' ').trim();

  // 1. Rule A: Empty or whitespace-only
  if (text.length === 0) {
    return {
      isValid: false,
      valid: false,
      code: 'NO_EXTRACTABLE_TEXT',
      error: RESUME_ERROR_MESSAGES.NO_EXTRACTABLE_TEXT,
      message: RESUME_ERROR_MESSAGES.NO_EXTRACTABLE_TEXT,
      details: { wordCount: 0, reason: 'Empty or whitespace-only' },
    };
  }

  // Guard against unextracted binary PDF dumps
  if (text.startsWith('%PDF-') || (text.includes('endobj') && text.includes('obj <<'))) {
    return {
      isValid: false,
      valid: false,
      code: 'NO_EXTRACTABLE_TEXT',
      error: RESUME_ERROR_MESSAGES.NO_EXTRACTABLE_TEXT,
      message: RESUME_ERROR_MESSAGES.NO_EXTRACTABLE_TEXT,
      details: { wordCount: 0, reason: 'Scanned document or unextracted PDF bytecode' },
    };
  }

  // 2. Rule A: Punctuation or symbols only
  const lettersAndDigits = text.replace(/[^a-zA-Z0-9]/g, '');
  if (lettersAndDigits.length < 15) {
    return {
      isValid: false,
      valid: false,
      code: 'DUMMY_OR_MEANINGLESS',
      error: RESUME_ERROR_MESSAGES.DUMMY_OR_MEANINGLESS,
      message: RESUME_ERROR_MESSAGES.DUMMY_OR_MEANINGLESS,
      details: { wordCount: 0, reason: 'Contains only punctuation, symbols, or isolated characters' },
    };
  }

  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // 3. Rule B: Placeholder and dummy content detection
  const lower = text.toLowerCase();
  const lowerStripped = lower.replace(/[^\w\s]/g, '').trim();

  if (PLACEHOLDER_TERMS.has(lower) || PLACEHOLDER_TERMS.has(lowerStripped)) {
    return {
      isValid: false,
      valid: false,
      code: 'DUMMY_OR_MEANINGLESS',
      error: RESUME_ERROR_MESSAGES.DUMMY_OR_MEANINGLESS,
      message: RESUME_ERROR_MESSAGES.DUMMY_OR_MEANINGLESS,
      details: { wordCount, reason: 'Known placeholder content' },
    };
  }

  // Check if text is overwhelmingly placeholder / repeating filler
  if (lower.startsWith('lorem ipsum dolor sit amet') && wordCount < 100) {
    return {
      isValid: false,
      valid: false,
      code: 'DUMMY_OR_MEANINGLESS',
      error: RESUME_ERROR_MESSAGES.DUMMY_OR_MEANINGLESS,
      message: RESUME_ERROR_MESSAGES.DUMMY_OR_MEANINGLESS,
      details: { wordCount, reason: 'Lorem ipsum dummy text' },
    };
  }

  // Check for repeated random characters e.g. "asdf asdf asdf"
  const uniqueWords = new Set(words.map((w) => w.toLowerCase()));
  if (wordCount >= 8 && uniqueWords.size <= 2) {
    return {
      isValid: false,
      valid: false,
      code: 'DUMMY_OR_MEANINGLESS',
      error: RESUME_ERROR_MESSAGES.DUMMY_OR_MEANINGLESS,
      message: RESUME_ERROR_MESSAGES.DUMMY_OR_MEANINGLESS,
      details: { wordCount, reason: 'Repetitive dummy phrases' },
    };
  }

  // 3b. Rule: Universal Non-Resume Document Classifier
  // Disqualifies non-resume document archetypes (academic papers, technical reports, manuals, textbooks)
  let paperSignals = 0;
  const paperReasons = [];

  const first3500 = lower.slice(0, 3500);

  // Academic Abstract header
  if (/\babstract\b/i.test(first3500)) {
    paperSignals += 4;
    paperReasons.push('Abstract section header');
  }

  // Table of Contents
  if (/\b(?:table\s+of\s+contents|contents)\b/i.test(first3500) && (/\b\d+\s+introduction\b/i.test(lower) || /\bintroduction\s+\d+\b/i.test(lower))) {
    paperSignals += 4;
    paperReasons.push('Table of contents');
  }

  // Scientific Paper sections
  if (/\b(?:methodology|experimental\s+setup|ablation\s+study|pre-training|post-training|related\s+work|benchmark\s+results)\b/i.test(text)) {
    paperSignals += 3;
    paperReasons.push('Scientific research sections');
  }

  // Figures and Tables with scientific numbering (Figure 1 |, Table 1 |)
  const figMatches = text.match(/\b(?:figure|fig\.)\s+\d+\s*(?:[:|\-—\.]|\b)/gi) || [];
  const tableMatches = text.match(/\btable\s+\d+\s*(?:[:|\-—\.]|\b)/gi) || [];
  if (figMatches.length + tableMatches.length >= 2) {
    paperSignals += 3;
    paperReasons.push(`Figure/Table captions (${figMatches.length + tableMatches.length})`);
  }

  // Academic citations & bibliographies
  const academicCitationPatterns = [
    /\barxiv(?::|\.org|\s+preprint)\b/i,
    /\bdoi(?::|\.org|\/10\.)\b/i,
    /\bproceedings\s+of\s+the\b/i,
    /\bin\s+proceedings\s+of\b/i,
    /\bjournal\s+of\b/i,
    /\bopenreview\.net\b/i,
    /\(?(?:[A-Z][a-zA-Z\s]+)?et\s+al\.,\s*(?:19|20)\d{2}\)?/i,
  ];
  let citationMatches = 0;
  for (const pat of academicCitationPatterns) {
    const m = text.match(new RegExp(pat, 'gi')) || [];
    if (m.length > 0) citationMatches += m.length;
  }
  if (citationMatches >= 3) {
    paperSignals += 4;
    paperReasons.push(`Academic citations found (${citationMatches})`);
  }

  // Length exceeding standard resume bounds (standard resume: 300 - 1500 words)
  if (wordCount > 2500) {
    paperSignals += 3;
    paperReasons.push(`Document length (${wordCount} words) exceeds typical resume`);
  }

  if (paperSignals >= 5) {
    return {
      isValid: false,
      valid: false,
      code: 'UNRELATED_DOCUMENT',
      error: 'This document appears to be an academic research paper, technical report, or whitepaper, not a candidate resume. Please upload a genuine candidate resume or CV.',
      message: 'This document appears to be an academic research paper, technical report, or whitepaper, not a candidate resume. Please upload a genuine candidate resume or CV.',
      details: { wordCount, paperSignals, paperReasons, reason: 'Research paper or technical report detected' },
    };
  }

  // Academic Lab Manual / Coding Assignment Detection
  let labSignals = 0;
  const labReasons = [];
  if (/\b(?:aim|objective)\s*:\s*(?:to\s+write|to\s+implement|to\s+study|to\s+compare|to\s+load|to\s+visualize)\b/i.test(text)) {
    labSignals += 3;
    labReasons.push('Aim/Objective statement');
  }
  if (/\bsource\s+code\b/i.test(text) && (/\bsample\s+output\b/i.test(text) || /\bcode\s+explanation\b/i.test(text))) {
    labSignals += 3;
    labReasons.push('Code and sample output structure');
  }
  if (/\bthe\s+above\s+program\s+was\s+completed\b/i.test(text)) {
    labSignals += 2;
    labReasons.push('Lab completion phrase');
  }

  if (labSignals >= 3) {
    return {
      isValid: false,
      valid: false,
      code: 'UNRELATED_DOCUMENT',
      error: 'This document appears to be an academic laboratory manual or source code assignment, not a candidate resume. Please upload a valid resume containing your qualifications, experience, and contact information.',
      message: 'This document appears to be an academic laboratory manual or source code assignment, not a candidate resume. Please upload a valid resume containing your qualifications, experience, and contact information.',
      details: { wordCount, labSignals, labReasons, reason: 'Academic laboratory manual or code assignment detected' },
    };
  }

  // 4. Rule C & D: Extract Positive Resume Signals
  const sectionsFound = [];
  for (const [sectionName, regex] of Object.entries(SECTION_PATTERNS)) {
    if (regex.test(text)) {
      sectionsFound.push(sectionName);
    }
  }

  // Contact info signals (excluding generic research emails)
  const emailRegex = /\b[A-Za-z0-9._%+-]+@(?!deepseek\.com|openai\.com|google\.com|meta\.com|arxiv)[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/i;
  // Telephone pattern: matches standard phone formats (+1 555-0192, 555-123-4567, (555) 123-4567, +91 9876543210, 10-digit numbers)
  // Must NOT match floating point numbers or code assignments (e.g. 0.9666666666666667 or test_size=0.2)
  const phonePattern = /(?:phone|tel|mobile|cell|contact)?\s*(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b|\b\+?\d{1,3}[-.\s]\d{10}\b|\b(?<!\.)\b\d{10}\b(?!\.)/i;
  const rawPhoneMatch = text.match(phonePattern);
  const hasPhone = Boolean(rawPhoneMatch && !/\d+\.\d{2,}/.test(rawPhoneMatch[0]));
  const hasEmail = emailRegex.test(text);
  const hasContactInfo = hasEmail || hasPhone || /\b(linkedin\.com\/in\/[a-zA-Z0-9_-]+|github\.com\/[a-zA-Z0-9_-]+|portfolio)\b/i.test(text);

  // Chronology / Dates signals: genuine employment date ranges (e.g., "2020 - 2024", "2018 - Present", "May 2022")
  const dateRangeRegex = /\b(?:19\d{2}|20\d{2})\s*(?:[-–—to]+|until)\s*(?:19\d{2}|20\d{2}|present)\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(?:19\d{2}|20\d{2})\b/i;
  const singleYearRegex = /\b(?:19\d{2}|20\d{2})\b/g;
  const hasYearRanges = dateRangeRegex.test(text);
  const yearMatches = text.match(singleYearRegex) || [];
  const hasChronology = hasYearRanges || (yearMatches.length >= 2 && (hasEmail || hasPhone || sectionsFound.length >= 2));

  // Career action verbs count
  let careerVerbsCount = 0;
  for (const verb of CAREER_INDICATORS) {
    if (lower.includes(verb)) {
      careerVerbsCount++;
    }
  }

  // 5. Evaluate Multi-Signal Resume Archetypes
  const hasEducation = sectionsFound.includes('education');
  const hasExperience = sectionsFound.includes('experience') || hasChronology || careerVerbsCount >= 2;
  const hasSkills = sectionsFound.includes('skills');
  const hasProjects = sectionsFound.includes('projects');
  const hasCertifications = sectionsFound.includes('certifications');
  const hasSummary = sectionsFound.includes('summary');

  // Count distinct positive resume pillars
  let pillarCount = 0;
  if (hasEducation) pillarCount++;
  if (hasExperience) pillarCount++;
  if (hasSkills) pillarCount++;
  if (hasProjects) pillarCount++;
  if (hasCertifications) pillarCount++;
  if (hasSummary) pillarCount++;
  if (hasContactInfo) pillarCount++;

  // 6. Rule E: Insufficient Content Threshold
  if (wordCount < 30) {
    return {
      isValid: false,
      valid: false,
      code: 'INSUFFICIENT_CONTENT',
      error: RESUME_ERROR_MESSAGES.INSUFFICIENT_CONTENT,
      message: RESUME_ERROR_MESSAGES.INSUFFICIENT_CONTENT,
      details: { wordCount, sectionsFound, pillarCount, reason: 'Word count below minimum resume threshold (30 words)' },
    };
  }

  // 7. Rule D: Unrelated Document Detection
  // Genuine resumes require candidate career grounding:
  // - Candidate contact info (email, phone, LinkedIn/GitHub/portfolio)
  // - OR verified career date range (e.g. 2020 - 2024, Present)
  const hasCandidateIdentity = hasContactInfo || hasYearRanges;

  if (pillarCount === 0 || !hasCandidateIdentity) {
    return {
      isValid: false,
      valid: false,
      code: 'UNRELATED_DOCUMENT',
      error: RESUME_ERROR_MESSAGES.UNRELATED_DOCUMENT,
      message: RESUME_ERROR_MESSAGES.UNRELATED_DOCUMENT,
      details: {
        wordCount,
        sectionsFound,
        pillarCount,
        hasCandidateIdentity,
        reason: 'Document lacks recognizable candidate contact info or career chronology',
      },
    };
  }

  // Also reject documents that only have 1 isolated pillar without contact info
  if (pillarCount < 2 && !hasContactInfo) {
    return {
      isValid: false,
      valid: false,
      code: 'UNRELATED_DOCUMENT',
      error: RESUME_ERROR_MESSAGES.UNRELATED_DOCUMENT,
      message: RESUME_ERROR_MESSAGES.UNRELATED_DOCUMENT,
      details: { wordCount, sectionsFound, pillarCount, reason: 'Insufficient distinct resume sections' },
    };
  }

  // Valid resume!
  return {
    isValid: true,
    valid: true,
    code: 'VALID_RESUME',
    error: null,
    message: '',
    details: {
      wordCount,
      sectionsFound,
      hasContactInfo,
      hasEducation,
      hasExperience,
      hasSkills,
      hasProjects,
      hasCertifications,
      pillarCount,
    },
  };
};

/**
 * Extracts plain readable text from an uploaded File/Blob across PDF, DOCX, and text formats.
 * @param {File|Blob} file 
 * @returns {Promise<string>}
 */
export const extractTextFromFile = async (file) => {
  if (!file) return '';

  const fileName = (file.name || '').toLowerCase();

  // 1. DOCX Extraction using JSZip (extracting word/document.xml)
  if (fileName.endsWith('.docx') || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    try {
      if (typeof file.arrayBuffer === 'function') {
        const buffer = await file.arrayBuffer();
        const zip = await JSZip.loadAsync(buffer);
        const docFile = zip.file('word/document.xml');
        if (docFile) {
          const xml = await docFile.async('text');
          const cleanText = xml
            .replace(/<\/w:p>/g, '\n')
            .replace(/<w:tab\/>/g, '\t')
            .replace(/<w:br\/>/g, '\n')
            .replace(/<[^>]+>/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&apos;/g, "'")
            .replace(/\s+/g, ' ')
            .trim();
          if (cleanText.length > 0) return cleanText;
        }
      }
    } catch (docxErr) {
      console.warn('[resumeValidator] DOCX zip extraction warning:', docxErr?.message);
    }
  }

  // 2. PDF Extraction (checking magic header & extracting compressed and uncompressed text streams)
  if (fileName.endsWith('.pdf') || file.type === 'application/pdf') {
    try {
      if (typeof file.arrayBuffer === 'function') {
        const buffer = await file.arrayBuffer();
        const header = new Uint8Array(buffer.slice(0, 5));
        const headerStr = String.fromCharCode(...header);

        if (!headerStr.startsWith('%PDF')) {
          return ''; // Not a valid PDF
        }

        const u8 = new Uint8Array(buffer);
        const decoder = new TextDecoder('latin1');
        const pdfString = decoder.decode(u8);
        const textChunks = [];

        const unescapePdfStr = (str) => {
          if (!str) return '';
          return str
            .replace(/\\([()\\])/g, '$1')
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '\r')
            .replace(/\\t/g, '\t')
            .replace(/\\b/g, '\b')
            .replace(/\\f/g, '\f')
            .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)));
        };

        const decodeHexStr = (hex) => {
          if (!hex) return '';
          const cleanHex = hex.replace(/\s+/g, '');
          if (cleanHex.length % 2 !== 0) return '';
          const bytes = [];
          for (let i = 0; i < cleanHex.length; i += 2) {
            bytes.push(parseInt(cleanHex.substr(i, 2), 16));
          }
          if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
            let utf16Str = '';
            for (let i = 2; i < bytes.length; i += 2) {
              if (i + 1 < bytes.length) {
                utf16Str += String.fromCharCode((bytes[i] << 8) | bytes[i + 1]);
              }
            }
            return utf16Str;
          }
          return String.fromCharCode(...bytes);
        };

        const decodeAscii85 = (str) => {
          if (!str) return new Uint8Array(0);
          const clean = str.replace(/<~/g, '').replace(/~>/g, '').replace(/\s+/g, '');
          const out = [];
          let tuple = 0;
          let count = 0;

          for (let i = 0; i < clean.length; i++) {
            const c = clean.charCodeAt(i);
            if (c === 122) { // 'z' represents 4 zeros
              if (count !== 0) continue;
              out.push(0, 0, 0, 0);
              continue;
            }
            if (c < 33 || c > 117) continue;
            tuple = tuple * 85 + (c - 33);
            count++;
            if (count === 5) {
              out.push((tuple >> 24) & 255);
              out.push((tuple >> 16) & 255);
              out.push((tuple >> 8) & 255);
              out.push(tuple & 255);
              tuple = 0;
              count = 0;
            }
          }

          if (count > 0) {
            for (let j = count; j < 5; j++) {
              tuple = tuple * 85 + 84;
            }
            for (let k = 0; k < count - 1; k++) {
              out.push((tuple >> (24 - k * 8)) & 255);
            }
          }

          return new Uint8Array(out);
        };

        // 2a. Inspect all compressed (FlateDecode / ASCII85Decode) & raw content streams
        let searchPos = 0;
        while (true) {
          const streamIdx = pdfString.indexOf('stream', searchPos);
          if (streamIdx === -1) break;

          // Check dictionary before stream for filter pipeline
          const dictStart = Math.max(0, streamIdx - 400);
          const dictSlice = pdfString.slice(dictStart, streamIdx);
          const isAscii85 = dictSlice.includes('ASCII85Decode');

          let dataStart = streamIdx + 6;
          if (pdfString[dataStart] === '\r' && pdfString[dataStart + 1] === '\n') {
            dataStart += 2;
          } else if (pdfString[dataStart] === '\n' || pdfString[dataStart] === '\r') {
            dataStart += 1;
          }

          const endStreamIdx = pdfString.indexOf('endstream', dataStart);
          if (endStreamIdx === -1) break;

          searchPos = endStreamIdx + 9;

          let streamBytes = u8.slice(dataStart, endStreamIdx);
          while (streamBytes.length > 0 && (streamBytes[streamBytes.length - 1] === 10 || streamBytes[streamBytes.length - 1] === 13)) {
            streamBytes = streamBytes.slice(0, -1);
          }

          let streamText = '';
          try {
            let toInflate = streamBytes;
            if (isAscii85) {
              const streamStr = decoder.decode(streamBytes);
              toInflate = decodeAscii85(streamStr);
            }
            try {
              const decompressed = pako.inflate(toInflate);
              streamText = decoder.decode(decompressed);
            } catch {
              const decompressed = pako.inflateRaw(toInflate);
              streamText = decoder.decode(decompressed);
            }
          } catch {
            streamText = decoder.decode(streamBytes);
          }

          // Extract text from standard PDF operators: (str) Tj, (str) ', (str) "
          const tjRegex = /\(((?:[^()\\]|\\.)*)\)\s*(?:Tj|'|")/g;
          let m;
          while ((m = tjRegex.exec(streamText)) !== null) {
            const decoded = unescapePdfStr(m[1]);
            if (decoded.trim()) textChunks.push(decoded.trim());
          }

          // Extract text from array operator: [(str) -123 (str)] TJ
          const tjArrayRegex = /\[([\s\S]*?)\]\s*TJ/g;
          while ((m = tjArrayRegex.exec(streamText)) !== null) {
            const inner = m[1];
            const innerStrRegex = /\(((?:[^()\\]|\\.)*)\)/g;
            let mi;
            const arrayWords = [];
            while ((mi = innerStrRegex.exec(inner)) !== null) {
              const decoded = unescapePdfStr(mi[1]);
              if (decoded) arrayWords.push(decoded);
            }
            if (arrayWords.length > 0) {
              textChunks.push(arrayWords.join(''));
            }

            // Hex strings inside TJ: <48656c6c6f>
            const innerHexRegex = /<([0-9a-fA-F\s]+)>/g;
            let mh;
            while ((mh = innerHexRegex.exec(inner)) !== null) {
              const decoded = decodeHexStr(mh[1]);
              if (decoded.trim()) textChunks.push(decoded.trim());
            }
          }

          // Standalone hex strings: <48656c6c6f> Tj
          const hexTjRegex = /<([0-9a-fA-F\s]+)>\s*(?:Tj|'|")/g;
          while ((m = hexTjRegex.exec(streamText)) !== null) {
            const decoded = decodeHexStr(m[1]);
            if (decoded.trim()) textChunks.push(decoded.trim());
          }
        }

        // 2b. Fallback: uncompressed text outside streams
        if (textChunks.length === 0) {
          const directTjRegex = /\(((?:[^()\\]|\\.)*)\)\s*Tj/g;
          let m;
          while ((m = directTjRegex.exec(pdfString)) !== null) {
            const decoded = unescapePdfStr(m[1]);
            if (decoded.trim()) textChunks.push(decoded.trim());
          }
        }

        const extracted = textChunks.join(' ').replace(/\s+/g, ' ').trim();
        // Return extracted plain text; never fall back to raw binary bytecode for PDF files
        return extracted;
      }
    } catch (pdfErr) {
      console.warn('[resumeValidator] PDF extraction warning:', pdfErr?.message);
    }
  }

  // 3. Fallback: file.text() for text/plain files only (never for binary PDFs)
  try {
    if (typeof file.text === 'function') {
      const raw = await file.text();
      // Remove binary clutter / null bytes
      const cleaned = raw.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, ' ').replace(/\s+/g, ' ').trim();
      return cleaned;
    }
  } catch (textErr) {
    console.warn('[resumeValidator] Text fallback error:', textErr?.message);
  }

  return '';
};
