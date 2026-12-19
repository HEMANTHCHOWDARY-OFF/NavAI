/**
 * NavAI Centralized AI Gateway Client
 * Frontend ONLY calls the Worker AI Gateway (/api/ai/*).
 * Zero provider API keys, zero browser-side model cascades.
 */
import { supabase } from './supabaseClient.js';
import { AI_ROUTES } from '../../../shared/aiRoutes.js';

export { AI_ROUTES };

const GATEWAY_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WORKER_API_URL) || '';

async function getAuthHeaders(extra = {}) {
  const headers = { ...extra };
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // ignore
  }
  return headers;
}

export async function gatewayPost(path, body, { signal, headers: extraHeaders = {} } = {}) {
  const headers = await getAuthHeaders({
    'Content-Type': 'application/json',
    ...extraHeaders,
  });

  const res = await fetch(`${GATEWAY_BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal,
  });

  const rawText = await res.text();
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    if (res.ok) {
      throw new Error('Invalid JSON response from AI gateway');
    }
  }
  if (!res.ok) {
    const err = new Error(data.message || data.error || `AI gateway error (${res.status})`);
    err.status = res.status;
    err.code = data.error || data.code;
    err.requestId = data.requestId;
    err.retryAfterSec = typeof data.retryAfterSec === 'number' ? data.retryAfterSec : 0;
    throw err;
  }
  return data;
}

export async function gatewayPostForm(path, formData, { signal } = {}) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${GATEWAY_BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: formData,
    signal,
  });

  const rawText = await res.text();
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    if (res.ok) {
      throw new Error('Invalid JSON response from AI gateway');
    }
  }
  if (!res.ok) {
    const err = new Error(data.message || data.error || `AI gateway error (${res.status})`);
    err.status = res.status;
    err.code = data.error || data.code;
    err.requestId = data.requestId;
    err.retryAfterSec = typeof data.retryAfterSec === 'number' ? data.retryAfterSec : 0;
    throw err;
  }
  return data;
}

export async function gatewayPostSse(path, body, { signal } = {}) {
  const headers = await getAuthHeaders({
    'Content-Type': 'application/json',
  });
  return fetch(`${GATEWAY_BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal,
  });
}

export async function gatewayGet(path, { signal, headers: extraHeaders = {} } = {}) {
  const headers = await getAuthHeaders({
    ...extraHeaders,
  });
  const res = await fetch(`${GATEWAY_BASE_URL}${path}`, {
    method: 'GET',
    headers,
    signal,
  });
  const rawText = await res.text();
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    if (res.ok) {
      throw new Error('Invalid JSON response from AI gateway');
    }
  }
  if (!res.ok) {
    const err = new Error(data.message || data.error || `AI gateway error (${res.status})`);
    err.status = res.status;
    err.code = data.error || data.code;
    err.requestId = data.requestId;
    throw err;
  }
  return data;
}
