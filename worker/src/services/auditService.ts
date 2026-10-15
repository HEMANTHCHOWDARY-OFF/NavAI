import { Env } from '../config';
import { createAdminServiceClient } from './supabaseService';

export interface AuditLogParams {
  actorId: string | null;
  actorEmail?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  outcome?: 'SUCCESS' | 'FAILURE' | 'DENIED' | 'ERROR';
  request: Request;
  metadata?: Record<string, unknown>;
}

export async function logAdminEvent(env: Env, params: AuditLogParams): Promise<void> {
  try {
    const supabase = createAdminServiceClient(env);
    const ip = params.request.headers.get('CF-Connecting-IP') || params.request.headers.get('x-forwarded-for') || null;
    const ua = params.request.headers.get('User-Agent') || null;
    const correlationId = params.request.headers.get('x-correlation-id') || crypto.randomUUID();

    // Sanitize metadata to never include sensitive keywords
    const sanitizedMetadata: Record<string, unknown> = {};
    if (params.metadata) {
      for (const [key, value] of Object.entries(params.metadata)) {
        const lowerKey = key.toLowerCase();
        if (
          lowerKey.includes('password') ||
          lowerKey.includes('token') ||
          lowerKey.includes('secret') ||
          lowerKey.includes('key') ||
          lowerKey.includes('auth') ||
          lowerKey.includes('credential')
        ) {
          sanitizedMetadata[key] = '[REDACTED]';
        } else {
          sanitizedMetadata[key] = value;
        }
      }
    }

    await supabase.from('admin_audit_logs').insert({
      actor_id: params.actorId,
      actor_email: params.actorEmail || null,
      action: params.action,
      resource_type: params.resourceType,
      resource_id: params.resourceId || null,
      outcome: params.outcome || 'SUCCESS',
      ip_address: ip,
      user_agent: ua,
      correlation_id: correlationId,
      metadata: sanitizedMetadata,
    });
  } catch (err) {
    // Non-blocking log failure warning in worker stderr
    console.error('[AuditService Error]: Failed to persist audit entry:', err);
  }
}
