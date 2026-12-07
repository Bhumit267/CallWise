export class ApiError extends Error {
  status: number;
  data: any;

  constructor(status: number, message: string, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^|;\\s*)(' + name + ')=([^;]*)'));
  return match ? decodeURIComponent(match[3]) : null;
}

export function formatApiError(data: any, fallbackStatusText?: string): string {
  if (!data) return fallbackStatusText || 'Request failed';

  if (data.detail !== undefined && data.detail !== null) {
    if (typeof data.detail === 'string') {
      return data.detail;
    }
    if (Array.isArray(data.detail)) {
      return data.detail
        .map((err: any) => {
          if (typeof err === 'string') return err;
          if (err && typeof err === 'object') {
            const loc = Array.isArray(err.loc) ? err.loc.filter((l: any) => l !== 'body').join('.') : '';
            const msg = err.msg || 'Invalid value';
            return loc ? `${loc}: ${msg}` : msg;
          }
          return JSON.stringify(err);
        })
        .join(', ');
    }
    if (typeof data.detail === 'object') {
      return JSON.stringify(data.detail);
    }
  }

  if (data.message && typeof data.message === 'string') {
    return data.message;
  }

  return fallbackStatusText || 'Request failed';
}

export interface ApiClientOptions extends RequestInit {
  timeoutMs?: number;
}

export async function apiClient<T = any>(
  endpoint: string,
  options: ApiClientOptions = {}
): Promise<T> {
  const { timeoutMs = 15000, ...fetchOptions } = options;
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  
  const headers = new Headers(fetchOptions.headers || {});
  if (!headers.has('Content-Type') && !(fetchOptions.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Auto-inject Bearer token from localStorage for seamless cross-origin / cross-port auth
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('callwise_token');
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  // Auto-inject CSRF token for mutating requests if running in browser
  const method = (fetchOptions.method || 'GET').toUpperCase();
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const csrfToken = getCookie('callwise_csrf');
    if (csrfToken && !headers.has('X-CSRF-Token')) {
      headers.set('X-CSRF-Token', csrfToken);
    }
  }

  const controller = !fetchOptions.signal && timeoutMs > 0 ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  let response: Response;
  try {
    response = await fetch(url, {
      ...fetchOptions,
      headers,
      credentials: 'include', // Ensures session & csrf cookies are sent
      signal: fetchOptions.signal || controller?.signal,
    });
  } finally {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
  }

  if (response.status === 204) {
    return {} as T;
  }

  let data: any;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const message = formatApiError(data, response.statusText);
    throw new ApiError(response.status, message, data);
  }

  return data as T;
}
