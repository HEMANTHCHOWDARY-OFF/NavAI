/**
 * Groq Ultra-Low Latency Inference & Voice Service for NavAI
 * Powers the AI Interview section with high-speed LLM turns and Whisper STT.
 */

import { supabase } from './supabaseClient.js';

const DEFAULT_GROQ_MODEL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GROQ_MODEL) ||
  (typeof process !== 'undefined' && process.env?.VITE_GROQ_MODEL) ||
  'qwen/qwen3.8-27b';

const KNOWN_GROQ_MODELS = [
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
];

const CANDIDATE_CHAT_MODELS = Array.from(
  new Set([
    ...(DEFAULT_GROQ_MODEL ? [DEFAULT_GROQ_MODEL] : []),
    ...KNOWN_GROQ_MODELS,
  ])
);

const WHISPER_MODEL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GROQ_WHISPER_MODEL) ||
  (typeof process !== 'undefined' && process.env?.VITE_GROQ_WHISPER_MODEL) ||
  'whisper-large-v3';
const WHISPER_FALLBACK_MODEL = 'whisper-large-v3-turbo';

/**
 * Transcribe Audio (Voice-to-Text) using Groq Whisper Large v3
 * Routed securely through server-side gateway (Zero API keys in browser)
 */
export const transcribeAudioWithGroq = async (audioBlob, options = {}) => {
  const { prompt = '', model = WHISPER_MODEL } = options;
  const formData = new FormData();
  // Name file appropriately for Whisper to recognize the audio format
  const fileName = audioBlob.type?.includes('mp4')
    ? 'audio.m4a'
    : audioBlob.type?.includes('wav')
    ? 'audio.wav'
    : audioBlob.type?.includes('ogg')
    ? 'audio.ogg'
    : 'audio.webm';

  formData.append('file', audioBlob, fileName);
  formData.append('model', model);
  formData.append('language', 'en');
  formData.append('temperature', '0');
  formData.append('response_format', 'verbose_json');
  if (prompt) {
    formData.append('prompt', String(prompt).slice(0, 750));
  }

  const response = await fetch('/api/ai/groq/transcribe', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Speech transcription failed with status ${response.status}`);
  }

  const result = await response.json();
  const segments = Array.isArray(result.segments) ? result.segments : [];
  const avgNoSpeech = segments.length
    ? segments.reduce((s, seg) => s + (seg.no_speech_prob ?? 0), 0) / segments.length
    : 0;
  const avgLogprob = segments.length
    ? segments.reduce((s, seg) => s + (seg.avg_logprob ?? 0), 0) / segments.length
    : 0;
  return {
    text: result.text || '',
    noSpeechProb: avgNoSpeech,
    avgLogprob,
    modelUsed: model || WHISPER_FALLBACK_MODEL,
  };
};

/**
 * Send Chat Completion to Groq with instant response, model fallback, timeout, and optional JSON mode
 * Routed securely through server-side gateway (Zero API keys in browser)
 */
export const callGroqChat = async ({
  messages = [],
  systemPrompt = '',
  temperature = 0.7,
  maxTokens = 1024,
  jsonMode = false,
  timeoutMs = 15000,
}) => {
  const formattedMessages = [];
  if (systemPrompt) {
    formattedMessages.push({ role: 'system', content: systemPrompt });
  }

  formattedMessages.push(
    ...messages.map((m) => ({
      role: m.role === 'ai' ? 'assistant' : m.role,
      content: m.content,
    }))
  );

  let lastError = null;

  for (const model of CANDIDATE_CHAT_MODELS) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const requestBody = {
        model,
        messages: formattedMessages,
        temperature,
        max_tokens: maxTokens,
      };

      if (jsonMode) {
        requestBody.response_format = { type: 'json_object' };
      }

      const response = await fetch('/api/ai/groq/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Production fallback to Supabase Edge Function ai-gateway when local Vite proxy is absent
      if (response.status === 404) {
        const { data: edgeData, error: edgeErr } = await supabase.functions.invoke('ai-gateway', {
          body: {
            provider: 'groq',
            model,
            messages: formattedMessages,
            systemPrompt,
            temperature,
            maxTokens,
          },
        });
        if (!edgeErr && edgeData?.success && edgeData?.data) {
          return {
            content: edgeData.data.content || edgeData.data.text || '',
            modelUsed: edgeData.data.model || model,
          };
        }
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errMsg = data?.error?.message || response.statusText;
        console.warn(`Groq model ${model} failed (${response.status}):`, errMsg);

        const isContextError = response.status === 400 && (
          errMsg.toLowerCase().includes('context_length') ||
          errMsg.toLowerCase().includes('maximum context length') ||
          errMsg.toLowerCase().includes('token limit') ||
          data?.error?.code === 'context_length_exceeded'
        );

        const err = new Error(errMsg || `AI request failed (${response.status}): ${response.statusText}`);
        err.status = response.status;
        err.isContextLengthError = isContextError;

        if (isContextError) {
          err.code = 'context_length_exceeded';
          // Immediately throw context length error for caller context-pruning recovery
          throw err;
        }

        lastError = err;
        // If rate limited (429) or overloaded (503/500), try next candidate model
        continue;
      }

      const content = data.choices?.[0]?.message?.content || '';
      return { content, modelUsed: model };
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.isContextLengthError || err.code === 'context_length_exceeded') {
        throw err; // Propagate context length errors immediately for prompt compaction
      }
      const isAbort = err.name === 'AbortError';
      const errMsg = isAbort ? `Groq request timed out after ${timeoutMs}ms on model ${model}` : err.message;
      console.warn(`Groq model ${model} exception:`, errMsg);
      lastError = new Error(errMsg);
      continue;
    }
  }

  throw lastError || new Error('Failed to generate AI response. Please try again.');
};

/**
 * Real-time Streaming Chat Completion via Groq SSE Gateway
 * Calls onToken as tokens stream in, enabling progressive rendering and sentence buffering.
 */
export const streamGroqChat = async ({
  messages = [],
  systemPrompt = '',
  temperature = 0.6,
  maxTokens = 1024,
  jsonMode = false,
  timeoutMs = 20000,
  signal = null,
  onToken = () => {},
}) => {
  const formattedMessages = [];
  if (systemPrompt) {
    formattedMessages.push({ role: 'system', content: systemPrompt });
  }

  formattedMessages.push(
    ...messages.map((m) => ({
      role: m.role === 'ai' ? 'assistant' : m.role,
      content: m.content,
    }))
  );

  let lastError = null;

  for (const model of CANDIDATE_CHAT_MODELS) {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const onExternalAbort = () => {
      controller.abort();
    };
    if (signal) {
      signal.addEventListener('abort', onExternalAbort, { once: true });
    }

    try {
      const requestBody = {
        model,
        messages: formattedMessages,
        temperature,
        max_tokens: maxTokens,
        stream: true,
      };

      if (jsonMode) {
        requestBody.response_format = { type: 'json_object' };
      }

      const response = await fetch('/api/ai/groq/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Production fallback to Supabase Edge Function ai-gateway when local Vite proxy is absent
      if (response.status === 404) {
        const { data: edgeData, error: edgeErr } = await supabase.functions.invoke('ai-gateway', {
          body: {
            provider: 'groq',
            model,
            messages: formattedMessages,
            systemPrompt,
            temperature,
            maxTokens,
          },
        });
        if (!edgeErr && edgeData?.success && edgeData?.data) {
          if (signal) {
            signal.removeEventListener('abort', onExternalAbort);
          }
          const fullText = edgeData.data.content || edgeData.data.text || '';
          if (fullText) {
            onToken(fullText, fullText);
          }
          return {
            content: fullText,
            modelUsed: edgeData.data.model || model,
          };
        }
      }
      if (signal) {
        signal.removeEventListener('abort', onExternalAbort);
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const errMsg = data?.error?.message || response.statusText;
        console.warn(`Groq stream on model ${model} failed (${response.status}):`, errMsg);

        const isContextError = response.status === 400 && (
          errMsg.toLowerCase().includes('context_length') ||
          errMsg.toLowerCase().includes('maximum context length') ||
          errMsg.toLowerCase().includes('token limit') ||
          data?.error?.code === 'context_length_exceeded'
        );

        const err = new Error(errMsg || `AI stream failed (${response.status})`);
        err.status = response.status;
        err.isContextLengthError = isContextError;

        if (isContextError) {
          err.code = 'context_length_exceeded';
          throw err;
        }

        lastError = err;
        continue;
      }

      if (!response.body) {
        throw new Error('Response body is empty or unsupported for streaming');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let lineBuffer = '';
      let fullContent = '';
      let hasReceivedAnyToken = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        lineBuffer += decoder.decode(value, { stream: true });
        const lines = lineBuffer.split('\n');
        lineBuffer = lines.pop() || '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line || !line.startsWith('data:')) continue;

          const dataStr = line.slice(5).trim();
          if (dataStr === '[DONE]') {
            break;
          }

          try {
            const parsed = JSON.parse(dataStr);
            const delta = parsed?.choices?.[0]?.delta?.content;
            if (delta) {
              hasReceivedAnyToken = true;
              fullContent += delta;
              onToken(delta);
            }
          } catch {
            // Ignore partial JSON chunk line parsing
          }
        }
      }

      // Process any trailing line in buffer
      if (lineBuffer.trim().startsWith('data:')) {
        const dataStr = lineBuffer.trim().slice(5).trim();
        if (dataStr && dataStr !== '[DONE]') {
          try {
            const parsed = JSON.parse(dataStr);
            const delta = parsed?.choices?.[0]?.delta?.content;
            if (delta) {
              fullContent += delta;
              onToken(delta);
            }
          } catch {}
        }
      }

      return { content: fullContent, modelUsed: model };
    } catch (err) {
      clearTimeout(timeoutId);
      if (signal) {
        signal.removeEventListener('abort', onExternalAbort);
      }
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      if (err.isContextLengthError || err.code === 'context_length_exceeded') {
        throw err;
      }
      console.warn(`Groq stream model ${model} exception:`, err.message);
      lastError = err;
      continue;
    }
  }

  throw lastError || new Error('Failed to stream AI response. Please try again.');
};

export const isContextLengthError = (err) => {
  if (!err) return false;
  return Boolean(
    err.isContextLengthError ||
    err.code === 'context_length_exceeded' ||
    (err.message && (
      err.message.toLowerCase().includes('context_length') ||
      err.message.toLowerCase().includes('maximum context length') ||
      err.message.toLowerCase().includes('token limit')
    ))
  );
};

/**
 * Start AI Interview Simulation powered by Groq
 */
/**
 * Start AI Interview Simulation powered by Groq
 */
export const startGroqAIInterview = async ({
  resumeFile,
  interviewType = 'Technical Deep Dive',
  difficulty = 'Low',
  voiceType = 'uk',
}) => {
  let resumeSnippet = '';
  if (resumeFile) {
    try {
      const text = await resumeFile.text();
      resumeSnippet = text.slice(0, 1500);
    } catch {
      resumeSnippet = `File uploaded: ${resumeFile.name}`;
    }
  }

  const difficultyDirectives = {
    Low: `DIFFICULTY: LOW (Beginner / Entry-Level / Fresher).
- Use a friendly, warm, supportive, and highly approachable tone.
- Ask foundational, basic questions (core definitions, simple concepts, day-to-day basics).
- Do NOT ask complex architecture, distributed systems, deep algorithmic optimizations, or tricky edge cases.
- Encourage the candidate so beginners can build confidence.`,
    Medium: `DIFFICULTY: MEDIUM (Mid-Level / Standard Industry).
- Use a professional, realistic hiring tone.
- Ask standard practical questions, implementation trade-offs, and typical production problems.`,
    Hard: `DIFFICULTY: HARD (Senior / Staff / Advanced).
- Use a rigorous, in-depth technical inquiry tone.
- Probe edge cases, scalability bottlenecks, high concurrency, failure modes, and architectural trade-offs.`
  };

  const personaDirectives = {
    male: `PERSONA & DIALECT: American Male Interviewer (Brian — English (US), 26–34 years old).
- Maintain an engaging, confident, warm, and conversational American tech interviewer style.
- Tone & Delivery: Energetic, clear pronunciation, smooth pacing, and authentic Silicon Valley conversational tech idioms and slang.
- Natural conversational transitions and tech slang:
  * "Hey there! Awesome to meet you. Let's dive right into it."
  * "Got it, that makes total sense!"
  * "Fair enough! Moving on, how did you tackle scalability on that?"
  * "Sounds great! Could you walk me through your tech stack?"
  * "Totally, love that approach. Let's dig deeper into the architecture."`,
    female: `PERSONA & DIALECT: American Female Interviewer (Emma — English (US), 25–33 years old).
- Maintain an engaging, cheerful, sharp, empathetic, and professional American tech interviewer style.
- Tone & Delivery: Smooth conversational pacing, natural American pronunciation, and upbeat encouraging intonation.
- Modern American conversational tech phrasing:
  * "Hi there! Super excited to chat today! Let's kick things off."
  * "Love that approach! Makes total sense."
  * "Could you walk me through how you handled that?"
  * "Sweet, let's explore that a bit deeper."`
  };
  personaDirectives.india = personaDirectives.male;
  personaDirectives.uk = personaDirectives.female;

  const selectedDifficultyGuide = difficultyDirectives[difficulty] || difficultyDirectives.Low;
  const normalizedVoice = (voiceType === 'female' || voiceType === 'uk' || voiceType === 'emma' || voiceType === 'olivia') ? 'female' : 'male';
  const selectedPersonaGuide = personaDirectives[normalizedVoice] || personaDirectives[voiceType] || personaDirectives.male;

  const systemPrompt = `You are an experienced Principal Technical Interviewer conducting a live "${interviewType}" interview on a video call.
You speak completely naturally, like a real human engineering leader.
${selectedDifficultyGuide}
${selectedPersonaGuide}
Rules for starting:
1. Greet the candidate warmly and naturally (e.g., "Hi, thanks for taking the time to speak with me today" or "Namaste, good to connect with you today").
2. Mention briefly that you have looked over their resume.
3. Ask the first opening question directly (e.g. asking for a walkthrough of their background, journey, or key project).
4. ABSOLUTELY FORBIDDEN: Do NOT say "Welcome to NavAI", "Welcome to this simulation", "mock interview", or any platform branding. Sound 100% like a real human interviewer.
5. Keep the total opening response to 2-3 sentences maximum for smooth spoken dialogue.`;

  const userPrompt = `Start the interview now.
Target Candidate Level: ${difficulty.toUpperCase()} difficulty.
${resumeSnippet ? `Candidate Resume Context:\n${resumeSnippet}\n` : ''}
Speak your opening greeting and question directly to the candidate. Do not use markdown formatting, asterisks, quotes, or robotic meta-commentary.`;

  const { content } = await callGroqChat({
    systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
    temperature: 0.7,
  });

  return {
    interviewId: `groq_session_${Date.now()}`,
    openingMessage: content.trim(),
    interviewType,
    difficulty,
    voiceType,
  };
};

/**
 * Conduct Interactive Interview Turn powered by Groq
 */
export const sendGroqInterviewTurn = async ({
  messages = [],
  userMessage,
  interviewType = 'Technical Interview',
  difficulty = 'Low',
  voiceType = 'uk',
}) => {
  const turnDifficultyDirectives = {
    Low: `DIFFICULTY: LOW (Beginner).
- Give positive, encouraging acknowledgment of their response (1 sentence).
- Ask an approachable, foundational follow-up question that allows a beginner to explain concepts without stress (1-2 sentences).
- Avoid intimidating jargon, high-stress architectural grills, or obscure corner cases.`,
    Medium: `DIFFICULTY: MEDIUM (Mid-Level).
- Acknowledge their response with constructive feedback (1 sentence).
- Ask a realistic follow-up question on implementation or design choices (1-2 sentences).`,
    Hard: `DIFFICULTY: HARD (Senior / Staff).
- Critically evaluate their response for trade-offs or weak spots (1 sentence).
- Push them on edge cases, scalability limits, failure recovery, or concurrency (1-2 sentences).`
  };

  const personaDirectives = {
    male: `PERSONA & DIALECT: American Male Interviewer (Brian — English (US), 26–34 years old).
- Maintain an engaging, confident, warm, and conversational American tech interviewer style.
- Tone & Delivery: Energetic, clear pronunciation, smooth pacing, and authentic Silicon Valley conversational tech idioms and slang.
- Natural conversational transitions and tech slang:
  * "Hey there! Awesome to meet you. Let's dive right into it."
  * "Got it, that makes total sense!"
  * "Fair enough! Moving on, how did you tackle scalability on that?"
  * "Sounds great! Could you walk me through your tech stack?"
  * "Totally, love that approach. Let's dig deeper into the architecture."`,
    female: `PERSONA & DIALECT: American Female Interviewer (Emma — English (US), 25–33 years old).
- Maintain an engaging, cheerful, sharp, empathetic, and professional American tech interviewer style.
- Tone & Delivery: Smooth conversational pacing, natural American pronunciation, and upbeat encouraging intonation.
- Modern American conversational tech phrasing:
  * "Hi there! Super excited to chat today! Let's kick things off."
  * "Love that approach! Makes total sense."
  * "Could you walk me through how you handled that?"
  * "Sweet, let's explore that a bit deeper."`
  };
  personaDirectives.india = personaDirectives.male;
  personaDirectives.uk = personaDirectives.female;

  const difficultyGuide = turnDifficultyDirectives[difficulty] || turnDifficultyDirectives.Low;
  const normalizedVoice = (voiceType === 'female' || voiceType === 'uk' || voiceType === 'emma' || voiceType === 'olivia') ? 'female' : 'male';
  const personaGuide = personaDirectives[normalizedVoice] || personaDirectives[voiceType] || personaDirectives.male;

  const systemPrompt = `You are a Principal Technical Interviewer conducting a live, low-latency ${interviewType}.
${difficultyGuide}
${personaGuide}
Guidelines:
1. Actively listen and acknowledge the candidate's last answer in your regional conversational persona.
2. Ask a targeted follow-up question calibrated to ${difficulty.toUpperCase()} level.
3. Keep the total response under 3 to 4 sentences so it feels natural when spoken aloud.
4. Never break character. Never output meta-commentary, markdown headers, or asterisks. Speak cleanly.`;

  const updatedMessages = [
    ...messages,
    { role: 'user', content: userMessage },
  ];

  const { content } = await callGroqChat({
    systemPrompt,
    messages: updatedMessages,
    temperature: 0.7,
  });

  return content.trim();
};
