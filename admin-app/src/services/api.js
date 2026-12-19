import { supabase } from './supabaseAdminClient';
import { directAdminFallback } from './directAdminFallback';

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
const API_BASE_URL = env.VITE_API_BASE_URL || '';

class AdminApiClient {
  constructor() {
    this.workerAvailable = null;
  }

  setWorkerStatus(available) {
    if (this.workerAvailable !== available) {
      this.workerAvailable = available;
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('navai_admin_worker_status', { detail: { available } }));
      }
    }
  }

  async getAuthToken() {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.access_token) return session.access_token;
    } catch {}

    try {
      const localRaw = localStorage.getItem('navai_admin_local_session');
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        return parsed?.session?.access_token || null;
      }
    } catch {}

    return null;
  }

  async checkWorkerHealth() {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1800);
      const res = await fetch(`${API_BASE_URL}/api/health`, { signal: controller.signal });
      clearTimeout(timer);
      this.workerAvailable = res.ok;
      return res.ok;
    } catch {
      this.workerAvailable = false;
      return false;
    }
  }

  /**
   * Perform authenticated fetch with automatic fallback to direct Supabase / local service
   * when the Cloudflare Worker API is offline or returns 5xx in local dev.
   */
  async request(endpoint, options = {}, fallbackFn = null) {
    const token = await this.getAuthToken();
    const headers = new Headers(options.headers || {});
    headers.set('Content-Type', 'application/json');

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Fallback on 5xx (proxy ECONNREFUSED or worker error) or local-dev token rejection in dev mode only
      if (
        fallbackFn &&
        (response.status >= 500 ||
          (env.DEV && token === 'local_dev_admin_token' && (response.status === 401 || response.status === 403)))
      ) {
        this.setWorkerStatus(false);
        return await fallbackFn();
      }

      if (response.status === 401) {
        window.dispatchEvent(new CustomEvent('navai_admin_unauthorized'));
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.message || 'Authentication required or session expired.');
      }

      if (response.status === 403) {
        window.dispatchEvent(new CustomEvent('navai_admin_forbidden'));
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.message || 'Access denied: Insufficient administrative privileges.');
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || data.error || `HTTP error ${response.status}`);
      }

      this.setWorkerStatus(true);
      return data;
    } catch (err) {
      if (fallbackFn && (err.name === 'TypeError' || /fetch|network|HTTP error 5/i.test(err.message))) {
        this.setWorkerStatus(false);
        return await fallbackFn();
      }
      console.warn(`[Admin API Request Error] [${options.method || 'GET'} ${endpoint}]:`, err.message);
      throw err;
    }
  }

  // Dashboard Overview
  async getDashboard(timeRange = '30d') {
    return this.request(`/api/admin/dashboard?timeRange=${timeRange}`, {}, () =>
      directAdminFallback.getDashboard(timeRange)
    );
  }

  // Users
  async getUsers(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/users?${q}`, {}, () => directAdminFallback.getUsers(params));
  }

  async getUserDetail(userId) {
    return this.request(`/api/admin/users/${userId}`, {}, () => directAdminFallback.getUserDetail(userId));
  }

  async suspendUser(userId, reason) {
    return this.request(
      `/api/admin/users/${userId}/suspend`,
      { method: 'POST', body: JSON.stringify({ reason }) },
      () => directAdminFallback.suspendUser(userId, reason)
    );
  }

  async reactivateUser(userId) {
    return this.request(
      `/api/admin/users/${userId}/reactivate`,
      { method: 'POST' },
      () => directAdminFallback.reactivateUser(userId)
    );
  }

  // AI Monitoring
  async getAIMonitoring(timeRange = '30d') {
    return this.request(`/api/admin/ai-monitoring?timeRange=${timeRange}`, {}, () =>
      directAdminFallback.getAIMonitoring(timeRange)
    );
  }

  // Payments & Transactions
  async getPayments(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/payments?${q}`, {}, () => directAdminFallback.getPayments(params));
  }

  // Analytics
  async getAnalytics(timeRange = '30d') {
    return this.request(`/api/admin/analytics?timeRange=${timeRange}`, {}, () =>
      directAdminFallback.getAnalytics(timeRange)
    );
  }

  // Support
  async getSupport(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/support?${q}`, {}, () => directAdminFallback.getSupport(params));
  }

  async updateSupportTicket(ticketId, patch) {
    return this.request(
      `/api/admin/support/${ticketId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
      },
      () => directAdminFallback.updateSupportTicket(ticketId, patch)
    );
  }

  // Audit Logs
  async getAuditLogs(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/audit-logs?${q}`, {}, () => directAdminFallback.getAuditLogs(params));
  }

  // Roles & Team
  async getRoles() {
    return this.request('/api/admin/roles', {}, () => directAdminFallback.getRoles());
  }

  async assignRole(payload) {
    return this.request(
      '/api/admin/roles',
      { method: 'POST', body: JSON.stringify(payload) },
      () => directAdminFallback.assignRole(payload)
    );
  }

  async revokeRole(userId) {
    return this.request(
      `/api/admin/roles/${userId}`,
      { method: 'DELETE' },
      () => directAdminFallback.revokeRole(userId)
    );
  }

  // Settings
  async getSettings() {
    return this.request('/api/admin/settings', {}, () => directAdminFallback.getSettings());
  }

  async updateSetting(key, payload) {
    return this.request(
      `/api/admin/settings/${key}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      () => directAdminFallback.updateSetting(key, payload)
    );
  }

  // Resumes
  async getResumes(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/resumes?${q}`, {}, () => directAdminFallback.getResumes(params));
  }

  async getResumeSignedUrl(resumeId) {
    return this.request(`/api/admin/resumes/${resumeId}/signed-url`, {}, () =>
      directAdminFallback.getResumeSignedUrl(resumeId)
    );
  }

  // Screenings
  async getScreenings(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/screenings?${q}`, {}, () =>
      directAdminFallback.getScreenings(params)
    );
  }

  // Interviews
  async getInterviews(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/interviews?${q}`, {}, () =>
      directAdminFallback.getInterviews(params)
    );
  }

  // Auth & Session Analytics
  async getAuthAnalytics() {
    return this.request('/api/admin/auth-analytics', {}, () => directAdminFallback.getAuthAnalytics());
  }
}

export const adminApi = new AdminApiClient();
