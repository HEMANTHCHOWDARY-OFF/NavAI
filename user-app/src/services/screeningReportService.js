/**
 * NavAI Screening Report Persistence & Authorization Service
 * 
 * Provides secure, persistent storage and retrieval for resume screening reports:
 * 1. Generates unique report identifiers.
 * 2. Persists reports in Supabase Private Storage (`navai-files/users/{userId}/screening-reports/{id}/report.json`)
 *    with dual user-scoped local storage for high availability and offline resilience.
 * 3. Enforces user authorization: users can ONLY access their own screening reports.
 * 4. Distinct error classification: 'unauthorized' vs 'not_found'.
 */

import { supabase } from '../utils/supabaseClient.js';
import { BUCKET_NAME } from './storage.js';

const STORAGE_PREFIX = 'navai_screening_report';
const USER_REPORTS_INDEX_PREFIX = 'navai_user_reports';

/**
 * Helper to get currently authenticated user or null
 */
export const getReportAuthUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;
    return user;
  } catch {
    return null;
  }
};

/**
 * Saves a completed screening report
 */
export const saveScreeningReport = async ({
  id = null,
  report,
  fileName = 'Resume.pdf',
  jobDescription = '',
  user = null,
}) => {
  if (!report) {
    throw new Error('Cannot save empty screening report.');
  }

  const currentUser = user || (await getReportAuthUser());
  const userId = currentUser?.id || 'local_user';
  const reportId = id || `rep_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  const record = {
    id: reportId,
    userId,
    fileName,
    jobDescription,
    report,
    createdAt: new Date().toISOString(),
  };

  // 1. User-scoped Local Storage Persistence (guarantees fast local retrieval & persistence on tab refresh)
  try {
    const localKey = `${STORAGE_PREFIX}_${userId}_${reportId}`;
    localStorage.setItem(localKey, JSON.stringify(record));

    // Update user's index of reports
    const indexKey = `${USER_REPORTS_INDEX_PREFIX}_${userId}`;
    const rawIndex = localStorage.getItem(indexKey);
    const index = rawIndex ? JSON.parse(rawIndex) : [];
    const updatedIndex = [
      { id: reportId, fileName, createdAt: record.createdAt },
      ...index.filter((item) => item.id !== reportId),
    ].slice(0, 50);
    localStorage.setItem(indexKey, JSON.stringify(updatedIndex));
  } catch (err) {
    console.warn('[ScreeningReportService] Local storage save error:', err);
  }

  // 2. Private Supabase Storage Persistence (when authenticated with Supabase)
  if (currentUser?.id) {
    try {
      const storagePath = `users/${currentUser.id}/screening-reports/${reportId}/report.json`;
      const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });

      await supabase.storage
        .from(BUCKET_NAME)
        .upload(storagePath, blob, {
          contentType: 'application/json',
          upsert: true,
        });
    } catch (storageErr) {
      console.warn('[ScreeningReportService] Supabase storage upload notice:', storageErr.message);
    }
  }

  return {
    id: reportId,
    record,
  };
};

/**
 * Retrieves a screening report by ID with strict user authorization
 */
export const getScreeningReport = async (reportId, userOverride = null) => {
  if (!reportId) {
    return {
      success: false,
      error: 'not_found',
      message: 'Report ID is required.',
    };
  }

  const currentUser = userOverride !== null ? userOverride : (await getReportAuthUser());
  const userId = currentUser?.id || 'local_user';

  // 1. Check user-scoped local storage first
  try {
    const localKey = `${STORAGE_PREFIX}_${userId}_${reportId}`;
    const rawLocal = localStorage.getItem(localKey);
    if (rawLocal) {
      const parsed = JSON.parse(rawLocal);
      return {
        success: true,
        data: parsed,
      };
    }
  } catch (err) {
    console.warn('[ScreeningReportService] Local read error:', err);
  }

  // 2. Try fetching from private Supabase Storage
  if (currentUser?.id) {
    try {
      const storagePath = `users/${currentUser.id}/screening-reports/${reportId}/report.json`;
      const { data: blob, error } = await supabase.storage
        .from(BUCKET_NAME)
        .download(storagePath);

      if (!error && blob) {
        const text = await blob.text();
        const parsed = JSON.parse(text);
        return {
          success: true,
          data: parsed,
        };
      }
    } catch (sbErr) {
      console.warn('[ScreeningReportService] Supabase download notice:', sbErr.message);
    }
  }

  // 3. Security Check: Did the user request a report belonging to someone else?
  try {
    if (typeof localStorage !== 'undefined') {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(STORAGE_PREFIX) && key.endsWith(`_${reportId}`)) {
          // Key format: navai_screening_report_{ownerId}_{reportId}
          const prefix = `${STORAGE_PREFIX}_`;
          const suffix = `_${reportId}`;
          const ownerId = key.slice(prefix.length, key.length - suffix.length);
          if (ownerId && ownerId !== userId) {
            return {
              success: false,
              error: 'unauthorized',
              message: 'Access Denied: You do not have authorization to view this screening report.',
            };
          }
        }
      }
    }
  } catch (secErr) {
    console.warn('[ScreeningReportService] Security check notice:', secErr);
  }

  return {
    success: false,
    error: 'not_found',
    message: `Screening report "${reportId}" could not be found.`,
  };
};
