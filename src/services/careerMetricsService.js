/**
 * NavAI Career Metrics & Telemetry Service
 *
 * Provides real-time synchronization, persistence, and event-driven updates for:
 * 1. Generated Resumes (count, ATS compliance)
 * 2. Voice Sessions (completed sessions count, minutes of vocal drill)
 * 3. Average ATS Match (dynamic average score across all screenings)
 * 4. Question Sets (bank count and custom prompt count)
 */

const STORAGE_PREFIX = 'navai_career_metrics';
const METRICS_EVENT = 'navai_metrics_updated';

// Helper to get local storage key
const getMetricsKey = (userId) => `${STORAGE_PREFIX}_${userId || 'default'}`;

// Helper to create clean initial metrics for any new account
const getCleanInitialMetrics = () => ({
  generatedResumes: 0,
  resumesList: [],
  voiceSessions: 0,
  vocalMinutes: 0,
  voiceHistory: [],
  atsScores: [],
  averageAtsScore: 0,
  questionBanks: 0,
  customPrompts: 0,
  questionSetsList: [],
  updatedAt: new Date().toISOString(),
});

const MOCK_ATS_SET = new Set([94.8, 93.6, 96.0]);

// Helper to sanitize and purge legacy mock/dummy seeded baseline data from any stored metrics
const sanitizeStoredMetrics = (parsed) => {
  if (!parsed || typeof parsed !== 'object') return null;

  // Filter out any mock resumes (e.g. res_b1, res_b2, res_b3)
  const realResumes = (parsed.resumesList || []).filter(
    (r) => r && r.id && !String(r.id).startsWith('res_b') && !String(r.id).startsWith('mock_')
  );

  // Filter out any mock voice sessions (e.g. voice_b1, voice_b2, voice_b3)
  const realVoice = (parsed.voiceHistory || []).filter(
    (v) => v && v.id && !String(v.id).startsWith('voice_b') && !String(v.id).startsWith('mock_')
  );

  // Filter out any legacy mock ATS scores (94.8, 93.6, 96.0)
  const rawScores = Array.isArray(parsed.atsScores) ? parsed.atsScores : [];
  const realAtsScores = rawScores
    .map(Number)
    .filter((s) => !isNaN(s) && !MOCK_ATS_SET.has(s));

  // Filter out any mock question sets
  const rawQuestions = Array.isArray(parsed.questionSetsList) ? parsed.questionSetsList : [];
  const realQuestions = rawQuestions.filter(
    (q) => q && q.id && !String(q.id).startsWith('qb_mock') && !String(q.id).startsWith('mock_')
  );

  const sumAts = realAtsScores.reduce((acc, s) => acc + s, 0);
  const avgAts = realAtsScores.length > 0 ? Number((sumAts / realAtsScores.length).toFixed(1)) : 0;
  const vocalMins = realVoice.reduce((acc, v) => acc + (Number(v.durationMinutes) || 0), 0);
  const promptsCount = realQuestions.reduce((acc, q) => acc + (Number(q.questionCount) || 0), 0);

  // If there are no real saved question sets, questionBanks must be 0
  const qBanksCount = realQuestions.length;

  return {
    generatedResumes: realResumes.length,
    resumesList: realResumes,
    voiceSessions: realVoice.length,
    vocalMinutes: vocalMins,
    voiceHistory: realVoice,
    atsScores: realAtsScores,
    averageAtsScore: avgAts,
    questionBanks: qBanksCount,
    customPrompts: promptsCount,
    questionSetsList: realQuestions,
    updatedAt: parsed.updatedAt || new Date().toISOString(),
  };
};

export const careerMetricsService = {
  /**
   * Get current metrics for user
   */
  getMetrics(userId) {
    try {
      const key = getMetricsKey(userId);
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        const sanitized = sanitizeStoredMetrics(parsed);

        // Check if data changed as a result of stripping legacy mock entries
        const hadMockResumes = (parsed.resumesList || []).some((r) => r.id && String(r.id).startsWith('res_b'));
        const hadMockVoice = (parsed.voiceHistory || []).some((v) => v.id && String(v.id).startsWith('voice_b'));
        const hadMockAts = (parsed.atsScores || []).some((s) => MOCK_ATS_SET.has(Number(s)));
        const hadMockQuestions = parsed.questionBanks === 8 && parsed.customPrompts === 35 && (!parsed.questionSetsList || parsed.questionSetsList.length === 0);
        const hadMockAvg = parsed.averageAtsScore === 94.8 || parsed.averageAtsScore === 90.1;

        if (hadMockResumes || hadMockVoice || hadMockAts || hadMockQuestions || hadMockAvg || sanitized.atsScores.length !== (parsed.atsScores?.length || 0)) {
          this.saveMetrics(userId, sanitized);
          return sanitized;
        }

        return sanitized;
      }
    } catch (err) {
      console.warn('[careerMetricsService] Error loading metrics:', err);
    }

    // Default clean baseline metrics (starts at 0 for new user accounts)
    const initial = getCleanInitialMetrics();
    this.saveMetrics(userId, initial);
    return initial;
  },

  /**
   * Save metrics to localStorage and broadcast real-time event
   */
  saveMetrics(userId, metrics) {
    try {
      const key = getMetricsKey(userId);
      const updated = {
        ...metrics,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(key, JSON.stringify(updated));

      // Broadcast to current window
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent(METRICS_EVENT, { detail: { userId, metrics: updated } })
        );
      }
      return updated;
    } catch (err) {
      console.warn('[careerMetricsService] Error saving metrics:', err);
      return metrics;
    }
  },

  /**
   * Record a new generated or downloaded resume
   */
  recordResumeGenerated(userId, { fileName = 'Resume.pdf', atsCompliant = true } = {}) {
    const current = this.getMetrics(userId);
    const updated = {
      ...current,
      generatedResumes: (current.generatedResumes || 0) + 1,
      resumesList: [
        {
          id: `res_${Date.now()}`,
          fileName,
          atsCompliant,
          timestamp: new Date().toISOString(),
        },
        ...(current.resumesList || []),
      ].slice(0, 50),
    };
    return this.saveMetrics(userId, updated);
  },

  /**
   * Record a completed voice interview session
   */
  recordVoiceSession(userId, { durationMinutes = 5, interviewType = 'Technical', difficulty = 'Medium' } = {}) {
    const current = this.getMetrics(userId);
    const mins = Math.max(1, Math.round(durationMinutes));
    const updated = {
      ...current,
      voiceSessions: (current.voiceSessions || 0) + 1,
      vocalMinutes: (current.vocalMinutes || 0) + mins,
      voiceHistory: [
        {
          id: `voice_${Date.now()}`,
          interviewType,
          difficulty,
          durationMinutes: mins,
          timestamp: new Date().toISOString(),
        },
        ...(current.voiceHistory || []),
      ].slice(0, 50),
    };
    return this.saveMetrics(userId, updated);
  },

  /**
   * Record a resume screening ATS score
   */
  recordResumeScreening(userId, { atsScore = 85, fileName = 'resume.pdf' } = {}) {
    const current = this.getMetrics(userId);
    const validScore = Math.max(0, Math.min(100, Math.round(Number(atsScore) || 0)));
    const prevScores = (current.atsScores || []).filter((s) => !MOCK_ATS_SET.has(Number(s)));
    const newScores = [validScore, ...prevScores].slice(0, 50);

    const sum = newScores.reduce((acc, score) => acc + score, 0);
    const avg = newScores.length > 0 ? Number((sum / newScores.length).toFixed(1)) : validScore;

    const updated = {
      ...current,
      atsScores: newScores,
      averageAtsScore: avg,
    };
    return this.saveMetrics(userId, updated);
  },

  /**
   * Record a question generator bank creation
   */
  recordQuestionGeneration(userId, { jobRole = 'Software Engineer', questionCount = 5 } = {}) {
    const current = this.getMetrics(userId);
    const count = Math.max(1, Number(questionCount) || 5);
    const updated = {
      ...current,
      questionBanks: (current.questionBanks || 0) + 1,
      customPrompts: (current.customPrompts || 0) + count,
      questionSetsList: [
        {
          id: `qb_${Date.now()}`,
          jobRole,
          questionCount: count,
          timestamp: new Date().toISOString(),
        },
        ...(current.questionSetsList || []),
      ].slice(0, 50),
    };
    return this.saveMetrics(userId, updated);
  },

  /**
   * Subscribe to real-time metric updates
   */
  subscribe(userId, callback) {
    if (typeof window === 'undefined') return () => {};

    const handleCustomEvent = (e) => {
      if (!e.detail?.userId || e.detail.userId === userId) {
        callback(e.detail?.metrics || this.getMetrics(userId));
      }
    };

    const handleStorageEvent = (e) => {
      if (e.key === getMetricsKey(userId) && e.newValue) {
        try {
          callback(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener(METRICS_EVENT, handleCustomEvent);
    window.addEventListener('storage', handleStorageEvent);

    return () => {
      window.removeEventListener(METRICS_EVENT, handleCustomEvent);
      window.removeEventListener('storage', handleStorageEvent);
    };
  },

  /**
   * Reset metrics to clean zero state
   */
  resetMetrics(userId) {
    const initial = getCleanInitialMetrics();
    return this.saveMetrics(userId, initial);
  },
};
