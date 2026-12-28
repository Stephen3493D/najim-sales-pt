'use client';

import { useEffect, useRef, useState } from 'react';

interface StepBankRedirectProps {
  amount: number;
  merchantName?: string;
  onComplete: (result: 'success' | 'failed') => void;
}

/**
 * Razorpay Optimizer loading page — matches reference image pixel-perfect.
 *
 * Structure (from reference image analysis):
 * - Full-screen background: #2855E9 (vibrant royal blue)
 * - Centered white card (~380px wide, rounded-2xl, shadow-2xl):
 *   - Top section (padding 24px):
 *     - Left: Merchant name (21px bold black) + "Cyber Academy" (11px gray)
 *     - Right: "PAYING" label (10px gray uppercase) + amount (21px bold black)
 *   - Progress bar (4px height, #2855E9 fill on #E0E0E0 track, ~38% width)
 *   - "Loading bank page…" (21px bold black, centered)
 *   - "Please wait while we redirect you to your bank page." (14.5px gray, centered)
 *   - Footer strip (#F7F7F7 bg):
 *     - Lock icon + "Secured by" + Razorpay logo SVG + "Optimizer" (italic bold)
 * - Below card: "Do not refresh…" hint (white 65% opacity, 12px)
 */
export default function StepBankRedirect({
  amount,
  merchantName = 'Navi Technologies Limited',
  onComplete,
}: StepBankRedirectProps) {
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    // Animate to 38% over 2s, then hold — waits for admin WebSocket command
    const startTime = Date.now();
    const target = 38;
    const duration = 2000;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(target * (elapsed / duration), target);
      setProgress(pct);
      if (pct < target) requestAnimationFrame(animate);
    };

    const raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, []);

  const formatINR = (n: number) => `INR ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div
      className="flex-1 flex flex-col items-center justify-center"
      style={{ backgroundColor: '#2855E9', padding: '16px' }}
      role="status"
      aria-live="polite"
    >
      {/* White card */}
      <div
        style={{
          width: '100%',
          maxWidth: '380px',
          backgroundColor: '#FFFFFF',
          borderRadius: '8px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top section — merchant + amount */}
        <div style={{ padding: '24px 24px 0 24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              marginBottom: '36px',
            }}
          >
            {/* Merchant — Navi Technologies Limited, pushed down slightly below center */}
            <div style={{ display: 'flex', alignItems: 'center', marginTop: '8px' }}>
              <div
                style={{
                  fontSize: '16px',
                  fontWeight: 400,
                  color: '#000000',
                  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                }}
              >
                {merchantName}
              </div>
            </div>

            {/* Amount */}
            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  fontSize: '10px',
                  color: '#999',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  fontWeight: 500,
                }}
              >
                Paying
              </div>
              <div
                style={{
                  fontSize: '18px',
                  fontWeight: 400,
                  color: '#000000',
                  marginTop: '2px',
                  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {formatINR(amount)}
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div
            style={{
              height: '4px',
              backgroundColor: '#E0E0E0',
              borderRadius: '2px',
              overflow: 'hidden',
              marginBottom: '36px',
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                backgroundColor: '#2855E9',
                borderRadius: '2px',
                transition: 'width 50ms linear',
              }}
            />
          </div>
        </div>

        {/* Status section */}
        <div
          style={{
            padding: '0 24px 48px 24px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: '20px',
              fontWeight: 700,
              color: '#000000',
              marginBottom: '12px',
              fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              letterSpacing: '-0.01em',
            }}
          >
            Loading bank page…
          </div>
          <p
            style={{
              fontSize: '14.5px',
              color: '#666666',
              lineHeight: 1.5,
              fontWeight: 400,
              margin: 0,
              fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            }}
          >
            Please wait while we redirect you to your bank page.
          </p>
        </div>

        {/* Footer — Secured by Razorpay Optimizer */}
        <div
          style={{
            backgroundColor: '#F7F7F7',
            padding: '26px 24px',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '2px',
          }}
        >
          {/* Lock icon */}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{ marginRight: '2px' }}>
            <rect x="5" y="11" width="14" height="9" rx="1.5" stroke="#444" strokeWidth="2" fill="none" />
            <path d="M8 11 V8 a4 4 0 0 1 8 0 V11" stroke="#444" strokeWidth="2" fill="none" />
          </svg>

          <span style={{ fontSize: '13.5px', color: '#444', fontWeight: 400 }}>
            Secured by
          </span>

          {/* Razorpay logo SVG */}
          <img
            src="/images/razorpay-logo.svg"
            alt="Razorpay"
            style={{ height: '16px', width: 'auto', marginLeft: '1px' }}
          />

          {/* Optimizer — italic bold */}
          <span
            style={{
              fontSize: '14px',
              fontStyle: 'italic',
              fontWeight: 800,
              color: '#000000',
              marginLeft: '0px',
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
