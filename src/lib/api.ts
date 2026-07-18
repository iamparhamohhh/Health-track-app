import { getLocalLogDate } from './dates';

export const API_BASE_URL =
  (import.meta as any).env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

const ACCESS_TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(accessToken: string, refreshToken?: string) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function isLoggedIn(): boolean {
  return Boolean(getAccessToken());
}

function parseErrorDetail(errorData: any, status: number): string {
  const detail = errorData?.detail;
  if (!detail) return `API Error: ${status}`;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item: any) => item?.msg || item?.message || JSON.stringify(item))
      .join(', ');
  }
  return JSON.stringify(detail);
}

async function parseResponseBody(response: Response) {
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  return JSON.parse(text);
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
        if (!response.ok) return null;
        const data = await parseResponseBody(response);
        if (data?.access_token) {
          setTokens(data.access_token);
          return data.access_token as string;
        }
        return null;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

async function request(
  endpoint: string,
  options: RequestInit = {},
  includeAuth = true
): Promise<Response> {
  const headers = new Headers(options.headers || {});

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (includeAuth) {
    const token = getAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  return fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
}

export async function fetchWithAuth(
  endpoint: string,
  options: RequestInit = {},
  retried = false
) {
  const response = await request(endpoint, options, true);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = parseErrorDetail(errorData, response.status);

    if (
      response.status === 401 &&
      !endpoint.startsWith('/auth/') &&
      !retried
    ) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        return fetchWithAuth(endpoint, options, true);
      }
      clearTokens();
      window.dispatchEvent(new Event('auth:logout'));
    } else if (response.status === 401 && !endpoint.startsWith('/auth/')) {
      clearTokens();
      window.dispatchEvent(new Event('auth:logout'));
    }

    const error = new Error(message) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }

  return parseResponseBody(response);
}

export async function logWeight(weightKg: number, measuredAt?: string) {
  await fetchWithAuth('/weight/', {
    method: 'POST',
    body: JSON.stringify({
      weight_kg: weightKg,
      measured_at: measuredAt || getLocalLogDate(),
    }),
  });
}

export async function upsertDailyLog(payload: Record<string, unknown>) {
  const today = getLocalLogDate();

  try {
    await fetchWithAuth('/logs/', {
      method: 'POST',
      body: JSON.stringify({ log_date: today, ...payload }),
    });
  } catch (err: any) {
    if (err.status === 409 || String(err.message).toLowerCase().includes('exists')) {
      await fetchWithAuth(`/logs/${today}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      throw err;
    }
  }
}

export async function logoutFromApi() {
  const refreshToken = getRefreshToken();
  try {
    if (refreshToken) {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
    }
  } catch {
    // Ignore network/logout errors — local session is cleared anyway
  } finally {
    clearTokens();
    localStorage.removeItem('gadget_device_linked');
  }
}
