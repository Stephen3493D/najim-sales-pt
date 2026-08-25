/**
 * CUSTOMER DASHBOARD — AUTH HELPERS
 * ------------------------------------------------------------------
 * Client-side auth using localStorage. Demo credential only.
 * NOTE: This is NOT real security — it is a mock auth for a
 * customer-facing dashboard simulation.
 */

export const DASH_EMAIL = 'merchant@navi.tech';
export const DASH_PASSWORD = 'navi123';
const STORAGE_KEY = 'najim_dashboard_auth';
const SESSION_DURATION_MS = 1000 * 60 * 60 * 8; // 8 hours

export interface DashSession {
  email: string;
  loginAt: number;
  expiresAt: number;
}

export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function login(email: string, password: string): { ok: boolean; error?: string } {
  if (!isBrowser()) return { ok: false, error: 'Browser only' };
  const e = email.trim().toLowerCase();
  if (e !== DASH_EMAIL || password !== DASH_PASSWORD) {
    return { ok: false, error: 'Invalid email or password' };
  }
  const now = Date.now();
  const session: DashSession = {
    email: DASH_EMAIL,
    loginAt: now,
    expiresAt: now + SESSION_DURATION_MS,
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
