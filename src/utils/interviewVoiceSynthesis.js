/**
 * NavAI Voice Synthesis Engine
 * Provides authentic regional interviewer voice calibration:
 * 1. English (India) — en-IN-PrabhatNeural (Microsoft Neural Indian Male Voice),
 *    authentic Indian accent, natural Bengaluru/Hyderabad tech lead vernacular.
 * 2. English (UK)    — en-GB-SoniaNeural (Microsoft Neural UK Female Voice),
 *    refined British cadence & professional phrasing.
 *
 * Dual-Engine Architecture:
 * - Primary: High-fidelity Neural TTS via local server endpoint (/api/tts)
 * - Fallback: Calibrated browser Web Speech API with strict gender guards
 */

export const INTERVIEW_VOICE_PROFILES = {
  india: {
    id: 'india',
    locale: 'en-IN',
    name: 'English (India)',
    country: 'India',
    flag: '🇮🇳',
    accent: 'Indian English',
    gender: 'male',
    interviewerName: 'Arjun',
    personaTitle: 'Young Tech Interviewer (25yo Indian Engineer)',
    toneDescription: 'Youthful, energetic Indian English male voice (~25yo tech engineer) with modern Indian tech slang',
    neuralVoice: 'en-IN-PrabhatNeural',
    neuralPitch: '+5Hz',
    neuralRate: '+7%',
    sampleUtterance:
      "Hey there! Great connecting with you today. Super excited to chat. Straight off the bat, let's kick things off by exploring your background and the core tech stack you've been hands-on with. Take your time, walk me through what you've built, and feel free to deep dive. Shall we get rolling?",
    langPrefixes: ['en-in', 'en_in'],
    // Prioritized male Indian voice identifiers across Windows, Edge, Chrome, macOS, Android
    preferredMaleKeywords: [
      'prabhat',     // Microsoft Prabhat Neural (en-IN male)
      'ravi',        // Microsoft Ravi (Windows/Edge en-IN male)
      'madhav',
      'mohan',
      'arjun',
      'en-in-male',
      'en_in_male',
    ],
    // Regional keywords for fallback
    regionalFallbackKeywords: [
      'india',
      'indian',
      'hindi',
      'prabhat',
      'ravi',
    ],
    pitch: 1.05, // Youthful, energetic 25yo pitch for Web Speech
    rate: 1.05,  // Fast, modern tech interview pace
  },
  uk: {
    id: 'uk',
    locale: 'en-GB',
    name: 'English (UK)',
    country: 'United Kingdom',
    flag: '🇬🇧',
    accent: 'British English',
    gender: 'female',
    interviewerName: 'Charlotte',
    personaTitle: 'Engineering Director (UK Tech Panel)',
    toneDescription: 'Refined, polite British cadence with composed professional phrasing',
    neuralVoice: 'en-GB-SoniaNeural',
    sampleUtterance:
      "Hello, welcome to your interview. I'm pleased you could join me today. We'll explore your background, skills, and approach to problem-solving. Take your time with your responses. Shall we begin?",
    langPrefixes: ['en-gb', 'en_gb'],
    preferredFemaleKeywords: [
      'sonia',      // Microsoft Sonia Natural (Edge en-GB female)
      'libby',      // Microsoft Libby Natural (Edge en-GB female)
      'hazel',      // Microsoft Hazel (Windows en-GB female)
      'susan',      // Microsoft Susan (en-GB female)
      'maisie',     // Microsoft Maisie (en-GB female)
      'serena',     // Serena (UK female)
      'amy',        // Amy (UK female)
      'catherine',
      'victoria',
      'fiona',
    ],
    regionalFallbackKeywords: [
      'uk',
      'united kingdom',
      'great britain',
      'british',
      'england',
    ],
    pitch: 1.04,
    rate: 0.98,
  },
};

const MALE_VOICE_NAMES = [
  'prabhat',
  'ravi',
  'madhav',
  'mohan',
  'david',
  'mark',
  'george',
  'richard',
  'james',
  'guy',
  'ryan',
  'christopher',
  'eric',
  'stefan',
  'paul',
  'brian',
  'daniel',
  'oliver',
  'alex',
  'fred',
  'junior',
  'ralph',
  'albert',
  'tom',
  'lee',
  'male',
];

const FEMALE_VOICE_NAMES = [
  'hazel',
  'susan',
  'libby',
  'sonia',
  'maisie',
  'serena',
  'amy',
  'catherine',
  'victoria',
  'fiona',
  'zira',
  'jenny',
  'aria',
  'samantha',
  'karen',
  'veena',
  'neerja',
  'heera',
  'ava',
  'allison',
  'stephanie',
  'claire',
  'emma',
  'natasha',
  'katrina',
  'helena',
  'linda',
  'female',
  'google हिन्दी',
  'google hindi',
  'हिन्दी',
  'hindi',
  'kalpana',
  'priya',
  'swara',
  'lekha',
];

// Active audio element & URL for neural audio playback
let activeAudioElement = null;
let activeAudioUrl = null;

// Active utterance registry to prevent V8 garbage-collection during active speech
const activeUtterances = new Set();
if (typeof window !== 'undefined') {
  window._navaiActiveUtterances = activeUtterances;
}

let activeSpeechSessionId = 0;
let heartbeatInterval = null;

const startHeartbeat = () => {
  stopHeartbeat();
  heartbeatInterval = setInterval(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }
  }, 6000);
};

const stopHeartbeat = () => {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
};

/**
 * Preloads voices into the browser cache early.
 */
export const preloadInterviewVoices = () => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {}
  }
};

/**
 * Strips internal evaluation markers, markdown syntax, and metadata so speech synthesis sounds human.
 */
export const cleanSpeechText = (rawText) => {
  if (!rawText) return '';
  return rawText
    .replace(/\{[\s\S]*?\}/g, '')
    .replace(/\b(evaluationCriteria|expectedAnswerElements|requiresInput|topicOrSkill)\b:[^\n]*/gi, '')
    .replace(/[*#_~`>]/g, '')
    .replace(/\[.*?\]\(.*?\)/g, '')
    .replace(/^\s*[-•*]\s+/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/\(.*?\)/g, (match) => {
      return match.length > 50 ? '' : match;
    })
    // Add natural micro-pauses at Indian conversational connectors if missing punctuation
    .replace(/\b(To kick things off|Basically|Fair enough|Got it|Makes sense|Straight off the bat|In a nutshell|Moving ahead|Super)\b(?!\s*[,:])/gi, '$1,')
    // Smooth out common tech acronyms for natural phonetic pronunciation
    .replace(/\bAPI\b/g, 'A P I')
    .replace(/\bAPIs\b/g, 'A P Is')
    .replace(/\bSQL\b/g, 'S Q L')
    .replace(/\bCI\/CD\b/gi, 'C I C D')
    .replace(/\bUI\/UX\b/gi, 'U I U X')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Splits text into natural sentence-level chunks (~140-180 chars max) along punctuation.
 */
export const splitTextIntoChunks = (text, maxLength = 160) => {
  if (!text) return [];

  const rawSentences = text
    .replace(/([.?!])\s+/g, '$1|')
    .replace(/(\n+)/g, '|')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks = [];
  let buffer = '';

  for (const sentence of rawSentences) {
    if (!buffer) {
      buffer = sentence;
    } else if (buffer.length + sentence.length + 1 <= maxLength) {
      buffer += ' ' + sentence;
    } else {
      chunks.push(buffer);
      buffer = sentence;
    }
  }

  if (buffer) {
    chunks.push(buffer);
  }

  const refined = [];
  for (const chunk of chunks) {
    if (chunk.length <= 220) {
      refined.push(chunk);
    } else {
      const parts = chunk.match(/[^,;:\u2014]+[,;:\u2014]?/g) || [chunk];
      let subBuffer = '';
      for (const p of parts) {
        const item = p.trim();
        if (!subBuffer) {
          subBuffer = item;
        } else if (subBuffer.length + item.length + 1 <= maxLength) {
          subBuffer += ' ' + item;
        } else {
          refined.push(subBuffer);
          subBuffer = item;
        }
      }
      if (subBuffer) refined.push(subBuffer);
    }
  }

  return refined.length > 0 ? refined : [text];
};

/**
 * Inspect active voice configuration.
 * Returns display metadata and verified voice options.
 *
 * @param {'india' | 'uk'} voiceType
 */
export const getActiveInterviewVoiceInfo = (voiceType = 'india') => {
  const profile = INTERVIEW_VOICE_PROFILES[voiceType] || INTERVIEW_VOICE_PROFILES.india;

  const isMaleMatch = (voice) => {
    const combined = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
    const isExplicitMale = MALE_VOICE_NAMES.some((m) => combined.includes(m));
    const isExplicitFemale = FEMALE_VOICE_NAMES.some((f) => combined.includes(f));
    return isExplicitMale && !isExplicitFemale;
  };

  const isFemaleMatch = (voice) => {
    const combined = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
    const isExplicitFemale = FEMALE_VOICE_NAMES.some((f) => combined.includes(f));
    const isExplicitMale = MALE_VOICE_NAMES.some((m) => combined.includes(m));
    return isExplicitFemale && !isExplicitMale;
  };

  const matchesLang = (voice, prefixes) => {
    const lang = (voice.lang || '').toLowerCase().replace(/_/g, '-');
    return prefixes.some((p) => lang.startsWith(p) || lang.includes(p));
  };

  let localVoice = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const voices = window.speechSynthesis.getVoices() || [];
    if (voiceType === 'india') {
      localVoice =
        voices.find((v) => {
          const combined = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
          const hasMaleName = profile.preferredMaleKeywords.some((k) => combined.includes(k));
          const matchesIndianLang = matchesLang(v, profile.langPrefixes);
          return ((matchesIndianLang && isMaleMatch(v)) || hasMaleName) && !isFemaleMatch(v);
        }) ||
        voices.find((v) => matchesLang(v, ['en']) && isMaleMatch(v) && !isFemaleMatch(v)) ||
        null;
    } else {
      localVoice =
        voices.find((v) => {
          const combined = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
          const hasFemaleName = profile.preferredFemaleKeywords.some((k) => combined.includes(k));
          return (matchesLang(v, profile.langPrefixes) && isFemaleMatch(v)) || hasFemaleName;
        }) ||
        voices.find((v) => matchesLang(v, ['en']) && isFemaleMatch(v)) ||
        null;
    }
  }

  return {
    voice: localVoice,
    isFallback: false,
    fallbackReason: null,
    displayName:
      voiceType === 'india'
        ? '🇮🇳 Arjun (Young Indian Engineer • 25yo Male Voice)'
        : '🇬🇧 Charlotte (UK Engineering Director • Female Neural Voice)',
    gender: profile.gender,
    locale: profile.locale,
    neuralVoice: profile.neuralVoice,
  };
};

/**
 * Fallback Web Speech chunked synthesis if server neural audio is unavailable.
 */
const speakWithWebSpeech = (cleanedText, { voiceType, currentSession, onStart, onEnd, onError, pitch, rate, volume }) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onError) onError(new Error('Speech synthesis unsupported'));
    if (onEnd) onEnd();
    return;
  }

  const profile = INTERVIEW_VOICE_PROFILES[voiceType] || INTERVIEW_VOICE_PROFILES.india;
  const voiceInfo = getActiveInterviewVoiceInfo(voiceType);
  const chunks = splitTextIntoChunks(cleanedText);

  let currentChunkIndex = 0;
  let hasTriggeredStart = false;

  const cleanupSession = () => {
    stopHeartbeat();
    activeUtterances.clear();
  };

  const speakNextChunk = () => {
    if (currentSession !== activeSpeechSessionId) return;

    if (currentChunkIndex >= chunks.length) {
      cleanupSession();
      if (onEnd) onEnd();
      return;
    }

    const chunkText = chunks[currentChunkIndex];
    const utterance = new SpeechSynthesisUtterance(chunkText);
    activeUtterances.add(utterance);

    if (voiceInfo.voice) {
      utterance.voice = voiceInfo.voice;
      utterance.lang = voiceInfo.locale || voiceInfo.voice.lang || profile.locale;
    } else {
      utterance.lang = profile.locale;
    }

    // Youthful, energetic pitch & rate for young Indian tech interviewer
    utterance.pitch =
      typeof pitch === 'number'
        ? pitch
        : voiceType === 'india'
        ? 1.05
        : profile.pitch;
    utterance.rate =
      typeof rate === 'number'
        ? rate
        : voiceType === 'india'
        ? 1.05
        : profile.rate;
    utterance.volume = volume;

    utterance.onstart = () => {
      if (currentSession !== activeSpeechSessionId) return;
      if (!hasTriggeredStart) {
        hasTriggeredStart = true;
        startHeartbeat();
        if (onStart) onStart();
      }
    };

    utterance.onend = () => {
      activeUtterances.delete(utterance);
      if (currentSession !== activeSpeechSessionId) return;
      currentChunkIndex++;
      setTimeout(speakNextChunk, 40);
    };

    utterance.onerror = (event) => {
      activeUtterances.delete(utterance);
      if (currentSession !== activeSpeechSessionId) return;
      if (event.error === 'canceled' || event.error === 'interrupted') return;

      currentChunkIndex++;
      if (currentChunkIndex < chunks.length) {
        setTimeout(speakNextChunk, 40);
      } else {
        cleanupSession();
        if (onError) onError(event);
        if (onEnd) onEnd();
      }
    };

    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      cleanupSession();
      if (onError) onError(err);
      if (onEnd) onEnd();
    }
  };

  setTimeout(speakNextChunk, 35);
};

/**
 * Synthesizes speech using the verified interviewer voice for the session.
 * Features:
 * - High-definition Neural TTS via local server API (/api/tts):
 *   * en-IN-PrabhatNeural: 100% authentic male Indian accent, intonation & slang
 *   * en-GB-SoniaNeural: authentic British female accent
 * - Dual-layer fallback to Web Speech API with strict gender guards
 * - Utterance pinning to eliminate V8 garbage collection drops
 * - Active heartbeat keepalive
 * - Instant cancellation via stopInterviewSpeech()
 */
export const speakInterviewUtterance = (text, options = {}) => {
  const {
    voiceType = 'india',
    onStart,
    onEnd,
    onError,
    pitch,
    rate,
    volume = 1.0,
  } = options;

  // Advance session ID to immediately discard any previous audio or chunk queue
  activeSpeechSessionId++;
  const currentSession = activeSpeechSessionId;

  // Stop previous playback immediately
  stopHeartbeat();
  activeUtterances.clear();

  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
      activeAudioElement.src = '';
    } catch {}
    activeAudioElement = null;
  }

  if (activeAudioUrl) {
    try {
      URL.revokeObjectURL(activeAudioUrl);
    } catch {}
    activeAudioUrl = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {}
  }

  const cleanedText = cleanSpeechText(text);
  if (!cleanedText) {
    if (onEnd) onEnd();
    return null;
  }

  const profile = INTERVIEW_VOICE_PROFILES[voiceType] || INTERVIEW_VOICE_PROFILES.india;
  const neuralVoice = profile.neuralVoice || (voiceType === 'india' ? 'en-IN-PrabhatNeural' : 'en-GB-SoniaNeural');

  const controller = {
    sessionId: currentSession,
    cancel: stopInterviewSpeech,
  };

  const runFallback = () => {
    if (currentSession !== activeSpeechSessionId) return;
    speakWithWebSpeech(cleanedText, {
      voiceType,
      currentSession,
      onStart,
      onEnd,
      onError,
      pitch,
      rate,
      volume,
    });
  };

  // 1. PRIMARY: High-Definition Neural TTS via local server (/api/tts)
  if (typeof window !== 'undefined' && typeof fetch === 'function') {
    const abortController = new AbortController();
    const timeoutTimer = setTimeout(() => abortController.abort(), 9000);

    fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: cleanedText,
        voice: neuralVoice,
        rate: profile.neuralRate || (voiceType === 'india' ? '+7%' : '+0%'),
        pitch: profile.neuralPitch || (voiceType === 'india' ? '+5Hz' : '+0Hz'),
      }),
      signal: abortController.signal,
    })
      .then(async (res) => {
        clearTimeout(timeoutTimer);
        if (currentSession !== activeSpeechSessionId) return;

        if (!res.ok) {
          throw new Error(`TTS API returned ${res.status}`);
        }

        const blob = await res.blob();
        if (currentSession !== activeSpeechSessionId) return;

        const blobUrl = URL.createObjectURL(blob);
        const audio = new Audio(blobUrl);
        audio.volume = volume;
        activeAudioElement = audio;
        activeAudioUrl = blobUrl;

        let hasFiredStart = false;
        audio.onplay = () => {
          if (currentSession !== activeSpeechSessionId) {
            audio.pause();
            return;
          }
          if (!hasFiredStart) {
            hasFiredStart = true;
            if (onStart) onStart();
          }
        };

        audio.onended = () => {
          if (activeAudioUrl === blobUrl) {
            URL.revokeObjectURL(blobUrl);
            activeAudioUrl = null;
          }
          if (activeAudioElement === audio) {
            activeAudioElement = null;
          }
          if (currentSession === activeSpeechSessionId && onEnd) {
            onEnd();
          }
        };

        audio.onerror = (e) => {
          console.warn('[NavAI Voice] Neural audio playback failed, falling back to Web Speech:', e);
          if (activeAudioUrl === blobUrl) {
            URL.revokeObjectURL(blobUrl);
            activeAudioUrl = null;
          }
          if (activeAudioElement === audio) {
            activeAudioElement = null;
          }
          runFallback();
        };

        try {
          await audio.play();
        } catch (playErr) {
          console.warn('[NavAI Voice] Audio playback blocked or failed, falling back to Web Speech:', playErr);
          runFallback();
        }
      })
      .catch((fetchErr) => {
        clearTimeout(timeoutTimer);
        if (currentSession !== activeSpeechSessionId) return;
        console.warn('[NavAI Voice] Neural TTS API fetch error, switching to Web Speech fallback:', fetchErr.message);
        runFallback();
      });

    return controller;
  }

  // 2. Direct fallback
  runFallback();
  return controller;
};

/**
 * Halts all active and pending speech synthesis cleanly.
 */
export const stopInterviewSpeech = () => {
  activeSpeechSessionId++;
  stopHeartbeat();
  activeUtterances.clear();

  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
      activeAudioElement.src = '';
    } catch {}
    activeAudioElement = null;
  }

  if (activeAudioUrl) {
    try {
      URL.revokeObjectURL(activeAudioUrl);
    } catch {}
    activeAudioUrl = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch (err) {
      console.warn('[NavAI Voice] cancel failed:', err);
    }
  }
};

// Aliases for backwards compatibility
export const VOICE_PROFILES = INTERVIEW_VOICE_PROFILES;
export const getActiveFemaleVoice = (voiceType) => getActiveInterviewVoiceInfo(voiceType).voice;
export const getFemaleVoiceDisplayName = (voiceType) => getActiveInterviewVoiceInfo(voiceType).displayName;
export const speakFemaleSpeech = speakInterviewUtterance;
export const stopFemaleSpeech = stopInterviewSpeech;
