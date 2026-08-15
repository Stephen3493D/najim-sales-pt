'use client';

import { useState } from 'react';

interface StepContactProps {
  email: string;
  onEmailChange: (v: string) => void;
  phone: string;
  onPhoneChange: (v: string) => void;
  onContinue: () => void;
}

/**
 * Razorpay contact details page — matches reference image pixel-perfect.
 *
 * Layout (top to bottom):
 * 1. ORDER SUMMARY CARD (white, rounded-16px, shadow)
 *    - Header: "Order summary" + chevron right
 *    - Product row: image (48x48 circle) + name + Qty. 1 + price ₹29,500
 *    - Divider
 *    - GST Number row + "Add" link
 *    - Divider
 *    - Order instructions row + "Add" link
 * 2. COUPONS CARD (mint green tint, rounded-16px)
 * 3. CONTACT DETAILS SECTION
 *    - "Contact details" title (22px bold) + language toggle icon
 *    - "Enter mobile number to continue" subtitle (16px gray)
 *    - Phone input (56px tall, rounded-12px, with India flag + +91 + chevron + separator)
 *    - "Send me offers and order updates" checkbox
 * 4. SECURED BY RAZORPAY footer
 * 5. CONTINUE button (full-width, black #111827, rounded-12px, 56px tall) with 3-dot loader
 */
export default function StepContact({
  email: _email,
  onEmailChange: _onEmailChange,
  phone,
  onPhoneChange,
  onContinue,
}: StepContactProps) {
  const [loading, setLoading] = useState(false);

  const handlePhoneChange = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 10);
    onPhoneChange(digits);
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

  return (
    <div
      className="flex w-full grow flex-col overflow-y-auto"
      style={{ backgroundColor: '#F6F7FB' }}
    >
      {/* === ORDER SUMMARY CARD === */}
      <div style={{ padding: '16px' }}>
        <div
          className="rounded-2xl"
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            padding: '16px',
          }}
        >
          {/* Card header */}
          <div className="flex items-center justify-between">
            <span
              style={{
                fontSize: '16px',
                fontWeight: 600,
                color: '#111827',
              }}
            >
              Order summary
            </span>
            <ChevronRight color="#9CA3AF" />
          </div>

          {/* Product row */}
          <div className="mt-3 flex items-center gap-3">
            <img
              src="/images/hero-lab.png"
              alt="Penetration Testing course"
              style={{
                height: '48px',
                width: '48px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1px solid #F3F4F6',
              }}
              loading="lazy"
            />
            <div className="flex-1 min-w-0">
              <p
                className="truncate"
                style={{
                  fontSize: '15px',
                  fontWeight: 500,
                  color: '#111827',
                  lineHeight: '1.4',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                Penetration Testing — Zero to Pro
              </p>
              <p
                style={{
                  fontSize: '13px',
                  color: '#6B7280',
                  marginTop: '4px',
                }}
              >
                Qty. 1
              </p>
            </div>
            <div
              style={{
                fontSize: '17px',
                fontWeight: 700,
                color: '#000000',
              }}
            >
              ₹29,500
            </div>
          </div>

          {/* Divider */}
          <div
            style={{
              height: '1px',
              backgroundColor: '#F0F0F0',
              margin: '12px 0',
            }}
          />

          {/* GST Number row */}
          <div className="flex items-center justify-between">
            <span style={{ fontSize: '15px', color: '#4A4A4A' }}>
              GST Number
            </span>
            <button
              className="flex items-center gap-1"
              style={{ color: '#4355E4', fontSize: '15px', fontWeight: 600 }}
            >
              Add
              <PlusCircle />
            </button>
          </div>

          {/* Divider */}
          <div
            style={{
              height: '1px',
              backgroundColor: '#F0F0F0',
              margin: '12px 0',
            }}
          />

          {/* Order instructions row */}
          <div className="flex items-center justify-between">
            <span style={{ fontSize: '15px', color: '#4A4A4A' }}>
              Order instructions
            </span>
            <button
              className="flex items-center gap-1"
              style={{ color: '#4355E4', fontSize: '15px', fontWeight: 600 }}
            >
              Add
              <PlusCircle />
            </button>
          </div>
        </div>

        {/* === COUPONS CARD === */}
        <div
          className="mt-3 flex items-center gap-3"
          style={{
            backgroundColor: '#ECFDF5',
            borderRadius: '16px',
            padding: '16px',
          }}
        >
          <div
            className="flex items-center justify-center"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: '#10B981',
            }}
          >
            <CouponIcon />
          </div>
          <div className="flex-1">
            <div
              style={{
                fontSize: '15px',
                fontWeight: 600,
                color: '#065F46',
              }}
            >
              Coupons and offers
            </div>
            <div
              style={{
                fontSize: '13px',
                color: '#047857',
                marginTop: '2px',
              }}
            >
              7 offers available
            </div>
          </div>
          <ChevronRight color="#059669" />
        </div>

        {/* === CONTACT DETAILS SECTION === */}
        <div className="mt-6">
          {/* Title + language toggle */}
          <div className="flex items-center justify-between">
            <h3
              style={{
                fontSize: '22px',
                fontWeight: 700,
                color: '#111111',
                fontFamily: 'var(--font-display)',
              }}
            >
              Contact details
            </h3>
            <button
              className="flex items-center justify-center"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: '#F3F4F6',
                color: '#6B7280',
              }}
              aria-label="Language"
            >
              <LanguageIcon />
            </button>
          </div>

          {/* Subtitle */}
          <p
            style={{
              fontSize: '16px',
              color: '#6B7280',
              marginTop: '4px',
              marginBottom: '20px',
            }}
          >
            Enter mobile number to continue
          </p>

          {/* Phone input */}
          <div
            className="flex items-center"
            style={{
              height: '56px',
              borderRadius: '12px',
              border: '1.5px solid #E5E7EB',
              backgroundColor: '#FFFFFF',
              padding: '0 16px',
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
          >
            {/* India flag */}
            <IndiaFlag />

            {/* +91 country code */}
            <button
              className="flex items-center"
              style={{
                fontSize: '16px',
                fontWeight: 500,
                color: '#111827',
                marginLeft: '8px',
              }}
            >
              +91
              <ChevronDown size={14} color="#6B7280" />
            </button>

            {/* Vertical separator */}
            <div
              style={{
                width: '1px',
                height: '24px',
                backgroundColor: '#E5E7EB',
                margin: '0 12px',
              }}
            />

            {/* Phone number input */}
            <input
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              placeholder="Mobile number"
              maxLength={10}
              autoComplete="tel-national"
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                fontSize: '16px',
                color: '#111111',
                fontFamily: 'inherit',
              }}
            />
          </div>

          {/* Valid mobile number feedback */}
          {isIndianValid && (
            <p
              className="flex items-center gap-1"
              style={{
                fontSize: '12px',
                color: '#10B981',
                marginTop: '8px',
              }}
            >
              <CheckCircleIcon />
              Valid mobile number
            </p>
          )}

          {/* Marketing opt-in checkbox */}
          <label
            className="flex items-center gap-3"
            style={{ marginTop: '20px', cursor: 'pointer' }}
          >
            <input
              type="checkbox"
              defaultChecked
              style={{
                width: '20px',
                height: '20px',
                accentColor: '#111827',
                cursor: 'pointer',
              }}
            />
            <span
              style={{
                fontSize: '14px',
                color: '#444444',
              }}
            >
              Send me offers and order updates
            </span>
          </label>
        </div>
      </div>

      {/* === SECURED BY RAZORPAY === */}
      <div
        className="flex items-center justify-center gap-1.5"
        style={{
          padding: '24px 16px 12px',
          color: '#9CA3AF',
          fontSize: '12px',
        }}
      >
        <LockIcon />
        <span>Secured by</span>
        <span
          style={{
            fontWeight: 600,
            fontStyle: 'italic',
            color: '#768EA7',
            fontFamily: 'var(--font-display)',
          }}
        >
          Razorpay
        </span>
      </div>

      {/* === CONTINUE BUTTON (full-width, black) === */}
      <div style={{ padding: '8px 16px 24px' }}>
        <button
          type="button"
          onClick={handleContinue}
          disabled={!isIndianValid || loading}
          style={{
            width: '100%',
            height: '56px',
            borderRadius: '12px',
            backgroundColor: '#111827',
            color: '#FFFFFF',
            fontSize: '16px',
            fontWeight: 600,
            border: 'none',
            cursor: isIndianValid && !loading ? 'pointer' : 'not-allowed',
            opacity: isIndianValid && !loading ? 1 : 0.5,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          }}
        >
          {loading ? (
            <span className="btn-loader" aria-hidden>
              <span className="btn-loader-dot" />
              <span className="btn-loader-dot" />
              <span className="btn-loader-dot" />
            </span>
          ) : (
            <span>Continue</span>
          )}
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   Inline SVG icons
   ============================================================ */

function ChevronRight({ color = '#9CA3AF' }: { color?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 6 L15 12 L9 18"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronDown({ size = 16, color = '#6B7280' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden style={{ marginLeft: '4px' }}>
      <path
        d="M6 9 L12 15 L18 9"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlusCircle() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ marginLeft: '4px' }} aria-hidden>
      <circle cx="12" cy="12" r="11" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path
        d="M12 7 V17 M7 12 H17"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CouponIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 8 a2 2 0 0 1 2-2 h14 a2 2 0 0 1 2 2 v3 a2 2 0 0 0 0 4 v3 a2 2 0 0 1 -2 2 H5 a2 2 0 0 1 -2 -2 v-3 a2 2 0 0 0 0 -4 z"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M12 6 V18"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeDasharray="2 2"
      />
    </svg>
  );
}

function LanguageIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 5 H13 M8 3 V5 M11 5 C9 9 6 12 3 13 M5 9 C7 11 10 12 13 13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M13 21 L18 12 L21 21 M14 18 H20"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function IndiaFlag() {
  return (
    <svg width="24" height="16" viewBox="0 0 24 16" preserveAspectRatio="xMidYMid meet" aria-hidden>
      <rect width="24" height="5.33" fill="#FF9933" />
      <rect y="5.33" width="24" height="5.33" fill="#FFFFFF" />
      <rect y="10.66" width="24" height="5.34" fill="#138808" />
      <circle cx="12" cy="8" r="2" fill="none" stroke="#000080" strokeWidth="0.4" />
      <circle cx="12" cy="8" r="1.5" fill="none" stroke="#000080" strokeWidth="0.3" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1="12"
          y1="8"
          x2={12 + 2 * Math.cos((i * Math.PI) / 6)}
          y2={8 + 2 * Math.sin((i * Math.PI) / 6)}
          stroke="#000080"
          strokeWidth="0.25"
        />
      ))}
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path
        d="M8 12 L11 15 L16 9"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="5" y="11" width="14" height="9" rx="1.5" stroke="currentColor" strokeWidth="2" fill="none" />
      <path
        d="M8 11 V8 a4 4 0 0 1 8 0 V11"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  );
}
