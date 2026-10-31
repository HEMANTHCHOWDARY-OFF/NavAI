/**
 * NavAI Sentence Stream Buffer & JSON-Aware Stream Extractor
 * 
 * Provides:
 * 1. StreamExtractor: Extracts the real-time spoken text from either structured JSON
 *    (`{"spoken_response": "..."}`) or plain conversational text with zero latency.
 * 2. SentenceBoundaryDetector: Detects complete sentences along punctuation (. ? ! \n\n)
 *    while safely guarding against abbreviations (e.g., Dr., vs., e.g.), decimal numbers (1.5),
 *    ellipses, and quotes.
 * 3. Sentence Buffer: Accumulates incoming token chunks, emits completed sentences to the
 *    voice streaming pipeline in strict sequential order, and flushes any trailing text on completion.
 */

import { cleanSpeechText } from './interviewVoiceSynthesis.js';

// Common abbreviations in English and tech discourse that should NOT trigger a sentence split
const COMMON_ABBREVIATIONS = new Set([
  'mr',
  'mrs',
  'ms',
  'dr',
  'prof',
  'sr',
  'jr',
  'vs',
  'eg',
  'e.g',
  'ie',
  'i.e',
  'etc',
  'inc',
  'ltd',
  'co',
  'corp',
  'dept',
  'approx',
  'est',
  'fig',
  'no',
  'al',
  'st',
  'gen',
  'ai',
  'api',
]);

/**
 * Checks whether a period (.) at index `dotIndex` in `text` is an abbreviation or decimal rather than a sentence boundary.
 */
export const isFalseSentenceBoundary = (text, dotIndex) => {
  if (dotIndex < 0 || dotIndex >= text.length) return true;

  // 1. Decimal number check: digit before and digit after (e.g. "3.14", "v2.0")
  const prevChar = text[dotIndex - 1] || '';
  const nextChar = text[dotIndex + 1] || '';
  if (/\d/.test(prevChar) && /\d/.test(nextChar)) {
    return true;
  }

  // 2. Ellipsis check: dot followed or preceded by dot ("..." or "..")
  if (prevChar === '.' || nextChar === '.') {
    return true;
  }

  // 3. Extract preceding word to test against abbreviations
  let start = dotIndex - 1;
  while (start >= 0 && /[a-zA-Z]/.test(text[start])) {
    start--;
  }
  const word = text.slice(start + 1, dotIndex).toLowerCase();

  if (COMMON_ABBREVIATIONS.has(word)) {
    return true;
  }

  // 4. Single-letter initial check (e.g. "John D. Rockefeller")
  if (word.length === 1 && (start < 0 || /\s/.test(text[start]))) {
    return true;
  }

  return false;
};

/**
 * Creates an intelligent streaming extractor.
 * Can parse structured JSON responses as they stream from Groq/OpenAI:
 * Extracts `spoken_response` tokens without waiting for the closing JSON brackets,
 * while safely falling back to plain text if JSON mode is not present.
 */
export const createStreamExtractor = () => {
  let rawAccumulated = '';
  let mode = 'detecting'; // 'detecting' | 'json_spoken' | 'json_after' | 'plain_text'
  let spokenAccumulated = '';
  let isEscaping = false;

  const pushToken = (token, onSpokenToken) => {
    if (!token) return;
    rawAccumulated += token;

    if (mode === 'detecting') {
      let trimmedStart = rawAccumulated.trimStart();
      if (trimmedStart.startsWith('```json')) {
        trimmedStart = trimmedStart.slice(7).trimStart();
      } else if (trimmedStart.startsWith('```')) {
        trimmedStart = trimmedStart.slice(3).trimStart();
      }

      // If it doesn't start with '{' after sufficient characters, it's plain text conversational output
      if (trimmedStart.length > 0 && !trimmedStart.startsWith('{') && !'```json'.startsWith(trimmedStart)) {
        mode = 'plain_text';
        spokenAccumulated = rawAccumulated;
        if (onSpokenToken) onSpokenToken(rawAccumulated);
        return;
      }

      // Check if "interviewer_response" or "spoken_response" key has appeared
      const markerRegex = /"(?:interviewer_response|spoken_response)"\s*:\s*"/;
      const match = rawAccumulated.match(markerRegex);
      if (match) {
        mode = 'json_spoken';
        const valueStartIndex = match.index + match[0].length;
        const remainder = rawAccumulated.slice(valueStartIndex);
        processJsonSpokenChunk(remainder, onSpokenToken);
        return;
      }

      // If we've accumulated over 2000 chars and no JSON bracket or spoken response key, treat as plain text
      if (rawAccumulated.length > 2000 && !rawAccumulated.includes('"spoken_response"') && !rawAccumulated.includes('"interviewer_response"')) {
        mode = 'plain_text';
        spokenAccumulated = rawAccumulated;
        if (onSpokenToken) onSpokenToken(rawAccumulated);
        return;
      }

      return;
    }

    if (mode === 'plain_text') {
      spokenAccumulated += token;
      if (onSpokenToken) onSpokenToken(token);
      return;
    }

    if (mode === 'json_spoken') {
      processJsonSpokenChunk(token, onSpokenToken);
      return;
    }

    // In 'json_after' mode, tokens are part of remaining metadata, not spoken text
  };

  const processJsonSpokenChunk = (chunk, onSpokenToken) => {
    let unescapedChunk = '';

    for (let i = 0; i < chunk.length; i++) {
      const char = chunk[i];

      if (isEscaping) {
        if (char === 'n') unescapedChunk += '\n';
        else if (char === 'r') unescapedChunk += '\r';
        else if (char === 't') unescapedChunk += '\t';
        else if (char === '"') unescapedChunk += '"';
        else if (char === '\\') unescapedChunk += '\\';
        else unescapedChunk += char;
        isEscaping = false;
        continue;
      }

      if (char === '\\') {
        isEscaping = true;
        continue;
      }

      if (char === '"') {
        // Closing quote for spoken_response reached!
        mode = 'json_after';
        break;
      }

      unescapedChunk += char;
    }

    if (unescapedChunk) {
      spokenAccumulated += unescapedChunk;
      if (onSpokenToken) onSpokenToken(unescapedChunk);
    }
  };

  const finalize = () => {
    // If stream ended while still in detecting mode, fallback to extracting interviewer_response or raw text
    if (mode === 'detecting' && rawAccumulated.trim()) {
      const match = rawAccumulated.match(/"(?:interviewer_response|spoken_response)"\s*:\s*"((?:[^"\\]|\\.)*)"/);
      if (match && match[1]) {
        try {
          spokenAccumulated = JSON.parse(`"${match[1]}"`);
        } catch {
          spokenAccumulated = match[1].replace(/\\"/g, '"').replace(/\\n/g, '\n');
        }
      } else {
        mode = 'plain_text';
        spokenAccumulated = rawAccumulated.trim();
      }
    }
    return {
      rawAccumulated,
      spokenText: spokenAccumulated.trim(),
    };
  };

  return {
    pushToken,
    finalize,
    getSpokenText: () => spokenAccumulated,
    getRawText: () => rawAccumulated,
  };
};

/**
 * Creates an incremental sentence buffer.
 * Consumes progressive text tokens, identifies completed sentences,
 * and emits them with sequential index numbers for parallel TTS processing.
 */
export const createSentenceBuffer = ({ onSentence }) => {
  let buffer = '';
  let sentenceIndex = 0;
  const emittedSentences = [];

  /**
   * Scans `buffer` for the earliest complete sentence boundary.
   * Returns index after the boundary + trailing whitespace/quotes, or -1 if no complete boundary.
   */
  const findSentenceBoundary = (text) => {
    // Find punctuation: . ? ! or double newline
    const len = text.length;
    for (let i = 0; i < len; i++) {
      const char = text[i];

      // Double newline counts as a conversational sentence boundary
      if (char === '\n' && text[i + 1] === '\n') {
        return i + 2;
      }

      if (char === '.' || char === '?' || char === '!') {
        if (char === '.' && isFalseSentenceBoundary(text, i)) {
          continue;
        }

        // Check if closed by quote or bracket
        let boundaryEnd = i + 1;
        while (
          boundaryEnd < len &&
          (text[boundaryEnd] === '"' ||
            text[boundaryEnd] === "'" ||
            text[boundaryEnd] === '”' ||
            text[boundaryEnd] === ')' ||
            text[boundaryEnd] === ']')
        ) {
          boundaryEnd++;
        }

        // We require whitespace or end of string following the boundary to confirm it's complete
        if (boundaryEnd < len) {
          if (/\s/.test(text[boundaryEnd])) {
            // Include consecutive trailing whitespace in split so remainder starts clean
            while (boundaryEnd < len && /\s/.test(text[boundaryEnd])) {
              boundaryEnd++;
            }
            return boundaryEnd;
          }
        }
      }
    }

    return -1;
  };

  const pushChunk = (chunk) => {
    if (!chunk) return;
    buffer += chunk;

    while (true) {
      const boundaryIndex = findSentenceBoundary(buffer);
      if (boundaryIndex === -1) {
        break;
      }

      const rawSentence = buffer.slice(0, boundaryIndex).trim();
      buffer = buffer.slice(boundaryIndex);

      if (rawSentence.length > 0) {
        const cleaned = cleanSpeechText(rawSentence);
        const item = {
          sequenceIndex: sentenceIndex++,
          text: rawSentence,
          cleanedText: cleaned,
          isFinal: false,
        };
        emittedSentences.push(item);
        if (onSentence) {
          onSentence(item);
        }
      }
    }
  };

  /**
   * Flushes any remaining text when LLM generation completes.
   */
  const flush = () => {
    const remaining = buffer.trim();
    buffer = '';

    if (remaining.length > 0) {
      const cleaned = cleanSpeechText(remaining);
      const item = {
        sequenceIndex: sentenceIndex++,
        text: remaining,
        cleanedText: cleaned,
        isFinal: true,
      };
      emittedSentences.push(item);
      if (onSentence) {
        onSentence(item);
      }
    }

    return emittedSentences;
  };

  return {
    pushChunk,
    flush,
    getEmittedSentences: () => emittedSentences,
    getCurrentBuffer: () => buffer,
  };
};

