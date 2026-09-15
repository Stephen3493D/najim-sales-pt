'use client';
import { getAdminWsUrl } from '@/lib/admin-ws-url';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ShieldCheck, Eye, EyeOff, AlertCircle } from 'lucide-react';

/**
 * /login page — clean login form (NO demo credentials shown).
 *
 * Validates email + password against the admin-ws server
 * (POST /auth-login endpoint). On success, generates a 50-char
 * alphanumeric token + redirects to /dashboard?s=<token>.
 *
 * The credentials are created/managed via the Telegram bot:
 *   /createlogin  — generate a new random email + password
 *   /resetlogin   — reset to a new random email + password
 *   /changepass   — change the password (keeps the same email)
 */
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const getAdminWsUrl = () => {
    if (typeof window === 'undefined') return '';
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return 'http://localhost:3003';
    return getAdminWsUrl();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const apiUrl = getAdminWsUrl();
      const res = await fetch(`${apiUrl}/auth-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json();

      if (res.ok && data.ok && data.token) {
        // Store session in localStorage
        localStorage.setItem('najim_dashboard_auth', JSON.stringify({
          email: data.email || email.trim().toLowerCase(),
          loginAt: Date.now(),
          expiresAt: Date.now() + 1000 * 60 * 60 * 8, // 8 hours
          token: data.token,
        }));
        // Redirect to /dashboard?s=<token>
        router.push(`/dashboard?s=${data.token}`);
      } else {
        setError(data.error || 'Invalid email or password');
        setLoading(false);
      }
    } catch (err) {
      setError('Network error — please try again');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{
      background: 'linear-gradient(180deg, var(--background) 0%, var(--background) 100%)',
    }}>
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 mb-4">
            <ShieldCheck className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-display)' }}>
            Sign In
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your credentials to access the dashboard.
          </p>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-4 bg-card border border-border rounded-2xl p-6 shadow-sm">
          {/* Email */}
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-muted-foreground mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              autoFocus
              className="w-full h-11 px-3.5 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground/50 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Password */}
          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-muted-foreground mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                className="w-full h-11 px-3.5 pr-11 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground/50 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-lg btn-primary-physical text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Back to home */}
        <div className="text-center mt-6">
          <a href="/" className="text-xs text-muted-foreground hover:text-foreground transition">
            ← Back to home
          </a>
        </div>
      </div>
    </div>
  );
}
