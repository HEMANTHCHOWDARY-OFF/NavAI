/**
 * Groq Ultra-Low Latency Inference & Voice Service for NavAI
 * Powers the AI Interview section with high-speed LLM turns and Whisper STT.
 */

import { supabase } from './supabaseClient';

const DEFAULT_GROQ_MODEL =
  import.meta.env.VITE_GROQ_MODEL || 'openai/gpt-oss-120b';

const CANDIDATE_CHAT_MODELS = [
  DEFAULT_GROQ_MODEL,
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-20b',
];

const WHISPER_MODEL =
  import.meta.env.VITE_GROQ_WHISPER_MODEL || 'whisper-large-v3-turbo';

/**
 * Transcribe Audio (Voice-to-Text) using Groq Whisper Large v3
 * Routed securely through server-side gateway (Zero API keys in browser)
 */
export const transcribeAudioWithGroq = async (audioBlob) => {
  const formData = new FormData();
  // Name file appropriately for Whisper to recognize the audio format
  const fileName = audioBlob.type?.includes('mp4')
    ? 'audio.m4a'
    : audioBlob.type?.includes('wav')
    ? 'audio.wav'
    : 'audio.webm';

  formData.append('file', audioBlob, fileName);
  formData.append('model', WHISPER_MODEL);
  formData.append('temperature', '0');
  formData.append('response_format', 'json');

  const response = await fetch('/api/ai/groq/transcribe', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Groq Whisper failed with status ${response.status}`);
  }

  const result = await response.json();
  return result.text || '';
};

/**
 * Send Chat Completion to Groq with instant response and model fallback
 * Routed securely through server-side gateway (Zero API keys in browser)
 */
export const callGroqChat = async ({
  messages = [],
  systemPrompt = '',
  temperature = 0.7,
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
    try {
      const response = await fetch('/api/ai/groq/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: formattedMessages,
          temperature,
          max_tokens: 1024,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.warn(`Groq model ${model} failed (${response.status}):`, data?.error?.message);
        lastError = new Error(data?.error?.message || response.statusText);
        continue;
      }

      const content = data.choices?.[0]?.message?.content || '';
      return { content, modelUsed: model };
    } catch (err) {
      lastError = err;
      continue;
    }
  }

  throw lastError || new Error('Failed to generate response from Groq API.');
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
    uk: `PERSONA & DIALECT: British Female Interviewer (UK English).
- Speak with natural, polite British conversational phrasing and composed professional vocabulary (e.g., "Could you talk me through your approach?", "What were the main challenges you encountered?", "Why did you choose that particular approach?", "Thank you. Let's move on to the next question.").
- Use British English spelling and terminology (e.g. prioritised, behaviour, organised).
- Maintain a polite, composed, professional interview style.
- CRITICAL: Never use Indian slang or idioms.`,
    india: `PERSONA & DIALECT: Indian Male Interviewer (Indian English).
- Speak with natural, professional Indian English accent, rhythm, and conversational phrasing (e.g., "Could you walk me through your project?", "What was your approach to solving that problem?", "Could you explain why you chose that particular technology?", "All right, let's move on to the next question.").
- Keep the conversation professional and natural, as in interviews conducted by top Indian tech companies.
- Maintain grammatical, understandable English throughout.
- CRITICAL: Do NOT force colloquial expressions into every sentence. Avoid stereotypical or artificial slang.`
  };

  const selectedDifficultyGuide = difficultyDirectives[difficulty] || difficultyDirectives.Low;
  const selectedPersonaGuide = personaDirectives[voiceType] || personaDirectives.uk;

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
    uk: `PERSONA & DIALECT: British Female Interviewer (UK English).
- Maintain a polite, composed, professional British English interview style.
- Use natural British English phrasing and vocabulary (e.g., "Could you talk me through your approach?", "What were the main challenges you encountered?", "Why did you choose that particular approach?").
- Use British English spelling and terminology.
- CRITICAL: Never use Indian slang or mix accents.`,
    india: `PERSONA & DIALECT: Indian Male Interviewer (Indian English).
- Speak with natural, professional Indian English accent, rhythm, and conversational phrasing (e.g., "Could you walk me through your project?", "What was your approach to solving that problem?", "Could you explain why you chose that particular technology?", "All right, let's move on to the next question.").
- Keep the conversation professional and natural, as in interviews conducted by top Indian tech companies.
- Maintain grammatical, understandable English throughout.
- CRITICAL: Do NOT force colloquial expressions into every sentence. Avoid stereotypical or artificial slang.`
  };

  const difficultyGuide = turnDifficultyDirectives[difficulty] || turnDifficultyDirectives.Low;
  const personaGuide = personaDirectives[voiceType] || personaDirectives.uk;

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
