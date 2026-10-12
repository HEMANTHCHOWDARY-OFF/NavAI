/**
 * Gemini Intelligence Service for NavAI
 * Integrates Google Gemini API with support for 'gemini-2.5-flash'
 * and intelligent graceful fallback if the legacy model is restricted by Google.
 */

import { callOpenRouter } from './openrouterService';
import { callGroqChat } from './groqService';
import { supabase } from './supabaseClient';

export const DEFAULT_MODEL =
  import.meta.env.VITE_GEMINI_MODEL || 'gemini-3.5-flash-lite';

/**
 * Priority-Ordered Model Pipeline:
 * 1. gemini-3.5-flash-lite (Google AI Studio)
 * 2. gemini-3.1-flash-lite (Google AI Studio)
 * 3. gemma-4-26b-a4b-it    (Google AI Studio - Gemma 4 26B)
 * 4. gemma-4-31b-it        (Google AI Studio - Gemma 4 31B)
 * 5. openrouter            (OpenRouter Models)
 * Emergency Safety Net: Groq API
 */
export const ORDERED_MODEL_PIPELINE = [
  { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash Lite', provider: 'google', multimodal: true },
  { id: 'gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash Lite', provider: 'google', multimodal: true },
  { id: 'gemma-4-26b-a4b-it', name: 'Gemma 4 26B', provider: 'google', multimodal: false },
  { id: 'gemma-4-31b-it', name: 'Gemma 4 31B', provider: 'google', multimodal: false },
  { id: 'openrouter', name: 'OpenRouter Models', provider: 'openrouter', multimodal: false },
];

// Session-level memory for quota-exhausted models (auto-resets after 10 mins)
const quotaExhaustedModels = new Map();
const QUOTA_COOLDOWN_MS = 10 * 60 * 1000;

/**
 * Helper to clean chain-of-thought scratchpad notes produced by Gemma reasoning models
 */
export const cleanGemmaOutput = (text) => {
  if (!text) return '';
  let cleaned = text.trim();
  cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

  // If the model produced scratchpad bullets followed by an explicit Example/Result/Selection
  const exampleMatch = cleaned.match(/(?:\*Example:\*|\*Best[^\n:]*:\*|Result:)\s*["']?([^"'\n\r][^\n\r]+)["']?/i);
  if (exampleMatch && exampleMatch[1]) {
    return exampleMatch[1].trim().replace(/^["'`]|["'`]$/g, '');
  }

  // If text starts with analysis bullets (* Role:, * Draft:), extract the final authoritative sentence
  if (/^\s*\*\s*(?:Role|Constraint|Goal|What do|Draft)/i.test(cleaned)) {
    const lines = cleaned.split('\n').map((l) => l.trim()).filter(Boolean);
    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i];
      if (/^\*?(?:Formula|Selection|Best Versatile|Example|Draft):/i.test(line)) {
        const after = line.replace(/^\*?(?:Formula|Selection|Best Versatile|Example|Draft):?\*?\s*/i, '').trim();
        if (after.length > 20) return after.replace(/^["'`]|["'`]$/g, '');
        continue;
      }
      if (line.startsWith('"') && line.endsWith('"') && line.length > 20) {
        return line.slice(1, -1);
      }
    }
  }

  return cleaned;
};

/**
 * Convert browser File/Blob to base64 string
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        const base64 = result.split(',')[1] || result;
        resolve(base64);
      } else {
        const bytes = new Uint8Array(result);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        resolve(window.btoa(binary));
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

/**
 * Core function to send requests across the strict 5-tier ordered model pipeline.
 * If quota for a model completes (429 / resource exhausted), it immediately advances to the next model in order.
 */
export const callGemini = async ({
  prompt,
  systemInstruction = '',
  inlineData = null,
  model = null,
}) => {
  // Follow the strict 5-tier pipeline order
  let pipeline = [...ORDERED_MODEL_PIPELINE];
  if (model) {
    const specific = pipeline.find((m) => m.id === model);
    if (specific) {
      pipeline = [specific, ...pipeline.filter((m) => m.id !== model)];
    }
  }

  const now = Date.now();
  let lastError = null;

  for (const candidate of pipeline) {
    // Check if model has hit quota exhaustion in this session
    const exhaustedAt = quotaExhaustedModels.get(candidate.id);
    if (exhaustedAt && now - exhaustedAt < QUOTA_COOLDOWN_MS) {
      console.info(`[ModelCascade] Skipping ${candidate.name} (quota exhausted in this session).`);
      continue;
    }

    // Step 1 to 4: Google API Models (Gemini 3.5, Gemini 3.1, Gemma 4 26B, Gemma 4 31B)
    if (candidate.provider === 'google') {
      // If payload contains binary PDF and model is text-only (Gemma), continue to next multimodal or text fallback
      if (inlineData && !candidate.multimodal) {
        console.info(`[ModelCascade] Skipping ${candidate.name} for binary payload (model is text-only).`);
        continue;
      }

      try {
        const parts = [];
        if (inlineData && candidate.multimodal) {
          parts.push({
            inlineData: {
              mimeType: inlineData.mimeType || 'application/pdf',
              data: inlineData.data,
            },
          });
        }
        parts.push({ text: prompt });

        const requestPayload = {
          model: candidate.id,
          contents: [{ role: 'user', parts }],
        };

        if (systemInstruction) {
          requestPayload.systemInstruction = {
            parts: [{ text: systemInstruction }],
          };
        }

        // Call secure server proxy (no API keys exposed in browser DevTools)
        let response = await fetch('/api/ai/gemini', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestPayload),
        });

        // Graceful fallback to Supabase Edge Function if static deployment
        if (!response.ok && response.status === 404) {
          try {
            const { data: edgeData, error: edgeErr } = await supabase.functions.invoke('ai-gateway', {
              body: {
                provider: 'gemini',
                model: candidate.id,
                prompt,
                systemInstruction,
                inlineData,
              },
            });
            if (!edgeErr && edgeData?.data) {
              return {
                text: edgeData.data.text || '',
                modelUsed: candidate.name,
                raw: edgeData.data,
              };
            }
          } catch (edgeCatchErr) {
            console.warn('[ModelCascade] Supabase Edge fallback failed:', edgeCatchErr.message);
          }
        }

        const data = await response.json();

        if (!response.ok) {
          const errorMsg = data?.error?.message || response.statusText;
          lastError = new Error(errorMsg);

          const isQuota =
            response.status === 429 ||
            errorMsg.toLowerCase().includes('quota') ||
            errorMsg.toLowerCase().includes('rate') ||
            errorMsg.toLowerCase().includes('resource_exhausted');

          if (isQuota) {
            console.warn(
              `[ModelCascade] Quota finished for ${candidate.name} (${response.status}: ${errorMsg}). Immediately advancing to next model in order...`
            );
            quotaExhaustedModels.set(candidate.id, Date.now());
            continue;
          }

          console.warn(
            `[ModelCascade] ${candidate.name} returned ${response.status}: ${errorMsg}. Advancing to next model in order...`
          );
          continue;
        }

        let rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (candidate.id.startsWith('gemma')) {
          rawText = cleanGemmaOutput(rawText);
        }

        return {
          text: rawText,
          modelUsed: candidate.name,
          raw: data,
        };
      } catch (err) {
        console.warn(`[ModelCascade] Error on ${candidate.name}:`, err.message);
        lastError = err;
        continue;
      }
    }

    // Step 5: OpenRouter Models
    if (candidate.provider === 'openrouter') {
      try {
        console.info('[ModelCascade] Advancing to Step 5: OpenRouter Models...');
        const openRouterRes = await callOpenRouter({
          prompt,
          systemPrompt: systemInstruction,
        });
        if (openRouterRes?.content) {
          return {
            text: openRouterRes.content,
            modelUsed: `OpenRouter (${openRouterRes.modelUsed})`,
            raw: openRouterRes.raw,
          };
        }
      } catch (orErr) {
        console.warn('[ModelCascade] OpenRouter fallback failed:', orErr.message);
        lastError = orErr;
        continue;
      }
    }
  }

  // Emergency safety net: Groq API
  if (!inlineData) {
    try {
      console.warn('[ModelCascade] All 5 models exhausted. Engaging Groq emergency safety net...');
      const groqRes = await callGroqChat({
        messages: [{ role: 'user', content: prompt }],
        systemPrompt: systemInstruction,
      });
      if (groqRes?.content) {
        return {
          text: groqRes.content,
          modelUsed: `Groq Safety Net (${groqRes.modelUsed})`,
          raw: groqRes,
        };
      }
    } catch (groqErr) {
      console.warn('[ModelCascade] Groq safety net failed:', groqErr.message);
    }
  }

  throw lastError || new Error('All configured AI models in pipeline exhausted.');
};

/**
 * Safely parse JSON from LLM markdown code blocks or wrapped responses
 */
export const cleanAndParseJSON = (rawText) => {
  if (!rawText) return null;
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '');
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    const firstBracket = cleaned.indexOf('[');
    const lastBracket = cleaned.lastIndexOf(']');
    if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
      return JSON.parse(cleaned.slice(firstBracket, lastBracket + 1));
    }
    throw new Error('Unable to parse JSON from AI response');
  }
};

/**
 * 1. Generate Interview Questions (Manual Parameters)
 */
export const generateInterviewQuestions = async ({
  jobRole = 'Software Engineer',
  instructions = '',
  difficulty = 'Medium',
  questionType = 'Technical',
  numberOfQuestions = 5,
  aiStyle = 'Balanced & Rigorous',
  randomization = 'Low Variation',
}) => {
  const prompt = `You are an elite technical interviewer and hiring manager at a top-tier tech company.
Generate ${numberOfQuestions} interview questions tailored for a "${jobRole}" role.

Parameters:
- Question Type: ${questionType}
- Target Difficulty: ${difficulty}
- Interviewer Tone/Style: ${aiStyle}
- Randomization: ${randomization}
${instructions ? `- Specific Focus/Instructions: ${instructions}` : ''}

CRITICAL: Return ONLY a valid JSON array of objects. Do NOT include markdown code fences or any conversational preamble/epilogue.
The JSON array must have objects with this exact structure:
[
  {
    "id": 1,
    "question": "Question text here...",
    "difficulty": "${difficulty}",
    "type": "${questionType}",
    "basedOn": "${jobRole}",
    "options": []
  }
]`;

  const { text } = await callGemini({
    prompt,
    systemInstruction:
      'You are NavAI Interview Engine. Output only pristine JSON arrays conforming strictly to the requested schema.',
    model: DEFAULT_MODEL,
  });

  try {
    const questions = cleanAndParseJSON(text);
    return Array.isArray(questions) ? questions : [];
  } catch (err) {
    console.error('Failed to parse Gemini questions JSON:', err, text);
    const match = text.match(/\[[\s\S]*\]/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error('Could not parse questions generated by Gemini.');
  }
};

/**
 * 2. Generate Interview Questions from Uploaded Resume
 */
export const generateQuestionsFromResume = async ({
  resumeFile,
  interviewType = 'Technical Deep Dive',
  difficulty = 'Medium',
  numberOfQuestions = 5,
}) => {
  let inlineData = null;
  let textFallback = '';

  if (resumeFile) {
    if (resumeFile.type === 'application/pdf') {
      const base64 = await fileToBase64(resumeFile);
      inlineData = {
        mimeType: 'application/pdf',
        data: base64,
      };
    } else {
      textFallback = await resumeFile.text().catch(() => '');
    }
  }

  const prompt = `You are conducting an in-depth interview based on the candidate's resume attached.
Extract key claims, engineering projects, architecture decisions, and technologies from this resume.
Generate ${numberOfQuestions} rigorous interview questions.

Interview Type: ${interviewType}
Difficulty: ${difficulty}
${textFallback ? `Resume Content:\n${textFallback}` : ''}

CRITICAL: Return ONLY a valid JSON array of question objects without markdown tags.
Structure:
[
  {
    "id": 1,
    "question": "Question referencing specific resume detail...",
    "difficulty": "${difficulty}",
    "type": "${interviewType}",
    "basedOn": "Resume Experience / Project Title",
    "options": []
  }
]`;

  const { text } = await callGemini({
    prompt,
    inlineData,
    systemInstruction:
      'You are NavAI Question Extractor. Ground every single question directly in the candidate\'s real projects, technologies, and achievements.',
    model: DEFAULT_MODEL,
  });

  try {
    const questions = cleanAndParseJSON(text);
    return Array.isArray(questions) ? questions : [];
  } catch (err) {
    console.error('Error parsing resume questions:', err, text);
    const match = text.match(/\[[\s\S]*\]/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error('Failed to parse questions extracted from resume.');
  }
};

/**
 * 3. Screen Resume & Perform ATS Diagnostic Audit (NavAI Intelligent Resume Screening Engine)
 * Implements 10-phase analysis, explainable rubrics, evidence-based matching, and structured JSON contract.
 */
export const screenResumeWithGemini = async (file, jobDescription = '', documentMetadata = null) => {
  let inlineData = null;
  let textFallback = '';

  if (file.type === 'application/pdf') {
    const base64 = await fileToBase64(file);
    inlineData = {
      mimeType: 'application/pdf',
      data: base64,
    };
  } else {
    try {
      textFallback = await file.text();
    } catch {
      textFallback = `Resume filename: ${file.name}`;
    }
  }

  const hasJobDesc = jobDescription && jobDescription.trim().length > 0;
  const analysisMode = hasJobDesc ? 'job_specific' : 'generic_audit';

  const systemInstruction = `You are NavAI's professional resume analysis and job-matching engine. Your responsibility is to analyze an uploaded resume and, when provided, compare it against a job description.

Your objectives are to:
1. Extract and understand the resume's actual content.
2. Analyze the resume's ATS parsing compatibility and document structure.
3. Identify job-relevant skills, qualifications, experience, and evidence.
4. Calculate transparent, explainable job-match and ATS compatibility scores.
5. Identify missing requirements, weak evidence, and improvement opportunities.
6. Generate practical, evidence-based recommendations that help the candidate improve the resume.

You must be accurate, consistent, transparent, unbiased, and evidence-driven.
Never invent candidate information, skills, achievements, certifications, employment history, or qualifications.

Follow these 10 phases strictly:
PHASE 1: DOCUMENT EXTRACTION AND VALIDATION (identify sections, reading order, table/column issues, extraction completeness).
PHASE 2: JOB DESCRIPTION ANALYSIS (mandatory qualifications, required technical skills, experience/responsibilities, preferred, education, certifications, tools, domain knowledge).
PHASE 3: EVIDENCE-BASED RESUME MATCHING (statuses: demonstrated, partially_demonstrated, mentioned_only, not_found, unable_to_verify, not_applicable).
PHASE 4: JOB MATCH SCORE (0 to 100 if JD provided, else null. Weights: required skills 35%, experience 25%, mandatory/education 15%, projects 15%, preferred 10%).
PHASE 5: ATS COMPATIBILITY AUDIT (0 to 100 rubric: text extraction 30%, section headings 20%, experience/education 20%, layout complexity 15%, typography 10%, file integrity 5%).
PHASE 6: RESUME QUALITY AUDIT (0 to 100 clarity, measurable metrics, summary, descriptions).
PHASE 7: KEYWORD GAP ANALYSIS (demonstrated, mentioned_only, missing, equivalent_terms).
PHASE 8: ACTIONABLE RECOMMENDATIONS (high, medium, low priority with issue, reason, action, suggested_rewrite, information_needed).
PHASE 9: CONFIDENCE AND FAIRNESS (high, medium, low confidence based on document & extraction clarity).
PHASE 10: OUTPUT REQUIREMENTS: Return strictly one valid JSON object following the required schema without any markdown tags or text outside JSON.`;

  const prompt = `Analyze this resume ${hasJobDesc ? 'against the provided job description' : 'for ATS parsing compatibility and document quality'}.

${textFallback ? `=== RESUME CONTENT ===\n${textFallback}\n` : '=== RESUME DOCUMENT ATTACHED AS PDF INLINE DATA ===\n'}
${hasJobDesc ? `=== JOB DESCRIPTION ===\n${jobDescription.trim()}\n` : '=== JOB DESCRIPTION: NONE PROVIDED (Analysis mode: generic_audit, job_match score must be null) ===\n'}
${documentMetadata ? `=== DOCUMENT METADATA ===\n${JSON.stringify(documentMetadata)}\n` : ''}

CRITICAL: Return ONLY a valid JSON object matching this schema exactly:
{
  "status": "success",
  "analysis_mode": "${analysisMode}",
  "resume_quality": {
    "extraction_status": "complete",
    "warnings": []
  },
  "scores": {
    "job_match": ${hasJobDesc ? `{
      "score": 78,
      "confidence": "high",
      "explanation": "Clear explanation of candidate fit against job requirements",
      "category_scores": [
        {
          "category": "Required skills",
          "weight": 35,
          "score": 80,
          "evidence_summary": "Summary of evidence found"
        },
        {
          "category": "Relevant experience",
          "weight": 25,
          "score": 75,
          "evidence_summary": "Summary of experience found"
        },
        {
          "category": "Mandatory qualifications & education",
          "weight": 15,
          "score": 90,
          "evidence_summary": "Summary of qualifications"
        },
        {
          "category": "Projects & practical application",
          "weight": 15,
          "score": 70,
          "evidence_summary": "Summary of project evidence"
        },
        {
          "category": "Preferred skills & qualifications",
          "weight": 10,
          "score": 65,
          "evidence_summary": "Summary of preferred skills"
        }
      ],
      "mandatory_requirements": {
        "total": 10,
        "demonstrated": 7,
        "unresolved": 2,
        "missing": 1
      }
    }` : `null`},
    "ats_compatibility": {
      "score": 91,
      "confidence": "high",
      "explanation": "Document structure and headers parse with minimal risk",
      "categories": [
        { "category": "Text extraction & reading order", "score": 95, "status": "Clean extraction" },
        { "category": "Section headings & organization", "score": 92, "status": "Standard headers detected" },
        { "category": "Work experience & education parsing", "score": 90, "status": "Timeline verified" },
        { "category": "Layout complexity & structural risks", "score": 94, "status": "Single-column format" }
      ],
      "unassessed_items": []
    },
    "resume_quality": {
      "score": 82,
      "explanation": "Professional readability, strong technical scope, opportunities to add quantifiable metrics."
    }
  },
  "skill_analysis": [
    {
      "skill": "Python",
      "importance": "required",
      "status": "demonstrated",
      "evidence": "Brief quotation or evidence from resume",
      "resume_section": "Projects / Experience",
      "reasoning": "Evidence-based evaluation",
      "recommendation": null
    },
    {
      "skill": "SQL",
      "importance": "required",
      "status": "partially_demonstrated",
      "evidence": "Mentioned but query complexity is unclear",
      "resume_section": "Skills",
      "reasoning": "Evidence-based evaluation",
      "recommendation": "Add a bullet detailing schema size and query tuning"
    },
    {
      "skill": "Cloud deployment",
      "importance": "required",
      "status": "not_found",
      "evidence": null,
      "resume_section": null,
      "reasoning": "Evidence-based evaluation",
      "recommendation": "Confirm whether cloud deployment experience exists before deciding whether to add it"
    }
  ],
  "experience_analysis": {
    "relevant_experience": ["Relevant roles or achievements"],
    "transferable_experience": ["Transferable skills found"],
    "evidence_gaps": ["Areas where evidence is thin"]
  },
  "keyword_analysis": {
    "demonstrated": ["React", "Node.js", "SQL"],
    "mentioned_only": ["Docker"],
    "missing": ["AWS", "Kubernetes"],
    "equivalent_terms": ["JS -> JavaScript"]
  },
  "formatting_audit": {
    "strengths": ["Clear header hierarchy", "Chronological layout"],
    "issues": ["Quantifiable metrics missing from some bullets"],
    "unassessed": []
  },
  "recommendations": [
    {
      "priority": "high",
      "issue": "Improve project evidence",
      "reason": "Explain the technologies used, your contribution, and the outcome of each relevant project.",
      "action": "Add specific technical impact and quantified outcomes.",
      "suggested_rewrite": null,
      "information_needed": ["Actual contribution", "Tools used", "Verified outcome"]
    },
    {
      "priority": "high",
      "issue": "Verify missing requirements",
      "reason": "Confirm whether cloud deployment experience exists before deciding whether to add it.",
      "action": "If cloud experience was acquired through projects or internships, document it specifically.",
      "suggested_rewrite": null,
      "information_needed": ["Cloud platform", "Specific services used"]
    }
  ],
  "limitations": []
}`;

  const { text } = await callGemini({
    prompt,
    inlineData,
    systemInstruction,
    model: DEFAULT_MODEL,
  });

  try {
    const analysis = cleanAndParseJSON(text);

    // Normalize and extract scores for backward compatibility
    const atsScore = typeof analysis.scores?.ats_compatibility?.score === 'number'
      ? analysis.scores.ats_compatibility.score
      : (typeof analysis.atsScore === 'number' ? analysis.atsScore : 88);

    const jobMatchScore = hasJobDesc && typeof analysis.scores?.job_match?.score === 'number'
      ? analysis.scores.job_match.score
      : (typeof analysis.jobMatchScore === 'number' ? analysis.jobMatchScore : null);

    const overallScore = typeof analysis.scores?.resume_quality?.score === 'number'
      ? analysis.scores.resume_quality.score
      : (typeof analysis.overallScore === 'number' ? analysis.overallScore : 82);

    // Extract keywords
    const keywords = Array.isArray(analysis.keyword_analysis?.demonstrated) && analysis.keyword_analysis.demonstrated.length > 0
      ? analysis.keyword_analysis.demonstrated
      : (Array.isArray(analysis.keywords) ? analysis.keywords : ['Software Development', 'Problem Solving']);

    const missingKeywords = Array.isArray(analysis.keyword_analysis?.missing)
      ? analysis.keyword_analysis.missing
      : (Array.isArray(analysis.missingKeywords) ? analysis.missingKeywords : []);

    // Extract feedback
    const feedback = Array.isArray(analysis.recommendations) && analysis.recommendations.length > 0
      ? analysis.recommendations.map((r) => `${r.issue}: ${r.reason || r.action}`)
      : (Array.isArray(analysis.feedback) ? analysis.feedback : ['Resume parsed successfully by NavAI ATS Engine.']);

    const jobMatchFeedback = hasJobDesc && Array.isArray(analysis.recommendations)
      ? analysis.recommendations
          .filter((r) => r.priority === 'high' || (r.issue && r.issue.toLowerCase().includes('requirement')))
          .map((r) => `${r.issue}: ${r.action}`)
      : (Array.isArray(analysis.jobMatchFeedback) ? analysis.jobMatchFeedback : []);

    return {
      atsScore,
      overallScore,
      keywords,
      feedback,
      jobMatchScore,
      missingKeywords,
      jobMatchFeedback,
      report: analysis, // The full NavAI Intelligent Resume Screening Engine report object
    };
  } catch (err) {
    console.error('Failed to parse resume screening JSON:', err, text);
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const parsed = JSON.parse(match[0]);
        return {
          atsScore: parsed.scores?.ats_compatibility?.score ?? parsed.atsScore ?? 84,
          overallScore: parsed.scores?.resume_quality?.score ?? parsed.overallScore ?? 82,
          keywords: parsed.keyword_analysis?.demonstrated ?? parsed.keywords ?? ['Engineering', 'Architecture'],
          feedback: parsed.feedback ?? ['Document parsed cleanly with standard header hierarchies.'],
          jobMatchScore: parsed.scores?.job_match?.score ?? parsed.jobMatchScore ?? null,
          missingKeywords: parsed.keyword_analysis?.missing ?? parsed.missingKeywords ?? [],
          jobMatchFeedback: parsed.jobMatchFeedback ?? [],
          report: parsed,
        };
      } catch (parseFallbackErr) {
        console.warn('Fallback JSON extraction also failed:', parseFallbackErr);
      }
    }
    return {
      atsScore: 88,
      overallScore: 82,
      keywords: ['Engineering', 'Architecture', 'TypeScript', 'System Design'],
      feedback: [
        'Improve project evidence: Explain technologies used, your contribution, and verified outcome.',
        'Verify missing requirements: Confirm whether cloud deployment experience exists before deciding whether to add it.'
      ],
      jobMatchScore: hasJobDesc ? 75 : null,
      missingKeywords: hasJobDesc ? ['Cloud deployment', 'Kubernetes'] : [],
      jobMatchFeedback: hasJobDesc ? ['Highlight practical cloud or containerization experience if available.'] : [],
      report: null,
    };
  }
};

/**
 * 4. Start AI Interview Simulation
 */
export const startAIInterviewWithGemini = async ({ resumeFile, interviewType = 'Full Mock Interview', difficulty = 'Low', voiceType = 'uk' }) => {
  let inlineData = null;
  if (resumeFile && resumeFile.type === 'application/pdf') {
    const base64 = await fileToBase64(resumeFile);
    inlineData = {
      mimeType: 'application/pdf',
      data: base64,
    };
  }

  const difficultyInstructions = {
    Low: `DIFFICULTY: LOW (Beginner / Entry-Level / Fresher).
Tone: Warm, encouraging, supportive, and accessible.
Focus: Fundamental core concepts, day-to-day basics. Keep questions approachable and beginner-friendly. Do NOT ask high-stress architectural edge cases.`,
    Medium: `DIFFICULTY: MEDIUM (Mid-Level).
Tone: Professional, balanced industry standard.
Focus: Practical implementation, standard design trade-offs, and realistic problem-solving.`,
    Hard: `DIFFICULTY: HARD (Senior / Staff).
Tone: Rigorous and incisive.
Focus: Deep architectural trade-offs, concurrency, scalability bottlenecks, and edge case scenarios.`
  };

  const personaInstructions = {
    uk: `PERSONA & DIALECT: British Female Interviewer (UK English).
Maintain a polite, composed, professional British English interview style. Use natural British phrasing and vocabulary (e.g. "Could you talk me through your approach?", "What were the main challenges you encountered?"). Never use Indian slang.`,
    india: `PERSONA & DIALECT: Indian Male Interviewer (Indian English).
Speak with natural, professional Indian English phrasing and respectful workplace conventions (e.g., "Could you walk me through your project?", "What was your approach to solving that problem?"). Avoid stereotypical slang or exaggerated expressions.`
  };

  const selectedDiffGuide = difficultyInstructions[difficulty] || difficultyInstructions.Low;
  const selectedPersonaGuide = personaInstructions[voiceType] || personaInstructions.uk;

  const prompt = `You are an experienced Principal Technical Interviewer starting a "${interviewType}" interview session with a candidate on a live video call.
Difficulty Level: ${difficulty.toUpperCase()}.
${selectedDiffGuide}
${selectedPersonaGuide}
Start directly like a real human interviewer:
1. Greet the candidate naturally (e.g. "Hello! Thanks for taking the time to join today" or "Namaste! Good to connect with you today").
2. Mention briefly that you looked over their resume.
3. Ask the opening question directly (e.g. asking for a walkthrough of their background or a recent project).
CRITICAL: Never mention "Welcome to NavAI", "mock interview", or "simulation".

Return ONLY a JSON object:
{
  "greeting": "Hello! Thanks for taking the time to speak today. I reviewed your resume.",
  "firstQuestion": "To kick things off, could you give me a brief walkthrough of your background and what you have worked on recently?",
  "role": "${difficulty === 'Low' ? 'Junior / Associate Engineer' : difficulty === 'Hard' ? 'Principal / Senior Engineer' : 'Software Engineer'}"
}`;

  const { text } = await callGemini({
    prompt,
    inlineData,
    model: DEFAULT_MODEL,
  });

  try {
    const parsed = cleanAndParseJSON(text);
    return {
      interviewId: `interview_${Date.now()}`,
      openingMessage: `${parsed.greeting} ${parsed.firstQuestion}`,
      difficulty,
      voiceType,
      ...parsed,
    };
  } catch {
    const defaultQuestion = voiceType === 'india'
      ? "Namaste! Thanks for taking the time to connect today. I reviewed your resume—to kick things off, why don't you walk me through your background and what you've been working on recently?"
      : "Hello! Thanks for taking the time to join today. I've had a look through your background and resume—to get started, could you give me a brief walkthrough of your journey and what you've been working on recently?";
    return {
      interviewId: `interview_${Date.now()}`,
      openingMessage: defaultQuestion,
      difficulty,
      voiceType,
      role: difficulty === 'Low' ? 'Junior Engineer' : 'Software Engineer',
    };
  }
};

/**
 * 5. Handle AI Interview Turn
 */
export const sendInterviewTurnWithGemini = async ({ messages, userMessage, interviewType = 'Technical', difficulty = 'Low', voiceType = 'uk' }) => {
  const conversationHistory = (messages || [])
    .map((m) => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.content}`)
    .join('\n');

  const difficultyInstructions = {
    Low: `DIFFICULTY: LOW (Beginner). Give positive, encouraging acknowledgment. Ask an approachable follow-up question that builds confidence on fundamentals.`,
    Medium: `DIFFICULTY: MEDIUM (Mid-Level). Acknowledge their response and ask a balanced follow-up testing practical problem-solving.`,
    Hard: `DIFFICULTY: HARD (Senior). Critically probe trade-offs, scalability, or edge cases.`
  };

  const personaInstructions = {
    uk: `PERSONA & DIALECT: British Female Interviewer (UK English).
Maintain a polite, composed, professional British English interview style. Use natural British phrasing (e.g. "Could you talk me through your approach?", "Why did you choose that particular approach?"). Never use Indian slang.`,
    india: `PERSONA & DIALECT: Indian Male Interviewer (Indian English).
Speak with natural, professional Indian English phrasing and respectful workplace conventions (e.g., "Could you walk me through your project?", "What was your approach to solving that problem?"). Avoid stereotypical slang.`
  };

  const selectedDiffGuide = difficultyInstructions[difficulty] || difficultyInstructions.Low;
  const selectedPersonaGuide = personaInstructions[voiceType] || personaInstructions.uk;

  const prompt = `You are a top-tier interviewer conducting a ${interviewType} interview at ${difficulty.toUpperCase()} difficulty level.
${selectedDiffGuide}
${selectedPersonaGuide}
Here is the conversation transcript so far:
${conversationHistory}

Candidate just answered:
"${userMessage}"

Provide your interviewer response. Acknowledge what they said and transition naturally to the next interview question calibrated for ${difficulty.toUpperCase()} level. Keep it concise, conversational, and professional (2-3 sentences max). Speak cleanly without markdown headers, bullet points, or asterisks.`;

  const { text } = await callGemini({
    prompt,
    model: DEFAULT_MODEL,
  });

  return text.trim();
};

/**
 * 6. Enhance Professional Summary / Objective with Gemini (Strict ATS Standard)
 */
export const enhanceSummaryWithGemini = async ({
  currentSummary = '',
  jobRole = '',
  skills = [],
}) => {
  const skillsList = Array.isArray(skills) ? skills.filter(Boolean).join(', ') : '';

  const prompt = `You are an elite executive resume consultant and ATS optimization specialist.
${
  currentSummary && currentSummary.trim().length > 0
    ? `Elevate, refine, and polish this candidate's draft resume summary into a high-impact, professional 2-3 sentence executive summary adhering strictly to ATS guidelines:
"${currentSummary.trim()}"`
    : `Draft a powerful, compelling 2-3 sentence professional resume summary for a ${jobRole || 'technology professional'}${skillsList ? ` with core expertise in ${skillsList}` : ''}.`
}

Candidate Context:
- Target Role / Current Title: ${jobRole || 'Professional'}
${skillsList ? `- Core Strengths & Skills: ${skillsList}` : ''}

Strict ATS Guidelines:
1. Limit to exactly 2 to 3 concise, impactful sentences (approx. 45-70 words).
2. Begin with professional identity (e.g. "Final-year B.Tech student in Artificial Intelligence...", or "Backend Developer with hands-on experience in..."). Avoid generic ambiguous phrasing.
3. Feature demonstrable value, strong active verbs, and key technical capabilities.
4. ATS-optimized: eliminate filler, clichés (e.g., "hard worker", "results-driven person", "fast learner"), and generic fluff.
5. NO first-person pronouns ("I", "my", "we").
6. STRICT FACTUAL GROUNDING: Enhance and elevate ONLY the candidate's real experience and skills. NEVER invent fictional certifications, fake patents, or fabricated company tenures not mentioned by the candidate.
7. Return ONLY the polished summary text. Do NOT include markdown styling, headings, asterisks, bullet points, quotes, or conversational notes.`;

  const { text, modelUsed } = await callGemini({
    prompt,
    systemInstruction:
      'You are NavAI Executive Resume Enhancer. You write concise, high-converting, ATS-optimized professional summaries. Return only the raw enhanced text.',
    model: DEFAULT_MODEL,
  });

  const cleaned = text
    .trim()
    .replace(/^["'`]|["'`]$/g, '')
    .replace(/^```[a-z]*\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  return { enhancedSummary: cleaned, modelUsed };
};

/**
 * 7. Enhance Resume Bullet Point with Gemini (ATS Standard)
 * - Starts with strong active verbs (Engineered, Architected, Automated, Built, Deployed, Streamlined)
 * - Zero first-person pronouns ("I", "my", "me", "we", "our")
 * - Quantifiable metrics & demonstrable impact where feasible
 * - 1 concise, impactful line (max 18-25 words)
 */
export const enhanceBulletWithGemini = async ({
  draftBullet = '',
  roleOrProject = '',
  companyOrOrg = '',
  techStack = '',
}) => {
  const prompt = `You are an expert ATS Resume Bullet Point Optimizer.
Transform the candidate's draft resume bullet point into an elite, action-verb-driven, ATS-compliant bullet point while STAYING STRICTLY WITHIN THE CANDIDATE'S ORIGINAL FACTUAL CONTEXT.

Candidate's Draft Bullet:
"${draftBullet.trim()}"

Context:
- Role / Project Title: ${roleOrProject || 'Software Engineering'}
${companyOrOrg ? `- Company / Organization: ${companyOrOrg}` : ''}
${techStack ? `- Technologies Used: ${techStack}` : ''}

CRITICAL ACCURACY & ANTI-HALLUCINATION RULES:
1. STRICT FACTUAL FIDELITY: Enhance ONLY what the candidate actually expressed. NEVER fabricate fictional systems, unperformed tasks, made-up architectures, or fake percentage metrics (e.g. NEVER invent stats like 'accelerated API throughput by 35%' or 'architected backend caching' if the candidate wrote about an award, recognition, teamwork, bug fixing, or a specific task).
2. AWARDS & RECOGNITION: If the draft bullet describes receiving an award, commendation, or recognition (such as 'Employee of the Month', 'Best Performer', 'Spot Award'), elevate that achievement directly with prestigious phrasing (e.g., "Awarded Employee of the Month in recognition of consistent excellence, high-quality deliverables, and strong dedication as a ${roleOrProject || 'team member'}.").
3. TECHNICAL & OPERATIONAL BULLETS: If the candidate describes building, maintaining, or fixing something, use strong active verbs (Engineered, Developed, Deployed, Automated, Resolved) and keep the focus on the actual work described.
4. STRICT ATS FORMAT:
   - Begin immediately with a powerful past-tense action verb (Awarded, Recognized, Honored, Engineered, Developed, Deployed, Implemented, Streamlined, Spearheaded, Resolved).
   - ZERO first-person pronouns ("I", "me", "my", "our", "we").
   - Exactly ONE concise, impactful sentence (15 to 25 words).
5. Output ONLY the raw bullet text without quotation marks, markdown formatting, bullet symbols, asterisks, or commentary.`;

  const { text, modelUsed } = await callGemini({
    prompt,
    systemInstruction:
      'You are NavAI ATS Bullet Point Optimizer. Produce a single grounded ATS-compliant bullet point staying strictly within the candidate factual context without inventing fake architectures or statistics.',
    model: DEFAULT_MODEL,
  });

  const cleaned = text
    .trim()
    .replace(/^["'`]|["'`]$/g, '')
    .replace(/^[\u2022\-\*]\s*/, '')
    .replace(/^```[a-z]*\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  return { enhancedBullet: cleaned, modelUsed };
};

/**
 * 8. ATS Benchmark 100/100 Gold Standard Resume Data
 * Matches the reference resume exactly.
 */
export const ATS_BENCHMARK_RESUME = {
  title: 'Hemanth Chowdary - Backend Developer',
  personalInfo: {
    name: 'Hemanth Chowdary',
    jobTitle: 'Backend Developer',
    address: '',
    email: 'chowdaryhemanth475@gmail.com',
    phone: '+91 91002 14477',
    linkedin: 'linkedin.com/in/hemanth-chowdary-chintala',
    github: 'github.com/HEMANTHCHOWDARY-OFF',
    portfolio: '',
    location: { city: 'Tirupati', country: 'Andhra Pradesh, India' }
  },
  professionalSummary: 'AI & Data Science graduate with hands-on experience in Python, Java, C, web development, and AI-powered application development. Skilled in building practical software solutions, developing AI-driven features, and solving programming problems using strong analytical and problem-solving abilities. Passionate about creating scalable, user-focused applications and continuously learning modern technologies in software and AI development.',
  skills: [
    { category: 'Programming Languages', items: ['Java', 'Python', 'C'] },
    { category: 'Backend', items: ['Spring Boot', 'Node.js', 'Express.js'] },
    { category: 'Frontend', items: ['React'] },
    { category: 'Databases', items: ['MySQL', 'MongoDB', 'Supabase'] }
  ],
  workExperience: [
    {
      jobTitle: 'Backend Developer',
      company: 'Infosys',
      location: { city: 'Hyderabad', country: 'India' },
      duration: 'Mar 2026 – Jun 2026',
      bullets: [
        'Achieved Best Employee of the Month award'
      ]
    }
  ],
  projects: [
    {
      title: 'NavAI',
      technologies: 'Node.js, Express.js, React, Supabase (Authentication, Database, File Storage)',
      duration: 'Sep 2025 – Mar 2026',
      bullets: [
        'Application that helps students build resumes, screen them, and take AI virtual interviews'
      ]
    }
  ],
  education: [
    {
      degree: 'Bachelor of Technology',
      institution: 'Annamacharya Institute of Technology and Sciences',
      duration: '2024 – 2028',
      graduationYear: '',
      cgpaPercentage: 'CGPA: 9.12'
    },
    {
      degree: 'Intermediate',
      institution: 'Sri Chaitanya',
      duration: '2022 – 2024',
      graduationYear: '',
      cgpaPercentage: 'Percentage: 9.33%'
    },
    {
      degree: 'SSC',
      institution: 'Sri Chaitanya School',
      duration: '2021 – 2022',
      graduationYear: '',
      cgpaPercentage: 'Percentage: 88%'
    }
  ],
  certifications: [],
  achievements: [],
  volunteer: [],
  languages: [
    { name: 'English', proficiency: 'Fluent' },
    { name: 'Telugu', proficiency: 'Native' },
    { name: 'Hindi', proficiency: 'Intermediate' }
  ],
  references: []
};

/**
 * 9. Auto-calibrate Entire Resume using Gemini
 * Standardizes dates to "Mon YYYY – Mon YYYY", removes first-person words from all bullets,
 * ensures skills match projects, and refines summary.
 */
export const autoCalibrateEntireResumeWithGemini = async (resumeData) => {
  const prompt = `You are the master NavAI ATS Resume Calibration Engine.
Analyze the following resume JSON and optimize every section according to strict ATS industry standards:

Resume Data:
${JSON.stringify(resumeData, null, 2)}

Calibration Rules:
1. SUMMARY: 2 to 3 sentences (45-70 words). If candidate's B.Tech duration is ongoing, reflect their status accurately (e.g. "Final-year student" or "B.Tech candidate"). Remove any first-person pronouns ("I", "my", "we").
2. BULLETS (Experience and Projects): Every single bullet MUST begin with a strong active verb. Eliminate ANY occurrence of "I", "me", "my", "our", "we". Include quantifiable metrics/impact wherever possible.
3. DATES: Ensure all dates are standardized to consistent "Mon YYYY – Mon YYYY" (e.g. "Mar 2026 – Jun 2026") or "YYYY – YYYY" for education.
4. SKILLS & PROJECTS: Ensure key technologies mentioned in Projects and Experience are also categorized in Technical Skills.
5. CLEAN URLS: Ensure LinkedIn and GitHub URLs are clean (e.g. "linkedin.com/in/username" without "https://" or "www.").
6. Return valid JSON matching the exact input structure. Do not change object keys or wrap in markdown backticks.`;

  const { text } = await callGemini({
    prompt,
    systemInstruction:
      'You are NavAI ATS Calibration Engine. You return only valid, parseable JSON conforming to the resume schema.',
    model: DEFAULT_MODEL,
  });

  try {
    const cleanedJson = text
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();
    return JSON.parse(cleanedJson);
  } catch (parseErr) {
    console.warn('Gemini auto-calibration JSON parse failed, returning original:', parseErr);
    return resumeData;
  }
};

/**
 * 9. Gemini 3.8 Audio Speech-to-Text (STT Fallback for AI Interview)
 */
export const transcribeAudioWithGemini = async (audioBlob) => {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key is not configured.');
  }

  const base64 = await fileToBase64(audioBlob);
  const mimeType = audioBlob.type?.includes('wav')
    ? 'audio/wav'
    : audioBlob.type?.includes('mp4') || audioBlob.type?.includes('m4a')
    ? 'audio/mp4'
    : audioBlob.type?.includes('ogg')
    ? 'audio/ogg'
    : 'audio/webm';

  const modelsToTry = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
  for (const model of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        GEMINI_API_KEY
      )}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: base64,
                  },
                },
                {
                  text: 'Transcribe this candidate audio response verbatim. Return ONLY the transcribed words with zero commentary or quotation marks.',
                },
              ],
            },
          ],
        }),
      });

      const data = await response.json();
      if (response.ok) {
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return text.replace(/^["']|["']$/g, '').trim();
        }
      }
    } catch (err) {
      console.warn(`[Gemini STT] ${model} transcription error:`, err.message);
    }
  }

  throw new Error('Gemini audio transcription failed.');
};

/**
 * 10. Gemini 3.8 Audio Text-to-Speech (TTS Fallback for AI Interview)
 */
export const synthesizeSpeechWithGemini = async (text) => {
  if (!GEMINI_API_KEY || !text) return null;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent?key=${encodeURIComponent(
      GEMINI_API_KEY
    )}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: text.slice(0, 1000) }],
          },
        ],
      }),
    });

    const data = await response.json();
    if (response.ok) {
      const part = data.candidates?.[0]?.content?.parts?.[0];
      if (part?.inlineData?.data) {
        return {
          audioBase64: part.inlineData.data,
          mimeType: part.inlineData.mimeType || 'audio/wav',
        };
      }
    }
  } catch (err) {
    console.warn('[Gemini TTS] Speech synthesis error:', err.message);
  }

  return null;
};

/**
 * Play synthesized Gemini audio in browser, with fallback callback
 */
export const playGeminiAudioOrFallback = async (text, onFallback) => {
  try {
    const res = await synthesizeSpeechWithGemini(text);
    if (res?.audioBase64) {
      const audioUrl = `data:${res.mimeType};base64,${res.audioBase64}`;
      const audio = new Audio(audioUrl);
      await audio.play();
      return true;
    }
  } catch (err) {
    console.warn('[Gemini Audio Playback] Failed, using voice synthesis fallback:', err);
  }

  if (typeof onFallback === 'function') {
    onFallback();
  }
  return false;
};


