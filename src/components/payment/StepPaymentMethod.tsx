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

  const toggle = (s: Section) => setExpanded(expanded === s ? ('' as Section) : s);

  return (
    <div className="px-4 py-5 space-y-5">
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
            <div className="w-7 h-7 rounded-md bg-red-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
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

      {/* Recommended */}
      <div>
        <div className="text-xs uppercase tracking-wider text-[#6B7280] font-semibold mb-2">
          Recommended
        </div>
        <div className="rounded-xl border border-[#E5E7EB] overflow-hidden">
          <RadioRow
            id="upi-gpay"
            selected={selected === 'upi-gpay'}
            onSelect={() => onSelect('upi-gpay')}
            icon={<GPayIcon />}
            label="UPI - Google Pay"
          />
          <RadioRow
            id="upi-phonepe"
            selected={selected === 'upi-phonepe'}
            onSelect={() => onSelect('upi-phonepe')}
            icon={<PhonePeIcon />}
            label="UPI - PhonePe"
          />
          <RadioRow
            id="upi-cred"
            selected={selected === 'upi-cred'}
            onSelect={() => onSelect('upi-cred')}
            icon={<CredIcon />}
            label="UPI - CRED UPI"
            last
          />
        </div>
      </div>

      {/* All Payment Options — accordions */}
      <div>
        <div className="text-xs uppercase tracking-wider text-[#6B7280] font-semibold mb-2">
          All Payment Options
        </div>

        {/* UPI accordion */}
        <div className="rounded-xl border border-[#E5E7EB] overflow-hidden">
          <AccordionHeader
            open={expanded === 'upi'}
            onClick={() => toggle('upi')}
            icon={<UpiIcon />}
            title="UPI"
            right={
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <GPayIcon size={18} />
                  <PhonePeIcon size={18} />
                  <PaytmIcon size={18} />
                  <CredIcon size={18} />
                </div>
                <span className="rz-offer-badge">2 Offers</span>
              </div>
            }
          />
          {expanded === 'upi' && (
            <div className="bg-white px-3 pb-3">
              <div className="grid grid-cols-2 gap-2 pt-2">
                {[
                  { key: 'upi-gpay', name: 'Google Pay', icon: <GPayIcon size={28} />, offer: null },
                  { key: 'upi-bhim', name: 'BHIM', icon: <BhimIcon />, offer: 'Upto ₹50 ca…' },
                  { key: 'upi-phonepe', name: 'PhonePe', icon: <PhonePeIcon size={28} />, offer: null },
                  { key: 'upi-paytm', name: 'PayTM', icon: <PaytmIcon size={28} />, offer: null },
                  { key: 'upi-cred', name: 'CRED UPI', icon: <CredIcon size={28} />, offer: null },
                  {
                    key: 'upi-apps',
                    name: 'Apps & U…',
                    icon: (
                      <div className="w-7 h-7 rounded-md bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]">
                        <Plus className="h-3.5 w-3.5" strokeWidth={2} />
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
                    <div className="h-7 flex items-center justify-center">{app.icon}</div>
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
        <div className="rounded-xl border border-[#E5E7EB] overflow-hidden mt-2">
          <AccordionHeader
            open={expanded === 'cards'}
            onClick={() => toggle('cards')}
            icon={<CardIcon />}
            title="Cards"
            right={
              <div className="flex items-center gap-1.5">
                <VisaIcon />
                <MastercardIcon />
                <RupayIcon />
                <AmexIcon />
              </div>
            }
            onClickNavigate={() => onSelect('card')}
          />
        </div>

        {/* EMI */}
        <div className="rounded-xl border border-[#E5E7EB] overflow-hidden mt-2">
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

        {/* Cash on Delivery — actually "Pay on Delivery" for digital */}
        <div className="rounded-xl border border-[#E5E7EB] overflow-hidden mt-2">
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
  last = false,
}: {
  open: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  right?: React.ReactNode;
  onClickNavigate?: () => void;
  last?: boolean;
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

function RadioRow({
  id,
  selected,
  onSelect,
  icon,
  label,
  last = false,
}: {
  id: string;
  selected: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  label: string;
  last?: boolean;
}) {
  return (
    <button
      onClick={onSelect}
      className={`w-full flex items-center gap-3 px-4 py-3.5 transition-colors text-left ${
        selected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F9FAFB]'
      } ${!last ? 'border-b border-[#E5E7EB]' : ''}`}
      aria-pressed={selected}
    >
      <div className="w-7 h-7 flex items-center justify-center">{icon}</div>
      <div className="text-sm font-medium text-[#111827] flex-1">{label}</div>
      <div
        className={`h-4 w-4 rounded-full border-2 flex items-center justify-center transition-colors ${
          selected ? 'border-[#2563EB]' : 'border-[#9CA3AF]'
        }`}
      >
        {selected && <div className="h-2 w-2 rounded-full bg-[#2563EB]" />}
      </div>
    </button>
  );
}

/* ============ Inline SVG icons — bank/payment brand logos as stylized glyphs ============ */

function GPayIcon({ size = 24 }: { size?: number }) {
  return (
    <div
      className="rounded-full bg-white flex items-center justify-center font-bold text-base"
      style={{ width: size, height: size }}
    >
      <span style={{ color: '#4285F4' }}>G</span>
    </div>
  );
}

function PhonePeIcon({ size = 24 }: { size?: number }) {
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-bold"
      style={{ width: size, height: size, backgroundColor: '#5F259F' }}
    >
      <span style={{ fontSize: size * 0.5 }}>P</span>
    </div>
  );
}

function PaytmIcon({ size = 24 }: { size?: number }) {
  return (
    <div
      className="rounded flex items-center justify-center font-bold text-white"
      style={{ width: size, height: size, backgroundColor: '#00B9F1', fontSize: size * 0.35 }}
    >
      P
    </div>
  );
}

function CredIcon({ size = 24 }: { size?: number }) {
  return (
    <div
      className="rounded-md flex items-center justify-center text-white font-bold"
      style={{ width: size, height: size, backgroundColor: '#000000', fontSize: size * 0.45 }}
    >
      C
    </div>
  );
}

function BhimIcon() {
  return (
    <div className="w-7 h-7 rounded-md flex items-center justify-center font-bold text-white text-[10px]"
      style={{ background: 'linear-gradient(135deg, #FF6F00 0%, #2E7D32 100%)' }}
    >
      BHIM
    </div>
  );
}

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

function VisaIcon() {
  return (
    <span className="font-bold text-[11px] italic" style={{ color: '#1A1F71' }}>
      VISA
    </span>
  );
}

function MastercardIcon() {
  return (
    <div className="relative w-6 h-4 flex items-center justify-center">
      <div className="absolute left-0 w-3.5 h-3.5 rounded-full bg-[#EB001B] opacity-90" />
      <div className="absolute right-0 w-3.5 h-3.5 rounded-full bg-[#F79E1B] opacity-90" />
    </div>
  );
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
