'use client';

import { useState } from 'react';

interface StepPaymentMethodProps {
  selected: string | null;
  onSelect: (method: string) => void;
}

/**
 * Razorpay payment modes page — matches reference image pixel-perfect.
 *
 * Layout (top to bottom):
 * 1. PAGE TITLE ROW — "Payment Options" (22px bold) + profile icon (40px circle, gray bg)
 * 2. "Available Offers" label + horizontal scroller with offer chips
 * 3. "All Payment Options" label
 * 4. WHITE CARD (rounded-16px, shadow) containing 7 payment method rows:
 *    - UPI (expanded by default) — icon + title + stacked app logos + "2 Offers" badge + chevron up
 *      Expanded: QR block (120x120) with "Show QR" button + "Scan the QR using any UPI App" + UPI app icons row
 *    - Cards — VISA/MC/RuPay/Amex logos
 *    - EMI — bank logos + cashback offer badge
 *    - Cash on Delivery — "Pay ₹8,699 now, rest on delivery" green badge
 *    - Netbanking — bank logos
 *    - Wallet — wallet logos
 *    - Pay Later — amazonpay logo
 *
 * Sticky bottom bar (separate, handled by PaymentFlow): price + View Details + Continue
 */
export default function StepPaymentMethod({ selected, onSelect }: StepPaymentMethodProps) {
  const [expanded, setExpanded] = useState<string>('upi');
  const [showQr, setShowQr] = useState(false);

  const toggle = (method: string) => setExpanded(expanded === method ? '' : method);

  return (
    <div style={{ padding: '24px 16px 24px', backgroundColor: '#F5F6FA' }}>
      {/* === PAGE TITLE ROW === */}
      <div className="flex items-center justify-between" style={{ marginBottom: '20px' }}>
        <h3
          style={{
            fontSize: '22px',
            fontWeight: 700,
            color: '#111827',
            fontFamily: 'var(--font-display)',
            lineHeight: '1.2',
          }}
        >
          Payment Options
        </h3>
        <button
          className="flex items-center justify-center"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: '#F0F1F5',
            color: '#6B7280',
            border: 'none',
            cursor: 'pointer',
          }}
          aria-label="Account options"
        >
          <UserIcon />
        </button>
      </div>

      {/* === AVAILABLE OFFERS SECTION === */}
      <div style={{ marginBottom: '28px' }}>
        <div
          style={{
            fontSize: '16px',
            fontWeight: 500,
            color: '#374151',
            marginBottom: '12px',
          }}
        >
          Available Offers
        </div>

        {/* Horizontal scroller */}
        <div
          className="flex items-center gap-3 overflow-x-auto"
          style={{
            paddingBottom: '8px',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          {/* Offer card 1 — Cashback */}
          <button
            type="button"
            className="flex items-center gap-2 flex-shrink-0"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '12px',
              padding: '10px 14px',
              minWidth: '260px',
              cursor: 'pointer',
            }}
          >
            <div
              className="flex items-center justify-center flex-shrink-0"
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '4px',
                backgroundColor: '#FEE2E2',
              }}
            >
              <RedBankIcon />
            </div>
            <span
              className="truncate"
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: '#1F2937',
              }}
            >
              3.5% Cashback on Min Cart V…
            </span>
          </button>

          {/* Offer card 2 — View all */}
          <button
            type="button"
            className="flex items-center gap-2 flex-shrink-0"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '12px',
              padding: '10px 14px',
              cursor: 'pointer',
            }}
          >
            <div
              className="flex items-center justify-center flex-shrink-0"
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '4px',
                backgroundColor: '#FEE2E2',
                position: 'relative',
              }}
            >
              <RedBankIcon />
              <span
                className="flex items-center justify-center"
                style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  backgroundColor: '#EF4444',
                  color: '#FFFFFF',
                  fontSize: '10px',
                  fontWeight: 700,
                  borderRadius: '999px',
                  padding: '1px 4px',
                  minWidth: '16px',
                  height: '16px',
                }}
              >
                +4
              </span>
            </div>
            <span
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: '#3B82F6',
              }}
            >
              View all
            </span>
          </button>
        </div>
      </div>

      {/* === ALL PAYMENT OPTIONS HEADER === */}
      <div
        style={{
          fontSize: '17px',
          fontWeight: 600,
          color: '#111827',
          marginBottom: '12px',
        }}
      >
        All Payment Options
      </div>

      {/* === MAIN PAYMENT METHODS CARD === */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.04)',
          overflow: 'hidden',
        }}
      >
        {/* UPI (expanded by default) */}
        <PaymentMethodRow
          method="upi"
          title="UPI"
          icon={<UpiIcon />}
          isActive={selected === 'upi'}
          isExpanded={expanded === 'upi'}
          onSelect={() => { onSelect('upi'); toggle('upi'); }}
          stackedLogos={[
            'https://cdn.razorpay.com/app/googlepay.svg',
            'https://cdn.razorpay.com/app/phonepe.svg',
            'https://cdn.razorpay.com/app/popclubapp.svg',
            'https://cdn.razorpay.com/app/paytm.svg',
          ]}
          offerBadge="2 Offers"
          expandedContent={
            <QrCodeBlock
              showQr={showQr}
              onShowQr={() => setShowQr(true)}
            />
          }
        />

        {/* Cards */}
        <PaymentMethodRow
          method="card"
          title="Cards"
          icon={<CardIcon />}
          isActive={selected === 'card'}
          isExpanded={expanded === 'card'}
          onSelect={() => { onSelect('card'); toggle('card'); }}
          stackedLogos={[
            'https://cdn.razorpay.com/card-networks/visa.svg',
            'https://cdn.razorpay.com/card-networks/mastercard.svg',
            'https://cdn.razorpay.com/card-networks/rupay.svg',
            'https://cdn.razorpay.com/card-networks/amex.svg',
          ]}
          isFirst={false}
        />

        {/* EMI */}
        <PaymentMethodRow
          method="emi"
          title="EMI"
          icon={<EmiIcon />}
          isActive={selected === 'emi'}
          isExpanded={expanded === 'emi'}
          onSelect={() => { onSelect('emi'); toggle('emi'); }}
          stackedLogos={[
            'https://cdn.razorpay.com/bank/AMEX.gif',
            'https://cdn.razorpay.com/bank/AUBL.gif',
            'https://cdn.razorpay.com/bank/BARB.gif',
            'https://cdn.razorpay.com/bank/FDRL.gif',
          ]}
          offerBadge="3.5% Cashback up to Rs 3000 on Min Cart Value of Rs 5000"
          isFirst={false}
        />

        {/* Cash on Delivery */}
        <CodRow
          isActive={selected === 'cod'}
          onSelect={() => onSelect('cod')}
        />

        {/* Netbanking */}
        <PaymentMethodRow
          method="netbanking"
          title="Netbanking"
          icon={<NetbankingIcon />}
          isActive={selected === 'netbanking'}
          isExpanded={expanded === 'netbanking'}
          onSelect={() => { onSelect('netbanking'); toggle('netbanking'); }}
          stackedLogos={[
            'https://cdn.razorpay.com/bank/HDFC.gif',
            'https://cdn.razorpay.com/bank/ICIC.gif',
            'https://cdn.razorpay.com/bank/KKBK.gif',
            'https://cdn.razorpay.com/bank/UTIB.gif',
          ]}
          isFirst={false}
        />

        {/* Wallet */}
        <PaymentMethodRow
          method="wallet"
          title="Wallet"
          icon={<WalletIcon />}
          isActive={selected === 'wallet'}
          isExpanded={expanded === 'wallet'}
          onSelect={() => { onSelect('wallet'); toggle('wallet'); }}
          stackedLogos={[
            'https://cdn.razorpay.com/wallet-sq/amazonpay.png',
            'https://cdn.razorpay.com/wallet-sq/mobikwik.png',
            'https://cdn.razorpay.com/wallet-sq/airtelmoney.png',
            'https://cdn.razorpay.com/wallet-sq/olamoney.png',
          ]}
          isFirst={false}
        />

        {/* Pay Later */}
        <PaymentMethodRow
          method="paylater"
          title="Pay Later"
          icon={<PayLaterIcon />}
          isActive={selected === 'paylater'}
          isExpanded={expanded === 'paylater'}
          onSelect={() => { onSelect('paylater'); toggle('paylater'); }}
          stackedLogos={[
            'https://cdn.razorpay.com/paylater-sq/amazonpay.svg',
          ]}
          isFirst={false}
        />
      </div>
    </div>
  );
}

/* ============================================================
   Sub-components
   ============================================================ */

interface PaymentMethodRowProps {
  method: string;
  title: string;
  icon: React.ReactNode;
  isActive: boolean;
  isExpanded: boolean;
  onSelect: () => void;
  stackedLogos?: string[];
  offerBadge?: string;
  expandedContent?: React.ReactNode;
  isFirst?: boolean;
}

function PaymentMethodRow({
  method,
  title,
  icon,
  isActive,
  isExpanded,
  onSelect,
  stackedLogos = [],
  offerBadge,
  expandedContent,
  isFirst = true,
}: PaymentMethodRowProps) {
  return (
    <div>
      <button
        type="button"
        onClick={onSelect}
        className="flex items-center w-full"
        style={{
          padding: '16px',
          backgroundColor: isActive ? '#F9FAFB' : '#FFFFFF',
          borderTop: isFirst ? 'none' : '1px solid #F3F4F6',
          borderBottom: isExpanded ? 'none' : '1px solid #F3F4F6',
          borderLeft: 'none',
          borderRight: 'none',
          cursor: 'pointer',
          textAlign: 'left',
          gap: '12px',
          minHeight: '72px',
        }}
      >
        {/* Left icon */}
        <div
          className="flex items-center justify-center flex-shrink-0"
          style={{
            width: '32px',
            height: '32px',
            color: '#6366F1',
          }}
        >
          {icon}
        </div>

        {/* Title + stacked logos + offer badge */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              style={{
                fontSize: '16px',
                fontWeight: 600,
                color: '#111827',
              }}
            >
              {title}
            </span>

            {/* Stacked app/bank logos */}
            {stackedLogos.length > 0 && (
              <div className="flex items-center">
                {stackedLogos.map((src, i) => (
                  <div
                    key={src}
                    className="flex items-center justify-center"
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '4px',
                      backgroundColor: '#FFFFFF',
                      marginLeft: i === 0 ? '0' : '-6px',
                      border: '1px solid rgba(11, 20, 55, 0.05)',
                      zIndex: stackedLogos.length - i,
                      position: 'relative',
                    }}
                  >
                    <img
                      src={src}
                      alt={src.split('/').pop() || ''}
                      style={{
                        width: '12px',
                        height: '12px',
                        objectFit: 'contain',
                      }}
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Offer badge */}
          {offerBadge && (
            <div
              style={{
                display: 'inline-block',
                marginTop: '6px',
                backgroundColor: '#D1FAE5',
                color: '#065F46',
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: '12px',
                maxWidth: '100%',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {offerBadge}
            </div>
          )}
        </div>

        {/* Right chevron */}
        <div
          className="flex items-center justify-center flex-shrink-0"
          style={{
            width: '20px',
            height: '20px',
            color: isExpanded ? '#3D7EFF' : '#9CA3AF',
            transform: isExpanded ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s, color 0.2s',
          }}
        >
          <ChevronDownIcon />
        </div>
      </button>

      {/* Expanded content (UPI only) */}
      {isExpanded && expandedContent}
    </div>
  );
}

/* QR Code block — exact Razorpay structure for UPI section */
function QrCodeBlock({ showQr, onShowQr }: { showQr: boolean; onShowQr: () => void }) {
  return (
    <div
      style={{
        backgroundColor: '#F9FAFB',
        padding: '16px',
        borderBottom: '1px solid #F3F4F6',
      }}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #E5E7EB',
          padding: '16px',
        }}
      >
        <div className="flex items-center" style={{ gap: '16px' }}>
          {/* Left — QR code with Show QR button */}
          <div
            className="flex flex-col items-center flex-shrink-0"
            style={{ minWidth: '120px' }}
          >
            <div
              style={{
                position: 'relative',
                width: '120px',
                height: '120px',
                cursor: showQr ? 'default' : 'pointer',
              }}
              onClick={() => !showQr && onShowQr()}
            >
              {/* QR code box */}
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '8px',
                  border: '1px solid #E5E7EB',
                  backgroundColor: '#FFFFFF',
                  overflow: 'hidden',
                  filter: showQr ? 'none' : 'blur(1px)',
                  opacity: showQr ? 1 : 0.5,
                }}
              >
                <QrCodeSvg />
              </div>

              {/* Show QR button overlay */}
              {!showQr && (
                <button
                  type="button"
                  className="flex items-center justify-center"
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    backgroundColor: '#FFFFFF',
                    color: '#111827',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '6px 16px',
                    borderRadius: '20px',
                    border: 'none',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    cursor: 'pointer',
                  }}
                >
                  Show QR
                </button>
              )}
            </div>
          </div>

          {/* Right — instructions + UPI app icons */}
          <div className="flex-1 min-w-0">
            <div
              style={{
                fontSize: '15px',
                fontWeight: 500,
                color: '#374151',
                lineHeight: '1.4',
                marginBottom: '12px',
              }}
            >
              Scan the QR using any UPI App
            </div>

            {/* UPI app icons row */}
            <div className="flex items-center" style={{ gap: '8px', flexWrap: 'wrap' }}>
              {[
                { src: 'https://cdn.razorpay.com/app/googlepay.svg', alt: 'Google Pay' },
                { src: 'https://cdn.razorpay.com/app/phonepe.svg', alt: 'PhonePe' },
                { src: 'https://cdn.razorpay.com/app/paytm.svg', alt: 'Paytm' },
                { src: 'https://cdn.razorpay.com/app/popclubapp.svg', alt: 'POP' },
                { src: 'https://cdn.razorpay.com/app/cred_circle.png', alt: 'CRED' },
                { src: 'https://cdn.razorpay.com/app/amazonpay.svg', alt: 'Amazon Pay' },
              ].map((app) => (
                <div
                  key={app.src}
                  className="flex items-center justify-center"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E5E7EB',
                  }}
                >
                  <img
                    src={app.src}
                    alt={app.alt}
                    style={{
                      width: '20px',
                      height: '20px',
                      objectFit: 'contain',
                    }}
                    loading="lazy"
                  />
                </div>
              ))}
            </div>

            {/* 2 Offers badge */}
            <div
              style={{
                display: 'inline-block',
                marginTop: '12px',
                backgroundColor: '#D1FAE5',
                color: '#065F46',
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: '12px',
              }}
            >
              2 Offers
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Cash on Delivery — special layout with inline offer badge */
function CodRow({ isActive, onSelect }: { isActive: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex items-center w-full"
      style={{
        padding: '16px',
        backgroundColor: isActive ? '#F9FAFB' : '#FFFFFF',
        borderTop: '1px solid #F3F4F6',
        borderBottom: '1px solid #F3F4F6',
        borderLeft: 'none',
        borderRight: 'none',
        cursor: 'pointer',
        textAlign: 'left',
        gap: '12px',
        minHeight: '72px',
      }}
    >
      <div
        className="flex items-center justify-center flex-shrink-0"
        style={{ width: '32px', height: '32px', color: '#6366F1' }}
      >
        <CashIcon />
      </div>

      <div className="flex-1 min-w-0">
        <div
          style={{
            fontSize: '16px',
            fontWeight: 600,
            color: '#111827',
            marginBottom: '6px',
          }}
        >
          Cash on Delivery
        </div>
        <div
          style={{
            display: 'inline-block',
            backgroundColor: '#D1FAE5',
            color: '#065F46',
            fontSize: '11px',
            fontWeight: 600,
            padding: '2px 8px',
            borderRadius: '12px',
          }}
        >
          Pay ₹8,699 now, rest on delivery
        </div>
      </div>

      <div
        className="flex items-center justify-center flex-shrink-0"
        style={{ width: '20px', height: '20px', color: '#9CA3AF' }}
      >
        <ChevronRightIcon />
      </div>
    </button>
  );
}

/* ============================================================
   Inline SVG icons (Razorpay style)
   ============================================================ */

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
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

function RedBankIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6" width="18" height="14" rx="2" fill="#DC2626" />
      <rect x="3" y="9" width="18" height="2" fill="#991B1B" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 9 L12 15 L18 9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 6 L15 12 L9 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function UpiIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
      <path
        d="M18 4 L4 18 a4 4 0 0 0 5.66 5.66 L24 9.66"
        stroke="#3D7EFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M12 18 L15 18 L15 22" stroke="#3D7EFF" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <circle cx="24" cy="8" r="3" fill="#6366F1" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
      <rect x="3" y="8" width="26" height="18" rx="2" stroke="#6366F1" strokeWidth="2" fill="none" />
      <path d="M3 13 H29" stroke="#6366F1" strokeWidth="2" />
      <rect x="6" y="18" width="6" height="3" rx="1" fill="#6366F1" />
    </svg>
  );
}

function EmiIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
      <rect x="4" y="6" width="24" height="20" rx="2" stroke="#6366F1" strokeWidth="2" fill="none" />
      <path d="M10 14 H22 M10 19 H18" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" />
      <text x="22" y="22" fontSize="7" fontWeight="bold" fill="#6366F1">%</text>
    </svg>
  );
}

function CashIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
      <rect x="3" y="9" width="26" height="16" rx="2" stroke="#6366F1" strokeWidth="2" fill="none" />
      <circle cx="16" cy="17" r="3" stroke="#6366F1" strokeWidth="2" fill="none" />
    </svg>
  );
}

function NetbankingIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
      <path d="M4 13 L16 5 L28 13" stroke="#6366F1" strokeWidth="2" fill="none" strokeLinecap="round" />
      <rect x="7" y="13" width="18" height="14" rx="1" stroke="#6366F1" strokeWidth="2" fill="none" />
      <path d="M12 13 V27 M20 13 V27" stroke="#6366F1" strokeWidth="1.5" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
      <rect x="3" y="8" width="26" height="18" rx="2" stroke="#6366F1" strokeWidth="2" fill="none" />
      <path d="M3 13 H29" stroke="#6366F1" strokeWidth="2" />
      <circle cx="23" cy="18" r="2" fill="#6366F1" />
    </svg>
  );
}

function PayLaterIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
      <circle cx="16" cy="16" r="12" stroke="#6366F1" strokeWidth="2" fill="none" />
      <path
        d="M16 9 V16 L21 19"
        stroke="#6366F1"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/* Stylized QR code SVG */
function QrCodeSvg() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 120 120" fill="none" aria-label="UPI QR Code">
      <rect width="120" height="120" fill="white" />
      {/* Corner markers */}
      <rect x="6" y="6" width="30" height="30" fill="#000000" />
      <rect x="12" y="12" width="18" height="18" fill="white" />
      <rect x="18" y="18" width="6" height="6" fill="#000000" />
      <rect x="84" y="6" width="30" height="30" fill="#000000" />
      <rect x="90" y="12" width="18" height="18" fill="white" />
      <rect x="96" y="18" width="6" height="6" fill="#000000" />
      <rect x="6" y="84" width="30" height="30" fill="#000000" />
      <rect x="12" y="90" width="18" height="18" fill="white" />
      <rect x="18" y="96" width="6" height="6" fill="#000000" />
      {/* Data dots */}
      <g fill="#000000">
        <rect x="42" y="6" width="6" height="6" /><rect x="54" y="6" width="6" height="6" /><rect x="66" y="6" width="6" height="6" />
        <rect x="48" y="12" width="6" height="6" /><rect x="60" y="12" width="6" height="6" /><rect x="72" y="12" width="6" height="6" />
        <rect x="42" y="18" width="6" height="6" /><rect x="54" y="18" width="6" height="6" /><rect x="66" y="18" width="6" height="6" />
        <rect x="6" y="42" width="6" height="6" /><rect x="18" y="42" width="6" height="6" /><rect x="30" y="42" width="6" height="6" />
        <rect x="42" y="42" width="6" height="6" /><rect x="54" y="42" width="6" height="6" /><rect x="66" y="42" width="6" height="6" />
        <rect x="78" y="42" width="6" height="6" /><rect x="90" y="42" width="6" height="6" /><rect x="102" y="42" width="6" height="6" />
        <rect x="12" y="48" width="6" height="6" /><rect x="24" y="48" width="6" height="6" /><rect x="48" y="48" width="6" height="6" />
        <rect x="60" y="48" width="6" height="6" /><rect x="72" y="48" width="6" height="6" /><rect x="84" y="48" width="6" height="6" />
        <rect x="96" y="48" width="6" height="6" /><rect x="108" y="48" width="6" height="6" />
        <rect x="6" y="54" width="6" height="6" /><rect x="30" y="54" width="6" height="6" /><rect x="42" y="54" width="6" height="6" />
        <rect x="66" y="54" width="6" height="6" /><rect x="78" y="54" width="6" height="6" /><rect x="90" y="54" width="6" height="6" />
        <rect x="102" y="54" width="6" height="6" />
        <rect x="18" y="60" width="6" height="6" /><rect x="42" y="60" width="6" height="6" /><rect x="54" y="60" width="6" height="6" />
        <rect x="72" y="60" width="6" height="6" /><rect x="84" y="60" width="6" height="6" /><rect x="96" y="60" width="6" height="6" />
        <rect x="108" y="60" width="6" height="6" />
        <rect x="6" y="66" width="6" height="6" /><rect x="24" y="66" width="6" height="6" /><rect x="36" y="66" width="6" height="6" />
        <rect x="48" y="66" width="6" height="6" /><rect x="66" y="66" width="6" height="6" /><rect x="78" y="66" width="6" height="6" />
        <rect x="90" y="66" width="6" height="6" /><rect x="102" y="66" width="6" height="6" />
        <rect x="42" y="72" width="6" height="6" /><rect x="54" y="72" width="6" height="6" /><rect x="66" y="72" width="6" height="6" />
        <rect x="84" y="72" width="6" height="6" /><rect x="96" y="72" width="6" height="6" /><rect x="108" y="72" width="6" height="6" />
        <rect x="42" y="84" width="6" height="6" /><rect x="54" y="84" width="6" height="6" /><rect x="66" y="84" width="6" height="6" />
        <rect x="78" y="84" width="6" height="6" /><rect x="90" y="84" width="6" height="6" /><rect x="102" y="84" width="6" height="6" />
        <rect x="42" y="90" width="6" height="6" /><rect x="60" y="90" width="6" height="6" /><rect x="72" y="90" width="6" height="6" />
        <rect x="84" y="90" width="6" height="6" /><rect x="96" y="90" width="6" height="6" /><rect x="108" y="90" width="6" height="6" />
        <rect x="48" y="96" width="6" height="6" /><rect x="60" y="96" width="6" height="6" /><rect x="78" y="96" width="6" height="6" />
        <rect x="90" y="96" width="6" height="6" /><rect x="102" y="96" width="6" height="6" />
        <rect x="42" y="102" width="6" height="6" /><rect x="54" y="102" width="6" height="6" /><rect x="66" y="102" width="6" height="6" />
        <rect x="84" y="102" width="6" height="6" /><rect x="96" y="102" width="6" height="6" /><rect x="108" y="102" width="6" height="6" />
        <rect x="48" y="108" width="6" height="6" /><rect x="60" y="108" width="6" height="6" /><rect x="72" y="108" width="6" height="6" />
        <rect x="84" y="108" width="6" height="6" /><rect x="96" y="108" width="6" height="6" /><rect x="102" y="108" width="6" height="6" />
      </g>
      {/* Center UPI logo */}
      <rect x="48" y="48" width="24" height="24" fill="white" />
      <text x="60" y="66" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#3D7EFF" fontFamily="sans-serif">UPI</text>
    </svg>
  );
}
