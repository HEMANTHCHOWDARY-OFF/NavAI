import { QueryClient } from '@tanstack/react-query';

export const ADMIN_CACHE_POLICIES = {
  ANALYTICS: {
    staleTime: 3 * 60 * 1000, // 3 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
    refetchOnWindowFocus: false,
  },
  OPERATIONAL: {
    staleTime: 60 * 1000, // 1 minute
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
  },
  CRITICAL: {
    staleTime: 20 * 1000, // 20 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
  },
};

const shouldRetryAdminQuery = (failureCount, error) => {
  if (failureCount >= 2) return false;
  const msg = String(error?.message || '').toLowerCase();
  if (
    msg.includes('authentication required') ||
    msg.includes('session expired') ||
    msg.includes('access denied') ||
    msg.includes('insufficient administrative privileges') ||
    msg.includes('401') ||
    msg.includes('403')
  ) {
    return false;
  }
  return true;
};

export const adminQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: ADMIN_CACHE_POLICIES.OPERATIONAL.staleTime,
      gcTime: ADMIN_CACHE_POLICIES.OPERATIONAL.gcTime,
      refetchOnWindowFocus: false,
      refetchOnMount: true, // Reuses fresh cache without network call
      refetchOnReconnect: true,
      retry: shouldRetryAdminQuery,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 8000),
    },
    mutations: {
      retry: 0,
    },
  },
});

export const adminQueryKeys = {
  root: (adminId) => ['admin', adminId || 'anon'],
  dashboard: (adminId, timeRange) => ['admin', adminId || 'anon', 'dashboard', timeRange],
  users: (adminId, params) => ['admin', adminId || 'anon', 'users', params],
  userDetail: (adminId, userId) => ['admin', adminId || 'anon', 'userDetail', userId],
  aiMonitoring: (adminId, timeRange) => ['admin', adminId || 'anon', 'aiMonitoring', timeRange],
  payments: (adminId, params) => ['admin', adminId || 'anon', 'payments', params],
  analytics: (adminId, timeRange) => ['admin', adminId || 'anon', 'analytics', timeRange],
  authAnalytics: (adminId) => ['admin', adminId || 'anon', 'authAnalytics'],
  resumes: (adminId, params) => ['admin', adminId || 'anon', 'resumes', params],
  screenings: (adminId, params) => ['admin', adminId || 'anon', 'screenings', params],
  interviews: (adminId, params) => ['admin', adminId || 'anon', 'interviews', params],
  questions: (adminId, params) => ['admin', adminId || 'anon', 'questions', params],
  support: (adminId, params) => ['admin', adminId || 'anon', 'support', params],
  auditLogs: (adminId, params) => ['admin', adminId || 'anon', 'auditLogs', params],
  roles: (adminId) => ['admin', adminId || 'anon', 'roles'],
  settings: (adminId) => ['admin', adminId || 'anon', 'settings'],
};

export async function clearAdminQueryCache() {
  try {
    await adminQueryClient.cancelQueries();
  } catch {
    // ignore
  }
  adminQueryClient.clear();
}
