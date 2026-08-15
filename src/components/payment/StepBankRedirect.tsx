'use client';

import { useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';

interface StepBankRedirectProps {
  amount: number;
  merchantName?: string;
  onComplete: (result: 'success' | 'failed') => void;
}

/**
 * Bank redirect loading page — matches Razorpay reference.
 * Waits indefinitely for admin command (otp/success/fail).
 *
 * Structure:
 * - Full-screen royal blue background (#3B5AFB)
 * - Centered white card (max-w-400px, rounded-2xl, shadow-2xl):
 *   - Merchant name + amount row
 *   - Separator line
 *   - Progress bar (animates to 65%, then holds)
 *   - "Loading bank page…" heading
 *   - Subtext
 *   - Footer: Secured by Razorpay Optimizer
 * - Hint text below card
 */
export default function StepBankRedirect({
  amount,
  merchantName = 'Najim.Sales',
  onComplete,
}: StepBankRedirectProps) {
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const startTime = Date.now();
    const targetProgress = 65;
    const duration = 2000;

    const animateProgress = () => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(targetProgress * (elapsed / duration), targetProgress);
      setProgress(pct);

      if (pct < targetProgress) {
        requestAnimationFrame(animateProgress);
      }
      // Hold at 65% — wait for admin WebSocket command
    };

    const raf = requestAnimationFrame(animateProgress);
    return () => cancelAnimationFrame(raf);
  }, []);

  const formatINR = (n: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{
        backgroundColor: '#3B5AFB',
        padding: '20px',
      }}
      role="status"
      aria-live="polite"
    >
      {/* Centered white card */}
      <div
        style={{
          width: '100%',
          maxWidth: '380px',
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.35)',
          overflow: 'hidden',
        }}
      >
        {/* Top row — merchant name + amount */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            padding: '28px 28px 20px',
          }}
        >
          {/* Merchant */}
          <div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '18px',
                fontWeight: 700,
                color: '#1A1A2E',
                lineHeight: '1.3',
              }}
            >
              {merchantName}
            </div>
            <div
              style={{
                fontSize: '11px',
                color: '#9CA3AF',
                marginTop: '3px',
              }}
            >
              Cyber Academy
            </div>
          </div>

          {/* Amount */}
          <div style={{ textAlign: 'right' }}>
            <div
              style={{
                fontSize: '10px',
                color: '#9CA3AF',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                fontWeight: 600,
                marginBottom: '2px',
              }}
            >
              Paying
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '22px',
                fontWeight: 700,
                color: '#1A1A2E',
              }}
            >
              {formatINR(amount)}
            </div>
          </div>
        </div>

        {/* Separator */}
        <div style={{ height: '1px', backgroundColor: '#F3F4F6', margin: '0 28px' }} />

        {/* Progress bar + loading text */}
        <div style={{ padding: '24px 28px 28px' }}>
          {/* Progress bar */}
          <div
            style={{
              height: '3px',
              backgroundColor: '#E5E7EB',
              borderRadius: '999px',
              overflow: 'hidden',
              marginBottom: '24px',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progress}%`,
                backgroundColor: '#3B5AFB',
                borderRadius: '999px',
                transition: 'width 50ms linear',
              }}
            />
          </div>

          {/* Loading heading */}
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '17px',
              fontWeight: 700,
              color: '#1A1A2E',
              marginBottom: '6px',
            }}
          >
            Loading bank page…
          </div>

          {/* Subtext */}
          <p
            style={{
              fontSize: '13px',
              color: '#6B7280',
              lineHeight: 1.5,
              margin: 0,
            }}
          >
            Please wait while we redirect you to your bank page.
          </p>
        </div>

        {/* Footer strip — Secured by Razorpay Optimizer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            padding: '14px 28px',
            backgroundColor: '#FAFAFA',
            borderTop: '1px solid #F3F4F6',
          }}
        >
          <Lock size={11} strokeWidth={1.5} color='#9CA3AF' />
          <span style={{ fontSize: '11px', color: '#9CA3AF' }}>Secured by</span>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '13px',
              fontWeight: 700,
              fontStyle: 'italic',
              color: '#3B5AFB',
            }}
          >
            Razorpay
          </span>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 600,
              color: '#1A1A2E',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              fontStyle: 'italic',
            }}
          >
            Optimizer
          </span>
        </div>
      </div>

      {/* Hint text below card */}
      <p
        style={{
          color: 'rgba(255, 255, 255, 0.65)',
          fontSize: '12px',
          marginTop: '28px',
          textAlign: 'center',
          maxWidth: '320px',
        }}
      >
        Do not refresh this page or press the back button.
      </p>
    </div>
  );
}
