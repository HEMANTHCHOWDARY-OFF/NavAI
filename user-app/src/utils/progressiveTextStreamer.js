/**
 * NavAI Progressive Text Generation Animation Engine
 * 
 * Provides smooth ChatGPT-style incremental text animation:
 * - Progressively streams text into the chat UI word-by-word and token-by-token
 *   at natural reading pacing.
 * - Concurrently coordinates with the voice streaming pipeline so Brian speaks
 *   in parallel while text is actively generating on screen.
 * - Adaptive speed scaling prevents lag while preserving the visual generation effect.
 * - Clean cleanup and instant flush on completion or cancellation.
 */

export const createProgressiveTextStreamer = ({
  onUpdate = () => {},
  onComplete = () => {},
  initialPacingMs = 22,
}) => {
  let targetText = '';
  let displayedIndex = 0;
  let isStreamFinished = false;
  let isCancelled = false;
  let timerId = null;

  const tick = () => {
    if (isCancelled) return;

    if (displayedIndex < targetText.length) {
      // Determine chunk size to reveal:
      // Scan forward by 1 word or punctuation group for natural reading flow
      const remaining = targetText.slice(displayedIndex);
      const remainingLength = remaining.length;

      // Adaptive pacing: if remaining text buffer is large, speed up reveal
      let advanceBy = 1;
      let nextDelay = initialPacingMs;

      if (remainingLength > 80) {
        advanceBy = Math.min(8, Math.ceil(remainingLength / 15));
        nextDelay = 12;
      } else if (remainingLength > 30) {
        advanceBy = Math.min(4, Math.ceil(remainingLength / 10));
        nextDelay = 16;
      } else {
        // Natural word boundary reveal
        const match = remaining.match(/^[^\s]+\s*/);
        if (match && match[0].length <= 8) {
          advanceBy = match[0].length;
        } else {
          advanceBy = Math.min(3, remainingLength);
        }
        nextDelay = initialPacingMs;
      }

      displayedIndex = Math.min(targetText.length, displayedIndex + advanceBy);
      const currentText = targetText.slice(0, displayedIndex);
      onUpdate(currentText);

      timerId = setTimeout(tick, nextDelay);
    } else {
      if (isStreamFinished) {
        onComplete(targetText);
      }
      timerId = null;
    }
  };

  const pushChunk = (chunk) => {
    if (isCancelled || !chunk) return;
    targetText += chunk;

    if (!timerId) {
      tick();
    }
  };

  const markComplete = () => {
    isStreamFinished = true;
    if (displayedIndex >= targetText.length) {
      onComplete(targetText);
    }
  };

  const flush = () => {
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
    displayedIndex = targetText.length;
    onUpdate(targetText);
    onComplete(targetText);
  };

  const cancel = () => {
    isCancelled = true;
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  return {
    pushChunk,
    markComplete,
    flush,
    cancel,
    getCurrentText: () => targetText.slice(0, displayedIndex),
    getTargetText: () => targetText,
    isAnimating: () => displayedIndex < targetText.length,
  };
};

