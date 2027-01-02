'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import { Check, Copy, Info, PlaySquare, AlertTriangle } from 'lucide-react';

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
  /** DiskPro web account created on approval (provisioned by the server). */
  creds?: { username: string; password: string; plan: string; daysLeft: number } | null;
  provError?: string;
  /** Shop purchase (?amount=…): receipt only — no DiskPro account card. */
  shopMode?: boolean;
  onDone: () => void;
}

const PLAN_LABEL: Record<string, string> = {
  '7day': '7-Day Trial',
  '6month': '6-Month Free',
  monthly: 'Monthly',
  lifetime: 'Lifetime',
};

export default function StepPaymentSuccess({
  amount,
  email: _email,
  cartItems,
  paymentMethod,
  creds,
  provError,
  shopMode,
  onDone,
}: StepPaymentSuccessProps) {
  const [copied, setCopied] = useState('');
  const onDoneRef = useRef(onDone);
  useEffect(() => { onDoneRef.current = onDone; }, [onDone]);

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

  const copy = (label: string, value: string) => {
    try { navigator.clipboard?.writeText(value); } catch (_) {}
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

  const formatINR = (n: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);

  const primaryItem = cartItems[0];
  const pendingCreds = !creds && !provError;   // provisioning still in flight

  return (
    <div
      className="flex-1 flex flex-col items-center"
      style={{ backgroundColor: '#0D8A47', padding: '20px 18px 24px', gap: 14 }}
      role="status"
      aria-live="polite"
    >
      {/* ===== Header ===== */}
      <div className="text-center" style={{ marginTop: '4px' }}>
        <h1
          style={{
            fontSize: '26px', fontWeight: 800, color: '#FFFFFF', margin: 0,
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          Payment Successful
        </h1>
        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)', margin: '4px 0 0', fontWeight: 500 }}>
          {shopMode ? 'Your order is confirmed — thank you for shopping with us'
            : creds ? 'Your DiskPro membership is active' : 'Activating your DiskPro membership…'}
        </p>
      </div>

      {/* ===== Green check ===== */}
      <div className="flex items-center justify-center" style={{ margin: '6px 0' }}>
        <div style={{ position: 'relative', width: '86px', height: '86px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', backgroundColor: '#CCFF90' }} />
          <div style={{ position: 'absolute', inset: '11px', borderRadius: '50%', backgroundColor: '#2BD46A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Check style={{ width: '36px', height: '36px', color: '#FFFFFF' }} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </div>
        </div>
      </div>

      {/* ===== Account credentials — the reason this page exists ===== */}
      <div
        style={{
          width: '100%', backgroundColor: '#FFFFFF', borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.15)', overflow: 'hidden',
        }}
      >
        {shopMode ? (
          <div style={{ padding: '14px 16px 16px' }}>
            <div style={{ fontSize: '11px', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
              Order confirmed
            </div>
            <div style={{ fontSize: '13px', color: '#374151', marginTop: '6px', lineHeight: 1.6 }}>
              y2k Maxxer{(() => { try { const s = new URLSearchParams(window.location.search).get('size'); return s ? ` · Size ${s}` : ''; } catch (_) { return ''; } })()}
              {' '}· Shipping details will be shared on your phone.
            </div>
            <a
              href="https://y2kstyle.jo3.org"
              style={{
                marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                width: '100%', height: 46, backgroundColor: '#0B1437', color: '#FFFFFF',
                borderRadius: 9, fontSize: 15, fontWeight: 700, textDecoration: 'none',
              }}
            >
              Continue Shopping
            </a>
          </div>
        ) : (
        <div style={{ padding: '14px 16px 6px' }}>
          <div style={{ fontSize: '11px', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
            Your sign-in for watching
          </div>
          <div style={{ fontSize: '13px', color: '#374151', marginTop: '3px', lineHeight: 1.5 }}>
            Use these on <span style={{ color: '#3B5AFB', fontWeight: 600 }}>diskpro.work.gd/watch</span> — save them now.
          </div>
        </div>
        )}

        {pendingCreds && !shopMode && (
          <div style={{ padding: '12px 16px 16px', fontSize: '13px', color: '#6B7280' }}>Creating your account…</div>
        )}

        {provError && !shopMode && (
          <div style={{ padding: '12px 16px 16px' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
              <AlertTriangle style={{ width: '16px', height: '16px', color: '#D97706', flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: '12.5px', color: '#92400E', lineHeight: 1.5 }}>{provError}</span>
            </div>
          </div>
        )}

        {creds && !shopMode && (
          <div style={{ padding: '6px 16px 16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div
                onClick={() => copy('u', creds.username)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F3F4F6', borderRadius: '8px', padding: '10px 12px', cursor: 'pointer' }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '10px', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>Username</div>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#111827', fontFamily: 'monospace' }}>{creds.username}</div>
                </div>
                {copied === 'u' ? <Check style={{ width: '18px', height: '18px', color: '#10B981' }} /> : <Copy style={{ width: '18px', height: '18px', color: '#3B5AFB' }} />}
              </div>
              <div
                onClick={() => copy('p', creds.password)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F3F4F6', borderRadius: '8px', padding: '10px 12px', cursor: 'pointer' }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '10px', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>Password</div>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#111827', fontFamily: 'monospace' }}>{creds.password}</div>
                </div>
                {copied === 'p' ? <Check style={{ width: '18px', height: '18px', color: '#10B981' }} /> : <Copy style={{ width: '18px', height: '18px', color: '#3B5AFB' }} />}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#6B7280', padding: '0 2px' }}>
                <span>Plan: <b style={{ color: '#111827' }}>{PLAN_LABEL[creds.plan] || creds.plan}</b></span>
                <span>{creds.daysLeft} day{creds.daysLeft === 1 ? '' : 's'} of access</span>
              </div>
            </div>

            <a
              href="https://diskpro.work.gd/watch"
              style={{
                marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                width: '100%', height: 46, backgroundColor: '#0B1437', color: '#FFFFFF',
                borderRadius: 9, fontSize: 15, fontWeight: 700, textDecoration: 'none',
              }}
            >
              <PlaySquare style={{ width: '18px', height: '18px' }} />
              Login &amp; Watch Videos
            </a>
          </div>
        )}
      </div>

      {/* ===== Receipt ===== */}
      <div style={{ width: '100%' }}>
        <div
          style={{
            backgroundColor: '#FFFFFF', borderRadius: '12px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.15)', overflow: 'hidden',
          }}
        >
          <div style={{ padding: '14px 18px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div style={{ minWidth: '0', paddingRight: '12px' }}>
              <div
                style={{
                  fontSize: '15px', fontWeight: 600, color: '#111827',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                }}
              >
                {primaryItem?.name ?? 'DiskPro'}
              </div>
              <div style={{ fontSize: '11.5px', color: '#6B7280', marginTop: '2px' }}>{timestamp}</div>
            </div>
            <div style={{ fontSize: '17px', fontWeight: 700, color: '#111827', whiteSpace: 'nowrap', fontFamily: 'Inter, -apple-system, sans-serif' }}>
              {formatINR(amount)}
            </div>
          </div>

          <div style={{ height: '1px', backgroundColor: '#E5E7EB' }} />

          <div style={{ padding: '10px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '9.5px', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
                {paymentMethod || 'Card'}
              </div>
              <div style={{ fontSize: '12px', color: '#374151', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {paymentId}
              </div>
            </div>
            <button
              onClick={() => copy('id', paymentId)}
              style={{ flexShrink: 0, marginLeft: '12px', padding: '6px', border: 'none', background: 'none', cursor: 'pointer', color: copied === 'id' ? '#10B981' : '#3B5AFB' }}
              aria-label="Copy payment ID"
            >
              {copied === 'id' ? <Check style={{ width: '16px', height: '16px' }} strokeWidth={2.5} /> : <Copy style={{ width: '16px', height: '16px' }} strokeWidth={1.5} />}
            </button>
          </div>

          <div style={{ height: '1px', backgroundColor: '#E5E7EB' }} />

          <div style={{ padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Info style={{ width: '14px', height: '14px', color: '#6B7280' }} strokeWidth={1.5} />
            <span style={{ fontSize: '12px', color: '#6B7280' }}>
              {shopMode
                ? 'A confirmation with your order details has been recorded.'
                : 'Keep a screenshot of your username and password — you need them to sign in.'}
            </span>
          </div>
        </div>

        {/* Footer branding */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginTop: '14px' }}>
          <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.9)' }}>Secured by</span>
          <img
            src="/images/razorpay-logo.svg"
            alt="Razorpay"
            style={{ height: '13px', width: 'auto', filter: 'brightness(0) invert(1)' }}
          />
        </div>
      </div>
    </div>
  );
}
