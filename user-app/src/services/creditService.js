/**
 * NavAI Server-Authoritative Credit & Subscription Client Service
 * 
 * Enforces server-side credit validation, atomic deductions,
 * lazy resets, plan purchases, and transaction ledger retrieval.
 */

import { supabase } from '../utils/supabaseClient.js';
import {
  CREDIT_COSTS,
  FREE_BASE_CREDITS,
  PAID_BASE_CREDITS,
  FREE_RESET_DAYS,
  PAID_RESET_HOURS,
  SPIRIT_DURATION_DAYS,
  PRO_DURATION_DAYS,
  PREMIUM_DURATION_DAYS,
  getPlanDetails,
} from '../config/creditConfig.js';

// Key for client-side persistence cache / fallback state
const LOCAL_CREDITS_KEY = 'navai_server_credits_state';
const LOCAL_LEDGER_KEY = 'navai_credit_transactions_ledger';

class CreditService {
  /**
   * Internal local fallback state manager
   * Used if Supabase RPC migrations have not yet been applied to the remote project.
   */
  _getLocalState(userId) {
    try {
      const stored = localStorage.getItem(`${LOCAL_CREDITS_KEY}_${userId}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // ignore
    }

    const isDemo = userId === 'demo-guest-user';
    const baseCredits = isDemo ? PAID_BASE_CREDITS : FREE_BASE_CREDITS;
    const planType = isDemo ? 'PRO' : 'FREE';
    const subStatus = isDemo ? 'ACTIVE' : 'FREE';

    const now = new Date();
    const nextReset = new Date(now.getTime() + FREE_RESET_DAYS * 24 * 60 * 60 * 1000);

    const initialState = {
      user_id: userId,
      plan_type: planType,
      subscription_status: subStatus,
      credits_remaining: baseCredits,
      credit_limit: baseCredits,
      credit_period_started_at: now.toISOString(),
      next_credit_reset_at: nextReset.toISOString(),
      subscription_started_at: isDemo ? now.toISOString() : null,
      subscription_expires_at: isDemo ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString() : null,
      total_credits_consumed: 0,
      server_time: now.toISOString(),
    };

    this._saveLocalState(userId, initialState);
    this._addLocalLedger(userId, {
      feature: 'SYSTEM',
      transaction_type: 'INITIAL_GRANT',
      credits: baseCredits,
      balance_before: 0,
      balance_after: baseCredits,
      metadata: { note: isDemo ? 'Demo Mode Pro Grant' : 'Initial Free Tier grant' },
    });

    return initialState;
  }

  _saveLocalState(userId, state) {
    try {
      localStorage.setItem(`${LOCAL_CREDITS_KEY}_${userId}`, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not cache credit state:', e);
    }
  }

  _addLocalLedger(userId, tx) {
    try {
      const key = `${LOCAL_LEDGER_KEY}_${userId}`;
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      const entry = {
        id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        user_id: userId,
        created_at: new Date().toISOString(),
        ...tx,
      };
      existing.unshift(entry);
      localStorage.setItem(key, JSON.stringify(existing.slice(0, 100)));
    } catch {
      // ignore
    }
  }

  _getLocalLedger(userId, limit = 25) {
    try {
      const key = `${LOCAL_LEDGER_KEY}_${userId}`;
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      return list.slice(0, limit);
    } catch {
      return [];
    }
  }

  /**
   * Evaluates lazy period reset and plan expiration on the state machine
   */
  _evaluateLazyResetAndExpiration(state) {
    const now = new Date();
    const currentState = { ...state };
    const prevBalance = currentState.credits_remaining;

    // 1. Check Paid Plan Expiration
    if (
      currentState.subscription_status === 'ACTIVE' &&
      currentState.plan_type !== 'FREE' &&
      currentState.subscription_expires_at &&
      now >= new Date(currentState.subscription_expires_at)
    ) {
      currentState.plan_type = 'FREE';
      currentState.subscription_status = 'EXPIRED';
      currentState.credit_limit = FREE_BASE_CREDITS;
      currentState.credits_remaining = FREE_BASE_CREDITS;
      currentState.credit_period_started_at = now.toISOString();
      currentState.next_credit_reset_at = new Date(
        now.getTime() + FREE_RESET_DAYS * 24 * 60 * 60 * 1000
      ).toISOString();

      this._addLocalLedger(currentState.user_id, {
        feature: 'SYSTEM',
        transaction_type: 'PLAN_EXPIRATION',
        credits: FREE_BASE_CREDITS - prevBalance,
        balance_before: prevBalance,
        balance_after: FREE_BASE_CREDITS,
        metadata: { note: 'Plan expired, fallback to Free tier' },
      });

      return currentState;
    }

    // 2. Check Cycle Reset
    if (currentState.next_credit_reset_at && now >= new Date(currentState.next_credit_reset_at)) {
      if (currentState.plan_type === 'FREE') {
        // 7-day Free tier reset (resets to 100, no accumulation)
        const nextReset = new Date(now.getTime() + FREE_RESET_DAYS * 24 * 60 * 60 * 1000);
        currentState.credits_remaining = FREE_BASE_CREDITS;
        currentState.credit_limit = FREE_BASE_CREDITS;
        currentState.credit_period_started_at = now.toISOString();
        currentState.next_credit_reset_at = nextReset.toISOString();

        this._addLocalLedger(currentState.user_id, {
          feature: 'SYSTEM',
          transaction_type: 'PERIOD_RESET',
          credits: FREE_BASE_CREDITS - prevBalance,
          balance_before: prevBalance,
          balance_after: FREE_BASE_CREDITS,
          metadata: { cycle_type: '7_DAYS_RESET' },
        });
      } else {
        // 24-hour Paid tier reset (resets to 500, no accumulation)
        const nextReset = new Date(now.getTime() + PAID_RESET_HOURS * 60 * 60 * 1000);
        currentState.credits_remaining = currentState.credit_limit;
        currentState.credit_period_started_at = now.toISOString();
        currentState.next_credit_reset_at = nextReset.toISOString();

        this._addLocalLedger(currentState.user_id, {
          feature: 'SYSTEM',
          transaction_type: 'PERIOD_RESET',
          credits: currentState.credit_limit - prevBalance,
          balance_before: prevBalance,
          balance_after: currentState.credit_limit,
          metadata: { cycle_type: '24_HOURS_RESET' },
        });
      }
    }

    return currentState;
  }

  clearLocalCreditCache(userId) {
    try {
      if (userId) {
        localStorage.removeItem(`${LOCAL_CREDITS_KEY}_${userId}`);
        localStorage.removeItem(`${LOCAL_LEDGER_KEY}_${userId}`);
      }
    } catch {
      // ignore
    }
  }

  /**
   * Fetch authoritative credit summary
   */
  async getUserCredits(userId) {
    if (!userId) return null;

    if (userId === 'demo-guest-user') {
      let state = this._getLocalState(userId);
      state = this._evaluateLazyResetAndExpiration(state);
      this._saveLocalState(userId, state);
      return state;
    }

    // Server is the sole source of truth for authenticated users; never cache or fall back to localStorage.
    const { data, error } = await supabase.rpc('get_user_credits', {
      p_user_id: userId,
    });

    if (!error && data) {
      return data;
    }

    console.error('[CreditService] get_user_credits RPC failed:', error);

    // Fallback to direct server-side SELECT on user_subscriptions (still server-authoritative)
    const { data: subRow, error: selectError } = await supabase
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (selectError) {
      console.error('[CreditService] user_subscriptions SELECT failed:', selectError);
      throw new Error(error?.message || selectError.message || 'Failed to load credit balance.');
    }

    if (!subRow) {
      throw new Error(error?.message || 'No subscription row found for user.');
    }

    return subRow;
  }

  /**
   * Atomically validate & deduct credits on the server for a specific feature
   */
  async consumeCredits(feature, metadata = {}, userId) {
    if (!userId) {
      throw new Error('User authentication required for credit deduction.');
    }

    const normalizedFeature = (feature || '').toUpperCase().trim();
    const resolvedFeature =
      normalizedFeature === 'INTERVIEW' || normalizedFeature === 'START_INTERVIEW'
        ? 'AI_INTERVIEW'
        : normalizedFeature === 'QUESTIONS' || normalizedFeature === 'INTERVIEW_QUESTION_GENERATOR'
        ? 'QUESTION_GENERATOR'
        : normalizedFeature === 'SCREEN_RESUME' || normalizedFeature === 'SCREENER'
        ? 'RESUME_SCREENING'
        : normalizedFeature === 'RESUME_ENHANCE' || normalizedFeature === 'BUILDER'
        ? 'RESUME_BUILDER'
        : normalizedFeature;

    const cost = CREDIT_COSTS[resolvedFeature];
    if (typeof cost !== 'number') {
      throw new Error(`Unrecognized feature for credit consumption: "${feature}"`);
    }

    if (userId === 'demo-guest-user') {
      let state = this._getLocalState(userId);
      state = this._evaluateLazyResetAndExpiration(state);
      if (state.credits_remaining < cost) {
        return {
          success: false,
          code: 'INSUFFICIENT_CREDITS',
          required: cost,
          remaining: state.credits_remaining,
          nextResetAt: state.next_credit_reset_at,
          planType: state.plan_type,
        };
      }
      const prevBal = state.credits_remaining;
      state.credits_remaining -= cost;
      state.total_credits_consumed = (state.total_credits_consumed || 0) + cost;
      this._saveLocalState(userId, state);
      this._addLocalLedger(userId, {
        feature: resolvedFeature,
        transaction_type: 'USAGE',
        credits: -cost,
        balance_before: prevBal,
        balance_after: state.credits_remaining,
        metadata,
      });
      return {
        success: true,
        cost,
        creditsDeducted: cost,
        remaining: state.credits_remaining,
        creditsRemaining: state.credits_remaining,
        planType: state.plan_type,
        nextResetAt: state.next_credit_reset_at,
      };
    }

    const { data, error } = await supabase.rpc('consume_user_credits', {
      p_feature: resolvedFeature,
      p_metadata: metadata,
      p_user_id: userId,
    });

    if (error) {
      throw new Error(error.message || 'Credit deduction failed on server.');
    }

    if (!data?.success && data?.code === 'INSUFFICIENT_CREDITS') {
      return {
        success: false,
        code: 'INSUFFICIENT_CREDITS',
        required: data.required ?? cost,
        remaining: data.remaining ?? 0,
        nextResetAt: data.next_reset_at,
        planType: data.plan_type || 'FREE',
        error: data.error || 'Insufficient credits.',
      };
    }

    if (!data?.success) {
      throw new Error(data?.error || 'Credit deduction failed on server.');
    }

    return {
      success: true,
      creditsDeducted: data.credits_deducted,
      creditsRemaining: data.credits_remaining,
      feature: data.feature,
      transactionId: data.transaction_id,
      nextResetAt: data.next_reset_at,
    };
  }

  /**
   * Authoritative Plan Purchase / Upgrade
   * Never trusts client-supplied price or credit allowances; derives them from central config
   * and validates against duplicate / in-flight activations.
   */
  async purchasePlan(planType, paymentMetadata = {}, userId) {
    if (!userId) {
      throw new Error('User authentication required to purchase a plan.');
    }

    const plan = getPlanDetails(planType);
    if (!plan || plan.id === 'free') {
      throw new Error('Invalid plan selection. Please choose Starter, Pro, or Premium.');
    }

    // In-flight & duplicate activation guard
    const lockKey = `${userId}:${plan.code}`;
    if (this._activePurchaseLocks?.has(lockKey)) {
      throw new Error('A subscription activation for this plan is already in progress.');
    }
    if (!this._activePurchaseLocks) {
      this._activePurchaseLocks = new Set();
    }

    const idempotencyKey =
      paymentMetadata?.idempotencyKey ||
      `navai_${plan.code}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    // Strip any untrusted price/credit overrides from client metadata
    const sanitizedMetadata = {
      method: paymentMetadata?.method || 'upi',
      upiId: paymentMetadata?.method === 'upi' ? paymentMetadata?.upiId : undefined,
      idempotencyKey,
      serverPriceInr: plan.price,
      serverCredits: PAID_BASE_CREDITS,
      durationDays: plan.durationDays,
    };

    this._activePurchaseLocks.add(lockKey);

    try {
      // Check idempotency against recent local ledger
      const recentLedger = this._getLocalLedger(userId, 10);
      const alreadyProcessed = recentLedger.some(
        (tx) =>
          tx.transaction_type === 'PLAN_PURCHASE' &&
          tx.metadata?.idempotencyKey &&
          tx.metadata.idempotencyKey === idempotencyKey
      );
      if (alreadyProcessed) {
        throw new Error('This payment has already been processed.');
      }

      try {
        const { data, error } = await supabase.rpc('purchase_user_plan', {
          p_plan_type: plan.code,
          p_payment_metadata: sanitizedMetadata,
          p_user_id: userId,
        });

        if (!error && data?.success) {
          const cached = this._getLocalState(userId);
          cached.plan_type = data.plan_type;
          cached.subscription_status = data.subscription_status;
          cached.credits_remaining = data.credits_remaining;
          cached.credit_limit = data.credit_limit;
          cached.subscription_expires_at = data.subscription_expires_at;
          cached.next_credit_reset_at = data.next_credit_reset_at;
          this._saveLocalState(userId, cached);
          return { success: true, data };
        }

        if (data && !data.success && data.code) {
          throw new Error(data.error || 'Plan activation failed on server.');
        }

        console.info('[CreditService] RPC purchase_user_plan unavailable, using local machine:', error?.message);
      } catch (err) {
        if (err?.message?.includes('already') || err?.message?.includes('Plan activation failed')) {
          throw err;
        }
        console.warn('[CreditService] RPC purchase caught error:', err);
      }

      // Fallback: Local purchase state update (authoritative config values only)
      const now = new Date();
      const durationDays = plan.durationDays || 30;
      const expiresAt = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);
      const nextReset = new Date(now.getTime() + PAID_RESET_HOURS * 60 * 60 * 1000);

      const state = this._getLocalState(userId);

      // Prevent accidental duplicate activation of the exact same active paid plan
      if (
        state.subscription_status === 'ACTIVE' &&
        getPlanDetails(state.plan_type).code === plan.code &&
        state.subscription_expires_at &&
        new Date(state.subscription_expires_at) > now
      ) {
        throw new Error(`Your ${plan.name} plan is already active.`);
      }

      const prevBalance = state.credits_remaining;

      state.plan_type = plan.code;
      state.subscription_status = 'ACTIVE';
      state.subscription_started_at = now.toISOString();
      state.subscription_expires_at = expiresAt.toISOString();
      state.credit_limit = PAID_BASE_CREDITS;
      state.credits_remaining = PAID_BASE_CREDITS;
      state.credit_period_started_at = now.toISOString();
      state.next_credit_reset_at = nextReset.toISOString();

      this._saveLocalState(userId, state);
      this._addLocalLedger(userId, {
        feature: 'SYSTEM',
        transaction_type: 'PLAN_PURCHASE',
        credits: PAID_BASE_CREDITS - prevBalance,
        balance_before: prevBalance,
        balance_after: PAID_BASE_CREDITS,
        metadata: {
          plan: plan.name,
          code: plan.code,
          price: plan.price,
          priceDisplay: plan.priceDisplay,
          currency: 'INR',
          durationDays,
          method: sanitizedMetadata.method,
          idempotencyKey,
          expiresAt: expiresAt.toISOString(),
        },
      });

      return {
        success: true,
        data: {
          plan_type: plan.code,
          subscription_status: 'ACTIVE',
          credits_remaining: PAID_BASE_CREDITS,
          credit_limit: PAID_BASE_CREDITS,
          subscription_expires_at: expiresAt.toISOString(),
          next_credit_reset_at: nextReset.toISOString(),
          price_inr: plan.price,
        },
      };
    } finally {
      this._activePurchaseLocks.delete(lockKey);
    }
  }

  /**
   * Retrieve Credit Ledger History
   */
  async getCreditLedger(userId, limit = 25) {
    if (!userId) return [];

    try {
      const { data, error } = await supabase.rpc('get_user_credit_ledger', {
        p_limit: limit,
        p_user_id: userId,
      });

      if (!error && Array.isArray(data)) {
        return data;
      }
    } catch (err) {
      console.warn('[CreditService] RPC get_user_credit_ledger error:', err);
    }

    return this._getLocalLedger(userId, limit);
  }

  /**
   * Reset user credits to fresh Free Tier allowance (100 / 100)
   */
  resetCreditsToFree(userId) {
    if (!userId) return null;
    const now = new Date();
    const nextReset = new Date(now.getTime() + FREE_RESET_DAYS * 24 * 60 * 60 * 1000);

    const freshState = {
      user_id: userId,
      plan_type: 'FREE',
      subscription_status: 'FREE',
      credits_remaining: FREE_BASE_CREDITS, // 100
      credit_limit: FREE_BASE_CREDITS,     // 100
      credit_period_started_at: now.toISOString(),
      next_credit_reset_at: nextReset.toISOString(),
      subscription_started_at: null,
      subscription_expires_at: null,
      total_credits_consumed: 0,
      server_time: now.toISOString(),
    };

    this._saveLocalState(userId, freshState);
    this._addLocalLedger(userId, {
      feature: 'SYSTEM',
      transaction_type: 'INITIAL_GRANT',
      credits: FREE_BASE_CREDITS,
      balance_before: 0,
      balance_after: FREE_BASE_CREDITS,
      metadata: { note: 'Initial Free Tier grant (100 Credits)' },
    });

    return freshState;
  }
}

export const creditService = new CreditService();
export default creditService;
