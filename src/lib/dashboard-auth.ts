/**
 * CUSTOMER DASHBOARD — AUTH HELPERS
 * ------------------------------------------------------------------
 * Client-side auth using localStorage.
 *
 * Login flow:
 *   1. User enters email + password on /login page
 *   2. /login page POSTs to admin-ws /auth-login endpoint
 *   3. Server validates against credentials in /data/dashboard-creds.json
 *      (created/managed via Telegram bot: /createlogin, /resetlogin, /changepass)
 *   4. On success, server returns a 50-char alphanumeric token
 *   5. Client redirects to /dashboard?s=<token>
 *   6. Dashboard layout validates token format + creates session
 *
 * The token is valid for 8 hours (matches the session duration).
 */

const STORAGE_KEY = 'najim_dashboard_auth';
const SESSION_DURATION_MS = 1000 * 60 * 60 * 8; // 8 hours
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
 * Validate a token string (must be 50 chars, alphanumeric).
 */
export function isValidTokenFormat(token: string): boolean {
  if (!token || typeof token !== 'string') return false;
  if (token.length !== DASH_TOKEN_LENGTH) return false;
  return /^[A-Za-z0-9]+$/.test(token);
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
    email: '', // email is set by /login page when it stores the session
    loginAt: now,
    expiresAt: now + SESSION_DURATION_MS,
    token,
  };
  // If there's an existing session with an email, keep it
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const existing = JSON.parse(raw);
      if (existing && existing.email) session.email = existing.email;
    }
  } catch {}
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
    if (!s.token || !s.expiresAt) return null;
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
