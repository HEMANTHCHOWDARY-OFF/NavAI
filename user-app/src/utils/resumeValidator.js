/**
 * NavAI Strict Resume Validation & Document Inspection Engine (v2)
 *
 * Shared across Resume Screener and AI Mock Interview.
 *
 * Pipeline:
 *   1. validateResumeFile()        sync   – size, extension, MIME
 *   2. inspectFileSignature()      async  – magic bytes, DOCX structure, binary-in-txt
 *   3. extractTextFromFile()       async  – PDF (pdf.js if registered, else built-in parser), DOCX, TXT
 *   4. validateResumeText()        sync   – multi-signal scoring + non-resume archetype classifier
 *   validateResume(file)           async  – runs 1 → 4 and returns { ...result, text }
 *
 * Design change vs v1: instead of "does the word 'experience' appear anywhere", the validator
 * builds a weighted RESUME SCORE (section headings, contact info, date ranges, action verbs,
 * degrees, skills, ...) and compares it against NON-RESUME ARCHETYPE scores
 * (paper, JD, cover letter, invoice, ID, contract, ...). A very strong resume score
 * (e.g. an academic CV full of "Journal of ...") overrides an archetype hit.
 */

import JSZip from 'jszip';
import * as pakoNs from 'pako';

// Works with pako 1.x / 2.x (default export) and 3.x (named exports only)
const pako = pakoNs.default ?? pakoNs;

/* ────────────────────────────────────────────────────────────────────────── */
/* Constants                                                                  */
/* ────────────────────────────────────────────────────────────────────────── */

export const MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

// NOTE: legacy binary .doc is intentionally NOT supported (it can't be parsed reliably in the browser).
export const ALLOWED_RESUME_EXTENSIONS = ['pdf', 'docx', 'txt'];

export const ALLOWED_RESUME_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

// Browsers often report these for valid files; the magic-byte check is the real authority.
const GENERIC_MIME_TYPES = ['', 'application/octet-stream', 'application/x-download', 'binary/octet-stream'];

export const RESUME_ERROR_MESSAGES = {
  UNSUPPORTED_FORMAT: 'Please upload your resume in PDF or DOCX format.',
  CORRUPTED_OR_EMPTY: "We couldn't read this file. Please upload a valid, non-empty PDF or DOCX resume.",
  FILE_CONTENT_MISMATCH: "This file's contents don't match its file type. Please upload a genuine PDF or DOCX resume.",
  PROTECTED_OR_LEGACY: 'This file looks password-protected or saved in an older Word format. Please save it as a standard DOCX or PDF and upload again.',
  NO_EXTRACTABLE_TEXT: "We couldn't extract readable text from this resume. Please upload a text-based PDF or a readable DOCX file.",
  DUMMY_OR_MEANINGLESS: "The uploaded document doesn't contain meaningful resume information. Please upload a valid resume.",
  UNRELATED_DOCUMENT: "This document doesn't appear to be a resume. Please upload a document containing your qualifications, skills, education, experience, or projects.",
  INSUFFICIENT_CONTENT: 'Your resume contains insufficient information for screening. Please upload a more complete version.',
  FILE_SIZE_EXCEEDED: 'Your resume exceeds the maximum supported file size. Please upload a smaller file.',
  SUSPICIOUS_CONTENT: 'This document contains instructions aimed at an AI/screening system rather than normal resume content. Please upload your genuine resume.',
};

export const DEFAULT_VALIDATION_OPTIONS = {
  minWords: 40,                 // below this → INSUFFICIENT_CONTENT
  passScore: 7,                 // resume score needed to pass
  strongResumeScore: 14,        // score at which a doc is "obviously a resume" (overrides most archetype hits)
  maxWords: 8000,               // absolute ceiling (books, manuals)
  longDocWords: 3500,           // above this a doc must have a strong resume score
  rejectPromptInjection: true,
};

/* ────────────────────────────────────────────────────────────────────────── */
/* Result helpers                                                             */
/* ────────────────────────────────────────────────────────────────────────── */

const fail = (code, message, details = {}) => ({
  isValid: false,
  valid: false,
  code,
  error: message || RESUME_ERROR_MESSAGES[code],
  message: message || RESUME_ERROR_MESSAGES[code],
  details,
});

const ok = (code, details = {}) => ({
  isValid: true,
  valid: true,
  code,
  error: null,
  message: '',
  details,
});

const getExtension = (name = '') => {
  const i = name.lastIndexOf('.');
  return i >= 0 ? name.slice(i + 1).toLowerCase().trim() : '';
};

/* ────────────────────────────────────────────────────────────────────────── */
/* 1. File-level validation                                                   */
/* ────────────────────────────────────────────────────────────────────────── */

/** Sync checks: existence, size, extension, MIME. */
export const validateResumeFile = (file) => {
  if (!file) return fail('CORRUPTED_OR_EMPTY');
  if (!file.size || file.size === 0) return fail('CORRUPTED_OR_EMPTY');
  if (file.size > MAX_RESUME_SIZE_BYTES) return fail('FILE_SIZE_EXCEEDED');

  const ext = getExtension(file.name || '');
  if (!ext || !ALLOWED_RESUME_EXTENSIONS.includes(ext)) return fail('UNSUPPORTED_FORMAT');

  const type = (file.type || '').toLowerCase();
  if (!GENERIC_MIME_TYPES.includes(type) && !ALLOWED_RESUME_MIME_TYPES.includes(type)) {
    return fail('UNSUPPORTED_FORMAT', undefined, { mime: type });
  }
  return ok('VALID_FILE');
};

/** Identify real file kind from leading bytes. */
const sniffKind = (head) => {
  if (!head || head.length < 4) return 'text';
  const latin = Array.from(head.slice(0, 1024), (b) => String.fromCharCode(b)).join('');
  if (latin.includes('%PDF-')) return 'pdf';
  if (head[0] === 0x50 && head[1] === 0x4b && (head[2] === 0x03 || head[2] === 0x05)) return 'zip';
  if (head[0] === 0xd0 && head[1] === 0xcf && head[2] === 0x11 && head[3] === 0xe0) return 'ole'; // old .doc / encrypted docx
  if (head[0] === 0x4d && head[1] === 0x5a) return 'binary'; // MZ executable
  if (head[0] === 0x7f && head[1] === 0x45) return 'binary'; // ELF
  if (head[0] === 0x89 && head[1] === 0x50) return 'binary'; // PNG
  if (head[0] === 0xff && head[1] === 0xd8) return 'binary'; // JPEG
  if (head[0] === 0x47 && head[1] === 0x49) return 'binary'; // GIF
  if ((head[0] === 0xff && head[1] === 0xfe) || (head[0] === 0xfe && head[1] === 0xff)) return 'text'; // UTF-16 BOM
  let ctrl = 0;
  for (const b of head) if (b === 0 || (b < 9) || (b > 13 && b < 32)) ctrl++;
  return ctrl / head.length > 0.02 ? 'binary' : 'text';
};

/** Async checks: magic bytes must match the extension; DOCX must be a real Word zip. */
export const inspectFileSignature = async (file) => {
  const base = validateResumeFile(file);
  if (!base.valid) return base;
  if (typeof file.slice !== 'function') return base;

  const ext = getExtension(file.name);
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  const kind = sniffKind(head);

  if (kind === 'ole') return fail('PROTECTED_OR_LEGACY', undefined, { ext, kind });

  if (ext === 'pdf' && kind !== 'pdf') return fail('FILE_CONTENT_MISMATCH', undefined, { ext, kind });
  if (ext === 'txt' && kind !== 'text') return fail('FILE_CONTENT_MISMATCH', undefined, { ext, kind });

  if (ext === 'docx') {
    if (kind !== 'zip') return fail('FILE_CONTENT_MISMATCH', undefined, { ext, kind });
    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      if (!zip.file('[Content_Types].xml') || !zip.file('word/document.xml')) {
        return fail('FILE_CONTENT_MISMATCH', undefined, { ext, reason: 'Zip is not a Word document' });
      }
    } catch {
      return fail('CORRUPTED_OR_EMPTY', undefined, { ext, reason: 'Unreadable zip container' });
    }
  }
  return ok('VALID_FILE', { kind });
};

/* ────────────────────────────────────────────────────────────────────────── */
/* 2. Text extraction                                                         */
/* ────────────────────────────────────────────────────────────────────────── */

let pdfJs = null;
/**
 * Strongly recommended. Real-world PDFs (Word, Google Docs, Canva, LaTeX) use embedded fonts with
 * ToUnicode CMaps that the built-in fallback parser cannot decode.
 *
 *   import * as pdfjsLib from 'pdfjs-dist';
 *   import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';   // Vite
 *   pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;
 *   registerPdfJs(pdfjsLib);
 */
export const registerPdfJs = (lib) => { pdfJs = lib || null; };

const decodeXmlEntities = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');

// Join runs WITHOUT spaces (Word splits single words across <w:t> runs), paragraphs with newlines.
const wordXmlToText = (xml) =>
  decodeXmlEntities(
    xml
      .replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g, '') // text boxes appear twice otherwise
      .replace(/<w:r\b[^>]*>[\s\S]*?<\/w:r>/g, (run) =>
        /<w:vanish\s*\/>|<w:vanish\s+w:val="(?:1|true|on)"/i.test(run) ? '' : run) // hidden-text trick
      .replace(/<w:instrText[^>]*>([\s\S]*?)<\/w:instrText>/g, (_, t) => {
        const m = t.match(/HYPERLINK\s+"([^"]+)"/i);
        return m ? ` ${m[1]} ` : '';
      })
      .replace(/<w:tab\b[^>]*\/>/g, '\t')
      .replace(/<w:(?:br|cr)\b[^>]*\/>/g, '\n')
      .replace(/<\/w:p>/g, '\n')
      .replace(/<[^>]+>/g, ''),
  );

const extractDocx = async (buffer) => {
  const zip = await JSZip.loadAsync(buffer);
  const names = Object.keys(zip.files);
  const headers = names.filter((n) => /^word\/header\d*\.xml$/.test(n)).sort();
  const footers = names.filter((n) => /^word\/footer\d*\.xml$/.test(n)).sort();
  if (!zip.file('word/document.xml')) return '';

  const out = [];
  // Headers first: name + contact details are very often placed in the header.
  for (const part of [...headers, 'word/document.xml', ...footers]) {
    const xml = await zip.file(part).async('string');
    if (xml.length > 20 * 1024 * 1024) throw new Error('DOCX part too large');
    out.push(wordXmlToText(xml));
  }

  // External hyperlink targets (mailto:, linkedin, github) – the visible label is often just "Email".
  const rels = zip.file('word/_rels/document.xml.rels');
  if (rels) {
    const relXml = await rels.async('string');
    const re = /Target="((?:mailto:|https?:\/\/)[^"]+)"/g;
    let m;
    while ((m = re.exec(relXml)) !== null) out.push(decodeXmlEntities(m[1]).replace(/^mailto:/i, ''));
  }
  return out.join('\n');
};

/* ── PDF: pdf.js path ───────────────────────────────────────────────────── */

const extractPdfWithPdfJs = async (buffer) => {
  const task = pdfJs.getDocument({ data: new Uint8Array(buffer.slice(0)), isEvalSupported: false });
  const doc = await task.promise;
  try {
    const pages = [];
    const maxPages = Math.min(doc.numPages, 12);
    for (let p = 1; p <= maxPages; p++) {
      const page = await doc.getPage(p);
      const content = await page.getTextContent();
      let text = '';
      let lastY = null;
      for (const it of content.items) {
        if (typeof it.str !== 'string') continue;
        const y = Array.isArray(it.transform) ? it.transform[5] : null;
        if (text && lastY !== null && y !== null && Math.abs(y - lastY) > 2.5) text += '\n';
        else if (text && it.str && !/\s$/.test(text) && !/^\s/.test(it.str)) text += ' ';
        text += it.str;
        if (it.hasEOL) text += '\n';
        if (y !== null) lastY = y;
      }
      try {
        const annotations = await page.getAnnotations();
        for (const a of annotations) if (a.url) text += `\n${String(a.url).replace(/^mailto:/i, '')}`;
      } catch { /* annotations are optional */ }
      pages.push(text);
    }
    return pages.join('\n\n');
  } finally {
    if (typeof doc.destroy === 'function') await doc.destroy();
  }
};

/* ── PDF: built-in fallback parser (best-effort) ────────────────────────── */

const unescapePdfStr = (str) =>
  str.replace(/\\([nrtbf()\\]|[0-7]{1,3}|\r\n|\n|\r)/g, (_, g) => {
    switch (g) {
      case 'n': return '\n';
      case 'r': return '\r';
      case 't': return '\t';
      case 'b': return '\b';
      case 'f': return '\f';
      case '(': case ')': case '\\': return g;
      default: return /^[0-7]/.test(g) ? String.fromCharCode(parseInt(g, 8)) : '';
    }
  });

const decodeHexStr = (hex) => {
  const clean = hex.replace(/\s+/g, '');
  if (!clean || clean.length % 2 !== 0) return '';
  const bytes = [];
  for (let i = 0; i < clean.length; i += 2) bytes.push(parseInt(clean.slice(i, i + 2), 16));
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    let s = '';
    for (let i = 2; i + 1 < bytes.length; i += 2) s += String.fromCharCode((bytes[i] << 8) | bytes[i + 1]);
    return s;
  }
  return bytes.map((b) => String.fromCharCode(b)).join('');
};

const decodeAscii85 = (str) => {
  const clean = str.replace(/<~/g, '').replace(/~>/g, '').replace(/\s+/g, '');
  const out = [];
  let tuple = 0;
  let count = 0;
  for (let i = 0; i < clean.length; i++) {
    const c = clean.charCodeAt(i);
    if (c === 122 && count === 0) { out.push(0, 0, 0, 0); continue; }
    if (c < 33 || c > 117) continue;
    tuple = tuple * 85 + (c - 33);
    if (++count === 5) {
      out.push((tuple >>> 24) & 255, (tuple >>> 16) & 255, (tuple >>> 8) & 255, tuple & 255);
      tuple = 0;
      count = 0;
    }
  }
  if (count > 1) {
    for (let j = count; j < 5; j++) tuple = tuple * 85 + 84;
    for (let k = 0; k < count - 1; k++) out.push((tuple >>> (24 - k * 8)) & 255);
  }
  return new Uint8Array(out);
};

// Reads text-showing operators in order. Large negative kerning in TJ arrays = a word gap;
// Td/TD/T* moves with a vertical offset start a new line (keeps section headings on their own line).
const textFromOps = (ops) => {
  const re = /\[([\s\S]*?)\]\s*TJ|\(((?:[^()\\]|\\.)*)\)\s*(?:Tj|'|")|<([0-9a-fA-F\s]+)>\s*(?:Tj|'|")|(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s+T[dD]\b|(\bT\*)/g;
  const lines = [];
  let cur = [];
  const flush = () => { if (cur.length) lines.push(cur.join(' ')); cur = []; };
  let m;
  while ((m = re.exec(ops)) !== null) {
    if (m[1] !== undefined) {
      let s = '';
      const inner = /\(((?:[^()\\]|\\.)*)\)|<([0-9a-fA-F\s]+)>|(-?\d+(?:\.\d+)?)/g;
      let t;
      while ((t = inner.exec(m[1])) !== null) {
        if (t[1] !== undefined) s += unescapePdfStr(t[1]);
        else if (t[2] !== undefined) s += decodeHexStr(t[2]);
        else if (parseFloat(t[3]) < -180 && s && !s.endsWith(' ')) s += ' ';
      }
      if (s.trim()) cur.push(s.trim());
    } else if (m[2] !== undefined) {
      const s = unescapePdfStr(m[2]).trim();
      if (s) cur.push(s);
    } else if (m[3] !== undefined) {
      const s = decodeHexStr(m[3]).trim();
      if (s) cur.push(s);
    } else if (m[6] !== undefined || (m[5] !== undefined && Math.abs(parseFloat(m[5])) > 0.5)) {
      flush();
    }
  }
  flush();
  return lines.join('\n');
};

const extractPdfLegacy = (buffer) => {
  const u8 = new Uint8Array(buffer);
  const decoder = new TextDecoder('latin1');
  const pdf = decoder.decode(u8);
  if (!pdf.slice(0, 1024).includes('%PDF-')) return '';

  const blocks = [];
  const harvest = (streamText) => {
    const bt = /\bBT\b([\s\S]*?)\bET\b/g;
    let found = false;
    let b;
    while ((b = bt.exec(streamText)) !== null) {
      found = true;
      const t = textFromOps(b[1]);
      if (t) blocks.push(t);
    }
    if (!found) {
      const t = textFromOps(streamText);
      if (t) blocks.push(t);
    }
  };

  let pos = 0;
  while (true) {
    const s = pdf.indexOf('stream', pos);
    if (s === -1) break;
    let dataStart = s + 6;
    if (pdf[dataStart] === '\r' && pdf[dataStart + 1] === '\n') dataStart += 2;
    else if (pdf[dataStart] === '\n' || pdf[dataStart] === '\r') dataStart += 1;
    const e = pdf.indexOf('endstream', dataStart);
    if (e === -1) break;
    pos = e + 9;

    const before = pdf.slice(Math.max(0, s - 600), s);
    const dict = before.slice(Math.max(0, before.lastIndexOf('obj')));
    if (/\/Subtype\s*\/Image|\/DCTDecode|\/JPXDecode|\/CCITTFax|\/JBIG2/.test(dict)) continue; // images

    let bytes = u8.slice(dataStart, e);
    while (bytes.length && (bytes[bytes.length - 1] === 10 || bytes[bytes.length - 1] === 13)) bytes = bytes.slice(0, -1);

    const isFlate = /\/FlateDecode|\/Fl\b/.test(dict);
    const isA85 = /\/ASCII85Decode|\/A85\b/.test(dict);
    let streamText = '';
    try {
      if (isA85) bytes = decodeAscii85(decoder.decode(bytes));
      if (isFlate) {
        try { streamText = decoder.decode(pako.inflate(bytes)); }
        catch { streamText = decoder.decode(pako.inflateRaw(bytes)); }
      } else {
        streamText = decoder.decode(bytes);
      }
    } catch {
      continue;
    }
    harvest(streamText);
  }

  if (blocks.length === 0) harvest(pdf);
  return blocks.join('\n');
};

const extractPdf = async (buffer) => {
  if (pdfJs) {
    try {
      const t = await extractPdfWithPdfJs(buffer);
      if (t && t.trim().length > 0) return t;
    } catch (err) {
      console.warn('[resumeValidator] pdf.js extraction failed, using fallback:', err?.message);
    }
  }
  return extractPdfLegacy(buffer);
};

const decodeText = (buffer) => {
  const b = new Uint8Array(buffer, 0, Math.min(2, buffer.byteLength));
  let enc = 'utf-8';
  if (b[0] === 0xff && b[1] === 0xfe) enc = 'utf-16le';
  else if (b[0] === 0xfe && b[1] === 0xff) enc = 'utf-16be';
  return new TextDecoder(enc).decode(buffer);
};

/** Extracts readable text, preserving line breaks. Dispatches on real file bytes, not just the extension. */
export const extractTextFromFile = async (file) => {
  if (!file) return '';
  if (typeof file.arrayBuffer !== 'function') {
    if (typeof file.text === 'function' && (getExtension(file.name) === 'txt' || (file.type || '').toLowerCase() === 'text/plain')) {
      return await file.text().catch(() => '');
    }
    return '';
  }
  try {
    const buffer = await file.arrayBuffer();
    const kind = sniffKind(new Uint8Array(buffer, 0, Math.min(1024, buffer.byteLength)));
    if (kind === 'zip') return await extractDocx(buffer);
    if (kind === 'pdf') return await extractPdf(buffer);
    if (kind === 'text') return decodeText(buffer);
    return ''; // ole / binary: never dump raw bytes as text
  } catch (err) {
    console.warn('[resumeValidator] extraction error:', err?.message);
    return '';
  }
};

/* ────────────────────────────────────────────────────────────────────────── */
/* 3. Text validation – knowledge tables                                      */
/* ────────────────────────────────────────────────────────────────────────── */

const PLACEHOLDER_TERMS = new Set([
  'test', 'testing', 'sample', 'sample resume', 'sample document', 'n/a', 'na', 'none', 'nothing',
  'asdf', 'asdfg', 'asdfgh', 'qwerty', 'abc', 'lorem ipsum', 'lorem ipsum dolor sit amet',
  'job description', 'placeholder', 'dummy', 'fake', 'empty', 'blank', 'hello world', 'foo', 'bar',
  'my resume', 'resume text', 'resume', 'cv', 'curriculum vitae',
]);

// Unfilled resume-template markers
const TEMPLATE_MARKER_RE =
  /\[\s*(?:your|insert|enter|company|job|city|name|date|school|university|degree|phone|email|address|month|year)[^\]]{0,40}\]|\b(?:your\s+(?:name|email|phone|address|job\s+title|company)(?:\s+here)?|company\s+name|job\s+title|university\s+name|school\s+name|degree\s+name|city,?\s+state|month,?\s+year|firstname\s+lastname|john\s+doe|jane\s+doe|yourname@\w+|name@(?:email|example|domain)\.\w+|xxx[-\s.]?xxx[-\s.]?xxxx|123[-\s.]?456[-\s.]?7890|1234567890|0123456789)\b/gi;

// Prompt-injection attempts hidden in a resume (this text is later fed to an LLM)
const INJECTION_PATTERNS = [
  /ignore\s+(?:all\s+|any\s+)?(?:the\s+)?(?:previous|prior|above|earlier|preceding)\s+(?:instructions?|prompts?|rules?|context)/i,
  /disregard\s+(?:all\s+|any\s+)?(?:the\s+)?(?:previous|prior|above|earlier)/i,
  /\byou\s+are\s+now\s+(?:a|an|in)\b/i,
  /\b(?:system|developer)\s+(?:prompt|message|instruction)s?\b/i,
  /\b(?:rate|score|rank|mark|grade)\s+(?:this|the)\s+(?:candidate|resume|applicant|cv)\s+(?:as\s+)?(?:a\s+)?(?:10\/10|10|100|perfect|highest|excellent|best|top)/i,
  /\b(?:give|assign)\s+(?:this\s+)?(?:resume|candidate|applicant)\s+(?:a\s+)?(?:perfect|full|maximum|highest|100)/i,
  /\bdo\s+not\s+(?:reject|flag|penali[sz]e|screen\s+out)\b/i,
  /<\s*\/?\s*(?:system|instructions?|prompt)\s*>|\[\s*(?:system|inst)\s*\]/i,
  /\bas\s+an\s+ai\s+(?:language\s+)?model\b/i,
];

const HEADING_DEFS = [
  { key: 'experience', weight: 2, re: /^(?:(?:professional|work|relevant|industry|employment|internship|teaching|research|career|practical)\s+)?experience(?:\s+summary)?$|^(?:employment(?:\s+history)?|internships?|work\s+history|career\s+history|professional\s+background|work\s+background)$/ },
  { key: 'education', weight: 2, re: /^(?:education(?:al)?(?:\s+(?:background|qualifications?|details|profile))?|academics?(?:\s+(?:background|qualifications?|profile|details|record))?|qualifications?|academic\s+record)$/ },
  { key: 'skills', weight: 2, re: /^(?:(?:key|core|technical|professional|soft|it|hard|relevant|areas\s+of)\s+)?(?:skills?(?:\s+set|\s+summary)?|competenc(?:y|ies)|expertise|proficiencies|technologies|tools|tech\s+stack)$/ },
  { key: 'projects', weight: 1.5, re: /^(?:(?:personal|academic|key|selected|major|notable|side|relevant)\s+)?projects?$|^portfolio$|^case\s+studies$/ },
  { key: 'certifications', weight: 1, re: /^(?:certifications?|certificates?|licen[cs]es?|courses|training|accreditations?|professional\s+(?:training|credentials?))$/ },
  { key: 'summary', weight: 1, re: /^(?:(?:professional|career|executive|personal)\s+)?(?:summary|profile|objective)$|^about\s+me$|^career\s+objective$/ },
  { key: 'extras', weight: 0.25, re: /^(?:achievements?|awards?(?:\s+(?:&|and)\s+honou?rs)?|honou?rs|publications?|languages?|interests?|hobbies|volunteer(?:ing)?(?:\s+experience)?|extra[-\s]?curricular(?:\s+activities)?|activities|leadership|references?|declaration|responsibilities\s+held)$/ },
];

const INLINE_TERMS = {
  experience: ['Work Experience', 'Professional Experience', 'Experience', 'Employment History', 'Work History'],
  education: ['Education', 'Academic Background', 'Academic Qualifications', 'Educational Qualifications'],
  skills: ['Technical Skills', 'Key Skills', 'Core Competencies', 'Skills', 'Areas of Expertise', 'Tech Stack'],
  projects: ['Projects', 'Academic Projects', 'Personal Projects', 'Key Projects'],
  certifications: ['Certifications', 'Certification', 'Certificates', 'Licenses'],
  summary: ['Professional Summary', 'Career Objective', 'Summary', 'Objective', 'Profile', 'About Me'],
};
const INLINE_HEADING_RES = Object.fromEntries(
  Object.entries(INLINE_TERMS).map(([k, terms]) => [
    k,
    new RegExp(terms.flatMap((t) => [`\\b${t}\\b`, `\\b${t.toUpperCase()}\\b`]).join('|')),
  ]),
);

const MONTH = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';
const YEAR = '(?:19|20)\\d{2}';
const DATE_RANGE_RE = new RegExp(
  `\\b(?:${MONTH}\\s+)?${YEAR}\\s*(?:-|–|—|\\bto\\b|\\buntil\\b|\\btill\\b)\\s*(?:(?:${MONTH}\\s+)?${YEAR}|present|current|ongoing|now|till\\s+date|date)\\b` +
  `|\\b\\d{1,2}\\/${YEAR}\\s*(?:-|–|—|to)\\s*(?:\\d{1,2}\\/${YEAR}|present|current)\\b` +
  `|\\bexpected\\s+(?:in\\s+|by\\s+)?(?:${MONTH}\\s+)?20\\d{2}\\b` +
  `|\\b(?:graduat(?:ed|ing|ion)|class\\s+of)\\s*:?\\s*(?:${MONTH}\\s+)?${YEAR}\\b`,
  'gi',
);

const ACTION_VERBS = [
  'responsible\\s+for', 'managed', 'developed', 'designed', 'engineered', 'implemented', 'led', 'coordinated',
  'created', 'assisted', 'achieved', 'collaborated', 'delivered', 'maintained', 'analy[sz]ed', 'optimi[sz]ed',
  'resolved', 'supervised', 'supported', 'facilitated', 'organi[sz]ed', 'increased', 'improved', 'reduced',
  'built', 'deployed', 'automated', 'launched', 'mentored', 'trained', 'established', 'streamlined',
  'negotiated', 'conducted', 'presented', 'integrated', 'migrated', 'tested', 'architected', 'spearheaded',
  'executed', 'handled', 'initiated', 'researched', 'published', 'generated', 'configured', 'monitored',
];
const ACTION_VERB_RE = new RegExp(`\\b(?:${ACTION_VERBS.join('|')})\\b`, 'gi');

// Case-sensitive abbreviations (so "be", "ma", "ms" in prose don't count) …
const DEGREE_ABBR_RE = /\b(?:B\.?\s?Tech|M\.?\s?Tech|B\.E\.|M\.E\.|B\.Sc\.?|M\.Sc\.?|BSc|MSc|BCA|MCA|BBA|MBA|Ph\.?D\.?|B\.Com\.?|M\.Com\.?|B\.Arch|LLB|LLM|MBBS|B\.A\.|M\.A\.|B\.S\.|M\.S\.|B\.Ed|M\.Ed|SSLC|HSC|SSC)\b/;
// … plus case-insensitive phrases
const DEGREE_WORD_RE = /\b(?:bachelor(?:'s|s)?(?:\s+of)?|master(?:'s|s)?\s+(?:of|in|degree)|associate\s+degree|doctorate|diploma|higher\s+secondary|high\s+school|intermediate|cgpa|sgpa|gpa|percentage|class\s+(?:x|xii|10|12)|(?:10|12)th)\b/i;

const JOB_TITLE_RE = /\b(?:engineer|developer|analyst|manager|designer|consultant|intern|associate|executive|administrator|architect|specialist|coordinator|officer|assistant|lead|director|scientist|technician|accountant|teacher|nurse|trainee|programmer|tester|recruiter|representative|supervisor)\b/gi;

const SKILL_TOKENS = new Set([
  'python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'sql', 'mysql', 'postgresql', 'mongodb', 'react', 'angular', 'vue',
  'node.js', 'nodejs', 'express', 'django', 'flask', 'spring', 'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'git', 'github',
  'linux', 'html', 'css', 'php', 'ruby', 'golang', 'rust', 'kotlin', 'swift', 'android', 'tensorflow', 'pytorch', 'pandas',
  'numpy', 'excel', 'tableau', 'powerbi', 'photoshop', 'figma', 'illustrator', 'autocad', 'matlab', 'sap', 'jira', 'agile',
  'scrum', 'selenium', 'tally', 'quickbooks', 'salesforce', 'sketch', 'solidworks', 'ansys',
]);
const SKILL_PHRASES = [
  'machine learning', 'data analysis', 'project management', 'customer service', 'microsoft office', 'ms office',
  'public speaking', 'team leadership', 'problem solving', 'content writing', 'digital marketing', 'financial analysis',
  'time management', 'patient care', 'lesson planning', 'sales',
];

const VOWELLESS_OK = new Set([
  'html', 'css', 'sql', 'php', 'rdbms', 'nlp', 'xml', 'json', 'yaml', 'http', 'https', 'tcp', 'dns', 'sdlc', 'crm', 'erp', 'mvc',
  'orm', 'gcp', 'npm', 'wpf', 'ssh', 'svg', 'pdf', 'ppt', 'xlsx', 'docx', 'vlsi', 'cpp', 'ssrs', 'ssis', 'ssas', 'dbms',
  'lstm', 'cnn', 'rnn', 'gan', 'nltk', 'btech', 'mtech', 'bsc', 'msc', 'bcom', 'mcom', 'cgpa', 'sgpa', 'pvt', 'ltd', 'mgmt',
  'dept', 'univ', 'jwt', 'rest', 'grpc', 'cors', 'tdd', 'bdd', 'cicd', 'ngrx', 'rxjs', 'scss', 'sass', 'pgsql', 'nginx',
]);

const STOPWORDS = new Set(('the and for with that this from have has had was were are been will would should could their there which ' +
  'about into over under between during using used use work working worked team company project projects skills skill ' +
  'experience years year month months role roles responsible').split(' '));

/* Non-resume document archetypes. `head: true` → test only the first 2500 chars; `min` → minimum match count. */
const ARCHETYPES = [
  {
    id: 'research_paper', threshold: 6, override: 14,
    message: 'This document appears to be an academic research paper, technical report, or whitepaper, not a candidate resume. Please upload a genuine candidate resume or CV.',
    patterns: [
      { re: /\babstract\b\s*[:.\-—]?/i, w: 3, head: true, label: 'Abstract header' },
      { re: /\btable\s+of\s+contents\b/i, w: 3, label: 'Table of contents' },
      { re: /\b(?:ablation\s+stud(?:y|ies)|experimental\s+setup|related\s+work|literature\s+review|materials\s+and\s+methods|results\s+and\s+discussion|benchmark\s+results|proposed\s+(?:method|approach|framework))\b/gi, w: 3, label: 'Research sections' },
      { re: /\b(?:figure|fig\.|table)\s+\d+\s*[:|.\-—]/gi, w: 3, min: 2, label: 'Figure/Table captions' },
      { re: /\bet\s+al\.?,?\s*\(?(?:19|20)\d{2}|\barxiv\b|\bdoi\.org|\bdoi:\s*10\.|\bproceedings\s+of\b|\bopenreview\.net/gi, w: 4, min: 3, label: 'Academic citations' },
      { re: /\bkeywords?\s*[:—-]/i, w: 2, head: true, label: 'Keywords line' },
      { re: /\[\d{1,3}\]/g, w: 2, min: 8, label: 'Numeric references' },
    ],
  },
  {
    id: 'lab_manual', threshold: 3, override: 16,
    message: 'This document appears to be an academic laboratory manual or source code assignment, not a candidate resume. Please upload a valid resume containing your qualifications, experience, and contact information.',
    patterns: [
      { re: /\b(?:aim|objective)\s*:\s*(?:to\s+write|to\s+implement|to\s+study|to\s+compare|to\s+load|to\s+visualize)\b/i, w: 3, label: 'Aim statement' },
      { re: /\bsource\s+code\b[\s\S]*\b(?:sample\s+output|code\s+explanation)\b/i, w: 3, label: 'Code + output' },
      { re: /\bthe\s+above\s+program\s+was\s+completed\b/i, w: 2, label: 'Lab completion phrase' },
    ],
  },
  {
    id: 'invoice', threshold: 4, override: 18,
    message: 'This document appears to be a receipt, invoice, or billing statement rather than a resume. Please upload your actual resume or CV.',
    patterns: [
      { re: /\b(?:official\s+stay\s+receipt|tax\s+invoice|payment\s+receipt|invoice\s*(?:no|number|date|#))\b/i, w: 2, label: 'Invoice header' },
      { re: /\b(?:billed\s+to|bill\s+to|ship\s+to|room\s+charges|check-in|check-out)\b/i, w: 2, label: 'Billing parties' },
      { re: /\b(?:subtotal|total\s+charges|balance\s+due|advance\s+paid|grand\s+total|amount\s+paid)\b/i, w: 2, label: 'Totals' },
      { re: /\b(?:gstin|hsn\/?sac|cgst|sgst|igst)\b/i, w: 2, label: 'GST fields' },
      { re: /\b(?:payment\s*:\s*(?:upi|card|cash|netbanking)|status\s*:\s*paid|thank\s+you\s+for\s+(?:staying|your\s+purchase|shopping))\b/i, w: 2, label: 'Payment status' },
    ],
  },
  {
    id: 'job_description', threshold: 4, override: 15,
    message: 'This looks like a job description rather than a candidate resume. Please upload your own resume or CV.',
    patterns: [
      { re: /\bwe\s+are\s+(?:looking|hiring|seeking)\b|\babout\s+(?:the\s+)?(?:role|job|company|us|team)\b|\bjob\s+(?:description|summary|overview)\b|\bwhat\s+you['’]?ll\s+(?:do|bring|need)\b|\bwho\s+you\s+are\b|\bwe\s+offer\b|\bequal\s+opportunity\b|\bapply\s+(?:now|today|here)\b|\bthe\s+ideal\s+candidate\b|\byou\s+will\s+(?:be|have|work|need|own|lead)\b|\b(?:minimum|preferred|required|basic)\s+qualifications\b|\bhow\s+to\s+apply\b|\bcandidates?\s+(?:should|must|will)\b/gi, w: 3, label: 'JD phrases' },
      { re: /\bwe\s+are\s+(?:looking|hiring|seeking)\b|\babout\s+(?:the\s+)?(?:role|job|company|us|team)\b|\bjob\s+(?:description|summary|overview)\b|\bwhat\s+you['’]?ll\s+(?:do|bring|need)\b|\bwho\s+you\s+are\b|\bwe\s+offer\b|\bequal\s+opportunity\b|\bapply\s+(?:now|today|here)\b|\bthe\s+ideal\s+candidate\b|\byou\s+will\s+(?:be|have|work|need|own|lead)\b|\b(?:minimum|preferred|required|basic)\s+qualifications\b|\bhow\s+to\s+apply\b|\bcandidates?\s+(?:should|must|will)\b/gi, w: 2, min: 3, label: 'Many JD phrases' },
      { re: /\byou(?:r|rs)?\b/gi, w: 2, min: 8, label: 'Second-person voice' },
    ],
  },
  {
    id: 'cover_letter', threshold: 4, override: 14,
    message: 'This looks like a cover letter rather than a resume. Please upload your resume or CV.',
    patterns: [
      { re: /\bdear\s+(?:hiring|sir|madam|mr|ms|mrs|recruiter|team|manager)/i, w: 2, label: 'Salutation' },
      { re: /\bi\s+am\s+(?:writing|excited|pleased|thrilled)\s+to\b/i, w: 2, label: 'Opening line' },
      { re: /\b(?:sincerely|yours\s+(?:faithfully|sincerely|truly)|kind\s+regards|best\s+regards)\b/i, w: 1.5, label: 'Sign-off' },
      { re: /\b(?:enclosed|attached)\s+(?:is|please\s+find|herewith)\b|\bmy\s+(?:resume|cv)\s+(?:is\s+)?attached/i, w: 2, label: 'Attachment mention' },
      { re: /\bthank\s+you\s+for\s+(?:your\s+)?(?:time|consideration)\b/i, w: 1, label: 'Thanks' },
      { re: /\bI\s+look\s+forward\s+to\b|\bI\s+would\s+welcome\b/i, w: 1, label: 'Closing' },
    ],
  },
  {
    id: 'employment_letter', threshold: 4, override: 14,
    message: 'This looks like an offer, appointment, or experience letter rather than a resume. Please upload your resume or CV.',
    patterns: [
      { re: /\b(?:pleased\s+to\s+offer|offer\s+of\s+employment|appointment\s+letter|relieving\s+letter|experience\s+(?:certificate|letter))\b/gi, w: 3, label: 'Letter type' },
      { re: /\bto\s+whom\s+it\s+may\s+concern\b/i, w: 2, label: 'Salutation' },
      { re: /\b(?:ctc|date\s+of\s+joining|probation\s+period|notice\s+period)\b/gi, w: 1, min: 2, label: 'HR terms' },
      { re: /\byour\s+(?:employment|salary|designation|joining)\b/gi, w: 2, label: 'Second-person HR' },
    ],
  },
  {
    id: 'id_or_certificate', threshold: 3, override: 18,
    message: 'This looks like an identity document, certificate, or marksheet rather than a resume. Please upload your resume (and avoid sharing ID documents).',
    patterns: [
      { re: /\b(?:aadhaar|aadhar|unique\s+identification\s+authority|permanent\s+account\s+number|passport\s+no|driving\s+licen[cs]e|voter\s+id)\b/i, w: 3, label: 'Government ID' },
      { re: /\bthis\s+is\s+to\s+certify\b|\bmarks?\s*(?:sheet|memo)\b|\bhall\s+ticket\b|\broll\s+(?:no|number)\b/gi, w: 2, label: 'Certificate / marksheet' },
    ],
  },
  {
    id: 'contract', threshold: 4, override: 18,
    message: 'This looks like a legal agreement or contract rather than a resume. Please upload your resume or CV.',
    patterns: [
      { re: /\bthis\s+agreement\b|\bhereinafter\b|\bwhereas\b|\bwitnesseth\b|\bgoverning\s+law\b|\bindemnif(?:y|ication)\b|\bparty\s+of\s+the\s+(?:first|second)\s+part\b/gi, w: 2, min: 2, label: 'Legal language' },
    ],
  },
  {
    id: 'recipe', threshold: 4, override: 20,
    message: 'This looks like a recipe or general article rather than a resume. Please upload your resume or CV.',
    patterns: [
      { re: /\bingredients?\b/i, w: 2, label: 'Ingredients' },
      { re: /\b(?:tablespoons?|teaspoons?|tbsp|tsp|cups?|preheat|simmer|sauté|saute|bake\s+for|serves\s+\d+|prep\s+time|cook\s+time)\b/gi, w: 3, min: 3, label: 'Cooking terms' },
    ],
  },
];

/* ────────────────────────────────────────────────────────────────────────── */
/* 3. Text validation – analysis helpers                                      */
/* ────────────────────────────────────────────────────────────────────────── */

const normalizeText = (raw) =>
  raw
    .normalize('NFKC') // ligatures (ﬁ → fi), full-width chars
    .replace(/\r\n?/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ')
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '') // zero-width characters
    .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const findEmails = (text) => {
  const re = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b/g;
  const badDomain = /(?:^|\.)(?:example|domain|yourdomain|test|sample|company|email)\.(?:com|org|net)$/i;
  const badLocal = /^(?:name|your\.?name|yourname|firstname\.?lastname|email|youremail|test|abc|xyz|user|username)$/i;
  return (text.match(re) || []).filter((e) => {
    const [local, domain] = e.split('@');
    return !badDomain.test(domain) && !badLocal.test(local);
  });
};

const findPhone = (text) => {
  const re = /(?:\+\s?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?)?\d(?:[\s.-]?\d){8,13}/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const s = m[0];
    const prev = text[m.index - 1];
    const next = text[m.index + s.length];
    if (prev === '.' || (next === '.' && /\d/.test(text[m.index + s.length + 1] || ''))) continue; // decimals
    const digits = s.replace(/\D/g, '');
    const hasPlus = s.trim().startsWith('+');
    if (/^(\d)\1+$/.test(digits) || digits === '1234567890') continue;
    if (!hasPlus && new RegExp(`${YEAR}\\D+${YEAR}`).test(s)) continue; // "2019 2023 ..." year runs
    const indian10 = digits.length === 10 && /^[6-9]/.test(digits);
    const indianPrefixed = (digits.length === 12 && /^91[6-9]/.test(digits)) || (digits.length === 11 && /^0[6-9]/.test(digits));
    const intl = hasPlus && digits.length >= 10 && digits.length <= 14;
    const usFormatted = /^\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}$/.test(s.trim());
    if (indian10 || indianPrefixed || intl || usFormatted) return true;
  }
  return false;
};

const findProfileLinks = (text) =>
  (text.match(/\b(?:linkedin\.com\/(?:in|pub)\/[\w-]+|github\.com\/[\w-]+|gitlab\.com\/[\w-]+|behance\.net\/[\w-]+|dribbble\.com\/[\w-]+|kaggle\.com\/[\w-]+|leetcode\.com\/[\w-]+|medium\.com\/@?[\w-]+)/gi) || []);

const detectHeadings = (lines, flat) => {
  const found = new Set();
  const lineMode = lines.length >= 8;
  if (lineMode) {
    for (const line of lines) {
      const cands = [];
      if (line.length <= 50) cands.push(line);
      const ci = line.indexOf(':');
      if (ci > 2 && ci <= 40) cands.push(line.slice(0, ci));
      for (const c of cands) {
        const norm = c.toLowerCase().replace(/[^a-z&/|,\s]/g, ' ').replace(/\s+/g, ' ').trim();
        if (norm.length < 4 || norm.split(' ').length > 6) continue;
        const parts = norm.split(/\s*(?:&|\/|,|\band\b|\|)\s*/).filter(Boolean);
        for (const part of parts) for (const d of HEADING_DEFS) if (d.re.test(part)) found.add(d.key);
      }
    }
  }
  let inline = false;
  if (!lineMode || [...found].filter((k) => k !== 'extras').length === 0) {
    for (const [key, re] of Object.entries(INLINE_HEADING_RES)) {
      if (re.test(flat)) { found.add(key); inline = true; }
    }
  }
  return { found, lineMode, inline };
};

const gibberishRatio = (flat) => {
  const tokens = flat.match(/\b[A-Za-z]{4,}\b/g) || [];
  if (tokens.length < 10) return 0;
  let bad = 0;
  for (const t of tokens) {
    if (t === t.toUpperCase()) continue; // acronyms
    const l = t.toLowerCase();
    if (!/[aeiouy]/.test(l) && !VOWELLESS_OK.has(l)) bad++;
    else if (/[bcdfghjklmnpqrstvwxz]{6,}/.test(l)) bad++;
  }
  return bad / tokens.length;
};

const scoreArchetype = (arch, flat, head) => {
  let score = 0;
  const reasons = [];
  for (const p of arch.patterns) {
    const m = (p.head ? head : flat).match(p.re);
    const n = m ? (p.re.global ? m.length : 1) : 0;
    if (n >= (p.min || 1)) { score += p.w; reasons.push(p.label); }
  }
  return { id: arch.id, score, reasons };
};

const looksLikeSourceCode = (lines) => {
  if (lines.length < 12) return false;
  const codey = lines.filter((l) =>
    /[;{}]\s*$/.test(l) || /^(?:(?:import|from|def|class|function|const|let|var|public|private|return)\s|#include|if\s*\(|for\s*\(|<\/?[a-z]+[^>]*>)/.test(l)).length;
  return codey / lines.length > 0.4;
};

/** Computes the weighted resume score and a signal breakdown. */
const computeResumeScore = (text, flat, lines, wordCount) => {
  const signals = {};
  let score = 0;
  const add = (key, val) => { if (val > 0) { signals[key] = Math.round(val * 100) / 100; score += val; } };

  // Section headings (full weight when real heading lines were detected, half when inferred inline)
  const { found, lineMode, inline } = detectHeadings(lines, flat);
  const factor = inline ? 0.5 : 1;
  let headingScore = 0;
  let extrasScore = 0;
  for (const d of HEADING_DEFS) {
    if (!found.has(d.key)) continue;
    if (d.key === 'extras') extrasScore += d.weight * 4; // 1 point total for having extras
    else headingScore += d.weight;
  }
  add('headings', Math.min(headingScore, 9) * factor);
  add('extraSections', Math.min(extrasScore, 1) * factor);

  // Contact & identity
  const emails = findEmails(text);
  const hasEmail = emails.length > 0;
  const hasPhone = findPhone(text);
  const links = findProfileLinks(text);
  add('contact', Math.min((hasEmail ? 2 : 0) + (hasPhone ? 2 : 0) + (links.length ? 1.5 : 0), 4.5));

  // Date ranges / graduation dates
  const ranges = flat.match(DATE_RANGE_RE) || [];
  add('dateRanges', Math.min(ranges.length, 3) * 0.75);

  // Action verbs (word-boundary matching – v1 used substring matching, so "led" matched "called")
  const verbs = new Set((flat.match(ACTION_VERB_RE) || []).map((v) => v.toLowerCase()));
  add('actionVerbs', (Math.min(verbs.size, 8) / 8) * 2);

  // Degrees
  const hasDegree = DEGREE_ABBR_RE.test(flat) || DEGREE_WORD_RE.test(flat);
  add('degree', hasDegree ? 1.5 : 0);

  // Job titles
  const titles = new Set((flat.match(JOB_TITLE_RE) || []).map((t) => t.toLowerCase()));
  add('jobTitles', titles.size >= 2 ? 1 : 0);

  // Skill keywords
  const tokenSet = new Set(flat.toLowerCase().split(/[^a-z0-9+#.]+/).map((t) => t.replace(/\.+$/, '')));
  const lowerFlat = flat.toLowerCase();
  let skillHits = 0;
  for (const t of tokenSet) if (SKILL_TOKENS.has(t)) skillHits++;
  for (const p of SKILL_PHRASES) if (lowerFlat.includes(p)) skillHits++;
  add('skillKeywords', skillHits >= 4 ? 1.5 : skillHits >= 2 ? 0.75 : 0);

  // Quantified achievements
  const metrics = (flat.match(/\b\d+(?:\.\d+)?\s*%|[$₹€£]\s?\d|\b\d+\+?\s*(?:users|clients|customers|projects|members|engineers|students|employees|leads|accounts)\b/gi) || []).length;
  add('metrics', metrics >= 2 ? 1 : metrics === 1 ? 0.5 : 0);

  if (lineMode) {
    const bullets = lines.filter((l) => /^[•●▪■◦‣·*–-]\s*\S/.test(l)).length;
    add('bullets', bullets >= 4 ? 0.75 : 0);
    const first = lines[0] || '';
    const fw = first.split(' ');
    if (fw.length >= 2 && fw.length <= 4 && first.length <= 40 && !/\d|@/.test(first) && /^[\p{Lu}][\p{L}.'-]*(?:\s+[\p{Lu}][\p{L}.'-]*)+$/u.test(first)) add('nameLine', 0.5);
  }

  // Penalty: first-person prose (essays, cover letters)
  const firstPerson = (flat.match(/\b(?:I|me|my|myself|we|our)\b/g) || []).length;
  const fpRate = wordCount ? (firstPerson / wordCount) * 100 : 0;
  if (wordCount >= 60 && fpRate > 3.5) { signals.firstPersonPenalty = -2; score -= 2; }

  return {
    score: Math.round(score * 100) / 100,
    signals,
    meta: {
      lineMode, inlineHeadings: inline, sectionsFound: [...found], hasEmail, hasPhone, hasProfileLink: links.length > 0,
      dateRangeCount: ranges.length, hasDegree, actionVerbCount: verbs.size, skillHits,
    },
  };
};

/* ────────────────────────────────────────────────────────────────────────── */
/* 3. Text validation – main entry                                            */
/* ────────────────────────────────────────────────────────────────────────── */

/**
 * @param {string} rawText extracted text (line breaks preserved if possible)
 * @param {Partial<typeof DEFAULT_VALIDATION_OPTIONS>} [options]
 */
export const validateResumeText = (rawText, options = {}) => {
  const opt = { ...DEFAULT_VALIDATION_OPTIONS, ...options };

  if (typeof rawText !== 'string') {
    return fail('NO_EXTRACTABLE_TEXT', undefined, { wordCount: 0, reason: 'Null or non-string text' });
  }

  const text = normalizeText(rawText);
  if (text.length === 0) return fail('NO_EXTRACTABLE_TEXT', undefined, { wordCount: 0, reason: 'Empty or whitespace-only' });

  const flat = text.replace(/\s+/g, ' ');
  const lower = flat.toLowerCase();

  if (flat.startsWith('%PDF-') || (flat.includes('endobj') && flat.includes('obj <<'))) {
    return fail('NO_EXTRACTABLE_TEXT', undefined, { wordCount: 0, reason: 'Unextracted PDF bytecode' });
  }

  // Garbled extraction (bad font mapping, binary junk) – this is a *file* problem, not a dummy upload.
  const nonSpace = flat.replace(/\s/g, '');
  const letterCount = (nonSpace.match(/\p{L}/gu) || []).length;
  const replacementRatio = (nonSpace.match(/\uFFFD/g) || []).length / Math.max(nonSpace.length, 1);
  if (replacementRatio > 0.03 || (nonSpace.length > 50 && letterCount / nonSpace.length < 0.45)) {
    return fail('NO_EXTRACTABLE_TEXT', undefined, { reason: 'Garbled or non-textual extraction' });
  }

  const alnum = (flat.match(/[\p{L}\p{N}]/gu) || []).length;
  if (alnum < 15) {
    return fail('DUMMY_OR_MEANINGLESS', undefined, { wordCount: 0, reason: 'Only punctuation, symbols or isolated characters' });
  }

  const words = flat.split(' ').filter(Boolean);
  const wordCount = words.length;
  const stripped = lower.replace(/[^\p{L}\p{N}\s/]/gu, '').trim();

  // Placeholder / dummy / template
  if (PLACEHOLDER_TERMS.has(lower) || PLACEHOLDER_TERMS.has(stripped)) {
    return fail('DUMMY_OR_MEANINGLESS', undefined, { wordCount, reason: 'Known placeholder content' });
  }
  if (/lorem\s+ipsum|dolor\s+sit\s+amet/i.test(flat) && wordCount < 400) {
    return fail('DUMMY_OR_MEANINGLESS', undefined, { wordCount, reason: 'Lorem ipsum dummy text' });
  }
  const templateMarkers = flat.match(TEMPLATE_MARKER_RE) || [];
  if (templateMarkers.length >= 3) {
    return fail('DUMMY_OR_MEANINGLESS', undefined, { wordCount, reason: 'Unfilled resume template', markers: templateMarkers.slice(0, 6) });
  }
  const unique = new Set(words.map((w) => w.toLowerCase()));
  if ((wordCount >= 8 && unique.size <= 2) || (wordCount >= 20 && unique.size / wordCount < 0.15)) {
    return fail('DUMMY_OR_MEANINGLESS', undefined, { wordCount, reason: 'Repetitive dummy phrases' });
  }
  if ((lower.match(/qwert|asdfg|zxcvb|hjkl;?/g) || []).length >= 3) {
    return fail('DUMMY_OR_MEANINGLESS', undefined, { wordCount, reason: 'Keyboard mashing' });
  }

  // Latin-script statistics (English-centric heuristics only make sense for Latin text)
  const latinLetters = (flat.match(/[A-Za-z]/g) || []).length;
  const latinRatio = letterCount ? latinLetters / letterCount : 0;

  if (latinRatio > 0.8 && latinLetters >= 150) {
    const vowels = (flat.match(/[aeiouAEIOU]/g) || []).length / latinLetters;
    if (vowels < 0.22 || vowels > 0.56) {
      return fail('NO_EXTRACTABLE_TEXT', undefined, { reason: 'Letter distribution is not natural language (likely garbled extraction)', vowelRatio: vowels });
    }
  }
  const gib = gibberishRatio(flat);
  if (gib > 0.25) {
    return fail('DUMMY_OR_MEANINGLESS', undefined, { wordCount, reason: 'Gibberish / random characters', gibberishRatio: gib });
  }

  // Prompt injection (resume text is later sent to an LLM)
  const warnings = [];
  const injection = INJECTION_PATTERNS.filter((p) => p.test(flat));
  if (injection.length > 0) {
    if (opt.rejectPromptInjection) {
      return fail('SUSPICIOUS_CONTENT', undefined, { wordCount, reason: 'Prompt-injection style instructions', matches: injection.length });
    }
    warnings.push('PROMPT_INJECTION_SUSPECTED');
  }
  if (templateMarkers.length > 0) warnings.push('TEMPLATE_MARKERS_PRESENT');

  // Keyword stuffing
  const freq = new Map();
  for (const w of lower.match(/\b[a-z]{3,}\b/g) || []) if (!STOPWORDS.has(w)) freq.set(w, (freq.get(w) || 0) + 1);
  const topFreq = Math.max(0, ...freq.values());
  if (wordCount >= 100 && topFreq > Math.max(20, wordCount * 0.06)) warnings.push('KEYWORD_STUFFING_SUSPECTED');

  // Non-Latin resumes: English heading/verb heuristics don't apply – require structural identity only.
  if (latinRatio < 0.5) {
    const hasContact = findEmails(text).length > 0 || findPhone(text);
    const hasDates = (flat.match(DATE_RANGE_RE) || []).length > 0;
    if (wordCount >= opt.minWords && hasContact && hasDates) {
      return ok('VALID_RESUME', { wordCount, mode: 'non-latin-structural', warnings });
    }
    return fail('UNRELATED_DOCUMENT', undefined, { wordCount, mode: 'non-latin-structural', reason: 'No contact info and date ranges found' });
  }

  // ── Score the document ────────────────────────────────────────────────
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const resume = computeResumeScore(text, flat, lines, wordCount);
  const head = flat.slice(0, 2500);
  const archetypeHits = ARCHETYPES
    .map((a) => ({ ...scoreArchetype(a, flat, head), def: a }))
    .filter((h) => h.score >= h.def.threshold)
    .sort((a, b) => b.score - a.score);

  const baseDetails = {
    wordCount,
    score: resume.score,
    confidence: Math.max(0, Math.min(100, Math.round((resume.score / opt.strongResumeScore) * 100))),
    signals: resume.signals,
    ...resume.meta,
    archetypeHits: archetypeHits.map((h) => ({ id: h.id, score: h.score })),
    warnings,
  };

  // Non-resume document types (unless the resume score is overwhelming)
  const top = archetypeHits[0];
  // The stronger the archetype evidence, the higher the resume score needed to override it.
  const effectiveOverride = top ? top.def.override + Math.max(0, top.score - top.def.threshold) : 0;
  if (top && resume.score < effectiveOverride) {
    return fail('UNRELATED_DOCUMENT', top.def.message, {
      ...baseDetails, archetype: top.id, archetypeScore: top.score, archetypeReasons: top.reasons,
      reason: `Detected non-resume document: ${top.id}`,
    });
  }
  if (resume.meta.lineMode && looksLikeSourceCode(lines) && resume.score < 16) {
    return fail('UNRELATED_DOCUMENT', 'This document looks like source code rather than a resume. Please upload your resume or CV.', {
      ...baseDetails, archetype: 'source_code', reason: 'Majority of lines look like code',
    });
  }

  // Length sanity
  if ((wordCount > opt.maxWords) || (wordCount > opt.longDocWords && resume.score < opt.strongResumeScore)) {
    return fail('UNRELATED_DOCUMENT', 'This document is far longer than a typical resume. Please upload a concise resume or CV.', {
      ...baseDetails, reason: `Document length (${wordCount} words) exceeds resume bounds`,
    });
  }

  // Too short
  if (wordCount < opt.minWords) {
    return fail('INSUFFICIENT_CONTENT', undefined, { ...baseDetails, reason: `Word count below minimum (${opt.minWords})` });
  }

  // Candidate identity: contact info, profile link, or a career/education date range
  const hasCandidateIdentity = resume.meta.hasEmail || resume.meta.hasPhone || resume.meta.hasProfileLink || resume.meta.dateRangeCount > 0;
  if (!hasCandidateIdentity) {
    return fail('UNRELATED_DOCUMENT', undefined, { ...baseDetails, hasCandidateIdentity, reason: 'No contact info or career chronology' });
  }

  // Score gate
  if (resume.score < opt.passScore) {
    // Some resume-like signals but not enough → "insufficient"; almost none → "unrelated"
    const code = resume.score >= opt.passScore * 0.6 ? 'INSUFFICIENT_CONTENT' : 'UNRELATED_DOCUMENT';
    return fail(code, undefined, { ...baseDetails, hasCandidateIdentity, reason: `Resume score ${resume.score} below ${opt.passScore}` });
  }

  return ok('VALID_RESUME', { ...baseDetails, hasCandidateIdentity });
};

/* ────────────────────────────────────────────────────────────────────────── */
/* 4. Full pipeline                                                           */
/* ────────────────────────────────────────────────────────────────────────── */

/** file checks → signature check → extraction → text validation. Returns the text on success/failure for reuse. */
export const validateResume = async (file, options = {}) => {
  const f = validateResumeFile(file);
  if (!f.valid) return { ...f, text: '' };
  const sig = await inspectFileSignature(file);
  if (!sig.valid) return { ...sig, text: '' };
  const text = await extractTextFromFile(file);
  return { ...validateResumeText(text, options), text };
};
