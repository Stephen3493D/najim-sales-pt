'use client';

import { useState, useCallback } from 'react';
import PaymentLayout from './PaymentLayout';
import StepContact from './StepContact';
import StepPaymentMethod from './StepPaymentMethod';
import StepCardEntry from './StepCardEntry';
import StepBankRedirect from './StepBankRedirect';
import StepPaymentSuccess from './StepPaymentSuccess';
import StepPaymentFailed from './StepPaymentFailed';
import ContinueButton from './ContinueButton';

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
        stickyFooter={
          <Footer
            amount={amount}
            ctaLabel="Continue"
            ctaDisabled={phone.replace(/\D/g, '').length !== 10}
            onCta={() => setStep('payment')}
          />
        }
      >
        <StepContact
          email={email}
          onEmailChange={setEmail}
          phone={phone}
          onPhoneChange={setPhone}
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

/* Sticky footer — exact Razorpay bottom-container layout */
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
  /** Whether to show price + View Details on the left (default: false for contact step) */
  showPrice?: boolean;
}) {
  if (!showPrice) {
    // Contact step — full-width Continue button (matches Razorpay reference)
    return (
      <div
        id="bottom-container"
        style={{ backgroundColor: 'var(--rz-surface)', padding: '16px' }}
      >
        <ContinueButton
          label={ctaLabel}
          disabled={ctaDisabled}
          onClick={onCta}
          fullWidth={true}
        />
      </div>
    );
  }

  // Payment/card step — price on left, Continue on right
  return (
    <div
      id="bottom-container"
      className="flex items-center justify-between gap-3"
      style={{ backgroundColor: 'var(--rz-surface)', padding: '16px' }}
    >
      <div>
        <div
          className="font-bold tabular-nums"
          style={{
            color: 'var(--rz-on-surface)',
            fontSize: '18px',
            fontFamily: 'var(--font-display)',
          }}
        >
          {formatINR(amount)}
        </div>
        <button
          className="text-xs hover:opacity-70 transition-opacity"
          style={{ color: 'var(--rz-on-surface)', opacity: 0.6 }}
        >
          View Details ⌄
        </button>
      </div>
      <ContinueButton
        label={ctaLabel}
        disabled={ctaDisabled}
        onClick={onCta}
        fullWidth={false}
      />
    </div>
  );
}
