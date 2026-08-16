'use client';

interface FloatingCardProps {
  /** Full card number (digits only or with spaces) */
  cardNumber: string;
  /** Card brand: visa, mastercard, rupay, amex */
  brand: 'visa' | 'mastercard' | 'rupay' | 'amex';
  /** Whether the card is flipped (showing back face) */
  flipped?: boolean;
}

/**
 * FloatingCard — Razorpay-style blue credit card visual with 3D flip support.
 *
 * Visual spec (from reference screenshots):
 * - Aspect ratio: 1.586:1 (standard credit card)
 * - Gradient: 135deg from #0d2137 (deep navy) to #1d4ed8 (royal blue)
 * - Border radius: 16px
 * - Shadow: 0 10px 30px rgba(0,0,0,0.3)
 *
 * Front face:
 * - Chip icon: top-left, gold metallic
 * - Card brand logo: top-right, white
 * - Card number: bottom-left, monospace, white
 * - Contactless icon: bottom-right ONLY (NOT top-left)
 *
 * Back face (when flipped):
 * - Solid dark gradient background
 * - Brand logo centered (white)
 */
export default function FloatingCard({
  cardNumber,
  brand,
  flipped = false,
}: FloatingCardProps) {
  const digits = cardNumber.replace(/\D/g, '');
  const displayNumber = digits.match(/.{1,4}/g)?.join(' ') || digits;

  const brandLogos: Record<string, string> = {
    visa: 'https://cdn.razorpay.com/card-networks/visa.svg',
    mastercard: 'https://cdn.razorpay.com/card-networks/mastercard.svg',
    rupay: 'https://cdn.razorpay.com/card-networks/rupay.svg',
    amex: 'https://cdn.razorpay.com/card-networks/amex.svg',
  };

  // Visa and RuPay are single-color logos — safe to make white via filter.
  // Mastercard and Amex are multi-color — don't apply filter (would destroy colors).
  const isSingleColor = brand === 'visa' || brand === 'rupay';

  return (
    <div className="rzp-card-3d-container">
      <div className={`rzp-card-3d-inner ${flipped ? 'rzp-card-3d-inner--flipped' : ''}`}>
        {/* ===== FRONT FACE ===== */}
        <div
          className="rzp-card-face"
          style={{
            background: 'linear-gradient(135deg, #0d2137 0%, #1e3a8a 50%, #1d4ed8 100%)',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3), 0 4px 12px rgba(0, 0, 0, 0.2)',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* ===== Top row: Chip (left) + Brand logo (right) ===== */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
            }}
          >
            {/* EMV Chip — gold metallic */}
            <div
              style={{
                width: '38px',
                height: '28px',
                borderRadius: '5px',
                background:
                  'linear-gradient(135deg, #d4af37 0%, #f5e6a8 25%, #c9a227 50%, #f5e6a8 75%, #d4af37 100%)',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '4px',
                  left: '4px',
                  right: '4px',
                  bottom: '4px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ height: '1.5px', background: 'rgba(0,0,0,0.15)' }} />
                <div style={{ height: '1.5px', background: 'rgba(0,0,0,0.15)' }} />
              </div>
              <div
                style={{
                  position: 'absolute',
                  top: '4px',
                  bottom: '4px',
                  left: '50%',
                  width: '1px',
                  background: 'rgba(0,0,0,0.15)',
                }}
              />
            </div>

            {/* Brand logo */}
            <img
              src={brandLogos[brand]}
              alt={brand}
              style={{
                height: '22px',
                width: 'auto',
                maxWidth: '60px',
                objectFit: 'contain',
                filter: isSingleColor ? 'brightness(0) invert(1)' : 'none',
              }}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>

          {/* ===== Bottom row: Card number (left) + Contactless icon (right) ===== */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
            }}
          >
            <span
              style={{
                color: '#FFFFFF',
                fontFamily: '"SF Mono", "Roboto Mono", "Courier New", monospace',
                fontSize: '17px',
                fontWeight: 500,
                letterSpacing: '1.5px',
                fontVariantNumeric: 'tabular-nums',
                textShadow: '0 1px 2px rgba(0,0,0,0.3)',
              }}
            >
              {displayNumber}
            </span>

            {/* Contactless icon — BOTTOM RIGHT ONLY */}
            <ContactlessIcon size={22} />
          </div>
        </div>

        {/* ===== BACK FACE (shown when flipped) ===== */}
        <div
          className="rzp-card-face rzp-card-face--back"
          style={{
            background: 'linear-gradient(135deg, #0d2137 0%, #1e3a8a 50%, #1d4ed8 100%)',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3), 0 4px 12px rgba(0, 0, 0, 0.2)',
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
          {/* Brand logo centered */}
          <img
            src={brandLogos[brand]}
            alt={brand}
            style={{
              height: '32px',
              width: 'auto',
              maxWidth: '80px',
              objectFit: 'contain',
              filter: isSingleColor ? 'brightness(0) invert(1)' : 'none',
              marginTop: '20px',
            }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Contactless payment icon (NFC symbol) — concentric arcs.
 */
function ContactlessIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        d="M8 8 a8 8 0 0 1 8 8"
        stroke="rgba(255,255,255,0.9)"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M6 6 a11 11 0 0 1 12 12"
        stroke="rgba(255,255,255,0.7)"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M4 4 a14 14 0 0 1 16 16"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="6" cy="18" r="1.5" fill="rgba(255,255,255,0.9)" />
    </svg>
  );
}
