'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaymentLayoutProps {
  currentStep: 'contact' | 'payment' | 'card';
  onBack: () => void;
  stickyFooter?: React.ReactNode;
  children: React.ReactNode;
  noFooter?: boolean;
  /** Optional top bar (e.g. browser URL bar) rendered ABOVE the blue header */
  topBar?: React.ReactNode;
  /** Unique key per page to trigger slide animation (e.g. 'payment-methods' vs 'card-entry') */
  slideKey?: string;
  /** When true, render children WITHOUT the slide-from-right animation.
   *  Used by error/decline pages that should appear instantly (no slide). */
  noSlide?: boolean;
}

/**
 * Razorpay payment flow layout — matches reference image exactly.
 *
 * Structure:
 * - BLUE HEADER (#4355E4) — back arrow + brand avatar (N circle) + "Navi Technologies Limited"
 *   + decorative illustration
 * - STEPPER — Contact > Address > Payment (active step in white pill on blue)
 * - GRAY BODY (#F6F7FB) — scrollable content (children)
 * - Optional sticky footer for payment method / card steps
 *
 * For contact step, the Continue button is part of the body (not sticky)
 * to match the reference image exactly.
 */
export default function PaymentLayout({
  currentStep,
  onBack,
  stickyFooter,
  children,
  noFooter = false,
  topBar,
  slideKey,
  noSlide = false,
}: PaymentLayoutProps) {
  const steps = ['Contact', 'Payment'] as const;
  const activeIndex = currentStep === 'contact' ? 0 : 1;
  // Use slideKey if provided, otherwise fall back to currentStep
  const animKey = slideKey || currentStep;

  return (
    <div
      className="payment-flow fixed inset-0 z-50 flex flex-col"
      style={{ backgroundColor: '#F5F6FA', overflow: 'hidden' }}
      role="dialog"
      aria-modal="true"
      aria-label="Secure payment checkout"
    >
      {/* ===== Optional top bar (e.g. faux browser URL bar) ===== */}
      {topBar}

      {/* ===== BLUE HEADER — darker royal blue #3B5AFB ===== */}
      <header
        className="flex-shrink-0 relative"
        style={{ backgroundColor: '#3B5AFB' }}
      >
        {/* Top nav row — back arrow + brand avatar + name + illustration */}
        <div
          className="flex items-center"
          style={{ padding: '16px', gap: '12px' }}
        >
          {/* Back arrow */}
          <button
            onClick={onBack}
            className="flex items-center justify-center"
            style={{
              width: '32px',
              height: '32px',
              color: '#FFFFFF',
            }}
            aria-label="Go back"
          >
            <ChevronLeft className="h-6 w-6" strokeWidth={2.5} />
          </button>

          {/* Brand avatar — rounded box with letter N */}
          <div
            className="flex items-center justify-center font-bold"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              color: '#FFFFFF',
              fontSize: '18px',
              fontFamily: 'var(--font-display)',
            }}
            aria-hidden
          >
            N
          </div>

          {/* Brand name */}
          <div
            style={{
              fontSize: '20px',
              fontWeight: 600,
              color: '#FFFFFF',
              fontFamily: 'var(--font-display)',
            }}
          >
            Najim<span style={{ fontWeight: 400 }}>.Sales</span>
          </div>

          {/* Decorative illustration on right */}
          <div className="ml-auto flex items-center opacity-90" aria-hidden>
            <svg width="80" height="56" viewBox="0 0 80 56" fill="none">
              <rect x="8" y="18" width="28" height="28" rx="2" fill="white" fillOpacity="0.18" />
              <rect x="12" y="12" width="20" height="10" rx="1.5" fill="white" fillOpacity="0.28" />
              <rect x="44" y="6" width="28" height="40" rx="2" fill="white" fillOpacity="0.18" />
              <path
                d="M50 6 V3 a7 7 0 0 1 16 0 V6"
                stroke="white"
                strokeOpacity="0.5"
                strokeWidth="1.5"
                fill="none"
              />
              <circle cx="58" cy="28" r="2.5" fill="white" fillOpacity="0.6" />
            </svg>
          </div>
        </div>

        {/* Stepper — Contact > Payment (active step = white pill, rounded-full) */}
        <div
          className="flex items-center justify-center"
          style={{
            padding: '0 16px 20px',
            gap: '12px',
          }}
        >
          {/* Contact step */}
          <span
            style={{
              fontSize: '14px',
              fontWeight: activeIndex === 0 ? 600 : 400,
              color: '#FFFFFF',
              opacity: activeIndex === 0 ? 1 : 0.7,
              padding: activeIndex === 0 ? '6px 16px' : '6px 0',
              borderRadius: '9999px', /* full pill */
              backgroundColor: activeIndex === 0 ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
              transition: 'all 0.3s ease',
            }}
          >
            Contact
          </span>

          {/* Chevron */}
          <ChevronRight className="h-3 w-3" strokeWidth={2.5} style={{ color: '#FFFFFF', opacity: 0.7 }} />

          {/* Payment step */}
          <span
            style={{
              fontSize: '14px',
              fontWeight: activeIndex === 1 ? 600 : 400,
              color: '#FFFFFF',
              opacity: activeIndex === 1 ? 1 : 0.7,
              padding: activeIndex === 1 ? '6px 16px' : '6px 0',
              borderRadius: '9999px', /* full pill */
              backgroundColor: activeIndex === 1 ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
              transition: 'all 0.3s ease',
            }}
          >
            Payment
          </span>
        </div>
      </header>

      {/* ===== BODY — gray background, scrollable, no scrollbar ===== */}
      <div
        className="flex-1 overflow-y-auto"
        style={{
          backgroundColor: '#F5F6FA',
          paddingBottom: noFooter ? '0' : stickyFooter ? '0' : '24px',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          overflowX: 'hidden',
        }}
      >
        <div key={animKey} className={noSlide ? undefined : 'slide-from-right'}>
          {children}
        </div>
      </div>

      {/* ===== STICKY FOOTER (for payment method + card steps) ===== */}
      {!noFooter && stickyFooter && (
        <div
          className="flex-shrink-0"
          style={{
            backgroundColor: '#FFFFFF',
            padding: '12px 16px',
            paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
            borderTop: '1px solid #E5E7EB',
            boxShadow: '0 -4px 6px -1px rgba(0,0,0,0.05)',
          }}
        >
          {stickyFooter}
        </div>
      )}
    </div>
  );
}
