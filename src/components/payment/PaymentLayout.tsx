'use client';

import { useEffect, useRef, useState } from 'react';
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
 * Razorpay-EXACT payment flow layout.
 *
 * Structure (extracted from razorpay-clean.txt DOM analysis):
 *
 * ┌──────────────────────────────────────────────────────────┐
 * │ ROYAL BLUE HEADER (bg-primary = #2950DA)                 │
 * │                                                          │
 * │  [←]  [N] Najim.Sales       [illustration]               │
 * │                                                          │
 * │           Contact  >  Payment                             │
 * │      (animated dark pill behind active step)             │
 * └──────────────────────────────────────────────────────────┘
 * ┌──────────────────────────────────────────────────────────┐
 * │ WHITE BODY (bg-surface, rounded-t-lg, overlaps header)   │
 * │                                                          │
 * │  ...scrollable content...                                │
 * │                                                          │
 * └──────────────────────────────────────────────────────────┘
 * ┌──────────────────────────────────────────────────────────┐
 * │ STICKY FOOTER (bg-surface, border-top)                  │
 * │  ₹29,500  View Details ⌄      [ Continue → ]            │
 * └──────────────────────────────────────────────────────────┘
 *
 * Key Razorpay design tokens used:
 * - bg-primary: #2950DA (royal blue header)
 * - text-on-primary: #FFFFFF (white text on blue)
 * - bg-surface: #FFFFFF (white body)
 * - text-on-surface: #0B1437 (dark blue-black text)
 * - Merchant avatar: h-12 w-12 rounded-[25%] (squircle), border-on-primary/15, bg-on-primary/5
 * - Merchant name: font-heading text-2xl font-semibold text-on-primary
 * - Stepper: max-w-320px, gap-4, active step font-semibold with animated pill bg
 * - Body: rounded-t-lg, -mt to overlap header
 * - CTA: bg-cta text-on-cta hover:bg-cta-hover, rounded-lg h-11 font-heading text-lg font-semibold w-full
 */
export default function PaymentLayout({
  currentStep,
  onBack,
  stickyFooter,
  children,
  noFooter = false,
}: PaymentLayoutProps) {
  // We use Contact + Payment (skip Address since this is a digital course)
  const steps = ['Contact', 'Payment'] as const;
  const activeIndex = currentStep === 'contact' ? 0 : 1;

  // Refs for measuring step positions to animate the pill background
  const trackRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    width: number;
  } | null>(null);

  // Compute the pill background position to cover the active step
  useEffect(() => {
    const updatePill = () => {
      const track = trackRef.current;
      const step = stepRefs.current[activeIndex];
      if (!track || !step) return;
      const trackRect = track.getBoundingClientRect();
      const stepRect = step.getBoundingClientRect();
      setPillStyle({
        left: stepRect.left - trackRect.left,
        width: stepRect.width,
      });
    };
    // Run after layout settles
    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [activeIndex]);

  return (
    <div
      className="payment-flow fixed inset-0 z-50 flex flex-col"
      style={{ backgroundColor: 'var(--rz-primary)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Secure payment checkout"
    >
      {/* ===== HEADER — royal blue with brand + animated stepper ===== */}
      <header
        className="flex-shrink-0 text-white relative overflow-hidden z-20"
        style={{ backgroundColor: 'var(--rz-primary)' }}
      >
        {/* Status-bar-style spacer for mobile (visual only) */}
        <div className="h-6" aria-hidden />

        {/* Top row — back arrow, brand avatar, brand name, illustration */}
        <div className="flex items-center gap-2 p-3 relative">
          {/* Back button — transparent with white chevron */}
          <button
            onClick={onBack}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-white hover:bg-white/10 transition-all"
            aria-label="Go back"
            title="Go back"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.5} />
          </button>

          {/* Merchant avatar — squircle with letter N */}
          <div
            className="z-[1] flex items-center justify-center overflow-hidden font-bold uppercase text-white"
            style={{
              height: '48px',
              minHeight: '48px',
              width: '48px',
              minWidth: '48px',
              borderRadius: '25%', // rounded-[25%] = squircle
              border: '1px solid rgba(255, 255, 255, 0.15)',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              fontFamily: 'var(--font-display)',
              fontSize: '24px', // text-2xl
            }}
            aria-hidden
          >
            N
          </div>

          {/* Merchant name */}
          <div
            className="flex min-w-0 flex-1 flex-col items-start text-center truncate"
            data-testid="merchantName"
          >
            <div
              className="max-w-full font-semibold text-white truncate"
              title="Najim.Sales"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '24px', // text-2xl
                lineHeight: '1.25',
              }}
            >
              Najim<span className="font-normal">.Sales</span>
            </div>
          </div>

          {/* Decorative illustration on the right */}
          <div className="flex items-center gap-1 opacity-90 ml-auto" aria-hidden>
            <svg width="64" height="44" viewBox="0 0 64 44" fill="none">
              <rect x="6" y="14" width="22" height="22" rx="2" fill="white" fillOpacity="0.18" />
              <rect x="10" y="10" width="14" height="8" rx="1.5" fill="white" fillOpacity="0.28" />
              <rect x="36" y="6" width="22" height="30" rx="2" fill="white" fillOpacity="0.18" />
              <path d="M40 6 V3 a6 6 0 0 1 14 0 V6" stroke="white" strokeOpacity="0.5" strokeWidth="1.5" fill="none" />
              <circle cx="47" cy="22" r="2" fill="white" fillOpacity="0.6" />
            </svg>
          </div>
        </div>

        {/* Stepper row — Contact > Payment with animated pill background */}
        <div
          ref={trackRef}
          className="rz-stepper-track"
        >
          {/* Animated pill background (positioned via JS) */}
          {pillStyle && (
            <div
              className="rz-step-pill-bg"
              style={{
                left: `${pillStyle.left}px`,
                width: `${pillStyle.width}px`,
              }}
              aria-hidden
            />
          )}

          {/* Step 1 — Contact */}
          <button
            ref={(el) => { stepRefs.current[0] = el; }}
            className={`rz-step ${activeIndex === 0 ? 'is-active' : ''}`}
            type="button"
            aria-current={activeIndex === 0 ? 'step' : undefined}
          >
            <span className="flex justify-center" style={{ basis: '3.5rem' }}>
              Contact
            </span>
          </button>

          {/* Chevron between steps */}
          <span className="rz-step-chevron" aria-hidden>
            <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
          </span>

          {/* Step 2 — Payment */}
          <button
            ref={(el) => { stepRefs.current[1] = el; }}
            className={`rz-step ${activeIndex === 1 ? 'is-active' : ''}`}
            type="button"
            aria-current={activeIndex === 1 ? 'step' : undefined}
          >
            <span className="flex justify-center" style={{ basis: '3.5rem' }}>
              Payment
            </span>
          </button>
        </div>
      </header>

      {/* ===== BODY — scrollable, white, with rounded top corners overlapping header ===== */}
      <div
        className="flex-1 overflow-y-auto relative z-10"
        style={{
          backgroundColor: 'var(--rz-surface)',
          borderTopLeftRadius: '8px', // rounded-t-lg
          borderTopRightRadius: '8px',
          marginTop: '-8px', // overlap header
          paddingBottom: noFooter ? '0' : '96px', // room for sticky footer
        }}
      >
        <div className="step-enter">{children}</div>
      </div>

      {/* ===== STICKY FOOTER — price + Continue button ===== */}
      {!noFooter && stickyFooter && (
        <div
          className="flex-shrink-0 z-50"
          style={{
            backgroundColor: 'var(--rz-surface)',
            borderTop: '1px solid #E5E7EB',
            padding: '16px',
            boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.04)',
          }}
        >
          {stickyFooter}
        </div>
      )}
    </div>
  );
}
