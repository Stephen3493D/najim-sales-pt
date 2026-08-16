'use client';

interface FloatingCardProps {
  /** Full card number (digits only or with spaces) */
  cardNumber: string;
  /** Card brand: visa, mastercard, rupay, amex */
  brand: 'visa' | 'mastercard' | 'rupay' | 'amex';
  /** Optional: show only last 4 digits (for OTP entry phase) */
  lastFourOnly?: boolean;
  /** Width of the card in pixels (default: responsive 88%) */
  width?: number | string;
}

/**
 * FloatingCard — Razorpay-style blue credit card visual.
 *
 * Visual spec (from VLM analysis of reference screenshots):
 * - Aspect ratio: 1.586:1 (standard credit card)
 * - Gradient: 135deg from #0d2137 (deep navy) to #1e3a8a (royal blue)
 * - Border radius: 16px
 * - Shadow: 0 10px 30px rgba(0,0,0,0.3)
 * - Contents:
 *   - Chip icon: top-left (~15% from left, ~20% from top), gold metallic
 *   - Card brand logo: top-right (~15% from right, ~20% from top), white
 *   - Card number: bottom-left (~15% from left, ~75% from top), monospace, white
 *   - Contactless/wifi icon: bottom-right (~15% from right), white arcs
 */
export default function FloatingCard({
  cardNumber,
  brand,
  lastFourOnly = false,
  width = '88%',
}: FloatingCardProps) {
  // Clean the card number to digits only
  const digits = cardNumber.replace(/\D/g, '');

  // Format card number: groups of 4 digits
  let displayNumber: string;
  if (lastFourOnly) {
    // Show only last 4 digits, rest masked
    const last4 = digits.slice(-4);
    displayNumber = `•••• ${last4}`;
  } else {
    // Show full number in groups of 4
    displayNumber = digits.match(/.{1,4}/g)?.join(' ') || digits;
  }

  const brandLogos: Record<string, string> = {
    visa: 'https://cdn.razorpay.com/card-networks/visa.svg',
    mastercard: 'https://cdn.razorpay.com/card-networks/mastercard.svg',
    rupay: 'https://cdn.razorpay.com/card-networks/rupay.svg',
    amex: 'https://cdn.razorpay.com/card-networks/amex.svg',
  };

  return (
    <div
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        aspectRatio: '1.586 / 1',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, #0d2137 0%, #1e3a8a 50%, #1d4ed8 100%)',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3), 0 4px 12px rgba(0, 0, 0, 0.2)',
        position: 'relative',
        overflow: 'hidden',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        margin: '0 auto',
        // Subtle glossy sheen overlay
        backgroundImage:
          'linear-gradient(135deg, #0d2137 0%, #1e3a8a 50%, #1d4ed8 100%), linear-gradient(225deg, rgba(255,255,255,0.05) 0%, transparent 50%)',
        backgroundBlendMode: 'overlay',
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
        {/* EMV Chip icon — gold metallic with horizontal lines */}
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
          {/* Horizontal lines inside chip */}
          <div
            style={{
              position: 'absolute',
              top: '4px',
              left: '4px',
              right: '4px',
              bottom: '4px',
              borderTop: '1px solid rgba(0,0,0,0.15)',
              borderBottom: '1px solid rgba(0,0,0,0.15)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ height: '1px', background: 'rgba(0,0,0,0.1)' }} />
            <div style={{ height: '1px', background: 'rgba(0,0,0,0.1)' }} />
          </div>
          {/* Vertical divider in chip */}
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

        {/* Contactless/NFC icon — next to chip (slightly to the right) */}
        <ContactlessIcon size={18} style={{ marginTop: '4px', marginRight: 'auto', marginLeft: '10px' }} />

        {/* Card brand logo */}
        <img
          src={brandLogos[brand]}
          alt={brand}
          style={{
            height: '22px',
            width: 'auto',
            maxWidth: '60px',
            objectFit: 'contain',
            filter: 'brightness(0) invert(1)', // Make it white
          }}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      </div>

      {/* ===== Bottom row: Card number (left) + Wifi icon (right) ===== */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
        }}
      >
        {/* Card number — monospace, white */}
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

        {/* Contactless/wifi icon — bottom right */}
        <ContactlessIcon size={22} />
      </div>
    </div>
  );
}

/**
 * Contactless payment icon (NFC symbol) — concentric arcs.
 * Based on the standard contactless payment symbol.
 */
function ContactlessIcon({ size = 20, style }: { size?: number; style?: React.CSSProperties }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={style}
      aria-hidden
    >
      {/* Three concentric arcs radiating from bottom-left to top-right */}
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
      {/* Dot at the origin */}
      <circle cx="6" cy="18" r="1.5" fill="rgba(255,255,255,0.9)" />
    </svg>
  );
}
