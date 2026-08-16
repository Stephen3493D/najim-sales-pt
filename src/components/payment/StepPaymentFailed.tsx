'use client';

import { useState, useEffect } from 'react';
import { X, AlertCircle, ChevronRight, RefreshCw } from 'lucide-react';

interface StepPaymentFailedProps {
  amount: number;
  onRetry: () => void;
  onBack: () => void;
  onClose: () => void;
}

const formatINR = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);

export default function StepPaymentFailed({
  amount,
  onRetry,
  onBack,
  onClose,
}: StepPaymentFailedProps) {
  // Two phases:
  // 1. 'terminal' — FULL-SCREEN red "PAYMENT FAILED" (page 12)
  // 2. 'recovery' — Razorpay-style retry modal (page 13)
  // Auto-transition from terminal → recovery after 1.2s
  const [phase, setPhase] = useState<'terminal' | 'recovery'>('terminal');

  // ===== Terminal phase — FULL-SCREEN, covers entire viewport =====
  if (phase === 'terminal') {
    return (
      <TerminalError
        onContinue={() => setPhase('recovery')}
        autoTimeoutMs={1200}
      />
    );
  }

  // ===== Recovery phase — retry modal (page 13) =====
  return (
    <RecoveryModal
      amount={amount}
      onRetry={onRetry}
      onBack={onBack}
      onClose={onClose}
    />
  );
}

/* ===== Terminal full-screen error — covers entire viewport ===== */
function TerminalError({
  onContinue,
  autoTimeoutMs,
}: {
  onContinue: () => void;
  autoTimeoutMs: number;
}) {
  useEffect(() => {
    const t = setTimeout(onContinue, autoTimeoutMs);
    return () => clearTimeout(t);
  }, [onContinue, autoTimeoutMs]);

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center"
      style={{
        backgroundColor: '#FFFFFF',
        padding: '24px',
        zIndex: 9999,
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        minHeight: '100dvh',
      }}
      role="alert"
      aria-live="assertive"
    >
      {/* Red circle with white exclamation mark */}
      <div
        style={{
          width: '100px',
          height: '100px',
          borderRadius: '50%',
          backgroundColor: '#EF5350',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '28px',
        }}
      >
        {/* Exclamation mark — vertical bar + dot */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
          <div style={{ width: '6px', height: '28px', backgroundColor: '#FFFFFF', borderRadius: '3px' }} />
          <div style={{ width: '6px', height: '6px', backgroundColor: '#FFFFFF', borderRadius: '50%' }} />
        </div>
      </div>

      {/* PAYMENT FAILED — two lines, red, bold, large */}
      <h1
        style={{
          fontSize: '26px',
          fontWeight: 700,
          color: '#EF5350',
          textTransform: 'uppercase',
          textAlign: 'center',
          lineHeight: 1.3,
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          margin: 0,
        }}
      >
        PAYMENT<br />FAILED
      </h1>

      {/* No subtext — reference image has none */}
    </div>
  );
}

/* ===== Recovery modal (PDF page 13) ===== */
function RecoveryModal({
  amount,
  onRetry,
  onBack,
  onClose,
}: {
  amount: number;
  onRetry: () => void;
  onBack: () => void;
  onClose: () => void;
}) {
  const [showAll, setShowAll] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Retry payment"
    >
      {/* Modal container */}
      <div className="w-full bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header strip — lavender curve + illustration + close X */}
        <div
          className="relative pt-5 pb-4 px-5"
          style={{ backgroundColor: 'var(--rz-lavender)' }}
        >
          <button
            onClick={onClose}
            className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/70 hover:bg-white flex items-center justify-center text-[#6B7280] transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>

          {/* Centered illustration: shopping bag + error X */}
          <div className="flex justify-center">
            <div className="relative">
              <svg width="56" height="64" viewBox="0 0 56 64" fill="none">
                {/* Shopping bag */}
                <path
                  d="M8 18 H48 L46 60 a2 2 0 0 1 -2 2 H12 a2 2 0 0 1 -2 -2 Z"
                  fill="white"
                  stroke="#9CA3AF"
                  strokeWidth="1.5"
                />
                <path
                  d="M16 18 V12 a12 12 0 0 1 24 0 V18"
                  fill="none"
                  stroke="#9CA3AF"
                  strokeWidth="1.5"
                />
                {/* Coin / circle inside bag */}
                <circle cx="28" cy="38" r="6" fill="#FBBF24" />
              </svg>
              {/* Error X badge */}
              <div
                className="absolute -top-1 -right-2 w-7 h-7 rounded-full flex items-center justify-center border-2 border-white"
                style={{ backgroundColor: 'var(--rz-error)' }}
              >
                <X className="h-3.5 w-3.5 text-white" strokeWidth={3} />
              </div>
            </div>
          </div>
        </div>

        {/* Body — scrollable */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {/* Headline + description */}
          <h2
            className="text-base font-bold text-[#111827] text-center"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Payment could not be completed
          </h2>
          <p className="text-sm text-[#6B7280] text-center mt-2 leading-relaxed">
            Your payment didn&apos;t go through due to a temporary issue. Any debited
            amount will be refunded in 4-5 business days.
          </p>

          {/* Retry label */}
          <div className="mt-5 text-sm font-semibold text-[#111827]">
            Retry payment of{' '}
            <span className="tabular-nums">{formatINR(amount)}</span> with
          </div>

          {/* Primary retry button */}
          <button
            onClick={onRetry}
            className="w-full mt-2 rounded-lg border-l-4 px-4 py-3.5 flex items-center gap-3 transition-colors hover:bg-[#EFF6FF]"
            style={{
              backgroundColor: '#F5F7FA',
              borderColor: 'var(--rz-blue-link)',
            }}
          >
            <RefreshCw className="h-4 w-4 text-[#2D3748]" strokeWidth={2} />
            <div className="flex-1 text-left">
              <div className="text-sm font-semibold text-[#2D3748]">
                Pay with Google Pay UPI
              </div>
              <div className="text-xs text-[#6B7280]">Recommended · Instant retry</div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#9CA3AF]" strokeWidth={2} />
          </button>

          {/* Alternative methods list */}
          <div className="mt-3 rounded-lg border border-[#E5E7EB] overflow-hidden">
            <RecoveryItem
              icon={<GPayIcon size={20} />}
              label="UPI - Google Pay"
              onClick={onRetry}
            />
            <RecoveryItem
              icon={<PhonePeIcon size={20} />}
              label="UPI - PhonePe"
              onClick={onRetry}
            />
            <RecoveryItem
              icon={<CashIcon />}
              label="Cash on Delivery"
              sub="Pay INR 8,097 now, rest on delivery"
              onClick={onBack}
            />
            <button
              onClick={() => setShowAll(true)}
              className="w-full flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-medium text-[#2563EB] hover:bg-[#F9FAFB] transition-colors border-t border-[#E5E7EB]"
            >
              Show All Options
              <ChevronRight className="h-3 w-3" strokeWidth={2.5} />
            </button>
          </div>

          {/* Optional expanded list */}
          {showAll && (
            <div className="mt-2 rounded-lg border border-[#E5E7EB] overflow-hidden">
              <RecoveryItem icon={<CardIcon />} label="Cards" onClick={onBack} />
              <RecoveryItem icon={<NetbankingIcon />} label="Netbanking" onClick={onBack} />
              <RecoveryItem icon={<WalletIcon />} label="Wallet" onClick={onBack} last />
            </div>
          )}
        </div>

        {/* Footer branding */}
        <div className="px-5 py-3 bg-[#FAFAFA] border-t border-[#E5E7EB] flex items-center justify-center gap-1.5">
          <LockMini />
          <span className="text-[11px] text-[#6B7280]">Secured by</span>
          <img
            src="/images/razorpay-logo.svg"
            alt="Razorpay"
            style={{ height: '13px', width: 'auto' }}
          />
        </div>
      </div>
    </div>
  );
}

function RecoveryItem({
  icon,
  label,
  sub,
  onClick,
  last = false,
}: {
  icon: React.ReactNode;
  label: string;
  sub?: string;
  onClick: () => void;
  last?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-[#F9FAFB] transition-colors text-left ${
        !last ? 'border-b border-[#E5E7EB]' : ''
      }`}
    >
      <div className="w-6 h-6 flex items-center justify-center flex-shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-[#111827]">{label}</div>
        {sub && <div className="text-xs text-[#059669] mt-0.5">{sub}</div>}
      </div>
      <ChevronRight className="h-4 w-4 text-[#9CA3AF] flex-shrink-0" strokeWidth={2} />
    </button>
  );
}

/* ===== Inline SVG icons — real brand-colored logos ===== */

function GPayIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="Google Pay">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" fill="#34A853"/>
      <path d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z" fill="#EA4335"/>
    </svg>
  );
}

function PhonePeIcon({ size = 24 }: { size?: number }) {
  return (
    <div
      className="rounded-full flex items-center justify-center"
      style={{ width: size, height: size, backgroundColor: '#5F259F' }}
      aria-label="PhonePe"
    >
      <svg width={size * 0.65} height={size * 0.65} viewBox="0 0 24 24" fill="none">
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

function CashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2" y="6" width="20" height="12" rx="2" stroke="#2563EB" strokeWidth="1.5" fill="none" />
      <circle cx="12" cy="12" r="2.5" stroke="#2563EB" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2" y="5" width="20" height="14" rx="2" stroke="#2563EB" strokeWidth="1.5" fill="none" />
      <path d="M2 10 H22" stroke="#2563EB" strokeWidth="1.5" />
    </svg>
  );
}

function NetbankingIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M3 10 L12 4 L21 10" stroke="#2563EB" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <rect x="5" y="10" width="14" height="10" rx="1" stroke="#2563EB" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6" width="18" height="13" rx="2" stroke="#2563EB" strokeWidth="1.5" fill="none" />
      <path d="M3 10 H21" stroke="#2563EB" strokeWidth="1.5" />
      <circle cx="16" cy="14" r="1.5" fill="#2563EB" />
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
