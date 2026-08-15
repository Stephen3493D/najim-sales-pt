'use client';

import { useState } from 'react';

interface StepCardEntryProps {
  amount: number;
}

/**
 * EXACT Razorpay "Add a new card" page — copied 1:1 from Razorpay's
 * production checkout DOM (card-details-clean.txt analysis).
 *
 * Structure (top to bottom):
 * 1. "Card" title (h3, font-heading text-2xl font-semibold text-on-surface)
 *    + account-menu-btn (h-8 w-8 rounded-xl bg-on-surface/10)
 * 2. "Add a new card" subtitle (h3, text-base font-medium text-on-surface/70)
 * 3. Card form (flex flex-col gap-6 mt-4):
 *    - Card Number input (h-11, rounded-lg, border-surface-900/10, pr-12)
 *    - Row: MM/YY input + CVV input (flex, both h-11)
 *    - Name on card input (h-11, rounded-t-none)
 * 4. "Save this card as per RBI guidelines" checkbox
 *
 * Each input uses the EXACT Razorpay classes:
 * "h-full w-full rounded-lg border border-surface-900/10 bg-surface-0
 *  px-4 py-2.5 text-lg text-on-surface-50 outline-none transition
 *  focus:z-[5] focus:border-on-surface focus:ring-2 focus:ring-on-surface/10"
 *
 * Border-radius pattern (Razorpay's exact stacking):
 * - Card Number: rounded-b-none (top field, sharp bottom)
 * - MM/YY: rounded-b-none rounded-r-none rounded-t-none (left of pair, sharp bottom-right)
 * - CVV: rounded-b-none rounded-l-none rounded-t-none (right of pair, sharp bottom-left)
 * - Name: rounded-t-none rounded-tr-none (bottom field, sharp top-right)
 */
export default function StepCardEntry({ amount: _amount }: StepCardEntryProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');
  const [saveRbi, setSaveRbi] = useState(false);

  // Card number: format as XXXX XXXX XXXX XXXX (max 19 chars with spaces)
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
    const digits = v.replace(/\D/g, '').slice(0, 3);
    setCvv(digits);
  };

  return (
    <div
      data-testid="screen-container"
      className="mx-auto flex w-full grow flex-col p-5"
      style={{ maxWidth: '440px' }}
    >
      {/* === Title row — Card + account button === */}
      <div className="flex items-center justify-between">
        <h3
          className="mb-4 font-heading text-2xl font-semibold text-on-surface d:hidden"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '24px',
            fontWeight: 600,
            color: 'var(--rz-on-surface)',
          }}
        >
          Card
        </h3>
        <div className="mb-3 flex d:hidden ml-auto">
          <button
            type="button"
            data-testid="account-menu-btn"
            className="flex h-8 w-8 cursor-pointer appearance-none items-center justify-center rounded-xl p-2"
            style={{ backgroundColor: 'rgba(11, 20, 55, 0.1)' }}
            aria-label="Account options"
          >
            <AccountIcon />
          </button>
        </div>
      </div>

      {/* === Add a new card form === */}
      <div className="flex flex-col gap-6">
        <div>
          <h3
            className="text-base font-medium text-on-surface/70"
            style={{ color: 'var(--rz-on-surface)', opacity: 0.7, fontSize: '16px', fontWeight: 500 }}
          >
            Add a new card
          </h3>

          <form
            className="flex flex-col gap-6 mt-4"
            name="add-new-card"
            noValidate
            onSubmit={(e) => e.preventDefault()}
          >
            <div>
              {/* Card Number — top field, rounded-b-none (sharp bottom) */}
              <div className="relative -mb-px">
                <label className="relative flex w-full h-11 undefined">
                  <span className="relative z-[6] flex cursor-text items-center empty:hidden" />
                  <input
                    spellCheck={false}
                    name="card.number"
                    required
                    type="tel"
                    inputMode="numeric"
                    aria-label="Card Number"
                    placeholder="Card Number"
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => handleCardNumber(e.target.value)}
                    className="rz-card-input rounded-b-none"
                    aria-errormessage="error_card.number"
                  />
                </label>
              </div>

              {/* MM/YY + CVV row — flex with -mr-px on first child */}
              <div className="relative -mb-px flex first:*:-mr-px">
                {/* MM/YY — rounded-b-none rounded-r-none rounded-t-none */}
                <label className="relative flex w-full h-11">
                  <span className="relative z-[6] flex cursor-text items-center empty:hidden" />
                  <input
                    spellCheck={false}
                    name="card.expiry"
                    className="rz-card-input rounded-b-none rounded-r-none rounded-t-none"
                    required
                    type="tel"
                    inputMode="numeric"
                    aria-label="MM / YY"
                    placeholder="MM / YY"
                    value={expiry}
                    onChange={(e) => handleExpiry(e.target.value)}
                    aria-errormessage="error_card.expiry"
                  />
                </label>

                {/* CVV — rounded-b-none rounded-l-none rounded-t-none, font-pin */}
                <label className="relative flex w-full h-11">
                  <span className="relative z-[6] flex cursor-text items-center empty:hidden" />
                  <input
                    spellCheck={false}
                    name="card.cvv"
                    required
                    type="tel"
                    inputMode="numeric"
                    maxLength={3}
                    className="rz-card-input rounded-b-none rounded-l-none rounded-t-none"
                    aria-label="CVV"
                    placeholder="CVV"
                    value={cvv}
                    onChange={(e) => handleCvv(e.target.value)}
                    aria-errormessage="error_card.cvv"
                  />
                </label>
              </div>

              {/* Name on card — bottom field, rounded-t-none rounded-tr-none */}
              <label className="relative flex w-full h-11">
                <span className="relative z-[6] flex cursor-text items-center empty:hidden" />
                <input
                  spellCheck={false}
                  name="card.name"
                  className="rz-card-input rounded-t-none rounded-tr-none"
                  required
                  type="text"
                  aria-label="Enter name on card"
                  placeholder="Enter name on card"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-errormessage="error_card.name"
                />
              </label>
            </div>

            {/* RBI save checkbox */}
            <div>
              <label
                className="flex cursor-pointer items-center gap-2"
                data-testid="save-card-checkbox-label"
              >
                <input
                  type="checkbox"
                  data-testid="save-card-checkbox"
                  name="save"
                  className="h-4 w-5"
                  style={{ accentColor: 'var(--rz-primary-950)' }}
                  checked={saveRbi}
                  onChange={(e) => setSaveRbi(e.target.checked)}
                />
                <span
                  style={{
                    color: 'var(--rz-on-surface)',
                    opacity: 0.7,
                    fontSize: '14px',
                  }}
                >
                  Save this card as per RBI guidelines
                </span>
              </label>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Inline SVG icons
   ============================================================ */

function AccountIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path
        d="M4 20 c0-4 4-6 8-6 s8 2 8 6"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
