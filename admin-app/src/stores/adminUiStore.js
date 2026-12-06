import { create } from 'zustand';

const DEFAULT_PAGE_FILTERS = {
  overview: { timeRange: '30d' },
  users: { page: 1, limit: 15, search: '', statusFilter: 'all' },
  aiMonitoring: { timeRange: '30d' },
  analytics: { timeRange: '30d' },
  payments: { page: 1, limit: 15 },
  resumes: { page: 1, limit: 15, search: '' },
  screenings: { page: 1, limit: 15, search: '', statusFilter: 'all' },
  interviews: { page: 1, limit: 15, search: '', statusFilter: 'all' },
  questions: { page: 1, limit: 15, search: '' },
  support: { statusFilter: 'all', typeFilter: 'all', searchQuery: '' },
  auditLogs: { page: 1, limit: 15, search: '', actionFilter: 'all', outcomeFilter: 'all' },
};

/**
 * Admin portal UI state store.
 * Preserves filters, search queries, pagination, time ranges, sidebar state,
 * and per-route scroll positions across route navigation.
 */
export const useAdminUiStore = create((set, get) => ({
  activeAdminId: null,
  sidebarCollapsed: false,
  scrollPositions: {},
  ...DEFAULT_PAGE_FILTERS,

  setActiveAdminId: (adminId) => {
    const prev = get().activeAdminId;
    if (prev && adminId && prev !== adminId) {
      get().resetAdminUiState();
    }
    set({ activeAdminId: adminId || null });
  },

  setSidebarCollapsed: (val) =>
    set((state) => ({
      sidebarCollapsed: typeof val === 'function' ? val(state.sidebarCollapsed) : val,
    })),

  saveScrollPosition: (pathname, scrollY) => {
    if (!pathname) return;
    set((state) => ({
      scrollPositions: {
        ...state.scrollPositions,
        [pathname]: typeof scrollY === 'number' ? scrollY : 0,
      },
    }));
  },

  getScrollPosition: (pathname) => get().scrollPositions[pathname] ?? 0,

  setPageFilter: (pageKey, patch) =>
    set((state) => ({
      [pageKey]: {
        ...(state[pageKey] || {}),
        ...patch,
      },
    })),

  resetAdminUiState: () =>
    set({
      activeAdminId: null,
      scrollPositions: {},
      ...DEFAULT_PAGE_FILTERS,
    }),
}));
