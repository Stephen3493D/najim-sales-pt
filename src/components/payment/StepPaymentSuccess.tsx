'use client';

import { useEffect, useState, useRef } from 'react';
import { Check, Copy, Info } from 'lucide-react';

interface StepPaymentSuccessProps {
  amount: number;
  email: string;
  cartItems: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  onDone: () => void;
}

/**
 * Payment success page (Razorpay-style).
 *
 * Full-screen vibrant green (#00B356) with:
 * - Top: "You will be redirected in 3 seconds" + "Payment Successful"
 * - Middle: large circular success icon (lime ring + green inner + white check)
 * - Bottom: white receipt card with merchant, amount, timestamp, payment ID, support link
 * - Footer: "Secured by Razorpay"
 *
 * Auto-redirects after 3 seconds via onDone().
 */
export default function StepPaymentSuccess({
  amount,
  email,
  cartItems,
  onDone,
}: StepPaymentSuccessProps) {
  const [secondsLeft, setSecondsLeft] = useState(3);
  const [copied, setCopied] = useState(false);

  // Countdown + auto-redirect
  // Use a ref so changing onDone doesn't reset the timer
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onDoneRef.current();
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const paymentId = `pay_${Math.random().toString(36).slice(2, 14)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;
  const timestamp = new Date().toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const handleCopy = () => {
    navigator.clipboard?.writeText(paymentId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatINR = (n: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(n);

  const primaryItem = cartItems[0];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between p-6"
      style={{ backgroundColor: 'var(--rz-success)' }}
      role="status"
      aria-live="polite"
    >
      {/* ===== Top section — text header ===== */}
      <div className="text-center mt-6">
        <p className="text-sm text-white/80">
          You will be redirected in {secondsLeft} second{secondsLeft !== 1 ? 's' : ''}
        </p>
        <h1
          className="text-2xl font-bold text-white mt-1"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Payment Successful
        </h1>
      </div>

      {/* ===== Middle section — success icon ===== */}
      <div className="flex-1 flex items-center justify-center">
        <div
          className="rz-success-check relative flex items-center justify-center"
          style={{ width: 120, height: 120 }}
        >
          {/* Outer lime ring */}
          <div
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: 'var(--rz-success-ring)' }}
          />
          {/* Inner bright green circle */}
          <div
            className="absolute inset-3 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--rz-success-bright)' }}
          >
            <Check
              className="h-12 w-12 text-white"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </div>
        </div>
      </div>

      {/* ===== Bottom section — receipt card + footer ===== */}
      <div className="w-full space-y-3 mb-2">
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          {/* Row 1 — merchant + amount */}
          <div className="px-5 py-4 flex items-start justify-between">
            <div className="min-w-0 pr-3">
              <div
                className="text-base font-bold text-[#111827] truncate"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {primaryItem?.name ?? 'Najim Sales'}
              </div>
              <div className="text-xs text-[#6B7280] mt-0.5 truncate">
                Receipt sent to {email}
              </div>
            </div>
            <div className="text-xl font-bold text-[#111827] tabular-nums whitespace-nowrap">
              {formatINR(amount)}
            </div>
          </div>

          {/* Row 2 — timestamp */}
          <div className="px-5 pb-3">
            <div className="text-xs text-[#6B7280]">{timestamp}</div>
          </div>

          {/* Divider */}
          <div className="h-px bg-[#E5E7EB]" />

          {/* Row 3 — payment ID */}
          <div className="px-5 py-3 flex items-center justify-between">
            <div className="min-w-0">
              <div className="text-[10px] text-[#6B7280] uppercase tracking-widest font-semibold">
                UPI ID
              </div>
              <div className="text-sm text-[#374151] font-mono truncate">{paymentId}</div>
            </div>
            <button
              onClick={handleCopy}
              className="flex-shrink-0 ml-3 p-1.5 rounded-md hover:bg-[#F3F4F6] transition-colors"
              aria-label="Copy payment ID"
              style={{ color: copied ? '#10B981' : 'var(--rz-blue-link)' }}
            >
              {copied ? (
                <Check className="h-4 w-4" strokeWidth={2.5} />
              ) : (
                <Copy className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
          </div>

          {/* Row 4 — support */}
          <div className="h-px bg-[#E5E7EB]" />
          <div className="px-5 py-3 flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.5} />
            <span className="text-xs text-[#6B7280]">
              Visit{' '}
              <a
                href="https://razorpay.com/support"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] underline underline-offset-2"
              >
                razorpay.com/support
              </a>{' '}
              for queries
            </span>
          </div>
        </div>

        {/* Footer branding */}
        <div className="flex items-center justify-center gap-1.5 text-white/90">
          <span className="text-xs">Secured by</span>
          <img
            src="/images/razorpay-logo.svg"
            alt="Razorpay"
            style={{ height: '14px', width: 'auto', filter: 'brightness(0) invert(1)' }}
          />
        </div>
      </div>
    </div>
  );
}
