'use client';

import { useEffect, useState, useRef } from 'react';
import { Lock } from 'lucide-react';

interface StepBankRedirectProps {
  amount: number;
  /** Called when "redirect" completes — 'success' or 'failed' */
  onComplete: (result: 'success' | 'failed') => void;
}

/**
 * Bank redirect interstitial (Razorpay Optimizer-style).
 *
 * Royal-blue full-screen page with centered white card:
 * - Merchant name top-left, "PAYING · ₹XX,XXX" top-right
 * - Thin animated progress bar
 * - "Loading bank page…" headline + subtext
 * - "Secured by Razorpay OPTIMIZER" footer strip
 *
 * Auto-completes after a simulated 3.5s delay.
 * In production this would be replaced by Razorpay's actual SDK redirect.
 */
export default function StepBankRedirect({ amount, onComplete }: StepBankRedirectProps) {
  const [phase, setPhase] = useState<'loading' | 'redirecting'>('loading');

  // Use ref so changing onComplete doesn't restart the timer
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('redirecting'), 1500);
    // Simulate: 80% success, 20% fail — production would route via Razorpay webhook
    const t2 = setTimeout(() => {
      // Use URL hash to force test outcomes: #force=fail or #force=success
      const hash = window.location.hash || '';
      const match = hash.match(/force=(fail|success)/);
      const success = match ? match[1] === 'success' : Math.random() > 0.2;
      onCompleteRef.current(success ? 'success' : 'failed');
    }, 3500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const formatINR = (n: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4"
      style={{ backgroundColor: 'var(--rz-blue)' }}
      role="status"
      aria-live="polite"
    >
      {/* Centered white card */}
      <div className="w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header row — merchant + paying */}
        <div className="px-6 pt-6 pb-4 flex items-start justify-between">
          <div>
            <div
              className="text-base font-bold text-[#111827]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Najim<span className="font-normal">.Sales</span>
            </div>
            <div className="text-[10px] text-[#6B7280] uppercase tracking-widest mt-0.5">
              Cyber Academy
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-[#6B7280] uppercase tracking-widest font-semibold">
              Paying
            </div>
            <div className="text-lg font-bold text-[#111827] tabular-nums">
              {formatINR(amount)}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="px-6 pb-6">
          <div
            className="h-1 rounded-full overflow-hidden"
            style={{ backgroundColor: '#E5E7EB' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: phase === 'loading' ? '30%' : '70%',
                backgroundColor: 'var(--rz-blue)',
              }}
            />
          </div>
        </div>

        {/* Message block */}
        <div className="px-6 pb-6 text-center">
          <div
            className="text-lg font-bold text-[#111827] mb-1.5"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Loading bank page…
          </div>
          <p className="text-sm text-[#6B7280] leading-relaxed">
            Please wait while we redirect you to your bank page.
          </p>
        </div>

        {/* Footer strip — Razorpay OPTIMIZER */}
        <div className="px-6 py-3 bg-[#F5F5F5] border-t border-[#E5E7EB] flex items-center justify-center gap-1.5">
          <Lock className="h-3 w-3 text-[#6B7280]" strokeWidth={1.5} />
          <span className="text-[11px] text-[#6B7280]">Secured by</span>
          <span className="font-bold text-[14px] italic" style={{ color: 'var(--rz-blue)' }}>
            Razorpay
          </span>
          <span className="text-[11px] text-[#111827] font-semibold uppercase tracking-wider italic">
            Optimizer
          </span>
        </div>
      </div>

      {/* Subtle hint below card */}
      <p className="text-white/70 text-xs mt-6 px-6 text-center max-w-xs">
        Do not refresh this page or press the back button.
      </p>
    </div>
  );
}
