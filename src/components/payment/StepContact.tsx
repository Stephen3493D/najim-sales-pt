'use client';

interface StepContactProps {
  email: string;
  onEmailChange: (v: string) => void;
  phone: string;
  onPhoneChange: (v: string) => void;
}

/**
 * EXACT Razorpay "Contact details" page — copied 1:1 from Razorpay's
 * production checkout DOM (razorpay-clean.txt analysis).
 *
 * Structure (top to bottom):
 * 1. "Contact details" title (h3, font-heading text-2xl font-semibold text-on-surface)
 *    + account-menu-btn (h-8 w-8 rounded-xl bg-on-surface/10)
 * 2. "Enter mobile number to continue" subtitle (p, mt-1 text-base text-on-surface/70)
 * 3. Phone input (mt-6):
 *    - Country code selector button (ml-4, India flag SVG + "+91" + chevron)
 *    - Phone input (h-11, rounded-lg, border-surface-900/10, pl-[5.5rem]=88px)
 * 4. "Send me offers and order updates" checkbox (mt-6)
 * 5. Order summary card (rounded-xl bg-primary-25 wrapper)
 * 6. Coupons card (rounded-xl bg-mint)
 * 7. "Secured by Razorpay · Account & Terms" strip
 * 8. Legal footer
 *
 * Form wrapper: "flex w-full grow flex-col overflow-hidden p-6 pb-0"
 */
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
    <form
      className="flex w-full grow flex-col overflow-hidden p-6 pb-0"
      name="contactForm"
      noValidate
      onSubmit={(e) => e.preventDefault()}
    >
      <div className="relative flex flex-col grow">
        <div>
          {/* Title + account menu button */}
          <div className="flex gap-4">
            <h3
              className="relative z-[1] font-heading text-2xl font-semibold text-on-surface"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '24px',
                fontWeight: 600,
                color: 'var(--rz-on-surface)',
              }}
            >
              Contact details
            </h3>
            <button
              type="button"
              data-testid="account-menu-btn"
              className="flex h-8 w-8 cursor-pointer appearance-none items-center justify-center rounded-xl p-2 ml-auto"
              style={{ backgroundColor: 'rgba(11, 20, 55, 0.1)' }}
              aria-label="Account options"
            >
              <span
                className="inline-flex h-4 items-center text-on-surface/60"
                style={{ color: 'var(--rz-on-surface)', opacity: 0.6 }}
              >
                <AccountIcon />
              </span>
            </button>
          </div>

          {/* Subtitle */}
          <p
            className="mt-1 text-base text-on-surface/70"
            style={{
              marginTop: '4px',
              fontSize: '16px',
              color: 'var(--rz-on-surface)',
              opacity: 0.7,
            }}
          >
            Enter mobile number to continue
          </p>

          {/* Phone input with country code selector */}
          <div className="mt-6 flex flex-col" data-testid="contact-container">
            <label
              className="relative flex w-full h-11"
              style={{ height: '44px' }}
            >
              {/* Country code selector — absolute positioned */}
              <span className="relative z-[6] flex cursor-text items-center empty:hidden">
                <button
                  type="button"
                  data-test-id="country-code-selector"
                  className="ml-4 flex items-center gap-0.5 text-lg cursor-pointer"
                  style={{
                    marginLeft: '16px',
                    fontSize: '18px',
                    color: 'var(--rz-on-surface)',
                  }}
                >
                  {/* India flag (using Razorpay's flag CDN URL for accuracy) */}
                  <img
                    src="https://unpkg.com/@razorpay/i18nify-js/lib/assets/flags/in.svg"
                    alt="IN"
                    className="object-contain h-4 w-4"
                    style={{ height: '16px', width: '16px' }}
                    loading="lazy"
                  />
                  +91
                  <span className="inline-flex h-4 items-center w-4 ml-1">
                    <ChevronDownIcon />
                  </span>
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
                className="rz-phone-input"
                autoComplete="tel-national"
                maxLength={10}
                inputMode="numeric"
                aria-errormessage="error_contact"
              />
            </label>

            {/* Only show "Valid mobile number" for 10-digit numbers starting with 6/7/8/9 */}
            {isIndianValid && (
              <p
                className="mt-2 flex items-center gap-1"
                style={{
                  marginTop: '8px',
                  fontSize: '12px',
                  color: '#10B981',
                }}
              >
                <ShieldCheckIcon />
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
                className="h-4 w-5"
                style={{ accentColor: 'var(--rz-primary-950)' }}
                defaultChecked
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
        </div>
      </div>

      {/* Order summary card */}
      <OrderSummaryCard />

      {/* Coupons card */}
      <CouponsCard />

      {/* Secured by Razorpay strip */}
      <div
        className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 pt-2"
        style={{ color: '#768EA7' }}
      >
        <div className="flex items-center">
          <div
            className="flex flex-wrap items-center justify-center pt-2"
            style={{ paddingTop: '0px' }}
          >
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
          marginTop: '8px',
          marginBottom: '8px',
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
    </form>
  );
}

/* ============================================================
   Sub-components
   ============================================================ */

function OrderSummaryCard() {
  return (
    <div className="mt-6">
      <div
        className="relative rounded-xl overflow-hidden"
        style={{ backgroundColor: 'var(--rz-primary-25)' }}
      >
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
                <ChevronDownIcon />
              </span>
            </span>

            {/* Product row */}
            <div className="mt-2 flex items-center gap-2">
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
                    className="font-heading font-semibold"
                    style={{
                      fontFamily: 'var(--font-display)',
                      color: 'var(--rz-primary-950)',
                      fontSize: '24px',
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
            style={{ height: '1px', backgroundColor: 'rgba(11, 20, 55, 0.05)' }}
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
              Add <PlusCircleIcon />
            </button>
          </div>

          {/* Divider */}
          <div
            className="w-full"
            style={{ height: '1px', backgroundColor: 'rgba(11, 20, 55, 0.05)' }}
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
              Add <PlusCircleIcon />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CouponsCard() {
  return (
    <div className="mt-6">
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
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   Inline SVG icons (small, neutral)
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

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 9 L12 15 L18 9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 6 L15 12 L9 18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShieldCheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 2 L20 5 V11 C20 16 16 21 12 22 C8 21 4 16 4 11 V5 Z"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M9 12 L11 14 L15 10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function PlusCircleIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{ marginLeft: '4px' }} aria-hidden>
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
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M2 4.5 a1 1 0 0 1 1-1 h10 a1 1 0 0 1 1 1 v2 a1.5 1.5 0 0 0 0 3 v2 a1 1 0 0 1 -1 1 h-10 a1 1 0 0 1 -1 -1 v-2 a1.5 1.5 0 0 0 0 -3 z"
        stroke="#059669"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M7 5.5 V10.5"
        stroke="#059669"
        strokeWidth="1.5"
        strokeDasharray="1.5 1.5"
      />
    </svg>
  );
}
