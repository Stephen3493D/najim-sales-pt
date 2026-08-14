'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface StepCardEntryProps {
  amount: number;
}

export default function StepCardEntry({ amount }: StepCardEntryProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');
  const [saveRbi, setSaveRbi] = useState(false);

  // Card number: format as XXXX XXXX XXXX XXXX
  const handleCardNumber = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 16);
    const grouped = digits.match(/.{1,4}/g)?.join(' ') ?? digits;
    setCardNumber(grouped);
  };

  // Expiry: MM / YY
  const handleExpiry = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) {
      setExpiry(digits);
    } else {
      setExpiry(`${digits.slice(0, 2)} / ${digits.slice(2)}`);
    }
  };

  const handleCvv = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 4);
    setCvv(digits);
  };

  return (
    <div className="px-4 py-5 space-y-5">
      {/* Title */}
      <div className="flex items-center justify-between">
        <h2
          className="text-xl font-bold text-[#111827]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Card
        </h2>
        <button
          className="h-9 w-9 rounded-full bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]"
          aria-label="Switch payment method"
        >
          <UserIcon />
        </button>
      </div>
      <p className="text-sm text-[#6B7280] -mt-3">Add a new card</p>

      {/* Card input group — single visual container with internal dividers (per PDF page 9) */}
      <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] overflow-hidden focus-within:border-[#111827] focus-within:border-2 transition-all">
        {/* Card Number row */}
        <div className="px-4 pt-4 pb-3">
          <label className="block text-[11px] font-medium text-[#6B7280] mb-1 uppercase tracking-wider">
            Card Number
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              value={cardNumber}
              onChange={(e) => handleCardNumber(e.target.value)}
              placeholder="Card Number"
              className="flex-1 bg-transparent border-none outline-none text-base text-[#111827] placeholder:text-[#9CA3AF]"
              autoComplete="cc-number"
              maxLength={19}
            />
            {cardNumber.length === 0 && <CardBrandPlaceholder />}
          </div>
        </div>

        <Divider />

        {/* MM/YY + CVV row */}
        <div className="flex">
          <div className="flex-1 px-4 py-3">
            <label className="block text-[11px] font-medium text-[#6B7280] mb-1 uppercase tracking-wider">
              MM / YY
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={expiry}
              onChange={(e) => handleExpiry(e.target.value)}
              placeholder="MM / YY"
              className="w-full bg-transparent border-none outline-none text-base text-[#111827] placeholder:text-[#9CA3AF]"
              autoComplete="cc-exp"
              maxLength={7}
            />
          </div>
          <div className="w-px bg-[#E5E7EB]" />
          <div className="flex-1 px-4 py-3">
            <label className="block text-[11px] font-medium text-[#6B7280] mb-1 uppercase tracking-wider">
              CVV
            </label>
            <input
              type="password"
              inputMode="numeric"
              value={cvv}
              onChange={(e) => handleCvv(e.target.value)}
              placeholder="CVV"
              className="w-full bg-transparent border-none outline-none text-base text-[#111827] placeholder:text-[#9CA3AF]"
              autoComplete="cc-csc"
              maxLength={4}
            />
          </div>
        </div>

        <Divider />

        {/* Name on card */}
        <div className="px-4 py-3">
          <label className="block text-[11px] font-medium text-[#6B7280] mb-1 uppercase tracking-wider">
            Enter name on card
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter name on card"
            className="w-full bg-transparent border-none outline-none text-base text-[#111827] placeholder:text-[#9CA3AF]"
            autoComplete="cc-name"
          />
        </div>
      </div>

      {/* RBI save checkbox */}
      <label className="flex items-start gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={saveRbi}
          onChange={(e) => setSaveRbi(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#9CA3AF] text-[#2563EB] focus:ring-[#2563EB]"
        />
        <span className="text-xs text-[#6B7280] leading-relaxed">
          Save this card as per{' '}
          <a href="#" className="text-[#2563EB] underline underline-offset-2">
            RBI guidelines
          </a>
        </span>
      </label>

      {/* Security badges — supported card networks */}
      <div className="flex items-center gap-3 pt-1 opacity-70">
        <VisaIcon />
        <MastercardIcon />
        <RupayIcon />
        <AmexIcon />
        <span className="text-[10px] text-[#6B7280] ml-auto">All major cards accepted</span>
      </div>

      {/* Trust line */}
      <div className="pt-2 flex items-center justify-center gap-1.5 text-xs text-[#6B7280]">
        <LockMini />
        <span>Secured by Razorpay</span>
        <span aria-hidden>·</span>
        <button className="text-[#6B7280] underline underline-offset-2 hover:text-[#111827]">
          Account &amp; Terms
        </button>
      </div>
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-[#E5E7EB]" />;
}

function CardBrandPlaceholder() {
  return (
    <div className="flex items-center gap-1 opacity-50">
      <span className="text-[10px] font-bold text-[#1A1F71] italic">VISA</span>
      <MastercardSmall />
    </div>
  );
}

function MastercardSmall() {
  return (
    <div className="relative w-5 h-3 flex items-center justify-center">
      <div className="absolute left-0 w-3 h-3 rounded-full bg-[#EB001B] opacity-90" />
      <div className="absolute right-0 w-3 h-3 rounded-full bg-[#F79E1B] opacity-90" />
    </div>
  );
}

function VisaIcon() {
  return (
    <span className="font-bold text-xs italic" style={{ color: '#1A1F71' }}>
      VISA
    </span>
  );
}

function MastercardIcon() {
  return <MastercardSmall />;
}

function RupayIcon() {
  return (
    <span className="font-bold text-[10px]" style={{ color: '#097D3A' }}>
      RuPay
    </span>
  );
}

function AmexIcon() {
  return (
    <span className="font-bold text-[9px] text-white bg-[#1F72CD] px-1 py-0.5 rounded">
      AMEX
    </span>
  );
}

function UserIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="8" r="4" stroke="#6B7280" strokeWidth="1.5" fill="none" />
      <path d="M4 20 c0-4 4-6 8-6 s8 2 8 6" stroke="#6B7280" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function LockMini() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="5" y="11" width="14" height="9" rx="1.5" stroke="#6B7280" strokeWidth="2" fill="none" />
      <path d="M8 11 V8 a4 4 0 0 1 8 0 V11" stroke="#6B7280" strokeWidth="2" fill="none" />
    </svg>
  );
}
