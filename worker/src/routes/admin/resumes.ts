import { Env } from '../../config';
import { AdminAuthContext } from '../../middleware/authorization';
import { createAdminServiceClient } from '../../services/supabaseService';
import { parsePaginationParams, sanitizeSearchString } from '../../../../shared/validation/schemas';
import { logAdminEvent } from '../../services/auditService';

export async function handleGetResumes(request: Request, env: Env, auth: AdminAuthContext): Promise<Response> {
  const url = new URL(request.url);
  const pagination = parsePaginationParams(url.searchParams);
  const supabase = createAdminServiceClient(env);

  try {
    let query = supabase.from('resumes').select('*, profiles(email, full_name)', { count: 'exact' });

    if (pagination.search) {
      const clean = sanitizeSearchString(pagination.search);
      if (clean) {
        query = query.ilike('file_name', `%${clean}%`);
      }
    }

    const from = (pagination.page - 1) * pagination.limit;
    const to = from + pagination.limit - 1;

    query = query.order('created_at', { ascending: pagination.sortOrder === 'asc' }).range(from, to);

    const { data, count, error } = await query;

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        data,
        pagination: {
          page: pagination.page,
          limit: pagination.limit,
          total: count ?? 0,
          totalPages: Math.ceil((count ?? 0) / pagination.limit),
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error retrieving resumes';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function handleGetResumeSignedUrl(
  request: Request,
  env: Env,
  auth: AdminAuthContext,
  resumeId: string
): Promise<Response> {
  const supabase = createAdminServiceClient(env);

  try {
    const { data: resume, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('id', resumeId)
      .single();

    if (error || !resume) {
      return new Response(JSON.stringify({ error: 'Resume record not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Generate short-lived signed URL (valid for 60 seconds)
    const { data: signedData, error: signError } = await supabase.storage
      .from('navai-files')
      .createSignedUrl(resume.storage_path, 60);

    if (signError || !signedData?.signedUrl) {
      return new Response(
        JSON.stringify({ error: signError?.message || 'Failed to create signed URL' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await logAdminEvent(env, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: 'RESUME_DOCUMENT_ACCESS',
      resourceType: 'RESUME',
      resourceId: resumeId,
      outcome: 'SUCCESS',
      request,
      metadata: { fileName: resume.file_name, storagePath: resume.storage_path },
    });

    return new Response(
      JSON.stringify({
        signedUrl: signedData.signedUrl,
        expiresIn: 60,
        fileName: resume.file_name,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error generating signed URL';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
