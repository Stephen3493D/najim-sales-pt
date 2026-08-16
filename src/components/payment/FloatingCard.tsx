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
 * FloatingCard — Razorpay-style blue credit card visual.
 *
 * Based on reference screenshot analysis:
 * - Card is FLUSH with modal top (no white padding around it)
 * - Gradient: 135deg from #0a2540 (deep navy) to #1e88e5 (bright blue)
 * - Border radius: matches modal top corners (16px top, 0px bottom)
 * - Front face layout:
 *   - Chip: bottom-left (20px from edges)
 *   - Brand logo: top-right (16px from edges)
 *   - Card number: bottom-left, below chip (white, monospace, 14px)
 *   - Contactless icon: bottom-right (aligned with card number)
 *
 * Back face (when flipped):
 * - Solid dark gradient
 * - Brand logo centered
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
  // Mastercard and Amex are multi-color — don't apply filter.
  const isSingleColor = brand === 'visa' || brand === 'rupay';

  return (
    <div className="rzp-card-3d-container">
      <div className={`rzp-card-3d-inner ${flipped ? 'rzp-card-3d-inner--flipped' : ''}`}>
        {/* ===== FRONT FACE ===== */}
        <div
          className="rzp-card-face"
          style={{
            background: 'linear-gradient(135deg, #0a2540 0%, #0d4fd8 60%, #1e88e5 100%)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            borderRadius: '16px 16px 0 0',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {/* ===== Top-right: Brand logo ===== */}
          <div
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              zIndex: 2,
            }}
          >
            <img
              src={brandLogos[brand]}
              alt={brand}
              style={{
                height: '22px',
                width: 'auto',
                maxWidth: '60px',
                objectFit: 'contain',
                filter: isSingleColor ? 'brightness(0) invert(1)' : 'none',
                display: 'block',
              }}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>

          {/* ===== Bottom-left: Chip + Card number ===== */}
          <div
            style={{
              position: 'absolute',
              bottom: '20px',
              left: '20px',
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            {/* EMV Chip — gold metallic */}
            <div
              style={{
                width: '36px',
                height: '26px',
                borderRadius: '5px',
                background:
                  'linear-gradient(135deg, #d4af37 0%, #f5e6a8 25%, #c9a227 50%, #f5e6a8 75%, #d4af37 100%)',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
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

            {/* Card number — white, monospace */}
            <span
              style={{
                color: '#FFFFFF',
                fontFamily: '"SF Mono", "Roboto Mono", "Courier New", monospace',
                fontSize: '14px',
                fontWeight: 500,
                letterSpacing: '1px',
                fontVariantNumeric: 'tabular-nums',
                textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                whiteSpace: 'nowrap',
              }}
            >
              {displayNumber}
            </span>
          </div>

          {/* ===== Bottom-right: Contactless icon (aligned with card number) ===== */}
          <div
            style={{
              position: 'absolute',
              bottom: '20px',
              right: '16px',
              zIndex: 2,
            }}
          >
            <ContactlessIcon size={20} />
          </div>
        </div>

        {/* ===== BACK FACE (shown when flipped) ===== */}
        <div
          className="rzp-card-face rzp-card-face--back"
          style={{
            background: 'linear-gradient(135deg, #0a2540 0%, #0d4fd8 60%, #1e88e5 100%)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            borderRadius: '16px 16px 0 0',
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
