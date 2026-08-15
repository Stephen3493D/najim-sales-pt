'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import PaymentLayout from './PaymentLayout';
import StepContact from './StepContact';
import StepPaymentMethod from './StepPaymentMethod';
import StepCardEntry from './StepCardEntry';
import StepBankRedirect from './StepBankRedirect';
import StepPaymentSuccess from './StepPaymentSuccess';
import StepPaymentFailed from './StepPaymentFailed';

type Step =
  | 'contact'
  | 'payment'
  | 'card'
  | 'redirect'
  | 'success'
  | 'failed';

interface PaymentFlowProps {
  /** Cart total in INR paise-less integer */
  amount: number;
  /** User email passed from cart */
  initialEmail: string;
  /** Cart items (for receipt on success page) */
  cartItems: Array<{
    id: string;
    name: string;
    description: string;
    price: number;
    quantity: number;
  }>;
  /** Close the entire payment flow */
  onClose: () => void;
  /** Reset back to landing/cart */
  onComplete: (status: 'success' | 'failed' | 'cancelled') => void;
}

const formatINR = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);

export default function PaymentFlow({
  amount,
  initialEmail,
  cartItems,
  onClose,
  onComplete,
}: PaymentFlowProps) {
  const [step, setStep] = useState<Step>('contact');
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);

  const goBack = useCallback(() => {
    if (step === 'contact') {
      onClose();
    } else if (step === 'payment') {
      setStep('contact');
    } else if (step === 'card') {
      setStep('payment');
    } else if (step === 'failed') {
      setStep('payment');
    } else {
      // success / redirect — can't go back
      onClose();
    }
  }, [step, onClose]);

  // ===== Step: Contact =====
  if (step === 'contact') {
    return (
      <PaymentLayout
        currentStep="contact"
        onBack={goBack}
        noFooter
      >
        <StepContact
          email={email}
          onEmailChange={setEmail}
          phone={phone}
          onPhoneChange={setPhone}
          onContinue={() => setStep('payment')}
        />
      </PaymentLayout>
    );
  }

  // ===== Step: Payment Method =====
  if (step === 'payment') {
    return (
      <PaymentLayout
        currentStep="payment"
        onBack={goBack}
        stickyFooter={
          <Footer
            amount={amount}
            ctaLabel="Continue"
            ctaDisabled={!paymentMethod}
            showPrice={true}
            onCta={() => {
              // If user picked "card", go to card entry; otherwise simulate redirect
              if (paymentMethod === 'card') {
                setStep('card');
              } else {
                setStep('redirect');
              }
            }}
          />
        }
      >
        <StepPaymentMethod
          selected={paymentMethod}
          onSelect={setPaymentMethod}
        />
      </PaymentLayout>
    );
  }

  // ===== Step: Card Entry =====
  if (step === 'card') {
    return (
      <PaymentLayout
        currentStep="payment"
        onBack={goBack}
        stickyFooter={
          <Footer
            amount={amount}
            ctaLabel="Pay"
            showPrice={true}
            onCta={() => setStep('redirect')}
          />
        }
      >
        <StepCardEntry amount={amount} />
      </PaymentLayout>
    );
  }

  // ===== Step: Bank Redirect Loading =====
  if (step === 'redirect') {
    return (
      <StepBankRedirect
        amount={amount}
        onComplete={(result) => setStep(result === 'success' ? 'success' : 'failed')}
      />
    );
  }

  // ===== Step: Payment Success =====
  if (step === 'success') {
    return (
      <StepPaymentSuccess
        amount={amount}
        email={email}
        cartItems={cartItems}
        onDone={() => onComplete('success')}
      />
    );
  }

  // ===== Step: Payment Failed (with recovery) =====
  if (step === 'failed') {
    return (
      <PaymentLayout
        currentStep="payment"
        onBack={goBack}
        noFooter
      >
        <StepPaymentFailed
          amount={amount}
          onRetry={() => setStep('redirect')}
          onBack={goBack}
          onClose={onClose}
        />
      </PaymentLayout>
    );
  }

  return null;
}

/* Sticky footer — exact Razorpay bottom bar: price on left + full-width Continue on right */
function Footer({
  amount,
  ctaLabel,
  ctaDisabled = false,
  onCta,
  showPrice = false,
}: {
  amount: number;
  ctaLabel: string;
  ctaDisabled?: boolean;
  onCta: () => void;
  showPrice?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = () => {
    if (ctaDisabled || loading) return;
    setLoading(true);
    timerRef.current = setTimeout(() => {
      onCta();
      timerRef.current = setTimeout(() => setLoading(false), 100);
    }, 1500);
  };

  if (!showPrice) {
    // Contact step — full-width Continue button
    return (
      <button
        onClick={handleClick}
        disabled={ctaDisabled || loading}
        style={{
          width: '100%',
          height: '56px',
          borderRadius: '12px',
          backgroundColor: '#111827',
          color: '#FFFFFF',
          fontSize: '16px',
          fontWeight: 600,
          borderWidth: 0,
          cursor: ctaDisabled || loading ? 'not-allowed' : 'pointer',
          opacity: ctaDisabled || loading ? 0.5 : 1,
          boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
        }}
        aria-busy={loading}
      >
        {loading ? (
          <span className="btn-loader" aria-hidden>
            <span className="btn-loader-dot" />
            <span className="btn-loader-dot" />
            <span className="btn-loader-dot" />
          </span>
        ) : (
          ctaLabel
        )}
      </button>
    );
  }

  // Payment/card step — price on left, Continue on right
  return (
    <div className="flex items-center justify-between" style={{ gap: '12px' }}>
      {/* Left — price + View Details */}
      <div>
        <div
          style={{
            fontSize: '20px',
            fontWeight: 700,
            color: '#111827',
            lineHeight: '1.2',
          }}
        >
          {formatINR(amount)}
        </div>
        <button
          className="flex items-center"
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: '#6B7280',
            borderWidth: 0,
            background: 'none',
            cursor: 'pointer',
            padding: 0,
            marginTop: '2px',
          }}
        >
          View Details
          <ChevronUpIcon />
        </button>
      </div>

      {/* Right — Continue button */}
      <button
        onClick={handleClick}
        disabled={ctaDisabled || loading}
        style={{
          height: '48px',
          minWidth: '140px',
          borderRadius: '12px',
          backgroundColor: '#111827',
          color: '#FFFFFF',
          fontSize: '16px',
          fontWeight: 600,
          borderWidth: 0,
          cursor: ctaDisabled || loading ? 'not-allowed' : 'pointer',
          opacity: ctaDisabled || loading ? 0.5 : 1,
          padding: '0 24px',
        }}
        aria-busy={loading}
      >
        {loading ? (
          <span className="btn-loader" aria-hidden>
            <span className="btn-loader-dot" />
            <span className="btn-loader-dot" />
            <span className="btn-loader-dot" />
          </span>
        ) : (
          ctaLabel
        )}
      </button>
    </div>
  );
}

function ChevronUpIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden style={{ marginLeft: '4px' }}>
      <path
        d="M6 15 L12 9 L18 15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
