/**
 * NavAI Validation Helpers & Input Schemas
 * Lightweight pure-JS/TS validation for both Worker & Frontend.
 */

export const ALLOWED_ADMIN_ROLES = ['super_admin', 'admin', 'support_admin', 'analyst', 'billing_admin'] as const;

export const ALLOWED_TIME_RANGES = ['today', '7d', '30d', '90d', 'all'] as const;

export interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export function parsePaginationParams(urlSearchParams: URLSearchParams): PaginationParams {
  const pageRaw = parseInt(urlSearchParams.get('page') || '1', 10);
  const limitRaw = parseInt(urlSearchParams.get('limit') || '20', 10);

  const page = isNaN(pageRaw) || pageRaw < 1 ? 1 : pageRaw;
  const limit = isNaN(limitRaw) || limitRaw < 1 ? 20 : Math.min(limitRaw, 100);
  const search = (urlSearchParams.get('search') || '').trim();
  const sortBy = (urlSearchParams.get('sortBy') || 'created_at').trim();
  const sortOrder = urlSearchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc';

  return { page, limit, search, sortBy, sortOrder };
}

export function validateDateRange(range: string | null): string {
  if (!range || !ALLOWED_TIME_RANGES.includes(range as typeof ALLOWED_TIME_RANGES[number])) {
    return '30d';
  }
  return range;
}

export function sanitizeSearchString(input: string, maxLen = 100): string {
  if (!input || typeof input !== 'string') return '';
  return input.slice(0, maxLen).replace(/[%_'"\\,()]/g, '').trim();
}
