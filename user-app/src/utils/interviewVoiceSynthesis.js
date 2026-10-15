/**
 * NavAI Voice Synthesis Engine
 * Provides authentic regional interviewer voice calibration:
 * 1. English (India) — en-IN-PrabhatNeural (Microsoft Neural Indian Male Voice, calibrated +4Hz / +4%),
 *    natural, warm, confident, and conversational delivery, young-to-middle adult tone, clear pronunciation.
 * 2. English (UK)    — en-GB-SoniaNeural (Microsoft Neural UK Female Voice),
 *    refined British cadence & professional phrasing.
 *
 * Dual-Engine Architecture:
 * - Primary: High-fidelity Neural TTS via local server endpoint (/api/tts)
 * - Fallback: Calibrated browser Web Speech API with strict gender guards
 */

export const INTERVIEW_VOICE_PROFILES = {
  brian: {
    id: 'brian',
    voiceId: 'brian',
    displayName: 'Brian',
    interviewerName: 'Brian',
    locale: 'en-US',
    name: 'English (US) • Male',
    language: 'English (US)',
    country: 'United States',
    flag: '🇺🇸',
    accent: 'American Accent',
    gender: 'male',
    displayGender: 'Male',
    targetAge: '26 – 34',
    avatar: '/avatars/brian.jpg',
    personality: 'Warm, confident, conversational, tech-fluent, and encouraging',
    voiceStyle:
      'Natural American conversational English with tech slang, smooth conversational cadence, and engaging interview pacing.',
    overviewDescription:
      'A warm, confident, and conversational American tech interviewer with natural pacing, clear articulation, tech slang, and a relatable conversational style.',
    description:
      'A warm, confident, and conversational American tech interviewer with natural pacing, clear articulation, tech slang, and a relatable conversational style.',
    toneDescription:
      'Warm, upbeat, and professional with natural American conversational flow and tech slang.',
    personaTitle: 'American English Professional (Male)',
    providerVoiceId: 'en-US-BrianMultilingualNeural',
    neuralVoice: 'en-US-BrianMultilingualNeural',
    neuralPitch: '+0Hz',
    neuralRate: '+2%',
    previewPhrase:
      "Hey there! Awesome to meet you. Let's dive right into it. Walk me through your background and the coolest tech challenge you've tackled recently.",
    sampleUtterance:
      "Hey there! Awesome to meet you. Let's dive right into it. Walk me through your background and the coolest tech challenge you've tackled recently.",
    langPrefixes: ['en-us', 'en_us', 'en'],
    preferredMaleKeywords: [
      'brian',
      'andrew',
      'guy',
      'david',
      'mark',
      'ryan',
      'christopher',
      'eric',
      'daniel',
      'alex',
      'male',
    ],
    regionalFallbackKeywords: [
      'us',
      'united states',
      'american',
      'brian',
      'guy',
      'david',
    ],
    pitch: 1.0,
    rate: 1.05,
  },
  emma: {
    id: 'emma',
    voiceId: 'emma',
    displayName: 'Emma',
    interviewerName: 'Emma',
    locale: 'en-US',
    name: 'English (US) • Female',
    language: 'English (US)',
    country: 'United States',
    flag: '🇺🇸',
    accent: 'American Accent',
    gender: 'female',
    displayGender: 'Female',
    targetAge: '25 – 33',
    avatar: '/avatars/emma.jpg',
    personality: 'Engaging, cheerful, sharp, empathetic, and professional',
    voiceStyle:
      'Vibrant American conversational English with modern tech phrasing, encouraging inflections, and clear cadence.',
    overviewDescription:
      'A vibrant, articulate, and welcoming American tech interviewer with engaging phrasing, clear tone, modern tech slang, and supportive conversational cadence.',
    description:
      'A vibrant, articulate, and welcoming American tech interviewer with engaging phrasing, clear tone, modern tech slang, and supportive conversational cadence.',
    toneDescription:
      'Vibrant, articulate, and encouraging with modern American conversational flow.',
    personaTitle: 'American English Professional (Female)',
    providerVoiceId: 'en-US-EmmaMultilingualNeural',
    neuralVoice: 'en-US-EmmaMultilingualNeural',
    neuralPitch: '+0Hz',
    neuralRate: '+2%',
    previewPhrase:
      "Hi there! Super excited to chat today! Let's kick things off with a quick look at your background and how you approach complex technical problems.",
    sampleUtterance:
      "Hi there! Super excited to chat today! Let's kick things off with a quick look at your background and how you approach complex technical problems.",
    langPrefixes: ['en-us', 'en_us', 'en'],
    preferredFemaleKeywords: [
      'emma',
      'ava',
      'jenny',
      'aria',
      'samantha',
      'allison',
      'stephanie',
      'claire',
      'zira',
      'female',
    ],
    regionalFallbackKeywords: [
      'us',
      'united states',
      'american',
      'emma',
      'ava',
      'jenny',
    ],
    pitch: 1.02,
    rate: 1.05,
  },
};

// Aliases for compatibility
INTERVIEW_VOICE_PROFILES.male = INTERVIEW_VOICE_PROFILES.brian;
INTERVIEW_VOICE_PROFILES.female = INTERVIEW_VOICE_PROFILES.emma;
INTERVIEW_VOICE_PROFILES.india = INTERVIEW_VOICE_PROFILES.brian;
INTERVIEW_VOICE_PROFILES.uk = INTERVIEW_VOICE_PROFILES.emma;
INTERVIEW_VOICE_PROFILES.arjun = INTERVIEW_VOICE_PROFILES.brian;
INTERVIEW_VOICE_PROFILES.olivia = INTERVIEW_VOICE_PROFILES.emma;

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
    // Add natural micro-pauses at conversational tech slang and transition markers if missing punctuation
    .replace(/\b(To kick things off|Basically|Fair enough|Got it|Makes total sense|Makes sense|Straight off the bat|In a nutshell|Moving ahead|Moving on|Super|Sounds good|Sounds great|Awesome|Totally|Love that|Sweet|Nice|Great|Cool|Right on)\b(?!\s*[,:!])/gi, '$1,')
    // Smooth out common tech acronyms for natural phonetic pronunciation
    .replace(/\bAPI\b/g, 'A P I')
    .replace(/\bAPIs\b/g, 'A P Is')
    .replace(/\bSQL\b/g, 'S Q L')
    .replace(/\bCI\/CD\b/gi, 'C I C D')
    .replace(/\bUI\/UX\b/gi, 'U I U X')
    .replace(/\bAWS\b/g, 'A W S')
    .replace(/\bGCP\b/g, 'G C P')
    .replace(/\bLLM\b/g, 'L L M')
    .replace(/\bLLMs\b/g, 'L L Ms')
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
 * @param {'male' | 'female' | 'india' | 'uk'} voiceType
 */
export const getActiveInterviewVoiceInfo = (voiceType = 'male') => {
  const normalizedKey = (voiceType === 'female' || voiceType === 'uk' || voiceType === 'olivia' || voiceType === 'emma') ? 'female' : 'male';
  const profile = INTERVIEW_VOICE_PROFILES[normalizedKey] || INTERVIEW_VOICE_PROFILES[voiceType] || INTERVIEW_VOICE_PROFILES.male;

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
    if (normalizedKey === 'male') {
      localVoice =
        voices.find((v) => {
          const combined = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
          const hasMaleName = profile.preferredMaleKeywords.some((k) => combined.includes(k));
          const matchesUsLang = matchesLang(v, profile.langPrefixes);
          return ((matchesUsLang && isMaleMatch(v)) || hasMaleName) && !isFemaleMatch(v);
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
      normalizedKey === 'female'
        ? '🇺🇸 Emma (Natural American English • Female)'
        : '🇺🇸 Brian (Natural American English • Male)',
    interviewerName: profile.interviewerName,
    shortName: profile.displayName,
    gender: profile.gender,
    locale: profile.locale,
    language: profile.language,
    accent: profile.accent,
    targetAge: profile.targetAge,
    personality: profile.personality,
    voiceStyle: profile.voiceStyle,
    overviewDescription: profile.overviewDescription,
    providerVoiceId: profile.providerVoiceId,
    previewPhrase: profile.previewPhrase,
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

    // Natural, warm, upbeat pitch & rate for Indian technical interviewer (matching Viraj-style conversational pace)
    utterance.pitch =
      typeof pitch === 'number'
        ? pitch
        : voiceType === 'india'
        ? 1.08
        : profile.pitch;
    utterance.rate =
      typeof rate === 'number'
        ? rate
        : voiceType === 'india'
        ? 1.15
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
    voiceType = 'male',
    onLoading,
    onStart,
    onEnd,
    onError,
    pitch,
    rate,
    volume = 1.0,
  } = options;

  if (typeof onLoading === 'function') {
    try {
      onLoading();
    } catch {}
  }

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

  const profile = INTERVIEW_VOICE_PROFILES[voiceType] || INTERVIEW_VOICE_PROFILES.male;
  const isFemale = voiceType === 'female' || voiceType === 'uk' || voiceType === 'emma' || voiceType === 'olivia';
  const neuralVoice = profile.neuralVoice || (isFemale ? 'en-US-EmmaMultilingualNeural' : 'en-US-BrianMultilingualNeural');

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
        rate: profile.neuralRate || '+0%',
        pitch: profile.neuralPitch || '+0Hz',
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

/**
 * Synthesizes a real audio sample for the configured interviewer voice.
 * - Stops any previous preview before starting another.
 * - Uses the exact same voice configuration and provider voice ID used during the live interview.
 * - Supports loading, playing, and error callbacks.
 * - Employs accent-appropriate preview phrases for Indian and British English.
 */
export const previewInterviewVoice = (voiceType = 'male', callbacks = {}) => {
  stopInterviewSpeech();
  const profile = INTERVIEW_VOICE_PROFILES[voiceType] || INTERVIEW_VOICE_PROFILES.male;
  const phrase = profile.previewPhrase || profile.sampleUtterance;

  if (callbacks.onLoading) {
    try {
      callbacks.onLoading();
    } catch {}
  }

  return speakInterviewUtterance(phrase, {
    voiceType,
    onLoading: callbacks.onLoading,
    onStart: callbacks.onStart,
    onEnd: callbacks.onEnd,
    onError: callbacks.onError,
  });
};

// Aliases for backwards compatibility
export const VOICE_PROFILES = INTERVIEW_VOICE_PROFILES;
export const getActiveFemaleVoice = (voiceType) => getActiveInterviewVoiceInfo(voiceType).voice;
export const getFemaleVoiceDisplayName = (voiceType) => getActiveInterviewVoiceInfo(voiceType).displayName;
export const speakFemaleSpeech = speakInterviewUtterance;
export const stopFemaleSpeech = stopInterviewSpeech;

