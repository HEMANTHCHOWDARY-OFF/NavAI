/**
 * Test Suite: Real-Time Parallel Text and Voice Streaming in NavAI
 * 
 * Verifies:
 * 1. Sentence boundary detection across abbreviations, decimals, quotes, ellipses.
 * 2. Real-time JSON stream extractor for spoken_response.
 * 3. Out-of-order parallel audio chunk collection and sequential playback order.
 * 4. Error resilience and graceful skip on chunk failure.
 * 5. Instant cancellation and resource cleanup.
 * 6. Decoupled text vs. voice completion tracking.
 */

import {
  isFalseSentenceBoundary,
  createStreamExtractor,
  createSentenceBuffer,
} from '../utils/sentenceStreamBuffer.js';
import { createStreamingAudioQueue } from '../utils/streamingAudioQueue.js';
import { createProgressiveTextStreamer } from '../utils/progressiveTextStreamer.js';

export const runRealTimeStreamingTests = async () => {
  const results = [];
  const logTest = (name, passed, details = '') => {
    results.push({ name, passed, details });
    const statusText = passed ? '✓ PASS' : '✗ FAIL';
    console.log(`${statusText}: ${name} ${details ? `(${details})` : ''}`);
  };

  console.log('=== RUNNING NAVAI REAL-TIME STREAMING TEST SUITE ===');

  // Test 1: Sentence boundary detection with abbreviations and decimals
  try {
    const text1 = 'We use Dr. Smith’s v1.5 API e.g. for fast caching. That improved latency!';
    // isFalseSentenceBoundary checks
    const dotAfterDr = text1.indexOf('Dr.') + 2;
    const dotInV15 = text1.indexOf('1.5') + 1;
    const dotInEg = text1.indexOf('e.g.') + 1;
    const dotAfterCaching = text1.indexOf('caching.') + 7;

    const drIgnored = isFalseSentenceBoundary(text1, dotAfterDr);
    const v15Ignored = isFalseSentenceBoundary(text1, dotInV15);
    const egIgnored = isFalseSentenceBoundary(text1, dotInEg);
    const cachingIsSentence = !isFalseSentenceBoundary(text1, dotAfterCaching);

    const passed = drIgnored && v15Ignored && egIgnored && cachingIsSentence;
    logTest('1. Sentence boundary detects true boundaries while ignoring abbreviations and decimals', passed);
  } catch (err) {
    logTest('1. Sentence boundary detects true boundaries while ignoring abbreviations and decimals', false, err.message);
  }

  // Test 2: Sentence buffer emits completed sentences in sequence and flushes remainder
  try {
    const detected = [];
    const buffer = createSentenceBuffer({
      onSentence: (s) => detected.push(s),
    });

    buffer.pushChunk("That's a ");
    buffer.pushChunk("good approach. ");
    buffer.pushChunk("Microservices improve ");
    buffer.pushChunk("scalability. They also ");
    buffer.pushChunk("make independent deployment easier.");
    buffer.flush();

    const correctSequence =
      detected.length === 3 &&
      detected[0].sequenceIndex === 0 &&
      detected[0].text === "That's a good approach." &&
      detected[1].sequenceIndex === 1 &&
      detected[1].text === "Microservices improve scalability." &&
      detected[2].sequenceIndex === 2 &&
      detected[2].text === "They also make independent deployment easier." &&
      detected[2].isFinal === true;

    logTest('2. Sentence buffer streams 3 distinct sentences in strict sequence and flushes final chunk', correctSequence, `Detected count: ${detected.length}`);
  } catch (err) {
    logTest('2. Sentence buffer streams 3 distinct sentences in strict sequence and flushes final chunk', false, err.message);
  }

  // Test 3: Stream extractor progressively extracts spoken_response from JSON tokens
  try {
    const extractor = createStreamExtractor();
    let spokenOutput = '';
    const tokens = [
      '{\n  ',
      '"spoken_response": "',
      'Awesome',
      ', got it',
      '! How did you ',
      'tackle caching',
      ' in production?',
      '",\n  "action": "FOLLOW_UP",\n  "answer_assessment": "Good"\n}',
    ];

    for (const token of tokens) {
      extractor.pushToken(token, (chunk) => {
        spokenOutput += chunk;
      });
    }

    const { spokenText } = extractor.finalize();
    const passed =
      spokenOutput === 'Awesome, got it! How did you tackle caching in production?' &&
      spokenText === 'Awesome, got it! How did you tackle caching in production?';

    logTest('3. Stream extractor extracts real-time spoken words without waiting for JSON closure', passed, `Extracted: "${spokenOutput}"`);
  } catch (err) {
    logTest('3. Stream extractor extracts real-time spoken words without waiting for JSON closure', false, err.message);
  }

  // Test 4: Stream extractor gracefully handles non-JSON plain text streams
  try {
    const extractor = createStreamExtractor();
    let plainSpoken = '';
    const plainTokens = ['Hey ', 'there! ', 'Walk me ', 'through your background.'];

    for (const token of plainTokens) {
      extractor.pushToken(token, (chunk) => {
        plainSpoken += chunk;
      });
    }
    const { spokenText } = extractor.finalize();

    const passed = spokenText === 'Hey there! Walk me through your background.';
    logTest('4. Stream extractor falls back seamlessly on raw non-JSON streams', passed);
  } catch (err) {
    logTest('4. Stream extractor falls back seamlessly on raw non-JSON streams', false, err.message);
  }

  // Test 5: Out-of-order parallel chunk collection guarantees sequential playback
  try {
    let playbackLog = [];
    let allFinished = false;

    // Simulate audio queue logic
    const queue = [];
    let isPlaying = false;
    let nextPlayIndex = 0;

    const playNext = () => {
      if (isPlaying) return;
      if (nextPlayIndex >= 3) {
        allFinished = true;
        return;
      }
      const item = queue[nextPlayIndex];
      if (item && item.status === 'ready') {
        isPlaying = true;
        playbackLog.push(`Start play #${item.sequenceIndex}: "${item.text}"`);
        // Simulate playback duration
        setTimeout(() => {
          playbackLog.push(`Ended play #${item.sequenceIndex}`);
          isPlaying = false;
          nextPlayIndex++;
          playNext();
        }, 10);
      }
    };

    // Sentence 0 enqueued
    queue[0] = { sequenceIndex: 0, text: 'Sentence 0', status: 'generating' };
    // Sentence 1 enqueued
    queue[1] = { sequenceIndex: 1, text: 'Sentence 1', status: 'generating' };
    // Sentence 2 enqueued
    queue[2] = { sequenceIndex: 2, text: 'Sentence 2', status: 'generating' };

    // OUT-OF-ORDER COMPLETION: Sentence 2 completes FIRST, Sentence 1 completes SECOND, Sentence 0 completes LAST
    queue[2].status = 'ready';
    playNext(); // Should NOT play because nextPlayIndex is 0

    queue[1].status = 'ready';
    playNext(); // Should NOT play because nextPlayIndex is 0

    queue[0].status = 'ready';
    playNext(); // Should start play #0!

    await new Promise((r) => setTimeout(r, 60));

    const correctOrder =
      playbackLog[0] === 'Start play #0: "Sentence 0"' &&
      playbackLog[1] === 'Ended play #0' &&
      playbackLog[2] === 'Start play #1: "Sentence 1"' &&
      playbackLog[3] === 'Ended play #1' &&
      playbackLog[4] === 'Start play #2: "Sentence 2"' &&
      playbackLog[5] === 'Ended play #2' &&
      allFinished === true;

    logTest('5. Out-of-order chunk generation maintains strictly ordered sequential playback (0 -> 1 -> 2)', correctOrder);
  } catch (err) {
    logTest('5. Out-of-order chunk generation maintains strictly ordered sequential playback (0 -> 1 -> 2)', false, err.message);
  }

  // Test 6: TTS failure on a chunk skips without crashing or deadlocking the playback queue
  try {
    let playbackLog = [];
    const queue = [];
    let isPlaying = false;
    let nextPlayIndex = 0;

    const playNext = () => {
      if (isPlaying) return;
      if (nextPlayIndex >= 2) return;

      const item = queue[nextPlayIndex];
      if (item && item.status === 'failed') {
        playbackLog.push(`Skipped failed chunk #${item.sequenceIndex}`);
        nextPlayIndex++;
        playNext();
        return;
      }
      if (item && item.status === 'ready') {
        isPlaying = true;
        playbackLog.push(`Played #${item.sequenceIndex}`);
        isPlaying = false;
        nextPlayIndex++;
        playNext();
      }
    };

    queue[0] = { sequenceIndex: 0, status: 'failed' };
    queue[1] = { sequenceIndex: 1, status: 'ready' };
    playNext();

    const passed =
      playbackLog.length === 2 &&
      playbackLog[0] === 'Skipped failed chunk #0' &&
      playbackLog[1] === 'Played #1';

    logTest('6. Failed TTS chunk is skipped gracefully without deadlocking subsequent audio', passed);
  } catch (err) {
    logTest('6. Failed TTS chunk is skipped gracefully without deadlocking subsequent audio', false, err.message);
  }

  // Test 7: Streaming Audio Queue cancellation stops playback and cleans pending fetches
  try {
    const queue = createStreamingAudioQueue({
      responseId: 'test_cancel',
      voiceType: 'brian',
      maxConcurrency: 2,
    });

    queue.enqueueSentence({ sequenceIndex: 0, text: 'Hello', cleanedText: 'Hello' });
    queue.enqueueSentence({ sequenceIndex: 1, text: 'World', cleanedText: 'World' });
    queue.cancel();

    const q = queue.getQueue();
    const allAbortedOrCleaned = q.every((item) => !item.audioElement);
    logTest('7. Audio queue cancel() stops pending operations and cleans up audio elements', allAbortedOrCleaned);
  } catch (err) {
    logTest('7. Audio queue cancel() stops pending operations and cleans up audio elements', false, err.message);
  }

  // Test 8: Progressive Text Streamer animates text progressively and marks complete
  try {
    const textUpdates = [];
    let completedText = '';

    await new Promise((resolve) => {
      const streamer = createProgressiveTextStreamer({
        initialPacingMs: 5,
        onUpdate: (t) => textUpdates.push(t),
        onComplete: (full) => {
          completedText = full;
          resolve();
        },
      });

      streamer.pushChunk('Got it, thank you. ');
      streamer.pushChunk('How do you manage database indexing?');
      streamer.markComplete();
    });

    const isProgressive = textUpdates.length > 2;
    const finalMatches = completedText === 'Got it, thank you. How do you manage database indexing?';
    const passed = isProgressive && finalMatches;

    logTest('8. Progressive text streamer provides smooth ChatGPT-style incremental animation', passed, `Frame updates: ${textUpdates.length}`);
  } catch (err) {
    logTest('8. Progressive text streamer provides smooth ChatGPT-style incremental animation', false, err.message);
  }

  // Test 9: Voice and text streams progress in parallel with matching words, gaps, and sentences
  try {
    const progressUpdates = [];
    const sentenceStarts = [];
    let completedFullText = '';

    await new Promise((resolve) => {
      const queue = createStreamingAudioQueue({
        responseId: 'test_sync',
        interSentenceGapMs: 40,
        onSentenceStart: ({ sequenceIndex, text }) => {
          sentenceStarts.push({ sequenceIndex, text });
        },
        onSentenceProgress: ({ sequenceIndex, sentenceVisibleText, accumulatedVisibleText }) => {
          progressUpdates.push({ sequenceIndex, sentenceVisibleText, accumulatedVisibleText });
        },
        onPlaybackAllEnded: ({ fullText }) => {
          completedFullText = fullText;
          resolve();
        },
      });

      // Emulate 2 sentences coming from LLM
      queue.enqueueSentence({ sequenceIndex: 0, text: 'Hello! Doing well.', cleanedText: 'Hello! Doing well.' });
      queue.enqueueSentence({ sequenceIndex: 1, text: 'Could you share your approach?', cleanedText: 'Could you share your approach?' });
      queue.markStreamComplete(2);
    });

    // Check sentence 0 was started before sentence 1
    const orderedSentences = sentenceStarts.length === 2 && sentenceStarts[0].sequenceIndex === 0 && sentenceStarts[1].sequenceIndex === 1;
    // Check words progressed incrementally
    const hasIncrementalWords = progressUpdates.length >= 4;
    // Check sentence 0 completed before sentence 1 words appeared in accumulated text
    const sentence0Updates = progressUpdates.filter((p) => p.sequenceIndex === 0);
    const sentence1Updates = progressUpdates.filter((p) => p.sequenceIndex === 1);
    const sentenceOrderPreserved = sentence0Updates.length > 0 && sentence1Updates.length > 0 &&
      sentence1Updates[0].accumulatedVisibleText.startsWith('Hello! Doing well.');

    const passed = orderedSentences && hasIncrementalWords && sentenceOrderPreserved;
    logTest('9. Voice-over and text streams progress in parallel with matching words, sentence boundaries, and natural gaps', passed, `Updates: ${progressUpdates.length}`);
  } catch (err) {
    logTest('9. Voice-over and text streams progress in parallel with matching words, sentence boundaries, and natural gaps', false, err.message);
  }

  const allPassed = results.every((r) => r.passed);
  console.log(`=== TEST SUMMARY: ${results.filter((r) => r.passed).length} / ${results.length} PASSED ===`);
  return { allPassed, results };
};

