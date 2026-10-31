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

import { INTERVIEW_VOICE_PROFILES, cleanSpeechText } from './interviewVoiceSynthesis.js';

export const createStreamingAudioQueue = ({
  responseId,
  voiceType = 'brian',
  maxConcurrency = 3,
  volume = 1.0,
  isMuted = false,
  interSentenceGapMs = 280, // Natural conversational gap/breath between sentences
  onPlaybackStart = () => {},
  onSentenceStart = () => {},
  onSentenceProgress = () => {},
  onSentenceEnded = () => {},
  onPlaybackChunkEnded = () => {},
  onPlaybackAllEnded = () => {},
  onTtsError = () => {},
  onBuffering = () => {},
  onChunkReady = () => {},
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

  const profile = INTERVIEW_VOICE_PROFILES[voiceType] || INTERVIEW_VOICE_PROFILES.male;
  const isFemale =
    voiceType === 'female' || voiceType === 'uk' || voiceType === 'emma' || voiceType === 'olivia';
  const neuralVoice =
    profile.neuralVoice ||
    (isFemale ? 'en-US-EmmaMultilingualNeural' : 'en-US-BrianMultilingualNeural');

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
   * Dispatches TTS request for a single sentence chunk.
   */
  const startGeneratingChunk = async (item) => {
    if (isCancelled || item.status !== 'pending') return;
    item.status = 'generating';

    const timeoutTimer = setTimeout(() => {
      try {
        item.abortController.abort();
      } catch {}
    }, 12000);

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: item.cleanedText,
          voice: neuralVoice,
          rate: profile.neuralRate || '+0%',
          pitch: profile.neuralPitch || '+0Hz',
        }),
        signal: item.abortController.signal,
      });

      clearTimeout(timeoutTimer);
      if (isCancelled) return;

      if (!res.ok) {
        throw new Error(`TTS API returned status ${res.status}`);
      }

      const blob = await res.blob();
      if (isCancelled) return;

      const blobUrl = URL.createObjectURL(blob);
      const audio = new Audio(blobUrl);
      audio.preload = 'auto';

      item.audioBlob = blob;
      item.audioUrl = blobUrl;
      item.audioElement = audio;
      item.status = 'ready';

      onChunkReady({ sequenceIndex: item.sequenceIndex, responseId });
      pumpGenerationQueue();
      checkAndPlayNext();
    } catch (err) {
      clearTimeout(timeoutTimer);
      if (isCancelled) return;

      console.warn(`[StreamingAudioQueue] TTS fetch failed for sentence #${item.sequenceIndex}:`, err.message);

      // Attempt fallback to Web Speech synthesis for this single sentence if browser supports it
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        item.status = 'ready_webspeech';
        pumpGenerationQueue();
        checkAndPlayNext();
      } else {
        item.status = 'failed';
        onTtsError({ sequenceIndex: item.sequenceIndex, error: err });
        pumpGenerationQueue();
        checkAndPlayNext();
      }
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
    const prefix = getPrefixText(item.sequenceIndex);
    const estimatedDuration = Math.max(0.6, wordTokens.length * 0.32);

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

    const emit = (ratio, isFinal = false) => {
      if (isCancelled) return;
      const clampedRatio = Math.min(1.0, Math.max(0, ratio));
      let sentenceVisible = '';

      if (isFinal || clampedRatio >= 0.98 || wordTokens.length <= 1) {
        sentenceVisible = rawSentence;
      } else {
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
    emit(0.01, false);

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
      if (audioElement && isFinite(audioElement.duration) && audioElement.duration > 0) {
        const dur = audioElement.duration;
        const cur = audioElement.currentTime || 0;
        ratio = cur / dur;
      } else {
        const elapsedSec = (Date.now() - startTime) / 1000;
        ratio = elapsedSec / estimatedDuration;
      }

      emit(ratio, false);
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
    if (currentItem.status === 'ready' && currentItem.audioElement) {
      isPlaying = true;
      const audio = currentItem.audioElement;
      currentAudio = audio;
      audio.volume = isMuted ? 0 : volume;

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
        console.warn(`[StreamingAudioQueue] Playback error on chunk #${currentItem.sequenceIndex}:`, e);
        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null;
        }
        finishCurrentAudio(currentItem);
      };

      audio.play().catch((playErr) => {
        console.warn(`[StreamingAudioQueue] Audio.play() blocked or failed on chunk #${currentItem.sequenceIndex}:`, playErr);
        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null;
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

    const utterance = new SpeechSynthesisUtterance(item.cleanedText);
    currentSpeechUtterance = utterance;
    utterance.volume = isMuted ? 0 : volume;
    utterance.lang = profile.locale || 'en-US';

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
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio.src = '';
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

