import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.117.2';
import { generateWithOpenRouter } from './openrouter.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Task prompt templates for NavAI core use cases
const TASK_SYSTEM_PROMPTS: Record<string, string> = {
  'resume-analysis':
    'You are NavAI Senior Executive Resume Evaluator. Analyze the provided resume for formatting hierarchy, quantifiable achievements, impact action verbs, and ATS compliance. Output structured feedback.',
  'jd-analysis':
    'You are NavAI Talent Acquisition Strategist. Extract core requirements, required competencies, nice-to-haves, domain technologies, and seniorities from the job description.',
  'resume-to-jd-matching':
    'You are NavAI ATS Alignment Engine. Compare the candidate resume against the target Job Description. Score the match percentage (0-100) and highlight direct alignments and critical omissions.',
  'skill-gap-analysis':
    'You are NavAI Career Trajectory Architect. Conduct a granular skill-gap analysis between the candidate profile and the target role. Provide a prioritized roadmap of technologies and certifications to bridge the gap.',
  'interview-question-generation':
    'You are NavAI Lead Interview Architect. Generate rigorous, domain-specific interview questions (technical and behavioral) calibrated for the candidate seniority and role requirements. Output in pristine JSON format.',
  'interview-answer-evaluation':
    'You are NavAI Mock Interview Evaluator. Evaluate the candidate interview answer using the STAR methodology (Situation, Task, Action, Result). Highlight technical depth, clarity, and specific improvements.',
  'career-preparation':
    'You are NavAI Principal Career Coach. Provide actionable, high-leverage career advice, interview strategies, or portfolio guidance.',
};

const TASK_TO_FEATURE_MAP: Record<string, string> = {
  'resume-analysis': 'RESUME_SCREENING',
  'jd-analysis': 'RESUME_SCREENING',
  'resume-to-jd-matching': 'RESUME_SCREENING',
  'interview-question-generation': 'QUESTION_GENERATOR',
  'interview-answer-evaluation': 'AI_INTERVIEW',
};

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await req.json();
    const {
      provider = 'openrouter',
      prompt = '',
      systemPrompt = '',
      systemInstruction = '',
      messages = [],
      model,
      temperature = 0.7,
      maxTokens = 2048,
      task,
      allowPaidFallback = false,
    } = body;

    if (!prompt && (!messages || messages.length === 0)) {
      return new Response(
        JSON.stringify({ error: 'Missing prompt or messages array in request body.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Authoritative Server-side Authentication & Credit Enforcement
    const authHeader = req.headers.get('authorization') || req.headers.get('Authorization') || '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ success: false, code: 'AUTH_REQUIRED', error: 'Authentication bearer token is required.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!supabaseUrl || !supabaseAnonKey) {
      return new Response(
        JSON.stringify({ success: false, error: 'Supabase environment not configured on Edge Function.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();

    if (authError || !user) {
      return new Response(
        JSON.stringify({ success: false, code: 'SESSION_INVALID', error: 'Unauthorized: Invalid or expired session.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const featureToCharge = task ? TASK_TO_FEATURE_MAP[task] : null;
    if (featureToCharge) {
      const { data: creditResult, error: creditErr } = await userClient.rpc('consume_user_credits', {
        p_feature: featureToCharge,
        p_metadata: { task, provider },
        p_user_id: user.id,
      });

      if (creditErr || (creditResult && !creditResult.success)) {
        return new Response(
          JSON.stringify({
            success: false,
            code: 'INSUFFICIENT_CREDITS',
            error: creditResult?.error || creditErr?.message || 'Insufficient credits for AI operation.',
            ...creditResult,
          }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Resolve system prompt based on specific NavAI use case
    const resolvedSystemPrompt =
      systemPrompt || systemInstruction || (task && TASK_SYSTEM_PROMPTS[task]) || TASK_SYSTEM_PROMPTS['career-preparation'];

    // Provider routing
    if (provider.toLowerCase() === 'openrouter' || provider.toLowerCase() === 'qwen') {
      // If provider is qwen, prefer Qwen free open-weight model on OpenRouter
      const resolvedModel =
        model || (provider.toLowerCase() === 'qwen' ? 'qwen/qwen3.8-27b:free' : undefined);

      const result = await generateWithOpenRouter(prompt, {
        model: resolvedModel,
        systemPrompt: resolvedSystemPrompt,
        messages,
        temperature,
        maxTokens,
        allowPaidFallback,
      });

      return new Response(
        JSON.stringify({
          success: true,
          data: result,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Provider: Gemini
    if (provider.toLowerCase() === 'gemini') {
      const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
      if (!geminiApiKey) {
        return new Response(JSON.stringify({ error: 'GEMINI_API_KEY secret is not set in Supabase.' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const targetModel = model || 'gemini-3.5-flash-lite';
      const parts: any[] = [];
      const inlineData = body.inlineData;
      if (inlineData) {
        parts.push({
          inlineData: {
            mimeType: inlineData.mimeType || 'application/pdf',
            data: inlineData.data,
          },
        });
      }
      if (prompt) {
        parts.push({ text: prompt });
      }

      const requestPayload: any = {
        contents: [{ role: 'user', parts }],
      };

      if (resolvedSystemPrompt) {
        requestPayload.systemInstruction = {
          parts: [{ text: resolvedSystemPrompt }],
        };
      }

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestPayload),
        }
      );

      const geminiData = await geminiRes.json();
      if (!geminiRes.ok) {
        return new Response(JSON.stringify({ success: false, error: geminiData?.error?.message || 'Gemini error' }), {
          status: geminiRes.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const textOutput = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            text: textOutput,
            model: targetModel,
            raw: geminiData,
          },
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Provider: Groq
    if (provider.toLowerCase() === 'groq') {
      const groqApiKey = Deno.env.get('GROQ_API_KEY');
      if (!groqApiKey) {
        return new Response(JSON.stringify({ error: 'GROQ_API_KEY secret is not set in Supabase.' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const formattedMessages = [];
      if (resolvedSystemPrompt) {
        formattedMessages.push({ role: 'system', content: resolvedSystemPrompt });
      }
      if (messages && messages.length > 0) {
        formattedMessages.push(
          ...messages.map((m: any) => ({
            role: m.role === 'ai' ? 'assistant' : m.role,
            content: m.content,
          }))
        );
      } else if (prompt) {
        formattedMessages.push({ role: 'user', content: prompt });
      }

      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: model || 'openai/gpt-oss-120b',
          messages: formattedMessages,
          temperature,
          max_tokens: maxTokens || 1024,
        }),
      });

      const groqData = await groqRes.json();
      if (!groqRes.ok) {
        return new Response(JSON.stringify({ success: false, error: groqData?.error?.message || 'Groq error' }), {
          status: groqRes.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const content = groqData.choices?.[0]?.message?.content || '';
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            content,
            text: content,
            model: model || 'openai/gpt-oss-120b',
            raw: groqData,
          },
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({
        error: `Provider "${provider}" is currently not supported. Use "gemini", "groq", "openrouter", or "qwen".`,
      }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Internal Server Error';
    console.error('[AI Gateway] Edge Function Exception:', errorMessage);

    return new Response(
      JSON.stringify({
        success: false,
        error: errorMessage,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
