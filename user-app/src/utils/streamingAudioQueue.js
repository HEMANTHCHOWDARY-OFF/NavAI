/**
 * NavAI Streaming Audio Queue
 * 
 * Manages sentence-level parallel TTS generation and sequential audio playback:
 * 1. Parallel TTS Generation: Sends completed sentences to TTS service concurrently
 *    (up to maxConcurrency limit), without waiting for the complete LLM response.
 * 2. Ordered Sequential Playback: Guarantees playback strictly follows original sentence
 *    order (Sentence 0 -> Sentence 1 -> Sentence 2), even if Sentence 2 finishes generating first.
 * 3. Never plays multiple chunks simultaneously.
 * 4. Begins playback as soon as the first chunk is ready.
 * 5. Handles out-of-order TTS completions, TTS errors, network delays, and instant cancellations.
 * 6. Revokes object URLs and releases resources immediately after chunk playback.
 */

import {
  INTERVIEW_VOICE_PROFILES,
  cleanSpeechText,
  getActiveInterviewVoiceInfo,
  getSharedAudioElement,
  normalizeInterviewVoiceKey,
} from './interviewVoiceSynthesis.js';
import { supabase } from './supabaseClient.js';

export const createStreamingAudioQueue = ({
  responseId,
  voiceType = 'ryan',
  maxConcurrency = 3,
  volume = 1.0,
  isMuted = false,
  interSentenceGapMs = 0, // Back-to-back playback without gaps or overlap
  onPlaybackStart = () => {},
  onSentenceStart = () => {},
  onSentenceProgress = () => {},
  onSentenceEnded = () => {},
  onPlaybackChunkEnded = () => {},
  onPlaybackAllEnded = () => {},
  onTtsError = () => {},
  onAutoplayBlocked = () => {},
  onBuffering = () => {},
  onChunkReady = () => {},
  onUsage = () => {},
}) => {
  let isCancelled = false;
  let allSentencesEnqueued = false;
  let totalSentencesCount = 0;
  let nextPlaybackIndex = 0;
  let isPlaying = false;
  let currentAudio = null;
  let currentSpeechUtterance = null;
  let progressInterval = null;
  let gapTimer = null;

  // Queue of sentence audio items indexed by sequenceIndex
  const queue = [];

  const normalizedVoiceKey = normalizeInterviewVoiceKey(voiceType);
  const profile = INTERVIEW_VOICE_PROFILES[normalizedVoiceKey] || INTERVIEW_VOICE_PROFILES.male;
  const isFemale = normalizedVoiceKey === 'female';
  const neuralVoice =
    profile.neuralVoice ||
    (isFemale ? 'en-US-EmmaNeural' : 'en-GB-RyanNeural');

  const getWordTokens = (text) => {
    const trimmed = (text || '').trim();
    if (!trimmed) return [];
    return trimmed.match(/\S+\s*/g) || [trimmed];
  };

  const getPrefixText = (upToIndex) => {
    const completed = [];
    for (let i = 0; i < upToIndex; i++) {
      if (queue[i] && queue[i].text) {
        completed.push(queue[i].text.trim());
      }
    }
    return completed.join(' ').trim();
  };

  /**
   * Enqueue a new sentence for parallel TTS synthesis.
   */
  const enqueueSentence = ({ sequenceIndex, text, cleanedText, isFinal = false }) => {
    if (isCancelled) return;

    const speechText = cleanedText || cleanSpeechText(text);
    if (!speechText) return;

    totalSentencesCount = Math.max(totalSentencesCount, sequenceIndex + 1);
    if (isFinal) {
      allSentencesEnqueued = true;
    }

    const item = {
      responseId,
      sequenceIndex,
      text,
      cleanedText: speechText,
      status: 'pending', // 'pending' | 'generating' | 'ready' | 'played' | 'failed'
      audioBlob: null,
      audioUrl: null,
      audioElement: null,
      abortController: new AbortController(),
      isFinal,
    };

    queue[sequenceIndex] = item;
    pumpGenerationQueue();
  };

  /**
   * Marks that the LLM has finished streaming and no further sentences will arrive.
   */
  const markStreamComplete = (totalSentences) => {
    if (isCancelled) return;
    allSentencesEnqueued = true;
    if (typeof totalSentences === 'number') {
      totalSentencesCount = totalSentences;
    }
    checkAndPlayNext();
  };

  /**
   * Worker pool to trigger concurrent TTS requests up to `maxConcurrency`.
   */
  const pumpGenerationQueue = () => {
    if (isCancelled) return;

    let activeCount = 0;
    for (let i = 0; i < queue.length; i++) {
      if (queue[i] && queue[i].status === 'generating') {
        activeCount++;
      }
    }

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      if (item && item.status === 'pending' && activeCount < maxConcurrency) {
        activeCount++;
        startGeneratingChunk(item);
      }
    }
  };

  /**
   * Dispatches TTS request for a single sentence chunk (with 1 automatic retry
   * so transient TTS hiccups stay on the exact same neural voice).
   */
  const startGeneratingChunk = async (item) => {
    if (isCancelled || item.status !== 'pending') return;
    item.status = 'generating';

    const maxAttempts = 2;
    let lastErr = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      if (isCancelled) return;

      const attemptController = new AbortController();
      item.abortController = attemptController;
      const timeoutTimer = setTimeout(() => {
        try {
          attemptController.abort();
        } catch {}
      }, 12000);

      try {
        let authHeader = {};
        try {
          const { data } = await supabase.auth.getSession();
          const token = data?.session?.access_token;
          if (token) authHeader = { Authorization: `Bearer ${token}` };
        } catch {}

        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/x-ndjson',
            ...authHeader,
          },
          body: JSON.stringify({
            text: item.cleanedText,
            voice: neuralVoice,
            rate: profile.neuralRate || '+0%',
            pitch: profile.neuralPitch || '+0Hz',
            stream: true,
          }),
          signal: attemptController.signal,
        });

        clearTimeout(timeoutTimer);
        if (isCancelled) return;

        if (!res.ok) {
          throw new Error(`TTS API returned status ${res.status}`);
        }

        const contentType = res.headers.get('content-type') || '';
        let blob = null;
        let wordTimings = [];
        let reportedDurationMs = 0;

        if (contentType.includes('application/x-ndjson') && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder('utf-8');
          let lineBuf = '';
          const binaryChunks = [];

          while (true) {
            const { done, value } = await reader.read();
            if (isCancelled) return;
            if (done) break;
            lineBuf += decoder.decode(value, { stream: true });
            const lines = lineBuf.split('\n');
            lineBuf = lines.pop() || '';
            for (const rawLine of lines) {
              const line = rawLine.trim();
              if (!line) continue;
              try {
                const evt = JSON.parse(line);
                if (evt.type === 'audio' && evt.data) {
                  const binStr = atob(evt.data);
                  const bytes = new Uint8Array(binStr.length);
                  for (let i = 0; i < binStr.length; i++) {
                    bytes[i] = binStr.charCodeAt(i);
                  }
                  binaryChunks.push(bytes);
                } else if (evt.type === 'word') {
                  wordTimings.push({
                    text: evt.text || '',
                    offsetMs: Number(evt.offsetMs) || 0,
                    durationMs: Number(evt.durationMs) || 0,
                  });
                } else if (evt.type === 'done') {
                  reportedDurationMs = Number(evt.durationMs) || 0;
                } else if (evt.type === 'error') {
                  throw new Error(evt.message || 'TTS stream error');
                }
              } catch (parseErr) {
                if (parseErr?.message === 'TTS stream error') throw parseErr;
              }
            }
          }

          if (binaryChunks.length === 0) {
            throw new Error('TTS stream returned empty audio payload');
          }
          blob = new Blob(binaryChunks, { type: 'audio/mpeg' });
        } else {
          blob = await res.blob();
          if (isCancelled) return;
          if (!blob || blob.size === 0) {
            throw new Error('TTS API returned empty audio payload');
          }
        }

        const blobUrl = URL.createObjectURL(blob);

        item.audioBlob = blob;
        item.audioUrl = blobUrl;
        item.audioElement = null;
        item.wordTimings = wordTimings;
        item.reportedDurationMs = reportedDurationMs;
        item.status = 'ready';

        try {
          onUsage({
            requests: 1,
            chars: item.cleanedText.length,
            audioDurationMs: reportedDurationMs,
          });
        } catch {}

        onChunkReady({ sequenceIndex: item.sequenceIndex, responseId });
        pumpGenerationQueue();
        checkAndPlayNext();
        return;
      } catch (err) {
        clearTimeout(timeoutTimer);
        lastErr = err;
        if (isCancelled) return;

        if (attempt < maxAttempts) {
          console.warn(
            `[StreamingAudioQueue] TTS fetch attempt ${attempt} failed for sentence #${item.sequenceIndex}, retrying with same voice (${neuralVoice}):`,
            err.message
          );
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      }
    }

    console.warn(
      `[StreamingAudioQueue] TTS fetch failed for sentence #${item.sequenceIndex} after ${maxAttempts} attempts:`,
      lastErr?.message
    );

    // Fall back to Web Speech API whenever supported by the browser (including mobile/Android
    // where getVoices() may return generic locale voices or populate asynchronously).
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      item.status = 'ready_webspeech';
      pumpGenerationQueue();
      checkAndPlayNext();
    } else {
      item.status = 'failed';
      onTtsError({ sequenceIndex: item.sequenceIndex, error: lastErr });
      pumpGenerationQueue();
      checkAndPlayNext();
    }
  };

  /**
   * Starts high-cadence word progress synchronization in lockstep with the active audio element or duration.
   */
  const startSynchronizedProgress = (item, audioElement) => {
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }

    const rawSentence = (item.text || '').trim();
    const wordTokens = getWordTokens(rawSentence);
    const wordTimings = Array.isArray(item.wordTimings) ? item.wordTimings : [];
    const prefix = getPrefixText(item.sequenceIndex);
    const estimatedDuration =
      item.reportedDurationMs > 0
        ? item.reportedDurationMs / 1000
        : Math.max(0.6, wordTokens.length * 0.32);

    onSentenceStart({
      sequenceIndex: item.sequenceIndex,
      text: rawSentence,
      duration:
        audioElement && isFinite(audioElement.duration) && audioElement.duration > 0
          ? audioElement.duration
          : estimatedDuration,
      responseId,
    });

    const startTime = Date.now();

    const emit = (ratio, currentTimeMs = 0, isFinal = false) => {
      if (isCancelled) return;
      const clampedRatio = Math.min(1.0, Math.max(0, ratio));
      let sentenceVisible = '';

      if (isFinal || clampedRatio >= 0.99 || wordTokens.length <= 1) {
        sentenceVisible = rawSentence;
      } else if (wordTimings.length > 0) {
        // Reveal in step with real word boundary timestamps
        let shownCount = 0;
        for (let i = 0; i < wordTimings.length; i++) {
          if (currentTimeMs >= wordTimings[i].offsetMs) {
            shownCount = i + 1;
          } else {
            break;
          }
        }
        const scaledCount = Math.min(
          wordTokens.length,
          Math.max(1, Math.round((shownCount / wordTimings.length) * wordTokens.length))
        );
        sentenceVisible = wordTokens.slice(0, scaledCount).join('').trimEnd();
      } else {
        // Fallback: pace smoothly by audio duration
        const wordsToShow = Math.min(
          wordTokens.length,
          Math.max(1, Math.ceil(clampedRatio * wordTokens.length))
        );
        sentenceVisible = wordTokens.slice(0, wordsToShow).join('').trimEnd();
      }

      const accumulatedVisibleText = prefix
        ? `${prefix} ${sentenceVisible}`
        : sentenceVisible;

      onSentenceProgress({
        sequenceIndex: item.sequenceIndex,
        sentenceText: rawSentence,
        sentenceVisibleText: sentenceVisible,
        accumulatedVisibleText,
        progress: clampedRatio,
        isGap: false,
        responseId,
      });
    };

    // Emit initial word immediately upon speech playback start
    emit(0.01, 0, false);

    // High frequency 25ms timer for smooth word-by-word reveal in lockstep with audio.currentTime
    progressInterval = setInterval(() => {
      if (isCancelled || !isPlaying) {
        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null;
        }
        return;
      }

      let ratio = 0;
      let currentTimeMs = 0;
      if (audioElement && isFinite(audioElement.duration) && audioElement.duration > 0) {
        const dur = audioElement.duration;
        const cur = audioElement.currentTime || 0;
        currentTimeMs = cur * 1000;
        ratio = cur / dur;
      } else {
        const elapsedSec = (Date.now() - startTime) / 1000;
        currentTimeMs = elapsedSec * 1000;
        ratio = elapsedSec / estimatedDuration;
      }

      emit(ratio, currentTimeMs, false);
    }, 25);
  };

  /**
   * Smooth fallback simulation for headless/offline/unsupported environments
   * or when browser audio autoplay is blocked.
   */
  const playSimulatedSentence = (item) => {
    isPlaying = true;
    const rawSentence = (item.text || '').trim();
    const wordTokens = getWordTokens(rawSentence);
    const prefix = getPrefixText(item.sequenceIndex);
    let wordIdx = 0;
    const msPerWord = 220; // Natural conversational reading pace

    onPlaybackStart({
      sequenceIndex: item.sequenceIndex,
      text: item.text,
      responseId,
    });
    onSentenceStart({
      sequenceIndex: item.sequenceIndex,
      text: rawSentence,
      duration: (wordTokens.length * msPerWord) / 1000,
      responseId,
    });

    if (progressInterval) clearInterval(progressInterval);
    progressInterval = setInterval(() => {
      if (isCancelled) {
        clearInterval(progressInterval);
        progressInterval = null;
        isPlaying = false;
        return;
      }
      wordIdx++;
      const ratio = wordTokens.length > 0 ? Math.min(1.0, wordIdx / wordTokens.length) : 1.0;
      const sentenceVisible = wordTokens.slice(0, wordIdx).join('').trimEnd();
      const accumulatedVisibleText = prefix ? `${prefix} ${sentenceVisible}` : sentenceVisible;

      onSentenceProgress({
        sequenceIndex: item.sequenceIndex,
        sentenceText: rawSentence,
        sentenceVisibleText: sentenceVisible,
        accumulatedVisibleText,
        progress: ratio,
        isGap: false,
        responseId,
      });

      if (wordIdx >= wordTokens.length) {
        clearInterval(progressInterval);
        progressInterval = null;
        isPlaying = false;
        item.status = 'played';

        onSentenceProgress({
          sequenceIndex: item.sequenceIndex,
          sentenceText: rawSentence,
          sentenceVisibleText: rawSentence,
          accumulatedVisibleText: prefix ? `${prefix} ${rawSentence}` : rawSentence,
          progress: 1.0,
          isGap: true,
          responseId,
        });

        onSentenceEnded({
          sequenceIndex: item.sequenceIndex,
          text: rawSentence,
          accumulatedVisibleText: prefix ? `${prefix} ${rawSentence}` : rawSentence,
          responseId,
        });

        onPlaybackChunkEnded({
          sequenceIndex: item.sequenceIndex,
          text: item.text,
          responseId,
        });

        nextPlaybackIndex++;
        if (gapTimer) clearTimeout(gapTimer);
        gapTimer = setTimeout(() => {
          gapTimer = null;
          checkAndPlayNext();
        }, interSentenceGapMs);
      }
    }, msPerWord);
  };

  /**
   * Checks whether the next sequential chunk is ready and begins playback.
   */
  const checkAndPlayNext = () => {
    if (isCancelled || isPlaying) return;

    // Check if we have completed all playback
    if (allSentencesEnqueued && nextPlaybackIndex >= totalSentencesCount) {
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      onPlaybackAllEnded({ responseId, fullText: getPrefixText(totalSentencesCount) });
      return;
    }

    const currentItem = queue[nextPlaybackIndex];

    if (!currentItem) {
      if (allSentencesEnqueued && nextPlaybackIndex >= queue.length) {
        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null;
        }
        onPlaybackAllEnded({ responseId, fullText: getPrefixText(queue.length) });
      }
      return;
    }

    // If chunk failed, smoothly simulate the text reveal so candidate is never blocked
    if (currentItem.status === 'failed') {
      if (currentItem.text) {
        playSimulatedSentence(currentItem);
      } else {
        nextPlaybackIndex++;
        checkAndPlayNext();
      }
      return;
    }

    // If chunk is still pending or generating, we are in buffering state
    if (currentItem.status === 'pending' || currentItem.status === 'generating') {
      onBuffering({ sequenceIndex: nextPlaybackIndex, responseId });
      return;
    }

    // 1. Primary Neural Audio Playback
    if (currentItem.status === 'ready' && currentItem.audioUrl) {
      isPlaying = true;
      const audio = getSharedAudioElement() || new Audio();
      audio.onplay = null;
      audio.onended = null;
      audio.onerror = null;
      audio.muted = false;
      audio.volume = isMuted ? 0 : volume;
      audio.src = currentItem.audioUrl;
      currentAudio = audio;
      currentItem.audioElement = audio;

      audio.onplay = () => {
        if (isCancelled) {
          audio.pause();
          return;
        }
        onPlaybackStart({
          sequenceIndex: currentItem.sequenceIndex,
          text: currentItem.text,
          responseId,
        });
        startSynchronizedProgress(currentItem, audio);
      };

      audio.onended = () => {
        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null;
        }
        const rawSentence = (currentItem.text || '').trim();
        const prefix = getPrefixText(currentItem.sequenceIndex);
        const accumulatedVisibleText = prefix ? `${prefix} ${rawSentence}` : rawSentence;

        onSentenceProgress({
          sequenceIndex: currentItem.sequenceIndex,
          sentenceText: rawSentence,
          sentenceVisibleText: rawSentence,
          accumulatedVisibleText,
          progress: 1.0,
          isGap: true,
          responseId,
        });

        onSentenceEnded({
          sequenceIndex: currentItem.sequenceIndex,
          text: rawSentence,
          accumulatedVisibleText,
          responseId,
        });

        finishCurrentAudio(currentItem);
      };

      audio.onerror = (e) => {
        console.error(`[StreamingAudioQueue] Playback error on chunk #${currentItem.sequenceIndex}:`, e);
        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null;
        }
        if (currentItem.audioUrl) {
          try {
            URL.revokeObjectURL(currentItem.audioUrl);
          } catch {}
          currentItem.audioUrl = null;
        }
        currentItem.audioElement = null;
        currentAudio = null;
        onTtsError({ sequenceIndex: currentItem.sequenceIndex, error: e });
        // Fall back to browser SpeechSynthesis for this chunk so conversation is never blocked
        playWebSpeechChunk(currentItem);
      };

      audio.play().catch((playErr) => {
        console.warn(`[StreamingAudioQueue] Audio.play() blocked or failed on chunk #${currentItem.sequenceIndex}:`, playErr);
        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null;
        }
        if (playErr?.name === 'NotAllowedError') {
          try {
            onAutoplayBlocked({
              sequenceIndex: currentItem.sequenceIndex,
              text: currentItem.text,
              responseId,
              error: playErr,
            });
          } catch {}
        }
        // Fall back gracefully to synchronized text simulation
        playSimulatedSentence(currentItem);
      });

      return;
    }

    // 2. Web Speech Fallback Playback
    if (currentItem.status === 'ready_webspeech') {
      isPlaying = true;
      playWebSpeechChunk(currentItem);
    }
  };

  const finishCurrentAudio = (item) => {
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }
    if (item.audioUrl) {
      try {
        URL.revokeObjectURL(item.audioUrl);
      } catch {}
      item.audioUrl = null;
    }
    item.audioElement = null;
    item.status = 'played';

    if (currentAudio === item.audioElement) {
      currentAudio = null;
    }
    isPlaying = false;

    onPlaybackChunkEnded({
      sequenceIndex: item.sequenceIndex,
      text: item.text,
      responseId,
    });

    nextPlaybackIndex++;

    // Natural inter-sentence pause/gap before next sentence speaks and streams
    if (gapTimer) clearTimeout(gapTimer);
    gapTimer = setTimeout(() => {
      gapTimer = null;
      checkAndPlayNext();
    }, interSentenceGapMs);
  };

  const playWebSpeechChunk = (item) => {
    if (isCancelled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      playSimulatedSentence(item);
      return;
    }

    const voiceInfo = getActiveInterviewVoiceInfo(normalizedVoiceKey);
    const utterance = new SpeechSynthesisUtterance(item.cleanedText);
    currentSpeechUtterance = utterance;
    if (voiceInfo.voice) {
      utterance.voice = voiceInfo.voice;
      utterance.lang = voiceInfo.voice.lang || voiceInfo.locale || profile.locale || 'en-US';
    } else {
      utterance.lang = voiceInfo.locale || profile.locale || 'en-US';
    }
    utterance.pitch =
      voiceInfo.isFallback && normalizedVoiceKey === 'male'
        ? 0.82
        : typeof profile.pitch === 'number'
        ? profile.pitch
        : 1.0;
    utterance.rate = typeof profile.rate === 'number' ? profile.rate : 1.05;
    utterance.volume = isMuted ? 0 : volume;

    utterance.onstart = () => {
      if (isCancelled) {
        window.speechSynthesis.cancel();
        return;
      }
      onPlaybackStart({
        sequenceIndex: item.sequenceIndex,
        text: item.text,
        responseId,
      });
      startSynchronizedProgress(item, null);
    };

    utterance.onboundary = (e) => {
      if (e.name === 'word') {
        // Can further refine word boundary if browser supports charIndex
      }
    };

    utterance.onend = () => {
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      const rawSentence = (item.text || '').trim();
      const prefix = getPrefixText(item.sequenceIndex);
      const accumulatedVisibleText = prefix ? `${prefix} ${rawSentence}` : rawSentence;

      onSentenceProgress({
        sequenceIndex: item.sequenceIndex,
        sentenceText: rawSentence,
        sentenceVisibleText: rawSentence,
        accumulatedVisibleText,
        progress: 1.0,
        isGap: true,
        responseId,
      });

      onSentenceEnded({
        sequenceIndex: item.sequenceIndex,
        text: rawSentence,
        accumulatedVisibleText,
        responseId,
      });

      currentSpeechUtterance = null;
      isPlaying = false;
      item.status = 'played';

      onPlaybackChunkEnded({
        sequenceIndex: item.sequenceIndex,
        text: item.text,
        responseId,
      });

      nextPlaybackIndex++;
      if (gapTimer) clearTimeout(gapTimer);
      gapTimer = setTimeout(() => {
        gapTimer = null;
        checkAndPlayNext();
      }, interSentenceGapMs);
    };

    utterance.onerror = () => {
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      currentSpeechUtterance = null;
      isPlaying = false;
      item.status = 'played';
      nextPlaybackIndex++;
      if (gapTimer) clearTimeout(gapTimer);
      gapTimer = setTimeout(() => {
        gapTimer = null;
        checkAndPlayNext();
      }, interSentenceGapMs);
    };

    window.speechSynthesis.speak(utterance);
  };

  /**
   * Instantly cancel all pending TTS fetches, stop audio playback, and release resources.
   */
  const cancel = () => {
    isCancelled = true;
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }
    if (gapTimer) {
      clearTimeout(gapTimer);
      gapTimer = null;
    }

    // Abort all in-flight fetch controllers
    for (const item of queue) {
      if (item) {
        try {
          item.abortController.abort();
        } catch {}
        if (item.audioUrl) {
          try {
            URL.revokeObjectURL(item.audioUrl);
          } catch {}
          item.audioUrl = null;
        }
        item.audioElement = null;
      }
    }

    // Stop current audio element
    if (currentAudio) {
      try {
        currentAudio.onplay = null;
        currentAudio.onended = null;
        currentAudio.onerror = null;
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio.removeAttribute('src');
      } catch {}
      currentAudio = null;
    }

    // Stop Web Speech utterance if active
    if (currentSpeechUtterance || (typeof window !== 'undefined' && 'speechSynthesis' in window)) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
      currentSpeechUtterance = null;
    }

    isPlaying = false;
  };

  const setMuted = (muted) => {
    isMuted = Boolean(muted);
    if (currentAudio) {
      currentAudio.volume = isMuted ? 0 : volume;
    }
  };

  return {
    enqueueSentence,
    markStreamComplete,
    cancel,
    setMuted,
    getQueue: () => queue,
    getNextPlaybackIndex: () => nextPlaybackIndex,
    isPlaying: () => isPlaying,
  };
};

