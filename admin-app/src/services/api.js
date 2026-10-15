import { supabase } from './supabaseAdminClient';

const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
const API_BASE_URL = env.VITE_API_BASE_URL || '';

class AdminApiClient {
  /**
   * Helper to perform authenticated fetch with session bearer token
   */
  async request(endpoint, options = {}) {
    let token = null;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      token = session?.access_token;
    } catch {}

    if (!token && typeof localStorage !== 'undefined') {
      try {
        const local = localStorage.getItem('navai_admin_local_session');
        if (local) {
          const parsed = JSON.parse(local);
          token = parsed?.session?.access_token;
        }
      } catch {}
    }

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

      if (response.status === 401) {
        // Broadcast auth error event for listeners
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

      return data;
    } catch (err) {
      // Do not log tokens or sensitive data
      console.warn(`[Admin API Request Error] [${options.method || 'GET'} ${endpoint}]:`, err.message);
      throw err;
    }
  }

  // Dashboard Overview
  async getDashboard(timeRange = '30d') {
    return this.request(`/api/admin/dashboard?timeRange=${timeRange}`);
  }

  // Users
  async getUsers(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/users?${q}`);
  }

  async getUserDetail(userId) {
    return this.request(`/api/admin/users/${userId}`);
  }

  async suspendUser(userId, reason) {
    return this.request(`/api/admin/users/${userId}/suspend`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  async reactivateUser(userId) {
    return this.request(`/api/admin/users/${userId}/reactivate`, {
      method: 'POST',
    });
  }

  // Resumes
  async getResumes(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/resumes?${q}`);
  }

  async getResumeSignedUrl(resumeId) {
    return this.request(`/api/admin/resumes/${resumeId}/signed-url`);
  }

  // Screenings
  async getScreenings(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/screenings?${q}`);
  }

  async getScreeningDetail(screeningId) {
    return this.request(`/api/admin/screenings/${screeningId}`);
  }

  // Interviews
  async getInterviews(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/interviews?${q}`);
  }

  async getInterviewDetail(interviewId) {
    return this.request(`/api/admin/interviews/${interviewId}`);
  }

  // Questions
  async getQuestions(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/question-generations?${q}`);
  }

  // AI Monitoring
  async getAIMonitoring(timeRange = '30d') {
    return this.request(`/api/admin/ai-monitoring?timeRange=${timeRange}`);
  }

  // Payments & Transactions
  async getPayments(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/payments?${q}`);
  }

  // Analytics
  async getAnalytics(timeRange = '30d') {
    return this.request(`/api/admin/analytics?timeRange=${timeRange}`);
  }

  // Support
  async getSupport(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/support?${q}`);
  }

  // Audit Logs
  async getAuditLogs(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/admin/audit-logs?${q}`);
  }

  // Roles & Team
  async getRoles() {
    return this.request('/api/admin/roles');
  }

  async assignRole(payload) {
    return this.request('/api/admin/roles', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async revokeRole(userId) {
    return this.request(`/api/admin/roles/${userId}`, {
      method: 'DELETE',
    });
  }

  // Settings
  async getSettings() {
    return this.request('/api/admin/settings');
  }

  async updateSetting(key, payload) {
    return this.request(`/api/admin/settings/${key}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  // Auth & Session Analytics
  async getAuthAnalytics() {
    return this.request('/api/admin/auth-analytics');
  }
}

export const adminApi = new AdminApiClient();
