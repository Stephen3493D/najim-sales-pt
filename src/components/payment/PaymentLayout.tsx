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
 * Payment checkout shell closely matching the supplied mobile reference.
 * Merchant-specific values are intentionally kept as Najim Sales.
 */
export default function PaymentLayout({
  currentStep,
  onBack,
  stickyFooter,
  children,
  noFooter = false,
}: PaymentLayoutProps) {
  const activeIndex = currentStep === 'contact' ? 0 : 2;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ backgroundColor: '#FFFFFF' }}
      role="dialog"
      aria-modal="true"
      aria-label="Secure payment checkout"
    >
      <style>{`
        .payment-reference-shell { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
        .payment-reference-shell .rz-screen-container {
          box-sizing: border-box !important;
          width: 100% !important;
          max-width: none !important;
          padding: 20px 24px 24px !important;
          margin: 0 !important;
          background: #fff !important;
        }
        .payment-reference-shell .rz-h3 {
          display: block !important;
          margin: 0 0 18px !important;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
          font-size: 24px !important;
          line-height: 1.2 !important;
          font-weight: 600 !important;
          color: #071130 !important;
        }
        .payment-reference-shell .rz-flex-between:first-child {
          min-height: 34px !important;
          align-items: flex-start !important;
        }
        .payment-reference-shell .rz-account-menu-wrap {
          margin: -1px 0 0 auto !important;
        }
        .payment-reference-shell .rz-account-menu-btn {
          width: 34px !important;
          height: 34px !important;
          border-radius: 11px !important;
          padding: 8px !important;
          background: rgba(8, 18, 45, 0.10) !important;
        }
        .payment-reference-shell .rz-offer-scroller {
          margin-bottom: 40px !important;
        }
        .payment-reference-shell .rz-offer-label {
          font-size: 16px !important;
          color: #071130 !important;
          opacity: .70 !important;
        }
        .payment-reference-shell .rz-offer-scroller-row {
          margin-top: 6px !important;
          padding-top: 0 !important;
          padding-bottom: 0 !important;
          margin-left: 0 !important;
          margin-right: 0 !important;
          padding-left: 0 !important;
          padding-right: 0 !important;
          gap: 10px !important;
          overflow: hidden !important;
        }
        .payment-reference-shell .rz-offer-card {
          width: calc(100% - 115px) !important;
          margin-right: 0 !important;
        }
        .payment-reference-shell .rz-offer-card-inner {
          background: #f7e3e5 !important;
          border-radius: 20px !important;
          height: 44px !important;
        }
        .payment-reference-shell .rz-view-all-inner {
          background: #eef1fb !important;
          border-radius: 20px !important;
          height: 44px !important;
          padding-right: 12px !important;
        }
        .payment-reference-shell .rz-view-all-row { height: 44px !important; }
        .payment-reference-shell .rz-view-all-btn { flex-grow: 0 !important; min-width: 105px !important; }
        .payment-reference-shell .rz-all-options-label {
          margin: 0 0 14px !important;
          font-size: 18px !important;
          font-weight: 500 !important;
          color: rgba(8, 18, 45, .75) !important;
        }
        .payment-reference-shell .rz-payment-card {
          width: 100% !important;
          border-radius: 12px !important;
          overflow: hidden !important;
          background: #fff !important;
          border: 1px solid rgba(8, 18, 45, .13) !important;
        }
        .payment-reference-shell .rz-method-row {
          min-height: 46px !important;
          padding: 10px 16px !important;
          gap: 12px !important;
        }
        .payment-reference-shell .rz-method-row--first {
          min-height: 72px !important;
        }
        .payment-reference-shell .rz-method-title { font-size: 17px !important; }
        .payment-reference-shell .rz-method-icon { color: #2950DB !important; }
        .payment-reference-shell .rz-offer-badge { font-size: 15px !important; }
        .payment-reference-shell .rz-upi-options { background: #f7f7fc !important; }
        .payment-reference-shell .rz-upi-qr-container { background: #f7f7fc !important; border-radius: 0 !important; }
        .payment-reference-shell .rz-qr-flex { height: 122px !important; padding: 8px 12px 8px 18px !important; }
        .payment-reference-shell .rz-qr-left { min-width: 150px !important; }
        .payment-reference-shell .rz-qr-box { width: 120px !important; height: 120px !important; }
        .payment-reference-shell .rz-qr-right { margin-left: 18px !important; }
        .payment-reference-shell .rz-scan-text { font-size: 16px !important; line-height: 1.25 !important; }
        .payment-reference-shell .rz-show-qr-btn { color: #111827 !important; background: #fff !important; border-color: rgba(17,24,39,.08) !important; }
        .payment-reference-shell .payment-footer { background: #fff !important; }
        .payment-reference-shell .payment-footer > div { gap: 12px !important; }
        .payment-reference-shell .payment-footer > div > div:first-child > div:first-child {
          font-size: 20px !important;
          font-weight: 700 !important;
          color: #111827 !important;
        }
        .payment-reference-shell .payment-footer > div > button:last-child {
          background: #050514 !important;
          min-width: 175px !important;
          height: 56px !important;
          border-radius: 11px !important;
          font-size: 18px !important;
          font-weight: 600 !important;
          box-shadow: none !important;
        }
      `}</style>

      <header
        className="flex-shrink-0 relative"
        style={{
          backgroundColor: '#2950DB',
          height: '145px',
          minHeight: '145px',
        }}
      >
        <div
          className="flex items-center"
          style={{
            height: '82px',
            padding: '12px 20px 8px 16px',
            gap: '11px',
          }}
        >
          <button
            onClick={onBack}
            className="flex items-center justify-center"
            style={{
              width: '36px',
              height: '36px',
              color: '#FFFFFF',
              border: 0,
              background: 'transparent',
              padding: 0,
              cursor: 'pointer',
            }}
            aria-label="Go back"
          >
            <ChevronLeft className="h-7 w-7" strokeWidth={2.2} />
          </button>

          <div
            className="flex items-center justify-center font-bold"
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '15px',
              border: '1px solid rgba(255,255,255,.22)',
              backgroundColor: 'rgba(255,255,255,.06)',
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
              fontSize: '24px',
              lineHeight: 1,
              fontWeight: 600,
              color: '#FFFFFF',
              fontFamily: 'var(--font-display)',
              letterSpacing: '-0.3px',
              whiteSpace: 'nowrap',
            }}
          >
            Najim Sales
          </div>

          <div className="ml-auto flex items-center" aria-hidden style={{ opacity: .95 }}>
            <svg width="92" height="60" viewBox="0 0 92 60" fill="none">
              <rect x="4" y="30" width="30" height="22" rx="2" fill="white" fillOpacity="0.18" />
              <rect x="54" y="7" width="29" height="43" rx="2" fill="white" fillOpacity="0.17" />
              <rect x="59" y="3" width="18" height="7" rx="1.5" fill="white" fillOpacity="0.30" />
              <path d="M61 3V1.5C61 .67 61.67 0 62.5 0h11c.83 0 1.5.67 1.5 1.5V3" stroke="white" strokeOpacity="0.5" strokeWidth="1.2" />
              <circle cx="68.5" cy="29" r="2.4" fill="white" fillOpacity="0.62" />
              <rect x="22" y="24" width="20" height="6" rx="1.5" fill="white" fillOpacity="0.22" transform="rotate(-18 22 24)" />
              <rect x="27" y="17" width="13" height="7" rx="1.5" fill="white" fillOpacity="0.28" transform="rotate(-18 27 17)" />
            </svg>
          </div>
        </div>

        <div
          className="flex items-center justify-center"
          style={{
            height: '63px',
            padding: '7px 16px 12px',
            gap: '7px',
          }}
        >
          {[
            { label: 'Contact', index: 0 },
            { label: 'Address', index: 1 },
            { label: 'Payment', index: 2 },
          ].map((item, index) => (
            <div key={item.label} className="flex items-center" style={{ gap: '7px' }}>
              {index > 0 && (
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} style={{ color: '#FFFFFF', opacity: 0.9 }} />
              )}
              <span
                style={{
                  fontSize: '15px',
                  lineHeight: '18px',
                  fontWeight: activeIndex === item.index ? 600 : 400,
                  color: '#FFFFFF',
                  opacity: activeIndex === item.index ? 1 : 0.78,
                  padding: activeIndex === item.index ? '10px 18px' : '10px 7px',
                  borderRadius: '20px',
                  backgroundColor: activeIndex === item.index ? 'rgba(15,47,154,.42)' : 'transparent',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </header>

      <div
        className="payment-reference-shell flex-1 overflow-y-auto"
        style={{
          backgroundColor: '#FFFFFF',
          borderTopLeftRadius: '9px',
          borderTopRightRadius: '9px',
          marginTop: '-1px',
          paddingBottom: noFooter ? '0' : stickyFooter ? '0' : '24px',
        }}
      >
        {children}
      </div>

      {!noFooter && stickyFooter && (
        <div
          className="payment-reference-shell payment-footer flex-shrink-0"
          style={{
            backgroundColor: '#FFFFFF',
            padding: '12px 20px 12px',
            paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
            minHeight: '88px',
            borderTop: '1px solid #E5E7EB',
            boxShadow: '0 -4px 10px -8px rgba(0,0,0,.16)',
          }}
        >
          {stickyFooter}
        </div>
      )}
    </div>
  );
}
