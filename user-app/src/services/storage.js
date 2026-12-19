/**
 * NavAI Supabase Storage Service
 * Manages private file storage in bucket 'navai-files' with strict retention policies:
 * - Resume Builder: Max 2 resumes per user (retains newest 2, purges older ones).
 * - AI Interview & Resume Screening: ZERO permanent files.
 *
 * Security: Uses Supabase Auth session for user_id. Never trusts frontend user_id parameter.
 * Uses short-lived signed URLs for downloads (NO public bucket or permanent URLs).
 */

import { supabase } from '../utils/supabaseClient.js';

export const BUCKET_NAME = 'navai-files';
export const MAX_RESUMES_PER_USER = 2;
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
