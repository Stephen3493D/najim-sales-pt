'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, Plus } from 'lucide-react';

interface StepPaymentMethodProps {
  selected: string | null;
  onSelect: (method: string) => void;
}

type Section = 'upi' | 'cards' | 'emi' | 'cod' | 'netbanking' | 'wallet' | 'paylater';

export default function StepPaymentMethod({ selected, onSelect }: StepPaymentMethodProps) {
  const [expanded, setExpanded] = useState<Section>('upi'); // UPI open by default per PDF page 8
  const [showQr, setShowQr] = useState(false); // QR hidden by default, "Show QR" reveals it

  const toggle = (s: Section) => setExpanded(expanded === s ? ('' as Section) : s);

  return (
    <div className="px-4 py-5 space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between">
        <h2
          className="text-xl font-bold text-[#111827]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Payment Options
        </h2>
        <button
          className="h-9 w-9 rounded-full bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]"
          aria-label="Switch user"
        >
          <UserIcon />
        </button>
      </div>

      {/* Available offers */}
      <div>
        <div className="text-xs uppercase tracking-wider text-[#6B7280] font-semibold mb-2">
          Available Offers
        </div>
        <div className="rounded-xl border border-[#E5E7EB] overflow-hidden">
          <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#F9FAFB] transition-colors text-left">
            <div className="w-7 h-7 rounded-md bg-[#DC2626] flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
              H
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-[#111827] truncate">
                3.5% Cashback on Min…
              </div>
            </div>
            <span className="text-xs text-[#2563EB] font-medium">+4 View all</span>
          </button>
        </div>
      </div>

      {/* All Payment Options — accordions (NO Recommended section per user request) */}
      <div>
        <div className="text-xs uppercase tracking-wider text-[#6B7280] font-semibold mb-2">
          All Payment Options
        </div>

        {/* UPI accordion (expanded by default with QR + grid) */}
        <div className="rounded-xl border border-[#E5E7EB] overflow-hidden bg-white">
          {/* UPI header row */}
          <AccordionHeader
            open={expanded === 'upi'}
            onClick={() => toggle('upi')}
            icon={<UpiIcon />}
            title="UPI"
            right={
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <GPayLogo size={20} />
                  <PhonePeLogo size={20} />
                  <PaytmLogo size={20} />
                  <CredLogo size={20} />
                </div>
                <span className="rz-offer-badge">2 Offers</span>
              </div>
            }
          />

          {/* UPI expanded content — with QR code section */}
          {expanded === 'upi' && (
            <div className="bg-white px-3 pb-3">
              {/* QR Code section */}
              <div className="mt-2 mb-3 rounded-lg border border-[#E5E7EB] overflow-hidden bg-[#FAFAFA]">
                <div className="px-3 py-3 flex items-center gap-3">
                  {/* QR code container — with blur overlay until "Show QR" clicked */}
                  <div className="relative w-20 h-20 rounded-md bg-white border border-[#E5E7EB] flex-shrink-0 flex items-center justify-center overflow-hidden">
                    {/* The QR code itself (rendered as a stylized SVG) */}
                    <QrCodeSvg />

                    {/* Blur overlay covering QR until revealed */}
                    {!showQr && (
                      <div className="absolute inset-0 qr-blur-overlay flex items-center justify-center">
                        <span className="text-[10px] font-semibold text-[#6B7280]">Hidden</span>
                      </div>
                    )}
                  </div>

                  {/* Right side — text + Show QR button */}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-[#111827]">
                      Scan QR to pay
                    </div>
                    <div className="text-xs text-[#6B7280] mt-0.5 leading-snug">
                      Open any UPI app &amp; scan the code
                    </div>
                    <button
                      onClick={() => setShowQr(true)}
                      className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2563EB] text-white text-xs font-medium hover:bg-[#1D4ED8] transition-colors"
                    >
                      {showQr ? (
                        'QR Shown'
                      ) : (
                        <>
                          <QrIcon /> Show QR
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* UPI apps grid */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                {[
                  { key: 'upi-gpay', name: 'Google Pay', icon: <GPayLogo size={32} />, offer: null },
                  { key: 'upi-bhim', name: 'BHIM', icon: <BhimLogo />, offer: 'Upto ₹50 ca…' },
                  { key: 'upi-phonepe', name: 'PhonePe', icon: <PhonePeLogo size={32} />, offer: null },
                  { key: 'upi-paytm', name: 'PayTM', icon: <PaytmLogo size={32} />, offer: null },
                  { key: 'upi-cred', name: 'CRED UPI', icon: <CredLogo size={32} />, offer: null },
                  {
                    key: 'upi-apps',
                    name: 'Apps & U…',
                    icon: (
                      <div className="w-8 h-8 rounded-md bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]">
                        <Plus className="h-4 w-4" strokeWidth={2} />
                      </div>
                    ),
                    offer: null,
                  },
                ].map((app) => (
                  <button
                    key={app.key}
                    onClick={() => onSelect(app.key)}
                    className={`rounded-lg border p-3 flex flex-col items-center justify-center gap-2 transition-all ${
                      selected === app.key
                        ? 'border-[#2563EB] bg-[#EFF6FF]'
                        : 'border-[#E5E7EB] hover:bg-[#F9FAFB]'
                    }`}
                  >
                    <div className="h-8 flex items-center justify-center">{app.icon}</div>
                    <div className="text-xs font-medium text-[#111827]">{app.name}</div>
                    {app.offer && (
                      <div className="text-[10px] text-[#059669] font-medium leading-tight text-center">
                        {app.offer}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Cards */}
        <div className="rounded-xl border border-[#E5E7EB] overflow-hidden mt-2 bg-white">
          <AccordionHeader
            open={expanded === 'cards'}
            onClick={() => toggle('cards')}
            icon={<CardIcon />}
            title="Cards"
            right={
              <div className="flex items-center gap-2">
                <VisaLogo />
                <MastercardLogo />
                <RupayLogo />
                <AmexLogo />
              </div>
            }
            onClickNavigate={() => onSelect('card')}
          />
        </div>

        {/* EMI */}
        <div className="rounded-xl border border-[#E5E7EB] overflow-hidden mt-2 bg-white">
          <AccordionHeader
            open={expanded === 'emi'}
            onClick={() => toggle('emi')}
            icon={<EmiIcon />}
            title="EMI"
            right={
              <>
                <div className="flex items-center gap-1">
                  <BankLogo letter="H" bg="#003366" />
                  <BankLogo letter="A" bg="#9F1B32" />
                  <BankLogo letter="I" bg="#AE2519" />
                  <BankLogo letter="F" bg="#FF6F00" />
                </div>
                <span className="rz-offer-badge">5% Cashback up to Rs 1000 on Min…</span>
              </>
            }
          />
        </div>

        {/* Cash on Delivery */}
        <div className="rounded-xl border border-[#E5E7EB] overflow-hidden mt-2 bg-white">
          <button
            onClick={() => onSelect('cod')}
            className={`w-full flex items-center gap-3 px-4 py-3.5 transition-colors text-left ${
              selected === 'cod' ? 'bg-[#EFF6FF]' : 'hover:bg-[#F9FAFB]'
            }`}
          >
            <div className="w-7 h-7 rounded-md bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]">
              <CashIcon />
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-[#111827]">Cash on Delivery</div>
              <div className="text-xs text-[#059669]">Pay INR 8,097 now, rest on delivery</div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#9CA3AF]" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Razorpay trust line */}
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

/* ============ Sub-components ============ */

function AccordionHeader({
  open,
  onClick,
  icon,
  title,
  right,
  onClickNavigate,
}: {
  open: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  right?: React.ReactNode;
  onClickNavigate?: () => void;
}) {
  return (
    <button
      onClick={onClickNavigate ?? onClick}
      className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-[#F9FAFB] transition-colors text-left"
    >
      <div className="w-7 h-7 rounded-md bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]">
        {icon}
      </div>
      <div className="text-sm font-medium text-[#111827]">{title}</div>
      {right && <div className="ml-auto flex items-center gap-2">{right}</div>}
      {onClickNavigate ? (
        <ChevronRight className="h-4 w-4 text-[#9CA3AF]" strokeWidth={2} />
      ) : open ? (
        <ChevronDown className="h-4 w-4 text-[#9CA3AF]" strokeWidth={2} />
      ) : (
        <ChevronDown className="h-4 w-4 text-[#9CA3AF] -rotate-90" strokeWidth={2} />
      )}
    </button>
  );
}

/* ============ REAL brand-colored logos ============ */

// Google Pay — multicolor G logo (Blue, Red, Yellow, Green)
function GPayLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="Google Pay">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" fill="#34A853"/>
      <path d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z" fill="#EA4335"/>
    </svg>
  );
}

// PhonePe — purple circle with white P
function PhonePeLogo({ size = 24 }: { size?: number }) {
  return (
    <div
      className="rounded-full flex items-center justify-center"
      style={{
        width: size,
        height: size,
        backgroundColor: '#5F259F',
      }}
      aria-label="PhonePe"
    >
      <svg width={size * 0.65} height={size * 0.65} viewBox="0 0 24 24" fill="none">
        {/* PhonePe's actual logo — a stylized 'P' with a swirl */}
        <path
          d="M12 2 L12 22 M12 2 a8 8 0 0 1 0 16 M12 8 a2 2 0 0 1 0 8"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  );
}

// Paytm — blue wordmark
function PaytmLogo({ size = 24 }: { size?: number }) {
  return (
    <div
      className="rounded flex items-center justify-center font-bold text-white"
      style={{
        width: size,
        height: size,
        backgroundColor: '#00B9F1',
        fontSize: size * 0.32,
      }}
      aria-label="Paytm"
    >
      <span style={{ letterSpacing: '-0.5px' }}>Pay</span>
      <span style={{ color: '#003E50' }}>tm</span>
    </div>
  );
}

// CRED — black square with white shield/C
function CredLogo({ size = 24 }: { size?: number }) {
  return (
    <div
      className="rounded-md flex items-center justify-center text-white font-bold"
      style={{
        width: size,
        height: size,
        backgroundColor: '#000000',
        fontSize: size * 0.4,
      }}
      aria-label="CRED"
    >
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none">
        {/* CRED's shield logo */}
        <path
          d="M12 2 L20 5 V11 C20 16 16 21 12 22 C8 21 4 16 4 11 V5 Z"
          fill="white"
        />
        <path
          d="M12 7 a5 5 0 1 0 0 10 a5 5 0 0 0 0 -10 Z M12 10 a2 2 0 1 1 0 4 a2 2 0 0 1 0 -4 Z"
          fill="#000000"
        />
      </svg>
    </div>
  );
}

// BHIM — orange and green gradient with white "भ" / India map style
function BhimLogo() {
  return (
    <div
      className="w-8 h-8 rounded-md flex items-center justify-center font-bold text-white text-[10px]"
      style={{ background: 'linear-gradient(135deg, #FF6F00 0%, #2E7D32 100%)' }}
      aria-label="BHIM"
    >
      <span style={{ letterSpacing: '0.5px' }}>BHIM</span>
    </div>
  );
}

// UPI icon — blue stylized infinity-like symbol
function UpiIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M14 4 L4 14 a4 4 0 0 0 5.66 5.66 L20 9.66"
        stroke="#2563EB"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M9 14 L11 14 L11 16" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

// QR code — stylized SVG that looks like a real QR
function QrCodeSvg() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 80 80" fill="none" aria-label="UPI QR Code">
      <rect width="80" height="80" fill="white" />
      {/* Corner markers */}
      <rect x="4" y="4" width="20" height="20" fill="#111827" />
      <rect x="8" y="8" width="12" height="12" fill="white" />
      <rect x="12" y="12" width="4" height="4" fill="#111827" />
      <rect x="56" y="4" width="20" height="20" fill="#111827" />
      <rect x="60" y="8" width="12" height="12" fill="white" />
      <rect x="64" y="12" width="4" height="4" fill="#111827" />
      <rect x="4" y="56" width="20" height="20" fill="#111827" />
      <rect x="8" y="60" width="12" height="12" fill="white" />
      <rect x="12" y="64" width="4" height="4" fill="#111827" />
      {/* Random-looking data dots */}
      <g fill="#111827">
        <rect x="28" y="4" width="4" height="4" />
        <rect x="36" y="4" width="4" height="4" />
        <rect x="44" y="4" width="4" height="4" />
        <rect x="32" y="8" width="4" height="4" />
        <rect x="40" y="8" width="4" height="4" />
        <rect x="48" y="8" width="4" height="4" />
        <rect x="28" y="12" width="4" height="4" />
        <rect x="36" y="12" width="4" height="4" />
        <rect x="44" y="12" width="4" height="4" />
        <rect x="4" y="28" width="4" height="4" />
        <rect x="12" y="28" width="4" height="4" />
        <rect x="20" y="28" width="4" height="4" />
        <rect x="28" y="28" width="4" height="4" />
        <rect x="36" y="28" width="4" height="4" />
        <rect x="44" y="28" width="4" height="4" />
        <rect x="52" y="28" width="4" height="4" />
        <rect x="60" y="28" width="4" height="4" />
        <rect x="68" y="28" width="4" height="4" />
        <rect x="8" y="32" width="4" height="4" />
        <rect x="16" y="32" width="4" height="4" />
        <rect x="32" y="32" width="4" height="4" />
        <rect x="40" y="32" width="4" height="4" />
        <rect x="48" y="32" width="4" height="4" />
        <rect x="56" y="32" width="4" height="4" />
        <rect x="64" y="32" width="4" height="4" />
        <rect x="72" y="32" width="4" height="4" />
        <rect x="4" y="36" width="4" height="4" />
        <rect x="20" y="36" width="4" height="4" />
        <rect x="28" y="36" width="4" height="4" />
        <rect x="44" y="36" width="4" height="4" />
        <rect x="52" y="36" width="4" height="4" />
        <rect x="60" y="36" width="4" height="4" />
        <rect x="68" y="36" width="4" height="4" />
        <rect x="12" y="40" width="4" height="4" />
        <rect x="28" y="40" width="4" height="4" />
        <rect x="36" y="40" width="4" height="4" />
        <rect x="48" y="40" width="4" height="4" />
        <rect x="56" y="40" width="4" height="4" />
        <rect x="64" y="40" width="4" height="4" />
        <rect x="72" y="40" width="4" height="4" />
        <rect x="4" y="44" width="4" height="4" />
        <rect x="16" y="44" width="4" height="4" />
        <rect x="24" y="44" width="4" height="4" />
        <rect x="32" y="44" width="4" height="4" />
        <rect x="44" y="44" width="4" height="4" />
        <rect x="52" y="44" width="4" height="4" />
        <rect x="60" y="44" width="4" height="4" />
        <rect x="68" y="44" width="4" height="4" />
        <rect x="28" y="48" width="4" height="4" />
        <rect x="36" y="48" width="4" height="4" />
        <rect x="48" y="48" width="4" height="4" />
        <rect x="56" y="48" width="4" height="4" />
        <rect x="64" y="48" width="4" height="4" />
        <rect x="72" y="48" width="4" height="4" />
        <rect x="28" y="56" width="4" height="4" />
        <rect x="36" y="56" width="4" height="4" />
        <rect x="44" y="56" width="4" height="4" />
        <rect x="52" y="56" width="4" height="4" />
        <rect x="60" y="56" width="4" height="4" />
        <rect x="68" y="56" width="4" height="4" />
        <rect x="28" y="60" width="4" height="4" />
        <rect x="40" y="60" width="4" height="4" />
        <rect x="48" y="60" width="4" height="4" />
        <rect x="56" y="60" width="4" height="4" />
        <rect x="64" y="60" width="4" height="4" />
        <rect x="72" y="60" width="4" height="4" />
        <rect x="32" y="64" width="4" height="4" />
        <rect x="40" y="64" width="4" height="4" />
        <rect x="52" y="64" width="4" height="4" />
        <rect x="60" y="64" width="4" height="4" />
        <rect x="68" y="64" width="4" height="4" />
        <rect x="28" y="68" width="4" height="4" />
        <rect x="36" y="68" width="4" height="4" />
        <rect x="44" y="68" width="4" height="4" />
        <rect x="56" y="68" width="4" height="4" />
        <rect x="64" y="68" width="4" height="4" />
        <rect x="72" y="68" width="4" height="4" />
        <rect x="32" y="72" width="4" height="4" />
        <rect x="40" y="72" width="4" height="4" />
        <rect x="48" y="72" width="4" height="4" />
        <rect x="56" y="72" width="4" height="4" />
        <rect x="60" y="72" width="4" height="4" />
        <rect x="68" y="72" width="4" height="4" />
      </g>
      {/* Center UPI logo */}
      <rect x="32" y="32" width="16" height="16" fill="white" />
      <text x="40" y="44" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#2563EB" fontFamily="sans-serif">UPI</text>
    </svg>
  );
}

function QrIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" fill="none" />
      <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" fill="none" />
      <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" fill="none" />
      <rect x="14" y="14" width="3" height="3" fill="currentColor" />
      <rect x="18" y="14" width="3" height="3" fill="currentColor" />
      <rect x="14" y="18" width="3" height="3" fill="currentColor" />
      <rect x="18" y="18" width="3" height="3" fill="currentColor" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2" y="5" width="20" height="14" rx="2" stroke="#6B7280" strokeWidth="1.5" fill="none" />
      <path d="M2 10 H22" stroke="#6B7280" strokeWidth="1.5" />
    </svg>
  );
}

function EmiIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="#6B7280" strokeWidth="1.5" fill="none" />
      <path d="M7 9 H17 M7 13 H13" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2" y="6" width="20" height="12" rx="2" stroke="#6B7280" strokeWidth="1.5" fill="none" />
      <circle cx="12" cy="12" r="2.5" stroke="#6B7280" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

/* Real card network logos — proper colored SVGs */

// VISA — italic blue wordmark
function VisaLogo() {
  return (
    <span
      className="font-bold text-[11px] italic"
      style={{ color: '#1A1F71', fontFamily: 'sans-serif', letterSpacing: '0.5px' }}
      aria-label="Visa"
    >
      VISA
    </span>
  );
}

// Mastercard — two overlapping circles (red + yellow/orange)
function MastercardLogo() {
  return (
    <div className="relative w-7 h-5 flex items-center justify-center" aria-label="Mastercard">
      <div className="absolute left-0 w-4 h-4 rounded-full" style={{ backgroundColor: '#EB001B' }} />
      <div
        className="absolute right-0 w-4 h-4 rounded-full"
        style={{ backgroundColor: '#F79E1B', mixBlendMode: 'multiply' }}
      />
    </div>
  );
}

// RuPay — green wordmark with Indian flag colors
function RupayLogo() {
  return (
    <div className="flex flex-col items-center justify-center" aria-label="RuPay">
      <span
        className="font-bold text-[10px] leading-none"
        style={{ color: '#097D3A', fontFamily: 'sans-serif' }}
      >
        RuPay
      </span>
      <div className="w-5 h-0.5 mt-0.5 flex">
        <div className="w-1/3 h-full" style={{ backgroundColor: '#FF9933' }} />
        <div className="w-1/3 h-full" style={{ backgroundColor: '#FFFFFF', border: '0.5px solid #E5E7EB' }} />
        <div className="w-1/3 h-full" style={{ backgroundColor: '#138808' }} />
      </div>
    </div>
  );
}

// Amex — blue background with "AMEX" text
function AmexLogo() {
  return (
    <span
      className="font-bold text-[9px] text-white px-1.5 py-0.5 rounded"
      style={{ backgroundColor: '#1F72CD', fontFamily: 'sans-serif' }}
      aria-label="American Express"
    >
      AMEX
    </span>
  );
}

function BankLogo({ letter, bg }: { letter: string; bg: string }) {
  return (
    <div
      className="w-5 h-5 rounded-sm flex items-center justify-center text-white text-[10px] font-bold"
      style={{ backgroundColor: bg }}
    >
      {letter}
    </div>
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
