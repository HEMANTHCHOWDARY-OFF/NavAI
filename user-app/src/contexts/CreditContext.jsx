import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { creditService } from '../services/creditService';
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
  const [creditData, setCreditData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [ledger, setLedger] = useState([]);
  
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

  // Authoritative refresh of credit data from backend
  const refreshCredits = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setCreditData(null);
      setIsLoading(false);
      return null;
    }

    try {
      const data = await creditService.getUserCredits(user.id);
      if (data) {
        setCreditData(data);
      }
      return data;
    } catch (err) {
      console.error('[CreditContext] Failed to load credits:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, user?.id]);

  // Initial load and periodic liveness sync
  useEffect(() => {
    let mounted = true;
    if (isAuthenticated && user?.id) {
      setIsLoading(true);
      refreshCredits();
    } else {
      setCreditData(null);
      setIsLoading(false);
    }

    // Periodic check every 60 seconds to catch expired resets automatically
    const interval = setInterval(() => {
      if (mounted && isAuthenticated && user?.id) {
        refreshCredits();
      }
    }, 60000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [isAuthenticated, user?.id, refreshCredits]);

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
      // Sync local state
      setCreditData((prev) => ({
        ...prev,
        credits_remaining: result.creditsRemaining,
        next_credit_reset_at: result.nextResetAt || prev?.next_credit_reset_at,
      }));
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
      await refreshCredits();
    }
    return result;
  };

  /**
   * Fetch credit ledger records
   */
  const fetchLedger = async (limit = 25) => {
    if (!user?.id) return [];
    const entries = await creditService.getCreditLedger(user.id, limit);
    setLedger(entries);
    return entries;
  };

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
    credits: creditData?.credits_remaining ?? FREE_BASE_CREDITS,
    creditLimit: creditData?.credit_limit ?? FREE_BASE_CREDITS,
    planType: creditData?.plan_type ?? 'FREE',
    planDetails,
    subscriptionStatus: creditData?.subscription_status ?? 'FREE',
    nextResetAt: creditData?.next_credit_reset_at,
    subscriptionExpiresAt: creditData?.subscription_expires_at,
    totalCreditsConsumed: creditData?.total_credits_consumed ?? 0,
    isLoading,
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
