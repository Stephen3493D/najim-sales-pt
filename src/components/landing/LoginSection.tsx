'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ShieldCheck, Copy, Check, Eye, EyeOff } from 'lucide-react';
import { login, DASH_EMAIL, DASH_PASSWORD, DASH_TOKEN_LENGTH } from '@/lib/dashboard-auth';

/**
 * LoginSection — A premium login section for the landing page.
 *
 * When the user enters valid credentials + clicks "Sign in to Dashboard":
 *   1. Calls login() which stores a session in localStorage
 *   2. Generates a 50-char alphanumeric token (URL-safe)
 *   3. Redirects to /dashboard?s=<50-char-token>
 *   4. The dashboard layout auto-logs in via the token + cleans the URL
 *
 * This makes the address bar show a ~50-char hashed URL like:
 *   /dashboard?s=AbCdEf123GhIjKlMnOpQrStUvWxYz0123456789AbCdEf123Gh
 *
 * The token is valid for 8 hours (matches the session duration).
 */
export default function LoginSection() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCreds, setShowCreds] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Small delay for UX (feels like a real auth request)
    setTimeout(() => {
      const result = login(email, password);
      if (result.ok && result.token) {
        // Redirect to /dashboard?s=<50-char-token>
        // The address bar will show the hashed URL
        router.push(`/dashboard?s=${result.token}`);
      } else {
        setError(result.error || 'Login failed');
        setLoading(false);
      }
    }, 600);
  };

  const fillDemoCreds = () => {
    setEmail(DASH_EMAIL);
    setPassword(DASH_PASSWORD);
    setError('');
  };

  return (
    <section
      id="merchant-login"
      className="relative py-20 px-4 overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #0A0E27 0%, #0F172A 100%)',
      }}
    >
      {/* Decorative gradient blobs */}
      <div
        className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #635BFF 0%, transparent 70%)' }}
      />
      <div
        className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full opacity-15 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #00B894 0%, transparent 70%)' }}
      />

      <div className="relative max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/30 mb-4">
            <ShieldCheck className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-display)' }}>
            Merchant Dashboard
          </h2>
          <p className="text-sm text-slate-400">
            Sign in to access your transaction analytics, payouts, and customer insights.
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="dash-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                id="dash-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="merchant@navi.tech"
                required
                autoComplete="email"
                className="w-full h-11 px-3.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-slate-500 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="dash-password" className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="dash-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full h-11 px-3.5 pr-11 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-slate-500 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-lg bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-semibold text-sm shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                'Sign in to Dashboard'
              )}
            </button>
          </form>

          {/* Demo credentials toggle */}
          <div className="mt-5 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShowCreds(!showCreds)}
              className="text-xs text-slate-400 hover:text-slate-300 transition flex items-center gap-1"
            >
              {showCreds ? '▼' : '▶'} Demo credentials
            </button>
            {showCreds && (
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Email:</span>
                  <code className="text-slate-300 font-mono bg-white/5 px-2 py-0.5 rounded">{DASH_EMAIL}</code>
                  <button onClick={() => setEmail(DASH_EMAIL)} className="text-violet-400 hover:text-violet-300 ml-1">
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Password:</span>
                  <code className="text-slate-300 font-mono bg-white/5 px-2 py-0.5 rounded">{DASH_PASSWORD}</code>
                  <button onClick={() => setPassword(DASH_PASSWORD)} className="text-violet-400 hover:text-violet-300 ml-1">
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
                <button
                  onClick={fillDemoCreds}
                  className="w-full mt-2 text-xs text-violet-400 hover:text-violet-300 transition flex items-center justify-center gap-1"
                >
                  <Check className="w-3 h-3" /> Fill credentials automatically
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Info note */}
        <p className="text-center text-xs text-slate-500 mt-4">
          On successful login, you'll be redirected to a secure hashed URL.
          <br />
          The token is {DASH_TOKEN_LENGTH} characters, alphanumeric, and valid for 8 hours.
        </p>
      </div>
    </section>
  );
}
