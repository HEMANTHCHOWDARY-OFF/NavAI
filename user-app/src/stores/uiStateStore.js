import { create } from 'zustand';

const VALID_SECTIONS = new Set([
  'home',
  'profile',
  'pricing',
  'help',
  'support',
  'resume-builder',
  'resume-screener',
  'ai-interview',
  'generate-questions',
]);

function getInitialSection() {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlSection = params.get('section');
    if (urlSection && VALID_SECTIONS.has(urlSection)) {
      return urlSection;
    }
    const stored = sessionStorage.getItem('navai_active_section');
    if (stored && VALID_SECTIONS.has(stored)) {
      return stored;
    }
  } catch {
    // ignore
  }
  return 'home';
}

const initialMainContentState = {
  expandedFaq: null,
  supportTab: 'new',
  supportType: 'ticket',
  supportCategory: 'Technical Issue',
  supportPriority: 'medium',
  supportSubject: '',
  supportDescription: '',
};

const initialQuestionGenState = {
  workflowStep: 1,
  activeGenerationId: null,
};

const initialSection = getInitialSection();

/**
 * Centralized UI & navigation state store for user-app.
 * Preserves non-sensitive component state, active tabs, form progress,
 * expanded sections, and per-section scroll positions across navigation.
 * Sensitive data is never persisted to localStorage.
 */
export const useUIStateStore = create((set, get) => ({
  activeUserId: null,
  activeSection: initialSection,
  visitedSections: [initialSection],
  scrollPositions: {},

  mainContent: { ...initialMainContentState },
  resumeBuilderDraft: null,
  questionGenerator: { ...initialQuestionGenState },

  setActiveUserId: (userId) => {
    const prev = get().activeUserId;
    if (prev && userId && prev !== userId) {
      // Account switched: reset user-scoped UI state
      get().resetUserScopedState();
    }
    set({ activeUserId: userId || null });
  },

  setActiveSection: (section) => {
    const target = VALID_SECTIONS.has(section) ? section : 'home';
    set((state) => {
      const visited = state.visitedSections.includes(target)
        ? state.visitedSections
        : [...state.visitedSections, target];
      return {
        activeSection: target,
        visitedSections: visited,
      };
    });
    try {
      sessionStorage.setItem('navai_active_section', target);
    } catch {
      // ignore
    }
  },

  saveScrollPosition: (section, scrollY) => {
    if (!section) return;
    set((state) => ({
      scrollPositions: {
        ...state.scrollPositions,
        [section]: typeof scrollY === 'number' ? scrollY : 0,
      },
    }));
  },

  getScrollPosition: (section) => {
    return get().scrollPositions[section] ?? 0;
  },

  updateMainContent: (patch) =>
    set((state) => ({
      mainContent: { ...state.mainContent, ...patch },
    })),

  setResumeBuilderDraft: (draft) => set({ resumeBuilderDraft: draft }),

  updateQuestionGenerator: (patch) =>
    set((state) => ({
      questionGenerator: { ...state.questionGenerator, ...patch },
    })),

  resetUserScopedState: () =>
    set({
      activeUserId: null,
      activeSection: 'home',
      visitedSections: ['home'],
      scrollPositions: {},
      mainContent: { ...initialMainContentState },
      resumeBuilderDraft: null,
      questionGenerator: { ...initialQuestionGenState },
    }),
}));
