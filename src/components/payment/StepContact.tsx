'use client';

import { Mail, Phone, Globe, ShieldCheck, Lock } from 'lucide-react';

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

  return (
    <div className="px-4 py-5 space-y-5">
      {/* Section title + language toggle */}
      <div className="flex items-start justify-between">
        <div>
          <h2
            className="text-xl font-bold text-[#111827]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Contact details
          </h2>
          <p className="text-sm text-[#6B7280] mt-1">
            Enter mobile number to continue
          </p>
        </div>
        <button
          className="h-9 w-9 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:bg-[#F9FAFB] transition-colors"
          aria-label="Change language"
          title="English"
        >
          <Globe className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Email display (read-only — came from cart) */}
      <div>
        <label className="block text-xs font-medium text-[#6B7280] mb-1.5">
          Email address
        </label>
        <div className="relative">
          <Mail
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]"
            strokeWidth={1.5}
          />
          <input
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            className="rz-input pl-10"
            placeholder="you@example.com"
            autoComplete="email"
          />
        </div>
        <p className="text-xs text-[#6B7280] mt-1.5">
          Your receipt and enrollment credentials will be sent here.
        </p>
      </div>

      {/* Phone input — with +91 country code prefix */}
      <div>
        <label className="block text-xs font-medium text-[#6B7280] mb-1.5">
          Mobile number <span className="text-[#FF5B5B]">*</span>
        </label>
        <div className="flex items-stretch border border-[#E5E7EB] rounded-lg overflow-hidden focus-within:border-[#111827] focus-within:border-2 focus-within:shadow-none transition-all">
          <div className="flex items-center gap-1.5 px-3 bg-[#F9FAFB] border-r border-[#E5E7EB] text-[#111827] text-sm font-medium">
            <Phone className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.5} />
            +91
          </div>
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            placeholder="Mobile number"
            className="flex-1 px-3 py-3 text-base text-[#111827] outline-none bg-white"
            autoComplete="tel-national"
            maxLength={10}
          />
        </div>
        {phone.length > 0 && phone.length < 10 && (
          <p className="text-xs text-[#FF5B5B] mt-1.5">
            {10 - phone.length} more digit{10 - phone.length !== 1 ? 's' : ''} needed
          </p>
        )}
        {phone.length === 10 && (
          <p className="text-xs text-[#10B981] mt-1.5 flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" strokeWidth={2} />
            Valid mobile number
          </p>
        )}
      </div>

      {/* Marketing opt-in checkbox */}
      <label className="flex items-start gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          defaultChecked
          className="mt-0.5 h-4 w-4 rounded border-[#9CA3AF] text-[#2563EB] focus:ring-[#2563EB]"
        />
        <span className="text-sm text-[#6B7280] leading-relaxed">
          Send me offers and order updates
        </span>
      </label>

      {/* Order summary card (collapsible-looking) */}
      <div className="rounded-xl border border-[#E5E7EB] overflow-hidden">
        <div className="px-4 py-3 flex items-center justify-between bg-white">
          <span className="text-sm font-semibold text-[#111827]">Order summary</span>
          <ChevronDown />
        </div>
        <div className="border-t border-[#E5E7EB] px-4 py-3 space-y-2 bg-[#FAFAFA]">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-md bg-gradient-to-br from-blue-500 to-blue-700 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-[#111827] leading-tight">
                Penetration Testing — Zero to Pro
              </div>
              <div className="text-xs text-[#6B7280] mt-0.5">Cohort 07 · Lifetime access</div>
            </div>
            <div className="text-sm font-bold text-[#111827] tabular-nums">₹29,500</div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB]">
            <span className="text-xs text-[#6B7280]">Qty. 1</span>
            <span className="text-xs text-[#10B981] line-through">₹45,999</span>
          </div>
        </div>
      </div>

      {/* Coupons card */}
      <button
        type="button"
        className="w-full rounded-xl border border-[#E5E7EB] px-4 py-3 flex items-center gap-3 text-left"
        style={{ backgroundColor: 'var(--rz-mint)' }}
      >
        <div className="w-9 h-9 rounded-md bg-[#D1FAE5] flex items-center justify-center flex-shrink-0">
          <CouponIcon />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-[#111827]">Coupons and offers</div>
          <div className="text-xs text-[#6B7280]">7 offers available</div>
        </div>
        <ChevronRight />
      </button>

      {/* Trust line */}
      <div className="pt-2 flex items-center justify-center gap-1.5 text-xs text-[#6B7280]">
        <Lock className="h-3 w-3" strokeWidth={1.5} />
        <span>Secured by Razorpay</span>
        <span aria-hidden>·</span>
        <button className="text-[#6B7280] underline underline-offset-2 hover:text-[#111827]">
          Account &amp; Terms
        </button>
      </div>

      {/* Legal footer */}
      <p className="text-[11px] text-[#6B7280] leading-relaxed text-center pt-1 pb-2">
        By proceeding, I agree to{' '}
        <a href="#" className="text-[#2563EB] underline underline-offset-2">
          Razorpay&apos;s Privacy Notice
        </a>{' '}
        ·{' '}
        <a href="#" className="text-[#2563EB] underline underline-offset-2">
          Edit Preferences
        </a>
      </p>
    </div>
  );
}

function ChevronDown() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M3.5 5.25 L7 8.75 L10.5 5.25"
        stroke="#6B7280"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M5.25 3.5 L8.75 7 L5.25 10.5"
        stroke="#6B7280"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
