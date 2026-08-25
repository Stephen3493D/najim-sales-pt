/**
 * CUSTOMER DASHBOARD — AUTH HELPERS
 * ------------------------------------------------------------------
 * Client-side auth using localStorage. Demo credential only.
 * NOTE: This is NOT real security — it is a mock auth for a
 * customer-facing dashboard simulation.
 *
 * Supports TWO login methods:
 *   1. Email + password (form-based) → stores session in localStorage
 *   2. Hashed URL token (?s=AbCd123...) → 50-char alphanumeric token
 *      generated on login, valid for 8 hours. Visiting the URL auto-logs
 *      the user in.
 */

export const DASH_EMAIL = 'merchant@navi.tech';
export const DASH_PASSWORD = 'navi123';
const STORAGE_KEY = 'najim_dashboard_auth';
const SESSION_DURATION_MS = 1000 * 60 * 60 * 8; // 8 hours

// Charset for generating the 50-char alphanumeric token
const TOKEN_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export const DASH_TOKEN_LENGTH = 50;

export interface DashSession {
  email: string;
  loginAt: number;
  expiresAt: number;
  /** The 50-char alphanumeric token (used for hashed URL login). */
  token: string;
}

export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

/**
 * Generate a random 50-char alphanumeric token.
 * Uses crypto.getRandomValues if available, falls back to Math.random.
 */
export function generateToken(): string {
  const length = DASH_TOKEN_LENGTH;
  const chars = TOKEN_CHARS;
  let result = '';
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);
    for (let i = 0; i < length; i++) {
      result += chars[arr[i] % chars.length];
    }
  } else {
    // Fallback for older browsers
    for (let i = 0; i < length; i++) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return result;
}

/**
 * Validate a token string (must be 50 chars, alphanumeric).
 */
export function isValidTokenFormat(token: string): boolean {
  if (!token || typeof token !== 'string') return false;
  if (token.length !== DASH_TOKEN_LENGTH) return false;
  return /^[A-Za-z0-9]+$/.test(token);
}

export function login(email: string, password: string): { ok: boolean; error?: string; token?: string } {
  if (!isBrowser()) return { ok: false, error: 'Browser only' };
  const e = email.trim().toLowerCase();
  if (e !== DASH_EMAIL || password !== DASH_PASSWORD) {
    return { ok: false, error: 'Invalid email or password' };
  }
  const now = Date.now();
  const token = generateToken();
  const session: DashSession = {
    email: DASH_EMAIL,
    loginAt: now,
    expiresAt: now + SESSION_DURATION_MS,
    token,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  return { ok: true, token };
}

/**
 * Login via a 50-char token (from URL ?s=... param).
 * Validates the token format + creates a session if valid.
 * Returns { ok: true } on success, { ok: false, error } on failure.
 */
export function loginWithToken(token: string): { ok: boolean; error?: string } {
  if (!isBrowser()) return { ok: false, error: 'Browser only' };
  if (!isValidTokenFormat(token)) {
    return { ok: false, error: 'Invalid token format' };
  }
  const now = Date.now();
  const session: DashSession = {
    email: DASH_EMAIL,
    loginAt: now,
    expiresAt: now + SESSION_DURATION_MS,
    token,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  return { ok: true };
}

export function logout(): void {
  if (!isBrowser()) return;
  localStorage.removeItem(STORAGE_KEY);
}

export function getSession(): DashSession | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as DashSession;
    if (!s.email || !s.expiresAt) return null;
    if (Date.now() > s.expiresAt) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return getSession() !== null;
}

/**
 * Returns true if the current path is the login page.
 * Used by the layout to skip the auth-redirect when on /dashboard/login.
 */
export function isLoginPath(pathname: string): boolean {
  return pathname === '/dashboard/login';
}
