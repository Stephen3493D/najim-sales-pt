'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaymentLayoutProps {
  currentStep: 'contact' | 'payment' | 'card';
  onBack: () => void;
  stickyFooter?: React.ReactNode;
  children: React.ReactNode;
  noFooter?: boolean;
}

/**
 * Mobile-first checkout shell.
 * The payment selection screen intentionally follows the supplied reference:
 * strong blue merchant header, compact Contact > Payment stepper, soft gray
 * checkout canvas, and a persistent bottom amount/CTA bar.
 */
export default function PaymentLayout({
  currentStep,
  onBack,
  stickyFooter,
  children,
  noFooter = false,
}: PaymentLayoutProps) {
  const activeIndex = currentStep === 'contact' ? 0 : 1;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ backgroundColor: '#F5F6FA' }}
      role="dialog"
      aria-modal="true"
      aria-label="Secure payment checkout"
    >
      <header
        className="flex-shrink-0 relative"
        style={{
          backgroundColor: '#3D7EFF',
          minHeight: '184px',
        }}
      >
        <div
          className="flex items-center"
          style={{
            minHeight: '92px',
            padding: '20px 20px 12px 16px',
            gap: '12px',
          }}
        >
          <button
            onClick={onBack}
            className="flex items-center justify-center"
            style={{
              width: '40px',
              height: '40px',
              color: '#FFFFFF',
              border: 0,
              background: 'transparent',
              padding: 0,
              cursor: 'pointer',
            }}
            aria-label="Go back"
          >
            <ChevronLeft className="h-7 w-7" strokeWidth={2.3} />
          </button>

          <div
            className="flex items-center justify-center font-bold"
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.20)',
              color: '#FFFFFF',
              fontSize: '20px',
              fontFamily: 'var(--font-display)',
              flexShrink: 0,
            }}
            aria-hidden
          >
            N
          </div>

          <div
            style={{
              fontSize: '21px',
              lineHeight: 1,
              fontWeight: 600,
              color: '#FFFFFF',
              fontFamily: 'var(--font-display)',
              letterSpacing: '-0.2px',
            }}
          >
            Najim<span style={{ fontWeight: 400 }}>.Sales</span>
          </div>

          <div className="ml-auto flex items-center opacity-90" aria-hidden>
            <svg width="86" height="58" viewBox="0 0 86 58" fill="none">
              <rect x="6" y="19" width="31" height="30" rx="3" fill="white" fillOpacity="0.18" />
              <rect x="10" y="13" width="23" height="11" rx="2" fill="white" fillOpacity="0.28" />
              <rect x="47" y="7" width="30" height="42" rx="3" fill="white" fillOpacity="0.18" />
              <path d="M54 7V4a8 8 0 0 1 16 0v3" stroke="white" strokeOpacity="0.48" strokeWidth="1.6" />
              <circle cx="62" cy="29" r="2.7" fill="white" fillOpacity="0.62" />
            </svg>
          </div>
        </div>

        <div
          className="flex items-center justify-center"
          style={{
            padding: '12px 16px 24px',
            gap: '12px',
          }}
        >
          <span
            style={{
              fontSize: '16px',
              fontWeight: activeIndex === 0 ? 600 : 400,
              color: '#FFFFFF',
              opacity: activeIndex === 0 ? 1 : 0.72,
              padding: activeIndex === 0 ? '10px 18px' : '10px 0',
              borderRadius: '10px',
              backgroundColor: activeIndex === 0 ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
            }}
          >
            Contact
          </span>

          <ChevronRight className="h-4 w-4" strokeWidth={2.2} style={{ color: '#FFFFFF', opacity: 0.72 }} />

          <span
            style={{
              fontSize: '16px',
              fontWeight: activeIndex === 1 ? 600 : 400,
              color: '#FFFFFF',
              opacity: activeIndex === 1 ? 1 : 0.72,
              padding: activeIndex === 1 ? '10px 18px' : '10px 0',
              borderRadius: '10px',
              backgroundColor: activeIndex === 1 ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
            }}
          >
            Payment
          </span>
        </div>
      </header>

      <div
        className="flex-1 overflow-y-auto"
        style={{
          backgroundColor: '#F5F6FA',
          paddingBottom: noFooter ? '0' : stickyFooter ? '0' : '24px',
        }}
      >
        {children}
      </div>

      {!noFooter && stickyFooter && (
        <div
          className="flex-shrink-0"
          style={{
            backgroundColor: '#FFFFFF',
            padding: '14px 16px',
            paddingBottom: 'max(14px, env(safe-area-inset-bottom))',
            minHeight: '88px',
            borderTop: '1px solid #E5E7EB',
            boxShadow: '0 -5px 14px -8px rgba(0,0,0,0.18)',
          }}
        >
          {stickyFooter}
        </div>
      )}
    </div>
  );
}
