'use client';

import { useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';

interface StepBankRedirectProps {
  amount: number;
  merchantName?: string;
  /** Called when "redirect" completes — 'success' or 'failed' */
  onComplete: (result: 'success' | 'failed') => void;
}

/**
 * Bank redirect interstitial — matches Razorpay reference image.
 *
 * Structure:
 * - Full-screen background: royal blue (#3B5AFB) — same as header
 * - Centered white card (max-w-md, rounded-2xl, shadow-2xl):
 *   - Top row: merchant name (left) + "PAYING" label + amount (right)
 *   - Thin separator line
 *   - Progress bar: animates from 0% to 65% over 3s (stops at 65%, doesn't go full)
 *   - "Loading bank page…" heading (bold, 18px)
 *   - "Please wait while we redirect you to your bank page." subtext (14px, gray)
 *   - Footer strip: "Secured by" + Razorpay Optimizer logo
 * - Hint text below card: "Do not refresh this page or press the back button."
 */
export default function StepBankRedirect({
  amount,
  merchantName = 'Najim.Sales',
  onComplete,
}: StepBankRedirectProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'holding'>('loading');
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    // Phase 1: Animate progress from 0 to 65% over 2 seconds
    const startTime = Date.now();
    const targetProgress = 65;
    const duration = 2000;

    const animateProgress = () => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(targetProgress * (elapsed / duration), targetProgress);
      setProgress(pct);

      if (pct < targetProgress) {
        requestAnimationFrame(animateProgress);
      } else {
        setPhase('holding');
        // Hold at 65% for 1.5s, then complete
        const t = setTimeout(() => {
          const hash = typeof window !== 'undefined' ? window.location.hash || '' : '';
          const match = hash.match(/force=(fail|success)/);
          const success = match ? match[1] === 'success' : Math.random() > 0.2;
          onCompleteRef.current(success ? 'success' : 'failed');
        }, 1500);
        return () => clearTimeout(t);
      }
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
        padding: '16px',
      }}
      role="status"
      aria-live="polite"
    >
      {/* Centered white card */}
      <div
        style={{
          width: '100%',
          maxWidth: '400px',
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
          overflow: 'hidden',
        }}
      >
        {/* Top row — merchant name + amount */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '24px 24px 16px 24px',
          }}
        >
          {/* Merchant name */}
          <div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '16px',
                fontWeight: 700,
                color: '#0B1437',
                lineHeight: '1.25',
              }}
            >
              {merchantName}
            </div>
            <div
              style={{
                fontSize: '10px',
                color: '#9CA3AF',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                marginTop: '2px',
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
                letterSpacing: '0.1em',
                fontWeight: 600,
              }}
            >
              Paying
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '20px',
                fontWeight: 700,
                color: '#0B1437',
                tabularNums: true,
              }}
            >
              {formatINR(amount)}
            </div>
          </div>
        </div>

        {/* Thin separator */}
        <div
          style={{
            height: '1px',
            backgroundColor: '#F3F4F6',
            margin: '0 24px',
          }}
        />

        {/* Progress bar */}
        <div
          style={{
            padding: '20px 24px 24px',
          }}
        >
          <div
            style={{
              height: '4px',
              backgroundColor: '#E5E7EB',
              borderRadius: '999px',
              overflow: 'hidden',
              marginBottom: '20px',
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

          {/* Heading */}
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '18px',
              fontWeight: 700,
              color: '#0B1437',
              marginBottom: '4px',
            }}
          >
            {phase === 'loading' ? 'Loading bank page…' : 'Connecting to bank…'}
          </div>

          {/* Subtext */}
          <p
            style={{
              fontSize: '14px',
              fontWeight: 400,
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
            gap: '6px',
            padding: '12px 24px',
            backgroundColor: '#FAFAFA',
            borderTop: '1px solid #F3F4F6',
          }}
        >
          <Lock
            size={12}
            strokeWidth={1.5}
            color="#9CA3AF"
          />
          <span
            style={{
              fontSize: '12px',
              color: '#9CA3AF',
            }}
          >
            Secured by
          </span>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '14px',
              fontWeight: 700,
              fontStyle: 'italic',
              color: '#3B5AFB',
            }}
          >
            Razorpay
          </span>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: '#0B1437',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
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
          color: 'rgba(255, 255, 255, 0.7)',
          fontSize: '13px',
          marginTop: '24px',
          textAlign: 'center',
          maxWidth: '320px',
        }}
      >
        Do not refresh this page or press the back button.
      </p>
    </div>
  );
}
