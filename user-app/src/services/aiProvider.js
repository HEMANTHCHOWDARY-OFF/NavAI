/**
 * Unified AI Provider Abstraction for NavAI Platform
 * Supports: Gemini, OpenRouter, Qwen, and Groq.
 *
 * Provides a single unified API so switching between providers requires
 * ZERO business logic or component changes.
 */

import { supabase } from '../utils/supabaseClient';
import { callGemini } from '../utils/geminiService';
import { callGroqChat } from '../utils/groqService';

export const AI_PROVIDERS = {
  OPENROUTER: 'openrouter',
  GEMINI: 'gemini',
  QWEN: 'qwen',
  GROQ: 'groq',
};

// Verified free open-weight models available on OpenRouter
export const OPENROUTER_FREE_MODELS = {
  QWEN_27B: 'qwen/qwen3.8-27b:free',
  GEMMA_31B: 'google/gemma-4-31b-it:free',
  GEMMA_26B: 'google/gemma-4-26b-a4b-it:free',
  NEMOTRON_LIGHTNING: 'nvidia/nemotron-3.5-lightning:free',
  NEMOTRON_SUPER: 'nvidia/nemotron-3-super-120b-a12b:free',
  COHERE_CODE: 'cohere/north-mini-code:free',
};

class AIProviderService {
  constructor() {
    this.defaultProvider = AI_PROVIDERS.OPENROUTER;
    this.defaultOpenRouterModel =
      import.meta.env.VITE_OPENROUTER_DEFAULT_MODEL || OPENROUTER_FREE_MODELS.QWEN_27B;
  }

  /**
   * Set global default provider (e.g. 'openrouter', 'gemini', 'qwen', 'groq')
   */
  setDefaultProvider(provider) {
    if (Object.values(AI_PROVIDERS).includes(provider.toLowerCase())) {
      this.defaultProvider = provider.toLowerCase();
    }
  }

  getDefaultProvider() {
    return this.defaultProvider;
  }

  /**
   * Core unified generation entrypoint
   */
  async generate({
    provider = this.defaultProvider,
    prompt = '',
    systemPrompt = '',
    messages = [],
    model = null,
    temperature = 0.7,
    maxTokens = 2048,
    task = 'career-preparation',
    allowPaidFallback = false,
  }) {
    const selectedProvider = (provider || this.defaultProvider).toLowerCase();

    switch (selectedProvider) {
      case AI_PROVIDERS.OPENROUTER:
      case AI_PROVIDERS.QWEN: {
        return this._callOpenRouterEdgeFunction({
          provider: selectedProvider,
          prompt,
          systemPrompt,
          messages,
          model: model || (selectedProvider === AI_PROVIDERS.QWEN ? OPENROUTER_FREE_MODELS.QWEN_27B : this.defaultOpenRouterModel),
          temperature,
          maxTokens,
          task,
          allowPaidFallback,
        });
      }

      case AI_PROVIDERS.GEMINI: {
        const geminiResult = await callGemini({
          prompt,
          systemInstruction: systemPrompt,
          model: model || 'gemini-3.5-flash-lite',
        });
        return {
          content: geminiResult.text,
          model: geminiResult.modelUsed,
          provider: AI_PROVIDERS.GEMINI,
        };
      }

      case AI_PROVIDERS.GROQ: {
        const groqResult = await callGroqChat({
          messages: messages.length > 0 ? messages : [{ role: 'user', content: prompt }],
          systemPrompt,
          temperature,
        });
        return {
          content: groqResult.content,
          model: groqResult.modelUsed,
          provider: AI_PROVIDERS.GROQ,
        };
      }

      default:
        throw new Error(`Unsupported AI provider: "${provider}". Expected one of: ${Object.values(AI_PROVIDERS).join(', ')}`);
    }
  }

  /**
   * Secure Edge Function invocation for OpenRouter
   * The API Key is NEVER exposed in the client.
   */
  async _callOpenRouterEdgeFunction(payload) {
    try {
      const { data, error } = await supabase.functions.invoke('ai-gateway', {
        body: payload,
      });

      if (error) {
        throw new Error(error.message || 'Supabase Edge Function invocation failed.');
      }

      if (!data?.success) {
        throw new Error(data?.error || 'OpenRouter generation failed in Edge Function.');
      }

      return data.data;
    } catch (edgeError) {
      console.warn('[AIProvider] Edge Function unavailable, attempting direct fallback for development:', edgeError.message);
      throw edgeError;
    }
  }

  // ==========================================
  // NavAI Core Career Use Cases
  // ==========================================

  /**
   * 1. Resume Analysis
   */
  async analyzeResume(resumeText, options = {}) {
    return this.generate({
      ...options,
      task: 'resume-analysis',
      prompt: `Analyze this resume for technical depth, quantifiable impact, and ATS readiness:\n\n${resumeText}`,
    });
  }

  /**
   * 2. Job Description Analysis
   */
  async analyzeJobDescription(jobDescription, options = {}) {
    return this.generate({
      ...options,
      task: 'jd-analysis',
      prompt: `Analyze this job description and extract key competencies, required skills, and core responsibilities:\n\n${jobDescription}`,
    });
  }

  /**
   * 3. Resume-to-JD Matching
   */
  async matchResumeToJD(resumeText, jobDescription, options = {}) {
    return this.generate({
      ...options,
      task: 'resume-to-jd-matching',
      prompt: `Compare candidate resume against target Job Description.\n\nRESUME:\n${resumeText}\n\nTARGET JOB DESCRIPTION:\n${jobDescription}`,
    });
  }

  /**
   * 4. Skill-Gap Analysis
   */
  async analyzeSkillGap(resumeText, jobDescription, options = {}) {
    return this.generate({
      ...options,
      task: 'skill-gap-analysis',
      prompt: `Identify technical gaps between candidate experience and target role, and outline actionable steps to bridge them:\n\nRESUME:\n${resumeText}\n\nJOB REQUIREMENTS:\n${jobDescription}`,
    });
  }

  /**
   * 5. Interview Question Generation
   */
  async generateInterviewQuestions({ jobRole, difficulty = 'Medium', questionType = 'Technical', count = 5 }, options = {}) {
    return this.generate({
      ...options,
      task: 'interview-question-generation',
      prompt: `Generate ${count} ${difficulty} ${questionType} interview questions for a "${jobRole}" role in JSON array format.`,
    });
  }

  /**
   * 6. Interview Answer Evaluation
   */
  async evaluateInterviewAnswer({ question, candidateAnswer, targetRole = 'Software Engineer' }, options = {}) {
    return this.generate({
      ...options,
      task: 'interview-answer-evaluation',
      prompt: `Target Role: ${targetRole}\nQuestion: ${question}\nCandidate Answer: ${candidateAnswer}\n\nEvaluate using STAR framework and provide constructive feedback and a score out of 100.`,
    });
  }

  /**
   * 7. General Career Preparation Tasks
   */
  async prepareCareerTask(taskPrompt, options = {}) {
    return this.generate({
      ...options,
      task: 'career-preparation',
      prompt: taskPrompt,
    });
  }
}

export const AIProvider = new AIProviderService();
export default AIProvider;
