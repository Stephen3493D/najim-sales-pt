'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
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
  paymentMethod?: string;
  onDone: () => void;
}

export default function StepPaymentSuccess({
  amount,
  email: _email,
  cartItems,
  paymentMethod,
  onDone,
}: StepPaymentSuccessProps) {
  const [secondsLeft, setSecondsLeft] = useState(3);
  const [copied, setCopied] = useState(false);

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

  // Generate ONE static payment ID on mount — no re-randomization on re-render
  const paymentId = useMemo(() => {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let id = 'pay_';
    for (let i = 0; i < 17; i++) id += chars[Math.floor(Math.random() * chars.length)];
    return id;
  }, []);

  const timestamp = useMemo(() => {
    return new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }, []);

  const handleCopy = () => {
    navigator.clipboard?.writeText(paymentId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatINR = (n: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);

  const primaryItem = cartItems[0];

  return (
    <div
      className="flex-1 flex flex-col items-center justify-between"
      style={{ backgroundColor: '#0D8A47', padding: '24px 20px' }}
      role="status"
      aria-live="polite"
    >
      {/* ===== Top section — redirect text ===== */}
      <div className="text-center" style={{ marginTop: '20px' }}>
        <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)', margin: 0, fontWeight: 600 }}>
          You will be redirected in {secondsLeft} second{secondsLeft !== 1 ? 's' : ''}
        </p>
        <h1
          style={{
            fontSize: '26px', fontWeight: 800, color: '#FFFFFF', marginTop: '4px',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          Payment Successful
        </h1>
      </div>

      {/* ===== Middle section — static green checkmark (no bounce) ===== */}
      <div className="flex-1 flex items-center justify-center">
        <div
          style={{
            position: 'relative', width: '100px', height: '100px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {/* Outer lime ring */}
          <div
            style={{
              position: 'absolute', inset: '0', borderRadius: '50%',
              backgroundColor: '#CCFF90',
            }}
          />
          {/* Inner bright green circle */}
          <div
            style={{
              position: 'absolute', inset: '12px', borderRadius: '50%',
              backgroundColor: '#2BD46A',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Check
              style={{ width: '40px', height: '40px', color: '#FFFFFF' }}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </div>
        </div>
      </div>

      {/* ===== Bottom section — receipt card + footer ===== */}
      <div style={{ width: '100%', marginBottom: '8px' }}>
        {/* Receipt card */}
        <div
          style={{
            backgroundColor: '#FFFFFF', borderRadius: '12px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.15)', overflow: 'hidden',
          }}
        >
          {/* Row 1 — merchant name + amount (no email line) */}
          <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div style={{ minWidth: '0', paddingRight: '12px' }}>
              <div
                style={{
                  fontSize: '16px', fontWeight: 600, color: '#111827',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                }}
              >
                {primaryItem?.name ?? 'Navi Technologies Limited'}
              </div>
            </div>
            <div
              style={{
                fontSize: '18px', fontWeight: 700, color: '#111827',
                whiteSpace: 'nowrap', fontFamily: 'Inter, -apple-system, sans-serif',
              }}
            >
              {formatINR(amount)}
            </div>
          </div>

          {/* Row 2 — timestamp */}
          <div style={{ padding: '0 20px 12px' }}>
            <div style={{ fontSize: '13px', color: '#6B7280' }}>{timestamp}</div>
          </div>

          {/* Divider */}
          <div style={{ height: '1px', backgroundColor: '#E5E7EB' }} />

          {/* Row 3 — payment method + ID + copy */}
          <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ minWidth: '0' }}>
              <div style={{ fontSize: '10px', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
                {paymentMethod || 'Card'}
              </div>
              <div style={{ fontSize: '13px', color: '#374151', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {paymentId}
              </div>
            </div>
            <button
              onClick={handleCopy}
              style={{
                flexShrink: 0, marginLeft: '12px', padding: '6px',
                border: 'none', background: 'none', cursor: 'pointer',
                color: copied ? '#10B981' : '#3B5AFB',
              }}
              aria-label="Copy payment ID"
            >
              {copied ? (
                <Check style={{ width: '16px', height: '16px' }} strokeWidth={2.5} />
              ) : (
                <Copy style={{ width: '16px', height: '16px' }} strokeWidth={1.5} />
              )}
            </button>
          </div>

          {/* Divider */}
          <div style={{ height: '1px', backgroundColor: '#E5E7EB' }} />

          {/* Row 4 — support link */}
          <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Info style={{ width: '14px', height: '14px', color: '#6B7280' }} strokeWidth={1.5} />
            <span style={{ fontSize: '13px', color: '#6B7280' }}>
              Visit{' '}
              <a
                href="https://razorpay.com/support"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#3B5AFB', textDecoration: 'underline', textUnderlineOffset: '2px' }}
              >
                razorpay.com/support
              </a>{' '}
              for queries
            </span>
          </div>
        </div>

        {/* Footer branding */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginTop: '16px' }}>
          <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.9)' }}>Secured by</span>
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
