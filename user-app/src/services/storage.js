/**
 * NavAI Supabase Storage Service
 * Manages private file storage in bucket 'navai-files' with strict retention policies:
 * - Resume Builder: Max 2 resumes per user (retains newest 2, purges older ones).
 * - Interview Question Generator: Max 2 complete generations per user (retains newest 2, purges older ones).
 * - AI Interview & Resume Screening: ZERO permanent files.
 *
 * Security: Uses Supabase Auth session for user_id. Never trusts frontend user_id parameter.
 * Uses short-lived signed URLs for downloads (NO public bucket or permanent URLs).
 */

import { supabase } from '../utils/supabaseClient.js';

export const BUCKET_NAME = 'navai-files';
export const MAX_RESUMES_PER_USER = 2;
export const MAX_QUESTION_GENERATIONS_PER_USER = 2;
export const MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export const ALLOWED_RESUME_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const ALLOWED_RESUME_EXTENSIONS = ['pdf', 'doc', 'docx'];

/**
 * Helper to get currently authenticated user from Supabase session
 */
export const getAuthenticatedUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    throw new Error('Authentication required. Please log in to manage files.');
  }
  return user;
};

/**
 * Validate resume file properties before upload
 */
export const validateResumeFile = (file) => {
  if (!file) {
    throw new Error('No file provided for upload.');
  }

  // 1. File size validation
  if (file.size > MAX_RESUME_SIZE_BYTES) {
    throw new Error(`File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds the 10MB limit.`);
  }

  // 2. Extension validation
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!extension || !ALLOWED_RESUME_EXTENSIONS.includes(extension)) {
    throw new Error(`Invalid file extension ".${extension}". Allowed formats: PDF, DOC, DOCX.`);
  }

  // 3. MIME type validation (allow octet-stream fallback only if extension matches docx/doc)
  if (!ALLOWED_RESUME_MIME_TYPES.includes(file.type) && file.type !== 'application/octet-stream') {
    throw new Error(`Invalid MIME type "${file.type}". Allowed formats: PDF, DOC, DOCX.`);
  }

  return { extension, sanitizedName: file.name.replace(/[^a-zA-Z0-9._-]/g, '_') };
};

// =========================================================================
// RESUME BUILDER STORAGE & RETENTION
// =========================================================================

/**
 * Upload a resume to Supabase Storage and enforce the 2-resume retention limit
 */
export const uploadResume = async (file) => {
  const user = await getAuthenticatedUser();
  const { extension, sanitizedName } = validateResumeFile(file);

  const resumeId = crypto.randomUUID();
  const storagePath = `users/${user.id}/resumes/${resumeId}/original.${extension}`;

  // 1. Upload to Supabase Storage (Private bucket)
  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(storagePath, file, {
      contentType: file.type || 'application/pdf',
      upsert: false,
    });

  if (uploadError) {
    console.error('[Storage Service] Upload failed:', uploadError);
    throw new Error(`Storage upload failed: ${uploadError.message}`);
  }

  // 2. Insert metadata into PostgreSQL 'resumes' table
  const { data: metadata, error: dbError } = await supabase
    .from('resumes')
    .insert({
      id: resumeId,
      user_id: user.id,
      file_name: sanitizedName,
      file_type: file.type || `application/${extension}`,
      file_size: file.size,
      storage_path: storagePath,
    })
    .select()
    .single();

  // 3. Failure Handling Rollback: If database insert fails, delete uploaded file immediately
  if (dbError) {
    console.error('[Storage Service] Database insert failed. Rolling back storage file:', dbError);
    await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
    throw new Error(`Failed to record resume metadata: ${dbError.message}`);
  }

  // 4. Enforce Retention Limit (Keep newest 2, delete older ones)
  await enforceResumeLimit(user.id);

  return {
    id: resumeId,
    fileName: sanitizedName,
    storagePath,
    metadata,
  };
};

/**
 * Enforce MAX_RESUMES_PER_USER = 2 retention rule
 */
export const enforceResumeLimit = async (userId) => {
  try {
    // Attempt privileged cleanup via Edge Function first
    const { data: edgeRes, error: edgeErr } = await supabase.functions.invoke('storage-manager', {
      body: { action: 'enforce-resume-retention' },
    });

    if (!edgeErr && edgeRes?.success) {
      return edgeRes;
    }
  } catch (err) {
    console.warn('[Storage Service] Edge function retention fallback to client RLS:', err);
  }

  // Client RLS Fallback: Query all user resumes ordered by created_at DESC
  const { data: resumes, error } = await supabase
    .from('resumes')
    .select('id, storage_path, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !resumes) return;

  if (resumes.length > MAX_RESUMES_PER_USER) {
    const staleResumes = resumes.slice(MAX_RESUMES_PER_USER);
    const stalePaths = staleResumes.map((r) => r.storage_path);
    const staleIds = staleResumes.map((r) => r.id);

    console.log(`[Storage Retention] Purging ${staleResumes.length} older resume(s)...`);

    // 1. Delete Storage objects
    await supabase.storage.from(BUCKET_NAME).remove(stalePaths);

    // 2. Delete database records
    await supabase.from('resumes').delete().in('id', staleIds);
  }
};

/**
 * Generate a short-lived private signed URL for downloading a resume
 */
export const getResumeDownloadUrl = async (resumeId, expiresInSeconds = 60) => {
  const user = await getAuthenticatedUser();

  const { data: resume, error } = await supabase
    .from('resumes')
    .select('file_name, file_type, storage_path')
    .eq('id', resumeId)
    .eq('user_id', user.id)
    .single();

  if (error || !resume) {
    throw new Error('Resume not found or access denied.');
  }

  const { data: signedData, error: signedErr } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(resume.storage_path, expiresInSeconds);

  if (signedErr || !signedData?.signedUrl) {
    throw new Error(`Failed to generate signed download URL: ${signedErr?.message}`);
  }

  return {
    signedUrl: signedData.signedUrl,
    fileName: resume.file_name,
    fileType: resume.file_type,
  };
};

/**
 * Delete a resume from both Storage and Database
 */
export const deleteResume = async (resumeId) => {
  const user = await getAuthenticatedUser();

  const { data: resume } = await supabase
    .from('resumes')
    .select('storage_path')
    .eq('id', resumeId)
    .eq('user_id', user.id)
    .single();

  if (resume?.storage_path) {
    await supabase.storage.from(BUCKET_NAME).remove([resume.storage_path]);
  }

  const { error } = await supabase
    .from('resumes')
    .delete()
    .eq('id', resumeId)
    .eq('user_id', user.id);

  if (error) {
    throw new Error(`Failed to delete resume record: ${error.message}`);
  }

  return true;
};

/**
 * List the user's active resumes (at most 2)
 */
export const listUserResumes = async () => {
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from('resumes')
    .select('id, file_name, file_type, file_size, storage_path, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(MAX_RESUMES_PER_USER);

  if (error) {
    if (error.code !== 'PGRST205' && !error.message?.includes('schema cache')) {
      console.error('[Storage Service] Error listing resumes:', error);
    }
    return [];
  }

  return data || [];
};

// =========================================================================
// INTERVIEW QUESTION GENERATOR STORAGE & RETENTION
// =========================================================================

/**
 * Upload a complete question generation set as a JSON file and retain only the last 2 generations
 */
export const uploadQuestionGeneration = async ({ questions, jobRole = 'Software Engineer' }) => {
  const user = await getAuthenticatedUser();

  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    throw new Error('Cannot store empty question generation.');
  }

  const generationId = crypto.randomUUID();
  const storagePath = `users/${user.id}/interview-questions/${generationId}/questions.json`;

  const jsonPayload = JSON.stringify({
    generationId,
    userId: user.id,
    jobRole,
    questionCount: questions.length,
    generatedAt: new Date().toISOString(),
    questions,
  }, null, 2);

  const blob = new Blob([jsonPayload], { type: 'application/json' });

  // 1. Upload to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(storagePath, blob, {
      contentType: 'application/json',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Failed to upload questions: ${uploadError.message}`);
  }

  // 2. Insert metadata into 'generated_questions' table
  const { data: metadata, error: dbError } = await supabase
    .from('generated_questions')
    .insert({
      id: generationId,
      user_id: user.id,
      storage_path: storagePath,
      job_role: jobRole,
      question_count: questions.length,
    })
    .select()
    .single();

  // 3. Rollback if DB insert fails
  if (dbError) {
    console.error('[Storage Service] DB insert failed. Deleting questions storage file:', dbError);
    await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
    throw new Error(`Failed to save question generation metadata: ${dbError.message}`);
  }

  // 4. Enforce Retention Limit (Keep newest 2 complete generations)
  await enforceQuestionGenerationLimit(user.id);

  return {
    generationId,
    storagePath,
    metadata,
  };
};

/**
 * Enforce MAX_QUESTION_GENERATIONS_PER_USER = 2 retention rule
 */
export const enforceQuestionGenerationLimit = async (userId) => {
  try {
    const { data: edgeRes, error: edgeErr } = await supabase.functions.invoke('storage-manager', {
      body: { action: 'enforce-question-retention' },
    });

    if (!edgeErr && edgeRes?.success) return edgeRes;
  } catch (err) {
    console.warn('[Storage Service] Edge function question retention fallback:', err);
  }

  // Client RLS Fallback
  const { data: generations, error } = await supabase
    .from('generated_questions')
    .select('id, storage_path, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !generations) return;

  if (generations.length > MAX_QUESTION_GENERATIONS_PER_USER) {
    const stale = generations.slice(MAX_QUESTION_GENERATIONS_PER_USER);
    const stalePaths = stale.map((g) => g.storage_path);
    const staleIds = stale.map((g) => g.id);

    console.log(`[Storage Retention] Purging ${stale.length} older question generation(s)...`);

    await supabase.storage.from(BUCKET_NAME).remove(stalePaths);
    await supabase.from('generated_questions').delete().in('id', staleIds);
  }
};

/**
 * Retrieve a question generation by ID
 */
export const getQuestionGeneration = async (generationId) => {
  const user = await getAuthenticatedUser();

  const { data: record, error } = await supabase
    .from('generated_questions')
    .select('storage_path, job_role, question_count, created_at')
    .eq('id', generationId)
    .eq('user_id', user.id)
    .single();

  if (error || !record) {
    throw new Error('Question generation not found.');
  }

  const { data: fileData, error: downloadError } = await supabase.storage
    .from(BUCKET_NAME)
    .download(record.storage_path);

  if (downloadError || !fileData) {
    throw new Error(`Failed to download question set: ${downloadError?.message}`);
  }

  const text = await fileData.text();
  const parsed = JSON.parse(text);

  return {
    ...record,
    id: generationId,
    questions: parsed.questions || [],
  };
};

/**
 * Update an existing question generation set (rename or persist edited/added/deleted questions)
 */
export const updateQuestionGeneration = async (generationId, { questions, jobRole }) => {
  const user = await getAuthenticatedUser();
  if (!generationId) throw new Error('Generation ID is required.');

  const { data: record, error: fetchError } = await supabase
    .from('generated_questions')
    .select('storage_path, job_role, question_count')
    .eq('id', generationId)
    .eq('user_id', user.id)
    .single();

  if (fetchError || !record) {
    throw new Error('Question bank not found.');
  }

  const nextJobRole = typeof jobRole === 'string' && jobRole.trim() ? jobRole.trim() : record.job_role;
  const nextQuestions = Array.isArray(questions) ? questions : null;

  if (nextQuestions) {
    const jsonPayload = JSON.stringify({
      generationId,
      userId: user.id,
      jobRole: nextJobRole,
      questionCount: nextQuestions.length,
      updatedAt: new Date().toISOString(),
      questions: nextQuestions,
    }, null, 2);

    const blob = new Blob([jsonPayload], { type: 'application/json' });
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(record.storage_path, blob, {
        contentType: 'application/json',
        upsert: true,
      });

    if (uploadError) {
      throw new Error(`Failed to update question bank file: ${uploadError.message}`);
    }
  }

  const updates = {
    job_role: nextJobRole,
    updated_at: new Date().toISOString(),
  };
  if (nextQuestions) {
    updates.question_count = nextQuestions.length;
  }

  const { data: updated, error: dbError } = await supabase
    .from('generated_questions')
    .update(updates)
    .eq('id', generationId)
    .eq('user_id', user.id)
    .select()
    .single();

  if (dbError) {
    throw new Error(`Failed to update question bank metadata: ${dbError.message}`);
  }

  return updated;
};

/**
 * List the user's active question generations (at most 2)
 */
export const listQuestionGenerations = async () => {
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from('generated_questions')
    .select('id, job_role, question_count, storage_path, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(MAX_QUESTION_GENERATIONS_PER_USER);

  if (error) {
    console.error('[Storage Service] Error listing question generations:', error);
    return [];
  }

  return data || [];
};

/**
 * Delete a specific question generation set
 */
export const deleteQuestionGeneration = async (generationId) => {
  const user = await getAuthenticatedUser();

  const { data: record } = await supabase
    .from('generated_questions')
    .select('storage_path')
    .eq('id', generationId)
    .eq('user_id', user.id)
    .single();

  if (record?.storage_path) {
    await supabase.storage.from(BUCKET_NAME).remove([record.storage_path]);
  }

  const { error } = await supabase
    .from('generated_questions')
    .delete()
    .eq('id', generationId)
    .eq('user_id', user.id);

  if (error) {
    throw new Error(`Failed to delete question record: ${error.message}`);
  }

  return true;
};
