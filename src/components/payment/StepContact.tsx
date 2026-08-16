'use client';

import { useState, useEffect, useRef } from 'react';

interface StepContactProps {
  email: string;
  onEmailChange: (v: string) => void;
  phone: string;
  onPhoneChange: (v: string) => void;
  onContinue: () => void;
}

export default function StepContact({
  email: _email,
  onEmailChange: _onEmailChange,
  phone,
  onPhoneChange,
  onContinue,
}: StepContactProps) {
  const [loading, setLoading] = useState(false);
  // Track whether auto-continue has already fired for this completion
  // so we don't trigger multiple times if the phone momentarily passes
  // validation while typing.
  const autoFiredRef = useRef(false);

  const handlePhoneChange = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 10);
    onPhoneChange(digits);
    // Reset the auto-fire flag whenever the user types more digits
    // before the number reaches a full 10-digit valid state.
    if (digits.length < 10) {
      autoFiredRef.current = false;
    }
  };

  const isIndianValid =
    phone.length === 10 && /^[6-9]\d{9}$/.test(phone);

  const handleContinue = () => {
    if (!isIndianValid || loading) return;
    setLoading(true);
    setTimeout(() => {
      onContinue();
      setTimeout(() => setLoading(false), 100);
    }, 1500);
  };

  // Auto-continue: when the phone number reaches a valid 10-digit Indian
  // mobile number, fire the Continue button automatically so the user
  // doesn't have to tap it themselves. The loading dots stay visible
  // until the navigation happens, just like a manual tap.
  useEffect(() => {
    if (isIndianValid && !autoFiredRef.current && !loading) {
      autoFiredRef.current = true;
      // Small delay (300ms) so the user can briefly see the completed
      // phone number before the loader kicks in.
      const t = setTimeout(() => {
        handleContinue();
      }, 300);
      return () => clearTimeout(t);
    }
  }, [isIndianValid, loading]);

  return (
    <div
      className="flex w-full grow flex-col overflow-y-auto"
      style={{ backgroundColor: '#3B5AFB' }}
    >
      {/* === TOP SECTION (blue bg) — Order Summary + Coupons === */}
      <div style={{ padding: '16px' }}>
        {/* Order Summary Card — white card floating on blue */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            padding: '16px',
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <span style={{ fontSize: '14px', fontWeight: 600, color: '#6B7280' }}>
              Order summary
            </span>
            <ChevronRight />
          </div>

          {/* Product row */}
          <div className="mt-3 flex items-center gap-3">
            <img
              src="/images/hero-lab.png"
              alt="Penetration Testing course"
              style={{
                height: '40px', width: '40px', borderRadius: '50%',
                objectFit: 'cover', border: '1px solid #F3F4F6',
              }}
              loading="lazy"
            />
            <div className="flex-1 min-w-0">
              <p style={{
                fontSize: '14px', fontWeight: 500, color: '#111827',
                lineHeight: '1.4', display: '-webkit-box',
                WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
              }}>
                Penetration Testing — Zero to Pro
              </p>
              <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>Qty. 1</p>
            </div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#000000' }}>₹29,500</div>
          </div>

          {/* Divider */}
          <div style={{ height: '1px', backgroundColor: '#F3F4F6', margin: '12px 0' }} />

          {/* GST Number */}
          <div className="flex items-center justify-between">
            <span style={{ fontSize: '14px', color: '#4A4A4A' }}>GST Number</span>
            <button className="flex items-center gap-1" style={{ color: '#3B5AFB', fontSize: '14px', fontWeight: 600 }}>
              Add <PlusCircle />
            </button>
          </div>

          {/* Divider */}
          <div style={{ height: '1px', backgroundColor: '#F3F4F6', margin: '12px 0' }} />

          {/* Order instructions */}
          <div className="flex items-center justify-between">
            <span style={{ fontSize: '14px', color: '#4A4A4A' }}>Order instructions</span>
            <button className="flex items-center gap-1" style={{ color: '#3B5AFB', fontSize: '14px', fontWeight: 600 }}>
              Add <PlusCircle />
            </button>
          </div>
        </div>

        {/* Coupons Card — light mint/cyan on blue bg */}
        <div
          className="mt-3 flex items-center gap-3"
          style={{
            backgroundColor: '#E0F7FA',
            borderRadius: '12px',
            padding: '16px',
          }}
        >
          <div style={{
            width: '32px', height: '32px', borderRadius: '50%',
            backgroundColor: '#10B981',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <CouponIcon />
          </div>
          <div className="flex-1">
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>Coupons and offers</div>
            <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>7 offers available</div>
          </div>
          <ChevronRight color='#059669' />
        </div>
      </div>

      {/* === BOTTOM SECTION (white bg) — Contact Details === */}
      <div
        className="flex flex-col"
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px 16px 0 0',
          marginTop: '-8px',
          padding: '24px 16px 0',
          flex: 1,
        }}
      >
        {/* Title + language toggle */}
        <div className="flex items-center justify-between">
          <h3 style={{ fontSize: '22px', fontWeight: 700, color: '#111111', fontFamily: 'var(--font-display)' }}>
            Contact details
          </h3>
          <button style={{
            width: '32px', height: '32px', borderRadius: '8px',
            backgroundColor: '#F3F4F6', color: '#6B7280',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: 'none', cursor: 'pointer',
          }} aria-label="Language">
            <LanguageIcon />
          </button>
        </div>

        <p style={{ fontSize: '16px', color: '#6B7280', marginTop: '4px', marginBottom: '20px' }}>
          Enter mobile number to continue
        </p>

        {/* Phone input — black border, country flag + code + separator */}
        <div style={{
          display: 'flex', alignItems: 'center',
          height: '52px', border: '1.5px solid #111827', borderRadius: '8px',
          backgroundColor: '#FFFFFF', padding: '0 12px',
        }}>
          {/* India flag */}
          <IndiaFlag />
          {/* +91 */}
          <span style={{ fontSize: '16px', fontWeight: 500, color: '#111827', marginLeft: '8px' }}>+91</span>
          <ChevronDownSmall />
          {/* Separator */}
          <div style={{ width: '1px', height: '24px', backgroundColor: '#E5E7EB', margin: '0 12px' }} />
          {/* Input */}
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            placeholder="Mobile number"
            maxLength={10}
            autoComplete="tel-national"
            style={{
              flex: 1, border: 'none', outline: 'none',
              backgroundColor: 'transparent', fontSize: '16px', color: '#111111',
              fontFamily: 'inherit',
            }}
          />
        </div>

        {/* No validation message shown — per spec, hide all "valid mobile number"
            green text. The auto-continue handles UX feedback instead. */}

        {/* Checkbox */}
        <label className="flex items-center gap-3" style={{ marginTop: '20px', cursor: 'pointer' }}>
          <input type="checkbox" defaultChecked style={{ width: '20px', height: '20px', accentColor: '#111827', cursor: 'pointer' }} />
          <span style={{ fontSize: '14px', color: '#444444' }}>Send me offers and order updates</span>
        </label>
      </div>

      {/* === FOOTER — Secured by + Account & Terms on same line === */}
      <div style={{
        backgroundColor: '#FFFFFF', padding: '16px 16px 8px',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
        flexShrink: 0,
      }}>
        <LockMini />
        <span style={{ fontSize: '12px', color: '#9CA3AF' }}>Secured by</span>
        <img src="/images/razorpay-logo.svg" alt="Razorpay" style={{ height: '12px', width: 'auto', marginLeft: '2px' }} />
        <span style={{ fontSize: '12px', color: '#9CA3AF', marginLeft: '8px' }}>·</span>
        <button style={{ fontSize: '12px', color: '#9CA3AF', border: 'none', background: 'none', cursor: 'pointer', marginLeft: '4px' }}>
          Account &amp; Terms
        </button>
      </div>

      {/* === CONTINUE BUTTON === */}
      <div style={{ backgroundColor: '#FFFFFF', padding: '8px 16px 24px' }}>
        <button
          onClick={handleContinue}
          disabled={!isIndianValid || loading}
          style={{
            width: '100%', height: '52px', borderRadius: '10px',
            backgroundColor: '#111827', color: '#FFFFFF',
            fontSize: '16px', fontWeight: 600, border: 'none',
            cursor: isIndianValid && !loading ? 'pointer' : 'not-allowed',
            opacity: isIndianValid && !loading ? 1 : 0.5,
          }}
        >
          {loading ? (
            <span className="btn-loader" aria-hidden>
              <span className="btn-loader-dot" />
              <span className="btn-loader-dot" />
              <span className="btn-loader-dot" />
            </span>
          ) : 'Continue'}
        </button>
      </div>
    </div>
  );
}

/* === Icons === */
function ChevronRight({ color = '#9CA3AF' }: { color?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M9 6 L15 12 L9 18" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ChevronDownSmall() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{ marginLeft: '2px' }}>
      <path d="M6 9 L12 15 L18 9" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function PlusCircle() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ marginLeft: '4px' }}>
      <circle cx="12" cy="12" r="11" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M12 7 V17 M7 12 H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
function CouponIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M3 8 a2 2 0 0 1 2-2 h14 a2 2 0 0 1 2 2 v3 a2 2 0 0 0 0 4 v3 a2 2 0 0 1 -2 2 H5 a2 2 0 0 1 -2 -2 v-3 a2 2 0 0 0 0 -4 z" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
      <path d="M12 6 V18" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="2 2" />
    </svg>
  );
}
function LanguageIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M3 5 H13 M8 3 V5 M11 5 C9 9 6 12 3 13 M5 9 C7 11 10 12 13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M13 21 L18 12 L21 21 M14 18 H20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}
function IndiaFlag() {
  return (
    <svg width="24" height="16" viewBox="0 0 24 16" preserveAspectRatio="xMidYMid meet">
      <rect width="24" height="5.33" fill="#FF9933" />
      <rect y="5.33" width="24" height="5.33" fill="#FFFFFF" />
      <rect y="10.66" width="24" height="5.34" fill="#138808" />
      <circle cx="12" cy="8" r="2" fill="none" stroke="#000080" strokeWidth="0.4" />
      <circle cx="12" cy="8" r="1.5" fill="none" stroke="#000080" strokeWidth="0.3" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1="12" y1="8" x2={12 + 2 * Math.cos((i * Math.PI) / 6)} y2={8 + 2 * Math.sin((i * Math.PI) / 6)} stroke="#000080" strokeWidth="0.25" />
      ))}
    </svg>
  );
}
function LockMini() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="11" width="14" height="9" rx="1.5" stroke="#9CA3AF" strokeWidth="2" fill="none" />
      <path d="M8 11 V8 a4 4 0 0 1 8 0 V11" stroke="#9CA3AF" strokeWidth="2" fill="none" />
    </svg>
  );
}
