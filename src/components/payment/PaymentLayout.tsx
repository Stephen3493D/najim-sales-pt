'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaymentLayoutProps {
  /** Current active step in the stepper */
  currentStep: 'contact' | 'payment' | 'card';
  /** Back button click handler */
  onBack: () => void;
  /** Sticky bottom bar content — usually price + Continue button */
  stickyFooter?: React.ReactNode;
  /** Main scrollable content area */
  children: React.ReactNode;
  /** Hide the body scroll padding (e.g. on success/fail pages without sticky footer) */
  noFooter?: boolean;
}

/**
 * Razorpay-style payment flow layout.
 *
 * Structure (mobile-first):
 * - Royal blue header (~120px tall) with back arrow, brand avatar, brand name,
 *   illustration on right, and horizontal stepper below
 * - White card overlapping header with rounded top corners
 * - Scrollable body content
 * - Sticky bottom bar (price + Continue button) — pinned to viewport bottom
 *
 * Stepper steps: Contact > Payment (we skip Address because this is a digital course)
 *
 * Layout math for stepper:
 * - Two text labels ("Contact", "Payment") separated by a ">" chevron
 * - Centered horizontally as a group
 * - Active step gets a dark navy pill background (#1E3A8A) with white text
 * - Inactive step is plain white text with 80% opacity
 * - The chevron is centered between them (gap-2 on each side)
 * - Vertically positioned with proper padding (px-4 pb-3 pt-1) so it doesn't touch the white rounded card below
 */
export default function PaymentLayout({
  currentStep,
  onBack,
  stickyFooter,
  children,
  noFooter = false,
}: PaymentLayoutProps) {
  const steps: Array<{ key: 'contact' | 'payment'; label: string }> = [
    { key: 'contact', label: 'Contact' },
    { key: 'payment', label: 'Payment' },
  ];

  const activeIndex = currentStep === 'contact' ? 0 : 1;

  return (
    <div
      className="payment-flow fixed inset-0 z-50 flex flex-col bg-white"
      role="dialog"
      aria-modal="true"
      aria-label="Secure payment checkout"
    >
      {/* ===== HEADER — royal blue with brand + stepper ===== */}
      <header
        className="flex-shrink-0 text-white relative overflow-hidden"
        style={{ backgroundColor: 'var(--rz-blue)' }}
      >
        {/* Status-bar-style spacer for mobile (visual only) */}
        <div className="h-6" aria-hidden />

        {/* Top row — back arrow, brand, illustration */}
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            onClick={onBack}
            className="flex items-center justify-center h-9 w-9 rounded-full text-white hover:bg-white/10 transition-colors"
            aria-label="Go back"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.5} />
          </button>

          {/* Brand avatar */}
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-700 font-bold text-lg"
            style={{ fontFamily: 'var(--font-display)' }}
            aria-hidden
          >
            N
          </div>

          {/* Brand name */}
          <div
            className="text-lg font-semibold text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Najim<span className="font-normal">.Sales</span>
          </div>

          {/* Decorative illustration on the right — simple shopping bag SVG (no clichéd hacker imagery) */}
          <div className="ml-auto flex items-center gap-1 opacity-90" aria-hidden>
            <svg width="64" height="44" viewBox="0 0 64 44" fill="none">
              <rect x="6" y="14" width="22" height="22" rx="2" fill="white" fillOpacity="0.18" />
              <rect x="10" y="10" width="14" height="8" rx="1.5" fill="white" fillOpacity="0.28" />
              <rect x="36" y="6" width="22" height="30" rx="2" fill="white" fillOpacity="0.18" />
              <path d="M40 6 V3 a6 6 0 0 1 14 0 V6" stroke="white" strokeOpacity="0.5" strokeWidth="1.5" fill="none" />
              <circle cx="47" cy="22" r="2" fill="white" fillOpacity="0.6" />
            </svg>
          </div>
        </div>

        {/* Stepper row — Contact > Payment, centered as a group */}
        {/* Math: container is centered via justify-center. Inside, items are in a row.
            Active step = dark navy pill. Inactive = plain white text.
            Chevron between them, gap-1.5 on each side. */}
        <div className="flex items-center justify-center gap-1.5 px-4 pb-4 pt-1">
          {/* Step 1 — Contact */}
          {activeIndex === 0 ? (
            <span className="rz-stepper-pill">{steps[0].label}</span>
          ) : (
            <span className="rz-stepper-text">{steps[0].label}</span>
          )}

          {/* Center chevron — visually between the two labels */}
          <ChevronRight
            className="h-3 w-3 text-white/60"
            strokeWidth={2.5}
            aria-hidden
          />

          {/* Step 2 — Payment */}
          {activeIndex === 1 ? (
            <span className="rz-stepper-pill">{steps[1].label}</span>
          ) : (
            <span className="rz-stepper-text">{steps[1].label}</span>
          )}
        </div>
      </header>

      {/* ===== BODY — scrollable, white, with rounded top corners overlapping header ===== */}
      <div
        className="flex-1 overflow-y-auto bg-white rounded-t-2xl -mt-3 relative z-10"
        style={{ paddingBottom: noFooter ? '0' : '88px' /* room for sticky footer */ }}
      >
        <div className="step-enter">{children}</div>
      </div>

      {/* ===== STICKY FOOTER — price + Continue button ===== */}
      {!noFooter && stickyFooter && (
        <div className="flex-shrink-0 bg-white border-t border-[#E5E7EB] px-4 py-3 shadow-[0_-2px_8px_rgba(0,0,0,0.04)]">
          {stickyFooter}
        </div>
      )}
    </div>
  );
}
