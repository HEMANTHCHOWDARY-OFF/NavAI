// supabase/functions/storage-manager/index.ts
// Supabase Edge Function: Trusted Server-Side Retention & Storage Manager for NavAI

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const BUCKET_NAME = 'navai-files';
const MAX_RESUMES_PER_USER = 2;
const MAX_QUESTION_GENERATIONS_PER_USER = 2;

serve(async (req: Request) => {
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
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || supabaseAnonKey;

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Authenticate caller via Supabase Auth
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized user token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userId = user.id;
    const body = await req.json().catch(() => ({}));
    const { action } = body;

    // Service-role client for guaranteed atomic cleanup
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // ==========================================
    // Action 1: Enforce Resume Limit (Keep 2 newest)
    // ==========================================
    if (action === 'enforce-resume-retention') {
      const { data: allResumes, error: fetchErr } = await adminClient
        .from('resumes')
        .select('id, storage_path, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (fetchErr) {
        throw new Error(`Failed to query user resumes: ${fetchErr.message}`);
      }

      const deletedItems: string[] = [];

      if (allResumes && allResumes.length > MAX_RESUMES_PER_USER) {
        // Items beyond index 1 are older and must be purged
        const staleResumes = allResumes.slice(MAX_RESUMES_PER_USER);
        const stalePaths = staleResumes.map((r) => r.storage_path);
        const staleIds = staleResumes.map((r) => r.id);

        console.log(`[Storage Manager] Purging ${staleResumes.length} older resumes for user ${userId}`);

        // 1. Delete from Supabase Storage
        const { error: storageDelErr } = await adminClient.storage
          .from(BUCKET_NAME)
          .remove(stalePaths);

        if (storageDelErr) {
          console.warn('[Storage Manager] Storage object deletion warning:', storageDelErr.message);
        }

        // 2. Delete metadata records from PostgreSQL
        const { error: dbDelErr } = await adminClient
          .from('resumes')
          .delete()
          .in('id', staleIds);

        if (dbDelErr) {
          throw new Error(`Failed to delete resume database records: ${dbDelErr.message}`);
        }

        deletedItems.push(...staleIds);
      }

      return new Response(
        JSON.stringify({
          success: true,
          action: 'enforce-resume-retention',
          totalRetained: Math.min(allResumes?.length || 0, MAX_RESUMES_PER_USER),
          deletedCount: deletedItems.length,
          deletedIds: deletedItems,
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ==========================================
    // Action 2: Enforce Question Generation Limit (Keep 2 newest)
    // ==========================================
    if (action === 'enforce-question-retention') {
      const { data: allGenerations, error: fetchErr } = await adminClient
        .from('generated_questions')
        .select('id, storage_path, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (fetchErr) {
        throw new Error(`Failed to query question generations: ${fetchErr.message}`);
      }

      const deletedItems: string[] = [];

      if (allGenerations && allGenerations.length > MAX_QUESTION_GENERATIONS_PER_USER) {
        const staleGenerations = allGenerations.slice(MAX_QUESTION_GENERATIONS_PER_USER);
        const stalePaths = staleGenerations.map((g) => g.storage_path);
        const staleIds = staleGenerations.map((g) => g.id);

        console.log(`[Storage Manager] Purging ${staleGenerations.length} older question sets for user ${userId}`);

        // 1. Delete from Storage
        await adminClient.storage.from(BUCKET_NAME).remove(stalePaths);

        // 2. Delete metadata from DB
        const { error: dbDelErr } = await adminClient
          .from('generated_questions')
          .delete()
          .in('id', staleIds);

        if (dbDelErr) {
          throw new Error(`Failed to delete question database records: ${dbDelErr.message}`);
        }

        deletedItems.push(...staleIds);
      }

      return new Response(
        JSON.stringify({
          success: true,
          action: 'enforce-question-retention',
          totalRetained: Math.min(allGenerations?.length || 0, MAX_QUESTION_GENERATIONS_PER_USER),
          deletedCount: deletedItems.length,
          deletedIds: deletedItems,
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ==========================================
    // Action 3: Cleanup Temporary File (Immediate purge)
    // ==========================================
    if (action === 'cleanup-temp-file') {
      const { tempPath } = body;
      if (tempPath && tempPath.startsWith(`users/${userId}/`)) {
        await adminClient.storage.from(BUCKET_NAME).remove([tempPath]);
      }
      return new Response(JSON.stringify({ success: true, purged: tempPath }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: `Unknown action: "${action}"` }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Storage Manager server error';
    console.error('[Storage Manager] Error:', errorMsg);
    return new Response(JSON.stringify({ success: false, error: errorMsg }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
