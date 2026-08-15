'use client';

import { useEffect, useRef, useState } from 'react';
import { Mail, Phone, Globe, ShieldCheck, Lock, ChevronDown, ChevronRight } from 'lucide-react';

interface StepContactProps {
  email: string;
  onEmailChange: (v: string) => void;
  phone: string;
  onPhoneChange: (v: string) => void;
}

export default function StepContact({
  email,
  onEmailChange,
  phone,
  onPhoneChange,
}: StepContactProps) {
  // Strip non-digits, cap at 10
  const handlePhoneChange = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 10);
    onPhoneChange(digits);
  };

  // Indian mobile numbers must start with 6, 7, 8, or 9 and be exactly 10 digits
  const isIndianValid =
    phone.length === 10 && /^[6-9]\d{9}$/.test(phone);

  return (
    <div style={{ padding: '24px 16px 24px 16px' }} className="space-y-6">
      {/* Section title + options button */}
      <div className="flex gap-4 items-center">
        <h3
          className="font-semibold"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '24px',
            lineHeight: '1.25',
            color: 'var(--rz-on-surface)',
          }}
        >
          Contact details
        </h3>
        <button
          type="button"
          className="flex h-8 w-8 cursor-pointer appearance-none items-center justify-center rounded-xl p-2 ml-auto"
          style={{ backgroundColor: 'rgba(11, 20, 55, 0.1)' }}
          aria-label="Account options"
        >
          <Globe className="h-4 w-4" strokeWidth={1.5} style={{ color: 'var(--rz-on-surface)', opacity: 0.6 }} />
        </button>
      </div>

      <p
        className="mt-1"
        style={{
          fontSize: '16px',
          color: 'var(--rz-on-surface)',
          opacity: 0.7,
        }}
      >
        Enter mobile number to continue
      </p>

      {/* Phone input — exact Razorpay structure: label > country code selector + input */}
      <div className="mt-6 flex flex-col" data-testid="contact-container">
        <label
          className="relative flex w-full"
          style={{ height: '44px' }} /* h-11 */
        >
          {/* Country code selector — absolute positioned inside the label */}
          <span className="relative z-[6] flex cursor-text items-center empty:hidden">
            <button
              type="button"
              data-test-id="country-code-selector"
              className="ml-4 flex items-center gap-0.5 cursor-pointer"
              style={{
                fontSize: '18px', /* text-lg */
                opacity: 1,
                color: 'var(--rz-on-surface)',
              }}
            >
              {/* India flag SVG */}
              <span
                className="inline-block"
                style={{ width: '16px', height: '16px', marginRight: '4px' }}
                aria-label="India"
              >
                <svg viewBox="0 0 24 16" width="16" height="16" preserveAspectRatio="xMidYMid meet">
                  <rect width="24" height="16" fill="#138808" />
                  <rect width="24" height="5.33" y="0" fill="#FF9933" />
                  <rect width="24" height="5.33" y="5.33" fill="#FFFFFF" />
                  <circle cx="12" cy="8" r="2" fill="none" stroke="#000080" strokeWidth="0.5" />
                  <circle cx="12" cy="8" r="1.6" fill="none" stroke="#000080" strokeWidth="0.3" />
                  {/* Ashoka Chakra — 24 spokes simplified */}
                  {Array.from({ length: 12 }).map((_, i) => (
                    <line
                      key={i}
                      x1="12"
                      y1="8"
                      x2={12 + 1.6 * Math.cos((i * Math.PI) / 6)}
                      y2={8 + 1.6 * Math.sin((i * Math.PI) / 6)}
                      stroke="#000080"
                      strokeWidth="0.2"
                    />
                  ))}
                </svg>
              </span>
              +91
              {/* Down chevron */}
              <ChevronDown
                className="h-4 w-4 ml-1"
                strokeWidth={2}
                style={{ color: 'var(--rz-on-surface)', opacity: 0.5 }}
              />
            </button>
          </span>

          {/* Phone input — exact Razorpay classes */}
          <input
            spellCheck={false}
            name="contact"
            data-testid="contactNumber"
            placeholder="Mobile number"
            type="tel"
            required
            value={phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            className="w-full outline-none transition"
            style={{
              height: '100%',
              width: '100%',
              borderRadius: '8px',
              border: '1px solid rgba(15, 23, 42, 0.1)', /* border-surface-900/10 */
              backgroundColor: 'var(--rz-surface-0)',
              padding: '10px 16px 10px 88px', /* py-2.5 + room for country code (pl-[5.5rem] = 88px) */
              fontSize: '18px',
              color: 'var(--rz-on-surface)',
              fontFamily: 'inherit',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--rz-on-surface)';
              e.target.style.boxShadow = '0 0 0 2px rgba(11, 20, 55, 0.1)';
              e.target.style.zIndex = '5';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(15, 23, 42, 0.1)';
              e.target.style.boxShadow = 'none';
              e.target.style.zIndex = 'auto';
            }}
            autoComplete="tel-national"
            maxLength={10}
            inputMode="numeric"
            aria-errormessage="error_contact"
          />
        </label>

        {/* Only show "Valid mobile number" when full 10 digits AND starts with 6/7/8/9 */}
        {isIndianValid && (
          <p
            className="mt-2 flex items-center gap-1"
            style={{ fontSize: '12px', color: '#10B981' }}
          >
            <ShieldCheck className="h-3 w-3" strokeWidth={2} />
            Valid mobile number
          </p>
        )}
      </div>

      {/* Marketing opt-in checkbox */}
      <div className="mt-6">
        <label
          className="flex cursor-pointer items-center gap-2"
          data-testid="marketing-consent"
        >
          <input
            type="checkbox"
            defaultChecked
            className="h-4 w-5"
            style={{ accentColor: 'var(--rz-primary-950)' }}
          />
          <span
            style={{
              color: 'var(--rz-on-surface)',
              opacity: 0.7,
              fontSize: '14px',
            }}
          >
            Send me offers and order updates
          </span>
        </label>
      </div>

      {/* Order summary card — exact Razorpay structure */}
      <OrderSummaryCard />

      {/* Coupons card */}
      <CouponsCard />

      {/* Secured by Razorpay + Account & Terms */}
      <div
        className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 pt-2"
        style={{ color: '#768EA7' }}
      >
        <div className="flex items-center">
          <div className="flex flex-wrap items-center justify-center pt-2 !justify-start !pt-0">
            <span
              className="mx-px"
              style={{ fontSize: '14px', color: '#768EA7' }}
            >
              Secured by
            </span>
            <span
              className="ml-1 font-semibold italic"
              style={{
                fontSize: '16px',
                fontFamily: 'var(--font-display)',
                color: '#768EA7',
              }}
            >
              Razorpay
            </span>
          </div>
        </div>
        <span className="flex items-center" style={{ color: '#768ea7' }}>•</span>
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2">
          <button type="button" className="flex items-center">
            <span
              className="whitespace-nowrap"
              style={{ fontSize: '14px', color: '#768ea7' }}
            >
              Account &amp; Terms
            </span>
          </button>
        </div>
      </div>

      {/* Legal footer */}
      <p
        className="text-center"
        style={{
          fontSize: '11px',
          color: 'var(--rz-on-surface)',
          opacity: 0.5,
          lineHeight: 1.5,
        }}
      >
        By proceeding, I agree to{' '}
        <a href="#" style={{ color: '#2563EB' }} className="underline underline-offset-2">
          Razorpay&apos;s Privacy Notice
        </a>{' '}
        ·{' '}
        <a href="#" style={{ color: '#2563EB' }} className="underline underline-offset-2">
          Edit Preferences
        </a>
      </p>
    </div>
  );
}

/* ============ Sub-components ============ */

function OrderSummaryCard() {
  return (
    <div
      className="relative rounded-xl overflow-hidden"
      style={{
        backgroundColor: 'var(--rz-primary-25)', /* bg-primary-25 */
      }}
    >
      {/* Inner group — relative z-10 rounded-xl with shadow */}
      <div
        className="relative z-10 rounded-xl transition-all duration-200"
        style={{
          backgroundColor: 'var(--rz-surface-0)',
          boxShadow: '0 -2px 16px 0 rgba(25, 40, 57, 0.09)',
        }}
      >
        <button
          type="button"
          data-component="single-line-item"
          className="w-full p-4 text-left"
        >
          {/* Header row */}
          <span className="flex align-baseline">
            <span
              className="font-medium"
              style={{
                color: 'var(--rz-primary-950)',
                opacity: 0.6,
                fontSize: '14px',
              }}
            >
              Order summary
            </span>
            <span className="-mr-1 ml-auto flex items-center self-center">
              <ChevronDown
                className="h-4 w-4 ml-2"
                strokeWidth={1.5}
                style={{ color: 'var(--rz-primary-1000)', opacity: 0.4 }}
              />
            </span>
          </span>

          {/* Product row */}
          <div className="mt-2 flex items-center gap-2">
            {/* Course image — actual asset */}
            <img
              src="/images/hero-lab.png"
              alt="Penetration Testing — Zero to Pro"
              className="aspect-square shrink-0 rounded-full bg-surface-0 object-cover"
              style={{
                height: '40px',
                width: '40px',
                border: '0.5px solid rgba(11, 20, 55, 0.1)',
              }}
              loading="lazy"
            />

            {/* Product name + qty */}
            <div className="flex min-w-0 flex-col gap-0.5">
              <p
                className="text-left line-clamp-2 font-medium"
                style={{
                  color: 'var(--rz-primary-950)',
                  fontSize: '14px',
                }}
              >
                Penetration Testing — Zero to Pro
              </p>
              <div className="mt-0.5 flex gap-2">
                <p
                  className="flex w-fit flex-wrap items-center justify-start text-left"
                  style={{
                    color: 'var(--rz-primary-950)',
                    opacity: 0.6,
                    fontSize: '14px',
                  }}
                >
                  <span>Qty. 1</span>
                </p>
              </div>
            </div>

            {/* Price block — ₹29,500 with ₹45,999 struck below */}
            <div className="ml-auto shrink-0">
              <div className="flex text-right flex-col">
                <div
                  className="font-semibold"
                  style={{
                    fontFamily: 'var(--font-display)',
                    color: 'var(--rz-primary-950)',
                    fontSize: '24px', /* text-2xl */
                    lineHeight: '1.1',
                  }}
                >
                  ₹29,500
                </div>
                <div
                  className="line-through tabular-nums"
                  style={{
                    color: '#10B981',
                    fontSize: '12px',
                    marginTop: '2px',
                  }}
                >
                  ₹45,999
                </div>
              </div>
            </div>
          </div>
        </button>

        {/* Divider */}
        <div
          className="w-full"
          style={{
            height: '1px',
            backgroundColor: 'rgba(11, 20, 55, 0.05)',
          }}
        />

        {/* GST Number row */}
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <span
            className="font-medium"
            style={{
              color: 'var(--rz-primary-950)',
              opacity: 0.6,
              fontSize: '14px',
            }}
          >
            GST Number
          </span>
          <button
            className="flex items-center"
            style={{ color: '#2563EB', fontSize: '14px' }}
          >
            Add <Plus2 />
          </button>
        </div>

        {/* Divider */}
        <div
          className="w-full"
          style={{
            height: '1px',
            backgroundColor: 'rgba(11, 20, 55, 0.05)',
          }}
        />

        {/* Order instructions row */}
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <span
            className="font-medium"
            style={{
              color: 'var(--rz-primary-950)',
              opacity: 0.6,
              fontSize: '14px',
            }}
          >
            Order instructions
          </span>
          <button
            className="flex items-center"
            style={{ color: '#2563EB', fontSize: '14px' }}
          >
            Add <Plus2 />
          </button>
        </div>
      </div>
    </div>
  );
}

function CouponsCard() {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ backgroundColor: 'var(--rz-mint)' }}
    >
      <button
        type="button"
        className="w-full px-4 py-3 flex items-center gap-3 text-left"
      >
        <div
          className="rounded-md flex items-center justify-center flex-shrink-0"
          style={{
            width: '36px',
            height: '36px',
            backgroundColor: '#D1FAE5',
          }}
        >
          <CouponIcon />
        </div>
        <div className="flex-1 min-w-0">
          <div
            className="font-semibold"
            style={{
              color: 'var(--rz-on-surface)',
              fontSize: '14px',
            }}
          >
            Coupons and offers
          </div>
          <div
            style={{
              color: 'var(--rz-on-surface)',
              opacity: 0.6,
              fontSize: '12px',
              marginTop: '2px',
            }}
          >
            7 offers available
          </div>
        </div>
        <ChevronRight
          className="h-4 w-4"
          strokeWidth={1.5}
          style={{ color: 'var(--rz-on-surface)', opacity: 0.4 }}
        />
      </button>
    </div>
  );
}

function Plus2() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      style={{ marginLeft: '4px' }}
      aria-hidden
    >
      <circle cx="12" cy="12" r="11" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M12 7 V17 M7 12 H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CouponIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M2 4.5 a1 1 0 0 1 1-1 h10 a1 1 0 0 1 1 1 v2 a1.5 1.5 0 0 0 0 3 v2 a1 1 0 0 1 -1 1 h-10 a1 1 0 0 1 -1 -1 v-2 a1.5 1.5 0 0 0 0 -3 z"
        stroke="#059669"
        strokeWidth="1.5"
        fill="none"
      />
      <path d="M7 5.5 V10.5" stroke="#059669" strokeWidth="1.5" strokeDasharray="1.5 1.5" />
    </svg>
  );
}
