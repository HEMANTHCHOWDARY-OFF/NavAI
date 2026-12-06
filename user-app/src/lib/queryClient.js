import { QueryClient } from '@tanstack/react-query';

/**
 * Tiered caching policies based on data volatility and criticality.
 * - STATIC: Rare-changing immutable/semi-immutable records (e.g., completed screening reports).
 * - STANDARD: User workspace data (e.g., support tickets, saved question sets, metrics).
 * - CRITICAL: Time-sensitive & financial/auth state (credits, subscription, system settings, active sessions).
 */
export const CACHE_POLICIES = {
  STATIC: {
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
  },
  STANDARD: {
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
    refetchOnWindowFocus: false,
  },
  CRITICAL: {
    staleTime: 15 * 1000, // 15 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
  },
};

const shouldRetryQuery = (failureCount, error) => {
  if (failureCount >= 2) return false;
  const msg = String(error?.message || '').toLowerCase();
  const status = error?.status || error?.response?.status;
  if (status === 401 || status === 403 || status === 404) return false;
  if (msg.includes('unauthorized') || msg.includes('forbidden') || msg.includes('not found')) {
    return false;
  }
  return true;
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: CACHE_POLICIES.STANDARD.staleTime,
      gcTime: CACHE_POLICIES.STANDARD.gcTime,
      refetchOnWindowFocus: false,
      refetchOnMount: true, // Only refetches if stale; fresh cache is reused without network call
      refetchOnReconnect: true,
      retry: shouldRetryQuery,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 8000),
    },
    mutations: {
      retry: 0,
    },
  },
});

/**
 * User-isolated query key factory.
 * Every user-specific key is prefixed with ['user', userId] so account switches
 * or logouts can never leak cached data across users.
 */
export const queryKeys = {
  userRoot: (userId) => ['user', userId || 'anon'],
  credits: (userId) => ['user', userId || 'anon', 'credits'],
  creditLedger: (userId, limit = 25) => ['user', userId || 'anon', 'creditLedger', limit],
  supportTickets: (userId) => ['user', userId || 'anon', 'supportTickets'],
  screeningReport: (userId, reportId) => ['user', userId || 'anon', 'screeningReport', reportId],
  careerMetrics: (userId) => ['user', userId || 'anon', 'careerMetrics'],
  systemSettings: () => ['public', 'systemSettings'],
};

/**
 * Clear all cached server state (used on logout or account switch).
 */
export async function clearAllUserQueryCache() {
  try {
    await queryClient.cancelQueries();
  } catch {
    // ignore cancellation errors
  }
  queryClient.clear();
}
