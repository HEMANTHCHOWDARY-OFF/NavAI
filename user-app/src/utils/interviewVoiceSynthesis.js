/**
 * NavAI Voice Synthesis Engine
 * Provides authentic interviewer voice calibration:
 * 1. English (UK) Male   — en-GB-RyanNeural (Ryan)
 * 2. English (US) Female — en-US-EmmaNeural (Emma)
 *
 * Dual-Engine Architecture:
 * - Primary: High-fidelity Neural TTS via local server endpoint (/api/tts)
 * - Fallback: Calibrated browser Web Speech API with strict gender & locale guards
 */
import { supabase } from './supabaseClient.js';

export const INTERVIEW_VOICE_PROFILES = {
  ryan: {
    id: 'ryan',
    voiceId: 'ryan',
    displayName: 'Ryan',
    interviewerName: 'Ryan',
    locale: 'en-GB',
    name: 'English (UK) • Male',
    language: 'English (UK)',
    country: 'United Kingdom',
    flag: '🇬🇧',
    accent: 'British Accent',
    gender: 'male',
    displayGender: 'Male',
    targetAge: '26 – 34',
    avatar: '/avatars/brian.jpg',
    personality: 'Warm, articulate, confident, composed, and professional',
    voiceStyle:
      'Natural British English with crisp articulation, calm pacing, and polished conversational flow.',
    overviewDescription:
      'A warm, articulate British English interviewer with calm pacing, clear pronunciation, and polished conversational flow.',
    description:
      'A warm, articulate British English interviewer with calm pacing, clear pronunciation, and polished conversational flow.',
    toneDescription:
      'Warm, composed, and professional with natural British English cadence.',
    personaTitle: 'British English Professional (Male)',
    providerVoiceId: 'en-GB-RyanNeural',
    neuralVoice: 'en-GB-RyanNeural',
    neuralPitch: '+0Hz',
    neuralRate: '+4%',
    previewAudioUrl: '/test_choice_uk_male_ryan.mp3',
    previewPhrase:
      "Hello! Lovely to meet you. Let's get started—could you walk me through your background and a project you're proud of?",
    sampleUtterance:
      "Hello! Lovely to meet you. Let's get started—could you walk me through your background and a project you're proud of?",
    langPrefixes: ['en-gb', 'en_gb', 'en'],
    preferredMaleKeywords: [
      'ryan',
      'george',
      'oliver',
      'daniel',
      'arthur',
      'guy',
      'david',
      'mark',
      'male',
    ],
    regionalFallbackKeywords: ['uk', 'british', 'gb', 'ryan', 'george', 'daniel'],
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
    personality: 'Engaging, sharp, warm, empathetic, and clear',
    voiceStyle:
      'Natural American English with bright, clear articulation and engaging interview cadence.',
    overviewDescription:
      'An engaging, articulate American English interviewer with warm phrasing, clear tone, and natural conversational cadence.',
    description:
      'An engaging, articulate American English interviewer with warm phrasing, clear tone, and natural conversational cadence.',
    toneDescription:
      'Warm, articulate, and encouraging with natural American conversational flow.',
    personaTitle: 'American English Professional (Female)',
    providerVoiceId: 'en-US-EmmaNeural',
    neuralVoice: 'en-US-EmmaNeural',
    neuralPitch: '+0Hz',
    neuralRate: '+4%',
    previewAudioUrl: '/test_choice_us_female_emma.mp3',
    previewPhrase:
      "Hi there! Great to meet you today. Let's dive in—tell me a little about yourself and your recent work.",
    sampleUtterance:
      "Hi there! Great to meet you today. Let's dive in—tell me a little about yourself and your recent work.",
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
    regionalFallbackKeywords: ['us', 'united states', 'american', 'emma', 'ava', 'jenny', 'aria'],
    pitch: 1.0,
    rate: 1.05,
  },
};

// Aliases for compatibility
INTERVIEW_VOICE_PROFILES.male = INTERVIEW_VOICE_PROFILES.ryan;
INTERVIEW_VOICE_PROFILES.female = INTERVIEW_VOICE_PROFILES.emma;
INTERVIEW_VOICE_PROFILES.brian = INTERVIEW_VOICE_PROFILES.ryan;
INTERVIEW_VOICE_PROFILES.ava = INTERVIEW_VOICE_PROFILES.emma;
INTERVIEW_VOICE_PROFILES.india = INTERVIEW_VOICE_PROFILES.ryan;
INTERVIEW_VOICE_PROFILES.uk = INTERVIEW_VOICE_PROFILES.ryan;
INTERVIEW_VOICE_PROFILES.arjun = INTERVIEW_VOICE_PROFILES.ryan;
INTERVIEW_VOICE_PROFILES.olivia = INTERVIEW_VOICE_PROFILES.ava;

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
  'google uk english male',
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
  'google uk english female',
  'google us english',
];

// Active audio element & URL for neural audio playback
let activeAudioElement = null;
let activeAudioUrl = null;
let sharedAudioElement = null;
let isAudioUnlocked = false;

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

/**
 * Returns a single persistent HTMLAudioElement so mobile browsers (iOS Safari /
 * Android Chrome) keep autoplay permission across async TTS fetch callbacks.
 */
export const getSharedAudioElement = () => {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudioElement) {
    sharedAudioElement = new Audio();
    sharedAudioElement.preload = 'auto';
    sharedAudioElement.playsInline = true;
    window._navaiSharedAudio = sharedAudioElement;
  }
  return sharedAudioElement;
};

/**
 * Unlocks audio playback on mobile browsers during a user gesture.
 */
export const unlockInterviewAudio = () => {
  if (typeof window === 'undefined') return;
  if ('speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {}
  }
  const audio = getSharedAudioElement();
  if (!audio || isAudioUnlocked) return;
  // Do not interrupt currently playing speech
  if (!audio.paused && audio.currentTime > 0) {
    isAudioUnlocked = true;
    return;
  }
  try {
    const prevMuted = audio.muted;
    audio.muted = true;
    audio.src = SILENT_WAV_DATA_URI;
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        isAudioUnlocked = true;
        if (audio.src === SILENT_WAV_DATA_URI) {
          audio.pause();
          audio.currentTime = 0;
        }
        audio.muted = prevMuted;
      }).catch(() => {
        audio.muted = prevMuted;
      });
    }
  } catch {}
};

if (typeof window !== 'undefined' && !window._navaiAudioUnlockBound) {
  window._navaiAudioUnlockBound = true;
  const onFirstGesture = () => {
    unlockInterviewAudio();
  };
  window.addEventListener('pointerdown', onFirstGesture, { passive: true, capture: true });
  window.addEventListener('touchstart', onFirstGesture, { passive: true, capture: true });
  window.addEventListener('keydown', onFirstGesture, { passive: true, capture: true });
}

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

// Word-boundary matcher so e.g. 'female' never falsely matches 'male', and 'alexa' never matches 'alex'.
const matchesVoiceToken = (text, token) => {
  if (!text || !token) return false;
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(text);
};

/**
 * Normalizes any voiceType alias to a canonical voice key ('male' | 'female').
 */
export const normalizeInterviewVoiceKey = (voiceType = 'ryan') => {
  const lower = String(voiceType || '').toLowerCase().trim();
  if (lower === 'female' || lower === 'ava' || lower === 'olivia' || lower === 'emma' || lower === 'us_female') {
    return 'female';
  }
  return 'male';
};

/**
 * Inspect active voice configuration.
 * Returns display metadata and verified voice options.
 *
 * @param {'male' | 'female' | 'brian' | 'emma' | 'india' | 'uk'} voiceType
 */
export const getActiveInterviewVoiceInfo = (voiceType = 'male') => {
  const normalizedKey = normalizeInterviewVoiceKey(voiceType);
  const profile = INTERVIEW_VOICE_PROFILES[normalizedKey] || INTERVIEW_VOICE_PROFILES.male;

  const isMaleMatch = (voice) => {
    const combined = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
    const isExplicitMale = MALE_VOICE_NAMES.some((m) => matchesVoiceToken(combined, m));
    const isExplicitFemale = FEMALE_VOICE_NAMES.some((f) => matchesVoiceToken(combined, f));
    return isExplicitMale && !isExplicitFemale;
  };

  const isFemaleMatch = (voice) => {
    const combined = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
    const isExplicitFemale = FEMALE_VOICE_NAMES.some((f) => matchesVoiceToken(combined, f));
    const isExplicitMale = MALE_VOICE_NAMES.some((m) => matchesVoiceToken(combined, m));
    return isExplicitFemale && !isExplicitMale;
  };

  const matchesLang = (voice, prefixes) => {
    const lang = (voice.lang || '').toLowerCase().replace(/_/g, '-');
    return prefixes.some((p) => lang.startsWith(p) || lang.includes(p));
  };

  let localVoice = null;
  let usedAmbiguousFallback = false;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const voices = window.speechSynthesis.getVoices() || [];
    const exactLocale = (profile.locale || '').toLowerCase();
    const targetName = normalizedKey === 'male' ? 'ryan' : 'emma';
    const preferredKeywords =
      normalizedKey === 'male' ? profile.preferredMaleKeywords : profile.preferredFemaleKeywords;

    const scoreVoice = (v) => {
      const combined = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
      const lang = (v.lang || '').toLowerCase().replace(/_/g, '-');
      const isRightGender = normalizedKey === 'male' ? isMaleMatch(v) : isFemaleMatch(v);
      const isWrongGender = normalizedKey === 'male' ? isFemaleMatch(v) : isMaleMatch(v);
      if (isWrongGender || !isRightGender) return -1;
      if (!lang.startsWith('en')) return -1;

      let score = 1;
      if (matchesVoiceToken(combined, targetName)) score += 100;
      else if (preferredKeywords.some((k) => matchesVoiceToken(combined, k))) score += 40;
      if (lang === exactLocale || lang.startsWith(exactLocale)) score += 50;
      if (combined.includes('natural') || combined.includes('online')) score += 10;
      return score;
    };

    let bestScore = -1;
    for (const v of voices) {
      const s = scoreVoice(v);
      if (s > bestScore) {
        bestScore = s;
        localVoice = v;
      }
    }

    // Mobile/Android fallback: system TTS voices (e.g. "English United Kingdom") often omit
    // gender keywords. Pick a neutral English voice that is not the opposite gender, and mark
    // usedAmbiguousFallback so male fallback can drop pitch instead of sounding female.
    if (!localVoice) {
      let neutralBest = -1;
      for (const v of voices) {
        const lang = (v.lang || '').toLowerCase().replace(/_/g, '-');
        const isWrongGender = normalizedKey === 'male' ? isFemaleMatch(v) : isMaleMatch(v);
        if (isWrongGender || !lang.startsWith('en')) continue;
        let score = 1;
        if (lang === exactLocale || lang.startsWith(exactLocale)) score += 50;
        if (v.default) score += 10;
        if (score > neutralBest) {
          neutralBest = score;
          localVoice = v;
        }
      }
      if (localVoice) usedAmbiguousFallback = true;
    }
  }

  return {
    voice: localVoice,
    isFallback: usedAmbiguousFallback,
    fallbackReason: usedAmbiguousFallback ? 'no_explicit_gender_voice_found' : null,
    displayName:
      normalizedKey === 'female'
        ? '🇺🇸 Emma (Natural American English • Female)'
        : '🇬🇧 Ryan (Natural British English • Male)',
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

  const normalizedKey = normalizeInterviewVoiceKey(voiceType);
  const profile = INTERVIEW_VOICE_PROFILES[normalizedKey] || INTERVIEW_VOICE_PROFILES.male;
  const voiceInfo = getActiveInterviewVoiceInfo(normalizedKey);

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
      utterance.lang = voiceInfo.voice.lang || voiceInfo.locale || profile.locale;
    } else {
      utterance.lang = voiceInfo.locale || profile.locale;
    }

    utterance.pitch =
      typeof pitch === 'number'
        ? pitch
        : voiceInfo.isFallback && normalizedKey === 'male'
        ? 0.82
        : profile.pitch;
    utterance.rate = typeof rate === 'number' ? rate : profile.rate;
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
      activeAudioElement.onplay = null;
      activeAudioElement.onended = null;
      activeAudioElement.onerror = null;
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
      activeAudioElement.removeAttribute('src');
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

  const normalizedKey = normalizeInterviewVoiceKey(voiceType);
  const profile = INTERVIEW_VOICE_PROFILES[normalizedKey] || INTERVIEW_VOICE_PROFILES.male;
  const isFemale = normalizedKey === 'female';
  const neuralVoice = profile.neuralVoice || (isFemale ? 'en-US-AvaNeural' : 'en-GB-RyanNeural');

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

  // 1. PRIMARY: High-Definition Neural TTS via local server (/api/tts) with 1 automatic retry
  if (typeof window !== 'undefined' && typeof fetch === 'function') {
    const fetchAndPlayTts = async (attempt = 1) => {
      const abortController = new AbortController();
      const timeoutTimer = setTimeout(() => abortController.abort(), 12000);

      try {
        let authHeader = {};
        try {
          const { data } = await supabase.auth.getSession();
          const token = data?.session?.access_token;
          if (token) authHeader = { Authorization: `Bearer ${token}` };
        } catch {}

        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader },
          body: JSON.stringify({
            text: cleanedText,
            voice: neuralVoice,
            rate: profile.neuralRate || '+0%',
            pitch: profile.neuralPitch || '+0Hz',
          }),
          signal: abortController.signal,
        });

        clearTimeout(timeoutTimer);
        if (currentSession !== activeSpeechSessionId) return;

        if (!res.ok) {
          throw new Error(`TTS API returned ${res.status}`);
        }

        const blob = await res.blob();
        if (currentSession !== activeSpeechSessionId) return;
        if (!blob || blob.size === 0) {
          throw new Error('TTS API returned empty audio payload');
        }

        const blobUrl = URL.createObjectURL(blob);
        const audio = getSharedAudioElement() || new Audio();
        audio.onplay = null;
        audio.onended = null;
        audio.onerror = null;
        audio.muted = false;
        audio.volume = volume;
        audio.src = blobUrl;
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
      } catch (fetchErr) {
        clearTimeout(timeoutTimer);
        if (currentSession !== activeSpeechSessionId) return;
        if (attempt < 2) {
          console.warn(`[NavAI Voice] Neural TTS attempt ${attempt} failed (${fetchErr.message}), retrying (${neuralVoice})...`);
          setTimeout(() => {
            if (currentSession === activeSpeechSessionId) {
              fetchAndPlayTts(attempt + 1);
            }
          }, 150);
          return;
        }
        console.warn('[NavAI Voice] Neural TTS API fetch error, switching to Web Speech fallback:', fetchErr.message);
        runFallback();
      }
    };

    fetchAndPlayTts(1);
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
      activeAudioElement.onplay = null;
      activeAudioElement.onended = null;
      activeAudioElement.onerror = null;
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
      activeAudioElement.removeAttribute('src');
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
export const previewInterviewVoice = (voiceType = 'ryan', callbacks = {}) => {
  stopInterviewSpeech();
  const normalizedKey = normalizeInterviewVoiceKey(voiceType);
  const profile = INTERVIEW_VOICE_PROFILES[voiceType] || INTERVIEW_VOICE_PROFILES[normalizedKey] || INTERVIEW_VOICE_PROFILES.ryan;

  if (callbacks.onLoading) {
    try {
      callbacks.onLoading();
    } catch {}
  }

  // Play the static pre-rendered MP3 sample immediately (0ms TTS latency)
  if (profile.previewAudioUrl && typeof window !== 'undefined' && typeof Audio !== 'undefined') {
    activeSpeechSessionId++;
    const currentSession = activeSpeechSessionId;
    const audio = new Audio(profile.previewAudioUrl);
    activeAudioElement = audio;
    audio.onplay = () => {
      if (currentSession !== activeSpeechSessionId) {
        audio.pause();
        return;
      }
      if (callbacks.onStart) callbacks.onStart();
    };
    audio.onended = () => {
      if (activeAudioElement === audio) activeAudioElement = null;
      if (currentSession === activeSpeechSessionId && callbacks.onEnd) callbacks.onEnd();
    };
    audio.onerror = () => {
      if (activeAudioElement === audio) activeAudioElement = null;
      if (currentSession === activeSpeechSessionId) {
        speakInterviewUtterance(profile.previewPhrase || profile.sampleUtterance, {
          voiceType,
          onLoading: callbacks.onLoading,
          onStart: callbacks.onStart,
          onEnd: callbacks.onEnd,
          onError: callbacks.onError,
        });
      }
    };
    audio.play().catch((err) => {
      if (currentSession === activeSpeechSessionId && callbacks.onError) {
        callbacks.onError(err);
      }
    });
    return { sessionId: currentSession, cancel: stopInterviewSpeech };
  }

  const phrase = profile.previewPhrase || profile.sampleUtterance;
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

