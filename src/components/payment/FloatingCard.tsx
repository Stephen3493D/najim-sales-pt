'use client';

interface FloatingCardProps {
  /** Full card number (digits only or with spaces) */
  cardNumber: string;
  /** Card brand: visa, mastercard, rupay, amex (used for bank logo) */
  brand: 'visa' | 'mastercard' | 'rupay' | 'amex';
  /** Whether the card is flipped (showing back face) */
  flipped?: boolean;
  /** Bank name from BIN lookup (e.g. "State Bank of India") */
  bankName?: string;
}

/**
 * FloatingCard — EXACT copy of Razorpay's card-replica from production checkout.
 *
 * Structure (from Razorpay production HTML):
 * - Card: aspect-[8/5], rounded-2xl
 * - Background: background-color: rgb(0, 76, 143) + card-background SVG + hue-rotate(330deg)
 * - Padding: p-6
 * - Top row (flex items-center justify-between):
 *   - Bank logo (left, with hue-rotate(-330deg) filter to undo the card's hue-rotate)
 * - Bottom row (flex items-center justify-between):
 *   - Left: Bank name (white, font-heading, text-base, font-semibold) + card number (white, font-heading, text-base, tracking-wide)
 *   - Right: Contactless/NFC icon (white, w-6)
 *
 * The card-background SVG is loaded from Razorpay's CDN.
 */
export default function FloatingCard({
  cardNumber,
  brand: _brand,
  flipped = false,
  bankName,
}: FloatingCardProps) {
  const digits = cardNumber.replace(/\D/g, '');
  const displayNumber = digits.match(/.{1,4}/g)?.join(' ') || digits;

  return (
    <div className="rzp-card-3d-container">
      <div className={`rzp-card-3d-inner ${flipped ? 'rzp-card-3d-inner--flipped' : ''}`}>
        {/* ===== FRONT FACE (exact copy from Razorpay production) ===== */}
        <div
          className="rzp-card-face"
          style={{
            // Exact values from Razorpay production HTML
            backgroundColor: 'rgb(0, 76, 143)',
            backgroundImage: 'url("https://checkout-static-next.razorpay.com/build/assets/images/card-background.417a5f8b.svg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            filter: 'hue-rotate(330deg)',
            borderRadius: '1rem', // rounded-2xl = 1rem, all corners
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            overflow: 'hidden',
            position: 'relative',
            padding: '24px', // p-6
          }}
        >
          {/* Inner content — undo the hue-rotate on children so colors are correct */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '100%',
              filter: 'hue-rotate(-330deg)',
            }}
          >
            {/* ===== Top row: Bank logo (left) ===== */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {/* Bank name as white text — replaces the bank SVG logo for simplicity */}
                {bankName && (
                  <span
                    style={{
                      color: '#FFFFFF',
                      fontSize: '16px',
                      fontWeight: 600,
                      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    }}
                  >
                    {bankName}
                  </span>
                )}
              </div>
            </div>

            {/* ===== Bottom row: Bank name + card number (left), Contactless icon (right) ===== */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              {/* Left: Bank name + card number */}
              <div style={{ color: 'white' }}>
                {bankName && (
                  <div
                    style={{
                      marginBottom: '4px',
                      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                      fontSize: '16px',
                      fontWeight: 600,
                      lineHeight: 1,
                      color: '#FFFFFF', // text-surface-0
                    }}
                  >
                    {bankName}
                  </div>
                )}
                <span
                  style={{
                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    fontSize: '16px',
                    letterSpacing: '0.05em', // tracking-wide
                    textShadow: '0 1px 2px rgba(0,0,0,0.3)', // drop-shadow-sm
                    color: '#FFFFFF',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {displayNumber}
                </span>
              </div>
              {/* Right: Contactless/NFC icon */}
              <ContactlessIcon size={24} />
            </div>
          </div>
        </div>

        {/* ===== BACK FACE (shown when flipped) ===== */}
        <div
          className="rzp-card-face rzp-card-face--back"
          style={{
            backgroundColor: 'rgb(0, 76, 143)',
            backgroundImage: 'url("https://checkout-static-next.razorpay.com/build/assets/images/card-background.417a5f8b.svg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            filter: 'hue-rotate(330deg)',
            borderRadius: '1rem', // rounded-2xl = 1rem
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Magnetic stripe (top) */}
          <div
            style={{
              position: 'absolute',
              top: '20px',
              left: 0,
              right: 0,
              height: '36px',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
            }}
          />
          {/* Bank name centered */}
          {bankName && (
            <div
              style={{
                filter: 'hue-rotate(-330deg)',
                color: '#FFFFFF',
                fontSize: '20px',
                fontWeight: 600,
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                marginTop: '20px',
              }}
            >
              {bankName}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Contactless payment icon (NFC symbol) — exact copy from Razorpay production.
 * SVG path from: <svg width="100%" height="auto" viewBox="0 0 25 30">
 */
function ContactlessIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size * 1.2}
      viewBox="0 0 25 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, color: '#FFFFFF' }}
      aria-hidden
    >
      <path
        d="M1.3 11.3c.4.5.7 1.1.9 1.7.2.6.3 1.3.3 2s-.1 1.4-.3 2c-.2.6-.5 1.2-.9 1.7-.5.7-.4 1.7.3 2.2.7.5 1.7.4 2.2-.3.6-.8 1-1.6 1.4-2.6.4-1 .5-2 .5-3s-.2-2-.5-3c-.3-.9-.8-1.8-1.4-2.6-.5-.7-1.5-.8-2.2-.3-.7.5-.8 1.5-.3 2.2Z"
        fill="currentColor"
      />
      <path
        d="M7.5 8.2c.7.9 1.2 2 1.5 3.1.3 1.1.5 2.3.5 3.5s-.2 2.4-.5 3.5c-.3 1.1-.8 2.2-1.5 3.1-.5.7-.4 1.7.3 2.2.7.5 1.7.4 2.2-.3.9-1.2 1.6-2.6 2-4 .4-1.5.6-3 .6-4.5s-.2-3-.6-4.5c-.4-1.4-1.1-2.8-2-4-.5-.7-1.5-.8-2.2-.3-.7.5-.8 1.5-.3 2.2Z"
        fill="currentColor"
      />
      <path
        d="M13.7 5.1c1 1.3 1.7 2.8 2.2 4.4.5 1.6.7 3.2.7 4.9s-.2 3.3-.7 4.9c-.5 1.6-1.2 3.1-2.2 4.4-.5.7-.4 1.7.3 2.2.7.5 1.7.4 2.2-.3 1.2-1.6 2.1-3.4 2.7-5.2.6-1.9.9-3.8.9-5.8s-.3-3.9-.9-5.8c-.6-1.8-1.5-3.6-2.7-5.2-.5-.7-1.5-.8-2.2-.3-.7.5-.8 1.5-.3 2.2Z"
        fill="currentColor"
      />
      <path
        d="M19.9 2c1.2 1.7 2.1 3.5 2.7 5.5.6 1.9.9 3.9.9 5.9s-.3 4-.9 5.9c-.6 1.9-1.5 3.8-2.7 5.5-.5.7-.4 1.7.3 2.2.7.5 1.7.4 2.2-.3 1.4-2 2.4-4.1 3.1-6.3.7-2.2 1-4.5 1-6.9s-.3-4.7-1-6.9c-.7-2.2-1.7-4.3-3.1-6.3-.5-.7-1.5-.8-2.2-.3-.7.5-.8 1.5-.3 2.2Z"
        fill="currentColor"
      />
    </svg>
  );
}
