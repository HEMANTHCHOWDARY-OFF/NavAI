import { Env } from '../config';
import { createAdminServiceClient, createScopedUserClient } from '../services/supabaseService';

function getCreditClient(env: Env, accessToken?: string) {
  if (env.SUPABASE_SERVICE_ROLE_KEY) {
    return createAdminServiceClient(env);
  }
  if (accessToken) {
    return createScopedUserClient(env, accessToken);
  }
  return createAdminServiceClient(env);
}

export interface CreditReservation {
  userId: string;
  requestId: string;
  feature: string;
  creditsReserved: number;
  transactionId?: string;
}

export interface ReserveCreditsOutcome {
  ok: boolean;
  reservation?: CreditReservation;
  creditsRequired?: number;
  creditsRemaining?: number;
  errorCode?: 'INSUFFICIENT_CREDITS' | 'CREDIT_SYSTEM_ERROR';
  message?: string;
}

export async function reserveCredits(
  env: Env,
  userId: string,
  feature: string,
  requestId: string,
  metadata: Record<string, unknown> = {},
  accessToken?: string
): Promise<ReserveCreditsOutcome> {
  try {
    const supabase = getCreditClient(env, accessToken);
    const { data, error } = await supabase.rpc('reserve_user_credits', {
      p_user_id: userId,
      p_feature: feature,
      p_request_id: requestId,
      p_metadata: metadata,
    });

    if (error) {
      return {
        ok: false,
        errorCode: 'CREDIT_SYSTEM_ERROR',
        message: error.message,
      };
    }

    if (!data?.success) {
      return {
        ok: false,
        errorCode: 'INSUFFICIENT_CREDITS',
        creditsRequired: data?.credits_required ?? 0,
        creditsRemaining: data?.credits_remaining ?? 0,
        message: 'Insufficient credits for this AI action.',
      };
    }

    return {
      ok: true,
      reservation: {
        userId,
        requestId,
        feature,
        creditsReserved: data.credits_reserved ?? 0,
        transactionId: data.transaction_id,
      },
      creditsRemaining: data.credits_remaining,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      errorCode: 'CREDIT_SYSTEM_ERROR',
      message: err instanceof Error ? err.message : 'Credit reservation failed',
    };
  }
}

export async function commitCredits(
  env: Env,
  reservation: CreditReservation,
  details: { providerUsed: string; modelUsed: string; tokensUsed: number },
  accessToken?: string
): Promise<void> {
  const supabase = getCreditClient(env, accessToken);
  const { error } = await supabase.rpc('commit_user_credits', {
    p_user_id: reservation.userId,
    p_request_id: reservation.requestId,
    p_provider_used: details.providerUsed,
    p_model_used: details.modelUsed,
    p_tokens_used: details.tokensUsed,
  });

  if (error) {
    console.error('[Credits] commit_user_credits failed:', error.message);
  }
}

export async function refundCredits(
  env: Env,
  reservation: CreditReservation,
  reason = 'AI_GATEWAY_FAILURE',
  accessToken?: string
): Promise<void> {
  const supabase = getCreditClient(env, accessToken);
  const { error } = await supabase.rpc('refund_user_credits', {
    p_user_id: reservation.userId,
    p_request_id: reservation.requestId,
    p_reason: reason,
  });

  if (error) {
    console.error('[Credits] refund_user_credits failed:', error.message);
  }
}
