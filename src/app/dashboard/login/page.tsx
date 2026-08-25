'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { login, isAuthenticated, DASH_EMAIL, DASH_PASSWORD } from '@/lib/dashboard-auth';

export default function DashboardLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // If already authenticated, bounce to dashboard
  useEffect(() => {
    if (isAuthenticated()) {
      router.replace('/dashboard');
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    // Simulate network latency for realism
    await new Promise((r) => setTimeout(r, 650));
    const res = login(email, password);
    setLoading(false);
    if (res.ok) {
      router.replace('/dashboard');
    } else {
      setError(res.error ?? 'Login failed');
    }
  };

  const fillDemo = () => {
    setEmail(DASH_EMAIL);
    setPassword(DASH_PASSWORD);
    setError(null);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 size-96 rounded-full bg-violet-200/40 blur-3xl" />
        <div className="absolute -right-40 top-1/3 size-96 rounded-full bg-indigo-200/40 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 size-72 rounded-full bg-fuchsia-100/40 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col items-center justify-center gap-10 px-6 py-10 lg:flex-row lg:gap-16">
        {/* Left: brand panel */}
        <div className="hidden flex-1 lg:block">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/30">
              <ShieldCheck className="size-5 text-white" />
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900">Navi Pay</p>
              <p className="text-xs text-slate-500">Merchant Console</p>
            </div>
          </div>

          <h2 className="mt-10 max-w-md text-4xl font-semibold tracking-tight text-slate-900">
            Welcome back to your payments command center.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
            Track payments, manage customers, monitor refunds and disputes, and watch your
            revenue grow — all from a single, fast, beautiful dashboard.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
              <span>Real-time payment insights across Visa, Mastercard, RuPay, Amex, UPI and more.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
              <span>One-click refunds, payouts, and dispute responses.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
              <span>Customer 360° view with payment history & lifetime value.</span>
            </li>
          </ul>

          <div className="mt-10 flex items-center gap-3">
            <div className="flex -space-x-2">
              {['A', 'R', 'S', 'M'].map((c, i) => (
                <div
                  key={i}
                  className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-slate-200 to-slate-300 text-xs font-semibold text-slate-700 ring-2 ring-white"
                >
                  {c}
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              Trusted by <span className="font-semibold text-slate-700">12,400+</span> Indian
              businesses
            </p>
          </div>
        </div>

        {/* Right: login card */}
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-8">
            {/* Mobile brand */}
            <div className="mb-6 flex items-center gap-2.5 lg:hidden">
              <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600">
                <ShieldCheck className="size-4.5 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Navi Pay</p>
                <p className="text-[11px] text-slate-500">Merchant Console</p>
              </div>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Sign in to your account
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Enter your merchant credentials to access the dashboard.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" autoComplete="off">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-medium text-slate-700">
                  Email address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    required
                    autoComplete="username"
                    className="h-11 pl-9 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-medium text-slate-700">
                    Password
                  </Label>
                  <button
                    type="button"
                    className="text-xs font-medium text-violet-600 hover:text-violet-700"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="password"
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoComplete="current-password"
                    className="h-11 pl-9 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                  >
                    {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="h-11 w-full gap-2 bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Signing in…
                  </>
                ) : (
                  <>
                    Sign in <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </form>

            {/* Demo creds hint */}
            <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="flex w-full items-center justify-between text-xs font-medium text-slate-700"
              >
                <span>Demo credentials</span>
                <span className="text-slate-400">{showHint ? '−' : '+'}</span>
              </button>
              {showHint && (
                <div className="mt-2 space-y-1 text-xs text-slate-600">
                  <p>
                    Email: <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px] text-slate-800">{DASH_EMAIL}</code>
                  </p>
                  <p>
                    Password: <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px] text-slate-800">{DASH_PASSWORD}</code>
                  </p>
                  <button
                    type="button"
                    onClick={fillDemo}
                    className="mt-1.5 inline-flex items-center gap-1 text-violet-600 hover:text-violet-700"
                  >
                    Autofill credentials →
                  </button>
                </div>
              )}
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-slate-500">
            By signing in you agree to the Navi Pay Merchant Terms & Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
