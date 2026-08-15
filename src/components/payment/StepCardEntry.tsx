'use client';

import { useState, useMemo, useEffect } from 'react';

interface StepCardEntryProps {
  amount: number;
  /** Called whenever form validity changes — parent uses this to enable/disable the Continue button */
  onValidityChange?: (isValid: boolean) => void;
  /** Called with card data when the user clicks Continue */
  onCardData?: (data: { cardNumber: string; expiry: string; cvv: string; name: string }) => void;
}

/**
 * Card brand detection based on first digit:
 * - 4 → Visa
 * - 5 → Mastercard
 * - 6 → RuPay
 * - 3 → Amex
 * Returns null if no match yet (too few digits)
 */
function detectBrand(cardNumber: string): 'visa' | 'mastercard' | 'rupay' | 'amex' | null {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length === 0) return null;
  const first = digits[0];
  if (first === '4') return 'visa';
  if (first === '5') return 'mastercard';
  if (first === '6') return 'rupay';
  if (first === '3') return 'amex';
  return null;
}

/**
 * Luhn algorithm — validates card number checksum.
 * Returns true if the card number passes the Luhn check.
 */
function luhnValid(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let isEven = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);
    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    isEven = !isEven;
  }
  return sum % 10 === 0;
}

/**
 * Expiry validation — MM must be 01-12, YY must be >= current year.
 * If YY == current year, MM must be >= current month.
 */
function expiryValid(expiry: string): boolean {
  const digits = expiry.replace(/\D/g, '');
  if (digits.length !== 4) return false;
  const mm = parseInt(digits.slice(0, 2), 10);
  const yy = parseInt(digits.slice(2, 4), 10);
  if (mm < 1 || mm > 12) return false;
  const now = new Date();
  const currentYY = now.getFullYear() % 100;
  const currentMM = now.getMonth() + 1; // 0-indexed
  if (yy < currentYY) return false;
  if (yy === currentYY && mm < currentMM) return false;
  return true;
}

export default function StepCardEntry({ amount: _amount, onValidityChange, onCardData }: StepCardEntryProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');
  const [saveRbi, setSaveRbi] = useState(false);
  // Track if user has interacted with each field (for showing error state only after blur)
  const [cardTouched, setCardTouched] = useState(false);
  const [expiryTouched, setExpiryTouched] = useState(false);

  // Strip spaces for validation
  const cardDigits = cardNumber.replace(/\D/g, '');
  const brand = detectBrand(cardNumber);
  // Only show brand logo when the full card number is entered (13-19 digits, depending on brand)
  const showBrandLogo = cardDigits.length >= 13 && brand !== null;

  // Validation
  const isCardValid = cardDigits.length >= 13 && cardDigits.length <= 19 && luhnValid(cardNumber);
  const isExpiryValid = expiryValid(expiry);
  const isCvvValid = cvv.length === 3;
  const isNameValid = name.trim().length >= 2;

  const isFormValid = isCardValid && isExpiryValid && isCvvValid && isNameValid;

  // Notify parent whenever form validity changes
  useEffect(() => {
    onValidityChange?.(isFormValid);
    if (isFormValid && onCardData) {
      onCardData({ cardNumber, expiry, cvv, name: name.trim() });
    }
  }, [isFormValid, onValidityChange, onCardData, cardNumber, expiry, cvv, name]);

  // Show error only after user has typed and left the field
  const showCardError = cardTouched && cardDigits.length > 0 && !isCardValid;
  const showExpiryError = expiryTouched && expiry.replace(/\D/g, '').length === 4 && !isExpiryValid;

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
                    onBlur={() => setCardTouched(true)}
                    className="rz-card-input rounded-b-none"
                    style={showCardError ? {
                      color: '#DC2626',
                      borderColor: '#DC2626',
                    } : undefined}
                    aria-errormessage="error_card.number"
                  />
                  {/* Card brand logo — positioned at the end of the card number field */}
                  {showBrandLogo && (
                    <div
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        zIndex: 10,
                        pointerEvents: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        height: '16px',
                      }}
                    >
                      <CardBrandLogo brand={brand} />
                    </div>
                  )}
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
                    onBlur={() => setExpiryTouched(true)}
                    style={showExpiryError ? {
                      color: '#DC2626',
                      borderColor: '#DC2626',
                    } : undefined}
                    aria-errormessage="error_card.expiry"
                  />
                </label>

                {/* CVV — rounded-b-none rounded-l-none rounded-t-none */}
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
   Card brand logos — using Razorpay CDN SVGs (same as payment modes page)
   All rendered at consistent size (24px wide, auto height)
   ============================================================ */

function CardBrandLogo({ brand }: { brand: 'visa' | 'mastercard' | 'rupay' | 'amex' }) {
  const logos: Record<string, string> = {
    visa: 'https://cdn.razorpay.com/card-networks/visa.svg',
    mastercard: 'https://cdn.razorpay.com/card-networks/mastercard.svg',
    rupay: 'https://cdn.razorpay.com/card-networks/rupay.svg',
    amex: 'https://cdn.razorpay.com/card-networks/amex.svg',
  };

  return (
    <img
      src={logos[brand]}
      alt={brand}
      style={{
        height: '16px',
        width: 'auto',
        maxWidth: '28px',
        objectFit: 'contain',
      }}
      loading="lazy"
    />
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
