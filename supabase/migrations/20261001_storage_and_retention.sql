-- supabase/migrations/20261001_storage_and_retention.sql
-- NavAI Secure Private Storage & Retention Schema Migration

-- 1. Create Private Storage Bucket 'navai-files'
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'navai-files',
  'navai-files',
  false,
  10485760, -- 10MB limit
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/json'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/json'
  ];

-- 2. Create 'resumes' Metadata Table
CREATE TABLE IF NOT EXISTS public.resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for fast user queries and retention sorting
CREATE INDEX IF NOT EXISTS idx_resumes_user_created 
ON public.resumes (user_id, created_at DESC);

-- 3. Create 'generated_questions' Metadata Table
CREATE TABLE IF NOT EXISTS public.generated_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL UNIQUE,
  job_role TEXT,
  question_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for fast generation queries and retention sorting
CREATE INDEX IF NOT EXISTS idx_generated_questions_user_created 
ON public.generated_questions (user_id, created_at DESC);

-- =======================================================
-- 4. ROW LEVEL SECURITY (RLS) FOR POSTGRESQL TABLES
-- =======================================================

ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_questions ENABLE ROW LEVEL SECURITY;

-- Resumes RLS Policies
DROP POLICY IF EXISTS "Users can view their own resumes" ON public.resumes;
CREATE POLICY "Users can view their own resumes"
ON public.resumes FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own resumes" ON public.resumes;
CREATE POLICY "Users can insert their own resumes"
ON public.resumes FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own resumes" ON public.resumes;
CREATE POLICY "Users can update their own resumes"
ON public.resumes FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own resumes" ON public.resumes;
CREATE POLICY "Users can delete their own resumes"
ON public.resumes FOR DELETE
USING (auth.uid() = user_id);

-- Generated Questions RLS Policies
DROP POLICY IF EXISTS "Users can view their own question generations" ON public.generated_questions;
CREATE POLICY "Users can view their own question generations"
ON public.generated_questions FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own question generations" ON public.generated_questions;
CREATE POLICY "Users can insert their own question generations"
ON public.generated_questions FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own question generations" ON public.generated_questions;
CREATE POLICY "Users can update their own question generations"
ON public.generated_questions FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own question generations" ON public.generated_questions;
CREATE POLICY "Users can delete their own question generations"
ON public.generated_questions FOR DELETE
USING (auth.uid() = user_id);

-- =======================================================
-- 5. ROW LEVEL SECURITY (RLS) FOR STORAGE OBJECTS
-- Path pattern: users/{auth.uid()}/*
-- =======================================================

-- Select Policy: User can only download/view their own files
DROP POLICY IF EXISTS "Allow authenticated users to read their own files" ON storage.objects;
CREATE POLICY "Allow authenticated users to read their own files"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'navai-files' AND
  (storage.foldername(name))[1] = 'users' AND
  (storage.foldername(name))[2] = (auth.uid())::text
);

-- Insert Policy: User can only upload into users/{auth.uid()}/*
DROP POLICY IF EXISTS "Allow authenticated users to upload to their own folder" ON storage.objects;
CREATE POLICY "Allow authenticated users to upload to their own folder"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'navai-files' AND
  (storage.foldername(name))[1] = 'users' AND
  (storage.foldername(name))[2] = (auth.uid())::text
);

-- Update Policy: User can only update their own files
DROP POLICY IF EXISTS "Allow authenticated users to update their own files" ON storage.objects;
CREATE POLICY "Allow authenticated users to update their own files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'navai-files' AND
  (storage.foldername(name))[1] = 'users' AND
  (storage.foldername(name))[2] = (auth.uid())::text
)
WITH CHECK (
  bucket_id = 'navai-files' AND
  (storage.foldername(name))[1] = 'users' AND
  (storage.foldername(name))[2] = (auth.uid())::text
);

-- Delete Policy: User can only delete their own files
DROP POLICY IF EXISTS "Allow authenticated users to delete their own files" ON storage.objects;
CREATE POLICY "Allow authenticated users to delete their own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'navai-files' AND
  (storage.foldername(name))[1] = 'users' AND
  (storage.foldername(name))[2] = (auth.uid())::text
);
