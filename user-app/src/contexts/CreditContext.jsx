import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './AuthContext';
import { supabase } from '../utils/supabaseClient';
import { creditService } from '../services/creditService';
import { CACHE_POLICIES, queryKeys } from '../lib/queryClient';
import {
  CREDIT_COSTS,
  FREE_BASE_CREDITS,
  PAID_BASE_CREDITS,
  SUBSCRIPTION_PLANS,
  getPlanDetails,
} from '../config/creditConfig';

export const CreditContext = createContext();

export const useCredits = () => {
  const context = useContext(CreditContext);
  if (!context) {
    throw new Error('useCredits must be used within a CreditProvider');
  }
  return context;
};

export const CreditProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const qc = useQueryClient();
  const userId = user?.id;
  const enabled = Boolean(isAuthenticated && userId);

  // Insufficient credits modal state
  const [insufficientModal, setInsufficientModal] = useState({
    isOpen: false,
    feature: null,
    required: 0,
    remaining: 0,
    nextResetAt: null,
    planType: 'FREE',
  });

  // Admin inspector modal state
  const [isAdminInspectorOpen, setIsAdminInspectorOpen] = useState(false);

  // Critical server-state query: deduplicated across consumers, 15s staleTime, 60s liveness sync
  const {
    data: creditData = null,
    isLoading,
    isError,
    error: creditError,
    refetch: refetchCreditsQuery,
  } = useQuery({
    queryKey: queryKeys.credits(userId),
    queryFn: () => creditService.getUserCredits(userId),
    enabled,
    staleTime: CACHE_POLICIES.CRITICAL.staleTime,
    gcTime: CACHE_POLICIES.CRITICAL.gcTime,
    refetchOnWindowFocus: CACHE_POLICIES.CRITICAL.refetchOnWindowFocus,
    refetchInterval: enabled ? 60000 : false,
  });

  // Credit ledger query (reuses cached ledger on Pricing/Profile revisit)
  const {
    data: ledger = [],
    refetch: refetchLedgerQuery,
  } = useQuery({
    queryKey: queryKeys.creditLedger(userId, 25),
    queryFn: () => creditService.getCreditLedger(userId, 25),
    enabled,
    staleTime: CACHE_POLICIES.CRITICAL.staleTime,
    gcTime: CACHE_POLICIES.STANDARD.gcTime,
    refetchOnWindowFocus: false,
  });

  // Authoritative refresh of credit data from backend
  const refreshCredits = useCallback(async () => {
    if (!enabled) return null;
    try {
      const result = await refetchCreditsQuery();
      return result.data ?? null;
    } catch (err) {
      console.error('[CreditContext] Failed to load credits:', err);
      return null;
    }
  }, [enabled, refetchCreditsQuery]);

  // Re-fetch authoritative balance on tab focus (visibilitychange)
  useEffect(() => {
    if (!enabled) return;
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refetchCreditsQuery();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [enabled, refetchCreditsQuery]);

  // Subscribe to Realtime updates on this user's subscription row
  useEffect(() => {
    if (!enabled || userId === 'demo-guest-user') return;
    const channel = supabase
      .channel(`credits:${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_subscriptions', filter: `user_id=eq.${userId}` },
        () => {
          qc.invalidateQueries({ queryKey: queryKeys.credits(userId) });
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [enabled, userId, qc]);

  // Format countdowns: e.g. "4 days 7 hours", "8 hours 32 minutes"
  const formatTimeRemaining = (targetDate) => {
    if (!targetDate) return 'N/A';
    const diff = new Date(targetDate).getTime() - Date.now();
    if (diff <= 0) return 'Reset due now';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''} ${hours} hour${hours > 1 ? 's' : ''}`;
    }
    if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} min${minutes > 1 ? 's' : ''}`;
    }
    return `${minutes} minute${minutes > 1 ? 's' : ''}`;
  };

  /**
   * Deduct credits server-side for an AI feature.
   * If insufficient, opens the InsufficientCreditsModal and returns false.
   */
  const consume = async (feature, metadata = {}) => {
    if (!user?.id) {
      throw new Error('Please log in to use AI capabilities.');
    }

    const result = await creditService.consumeCredits(feature, metadata, user.id);

    if (!result.success && result.code === 'INSUFFICIENT_CREDITS') {
      await refetchCreditsQuery();
      setInsufficientModal({
        isOpen: true,
        feature,
        required: result.required,
        remaining: result.remaining,
        nextResetAt: result.nextResetAt || creditData?.next_credit_reset_at,
        planType: result.planType || creditData?.plan_type || 'FREE',
      });
      return { success: false, ...result };
    }

    if (result.success) {
      await refetchCreditsQuery();
      qc.invalidateQueries({ queryKey: queryKeys.creditLedger(user.id, 25) });
      return { success: true, ...result };
    }

    return result;
  };

  /**
   * Upgrade or purchase a subscription plan
   */
  const purchase = async (planType, paymentMetadata = {}) => {
    if (!user?.id) {
      throw new Error('Please log in to purchase a plan.');
    }

    const result = await creditService.purchasePlan(planType, paymentMetadata, user.id);
    if (result.success) {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.credits(user.id) }),
        qc.invalidateQueries({ queryKey: queryKeys.creditLedger(user.id, 25) }),
      ]);
    }
    return result;
  };

  /**
   * Fetch credit ledger records (reuses TanStack Query cache when fresh)
   */
  const fetchLedger = useCallback(async (limit = 25) => {
    if (!user?.id) return [];
    if (limit === 25) {
      const data = await qc.ensureQueryData({
        queryKey: queryKeys.creditLedger(user.id, 25),
        queryFn: () => creditService.getCreditLedger(user.id, 25),
        staleTime: CACHE_POLICIES.CRITICAL.staleTime,
      });
      return data;
    }
    const entries = await qc.fetchQuery({
      queryKey: queryKeys.creditLedger(user.id, limit),
      queryFn: () => creditService.getCreditLedger(user.id, limit),
      staleTime: CACHE_POLICIES.CRITICAL.staleTime,
    });
    return entries;
  }, [user?.id, qc]);

  // Keyboard shortcut for internal Admin / Developer Inspector (Dev Only): Ctrl + Shift + C
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'C' || e.key === 'c')) {
        e.preventDefault();
        setIsAdminInspectorOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const closeInsufficientModal = () => {
    setInsufficientModal((prev) => ({ ...prev, isOpen: false }));
  };

  const planDetails = getPlanDetails(creditData?.plan_type);

  const value = {
    creditData,
    credits: creditData ? creditData.credits_remaining : null,
    creditLimit: creditData ? creditData.credit_limit : null,
    planType: creditData?.plan_type ?? 'FREE',
    planDetails,
    subscriptionStatus: creditData?.subscription_status ?? 'FREE',
    nextResetAt: creditData?.next_credit_reset_at,
    subscriptionExpiresAt: creditData?.subscription_expires_at,
    totalCreditsConsumed: creditData?.total_credits_consumed ?? 0,
    isLoading,
    isError,
    creditError,
    refreshCredits,
    consume,
    purchase,
    fetchLedger,
    ledger,
    formatTimeRemaining,
    CREDIT_COSTS,
    SUBSCRIPTION_PLANS,
    // Modals
    insufficientModal,
    closeInsufficientModal,
    openInsufficientModal: (details) => setInsufficientModal({ isOpen: true, ...details }),
    isAdminInspectorOpen,
    setIsAdminInspectorOpen,
  };

  return (
    <CreditContext.Provider value={value}>
      {children}
    </CreditContext.Provider>
  );
};
