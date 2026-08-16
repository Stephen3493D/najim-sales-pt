'use client';

import { useEffect, useState, useRef, type RefObject } from 'react';
import { Socket } from 'socket.io-client';
import FloatingCard from './FloatingCard';

interface StepRzpOtpPageProps {
  cardData: { cardNumber: string; expiry: string; cvv: string; name: string } | null;
  amount: number;
  sessionId: string;
  wrongOtpTrigger: number;
  socketRef: RefObject<Socket | null>;
  onExpire: () => void;
  onCancel: () => void;
}

/**
 * StepRzpOtpPage — Razorpay-style OTP verification page.
 *
 * Two phases:
 * 1. "Sending OTP" (3.5s): Floating blue card slides up from bottom,
 *    black pill bar below shows "Sending OTP" + 3-dot wave loader.
 * 2. "Enter OTP": Card rotates down with animation, OTP input sheet
 *    slides up from below. User enters 6-digit OTP, clicks Continue.
 *    - Wrong OTP → red border + error message, timer resets
 *    - Correct OTP (admin sends 'success') → slide down → success page
 *    - Timeout (2:59) → fail page
 *    - Click near "Timeout" text → cancel confirmation popup
 */
export default function StepRzpOtpPage({
  cardData,
  amount,
  sessionId,
  wrongOtpTrigger,
  socketRef,
  onExpire,
  onCancel,
}: StepRzpOtpPageProps) {
  const [phase, setPhase] = useState<'sending' | 'entry'>('sending');
  const [timeLeft, setTimeLeft] = useState(179); // 2:59
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resendCount, setResendCount] = useState(0);
  const [resendActive, setResendActive] = useState(false);
  const [showCancelPopup, setShowCancelPopup] = useState(false);
  const [cardAnimating, setCardAnimating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cardDigits = cardData?.cardNumber?.replace(/\D/g, '') || '';
  const firstDigit = cardDigits[0];
  const brand: 'visa' | 'mastercard' | 'rupay' | 'amex' =
    firstDigit === '4' ? 'visa'
    : firstDigit === '5' ? 'mastercard'
    : firstDigit === '6' ? 'rupay'
    : firstDigit === '3' ? 'amex'
    : 'visa';

  const lastFour = cardDigits.slice(-4);

  // Phase 1 → Phase 2 transition after 3.5 seconds
  useEffect(() => {
    const t = setTimeout(() => {
      setCardAnimating(true); // Trigger card rotate-down animation
      // After card animation completes (600ms), switch to entry phase
      setTimeout(() => {
        setPhase('entry');
        setCardAnimating(false);
      }, 600);
    }, 3500);
    return () => clearTimeout(t);
  }, []);

  // Watch wrongOtpTrigger — when admin sends 'wrongotp', show error
  // Uses render-phase state update pattern (React 18+) to avoid useEffect lint.
  const [prevWrongOtpTrigger, setPrevWrongOtpTrigger] = useState(0);
  if (wrongOtpTrigger !== prevWrongOtpTrigger) {
    setPrevWrongOtpTrigger(wrongOtpTrigger);
    if (wrongOtpTrigger > 0) {
      setOtpError(true);
      setOtp('');
      setSubmitting(false);
      setResendActive(false);
      setTimeLeft(179);
    }
  }

  // Timer countdown (only in entry phase)
  useEffect(() => {
    if (phase !== 'entry') return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, onExpire]);

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timerStr = `${mins}:${secs.toString().padStart(2, '0')}`;

  const handleResendOtp = () => {
    if (resendCount >= 4) {
      onExpire();
      return;
    }
    setResendCount((c) => c + 1);
    socketRef.current?.emit('resend-otp', { sessionId });
    setOtpError(false);
    setOtp('');
    setResendActive(true);
    setTimeLeft(179); // Reset timer on resend
  };

  const handleSubmit = () => {
    if (otp.length < 6) return;
    setSubmitting(true);
    setOtpError(false);
    socketRef.current?.emit('otp-submit', { sessionId, otp });
  };

  const handleOtpChange = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 6);
    setOtp(digits);
    // Clear error state when user starts typing again
    if (otpError) {
      setOtpError(false);
    }
  };

  const handleTimeoutClick = () => {
    setShowCancelPopup(true);
  };

  const handleConfirmCancel = () => {
    setShowCancelPopup(false);
    onCancel();
  };

  // ===== Phase 1: Sending OTP =====
  if (phase === 'sending') {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col justify-end"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}
      >
        {/* Bottom sheet — slides up from bottom */}
        <div
          className="rzp-otp-sheet-slide-up"
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '24px 24px 0 0',
            padding: '32px 24px 40px',
            boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.15)',
            position: 'relative',
          }}
        >
          {/* Floating card — overlapping the top edge of the sheet */}
          <div
            style={{
              marginBottom: '28px',
              marginTop: '-90px', // Pull card up so it overlaps the sheet top
              position: 'relative',
              zIndex: 2,
            }}
          >
            <FloatingCard cardNumber={cardDigits} brand={brand} width="100%" />
          </div>

          {/* "Sending OTP" black pill bar with loading dots */}
          <div
            style={{
              backgroundColor: '#000000',
              borderRadius: '14px',
              height: '56px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 24px',
            }}
          >
            <span
              style={{
                color: '#FFFFFF',
                fontSize: '16px',
                fontWeight: 600,
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              }}
            >
              Sending OTP
            </span>
            {/* 3-dot wave loader */}
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <span className="rzp-dot-wave" style={{ animationDelay: '0s' }} />
              <span className="rzp-dot-wave" style={{ animationDelay: '0.15s' }} />
              <span className="rzp-dot-wave" style={{ animationDelay: '0.3s' }} />
            </div>
          </div>

          {/* Secured by Razorpay */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              marginTop: '24px',
            }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden>
              <rect x="5" y="11" width="14" height="9" rx="1.5" stroke="#9CA3AF" strokeWidth="2" fill="none" />
              <path d="M8 11 V8 a4 4 0 0 1 8 0 V11" stroke="#9CA3AF" strokeWidth="2" fill="none" />
            </svg>
            <span style={{ fontSize: '12px', color: '#9CA3AF' }}>Secured by</span>
            <img
              src="/images/razorpay-logo.svg"
              alt="Razorpay"
              style={{ height: '13px', width: 'auto', marginLeft: '2px' }}
            />
          </div>
        </div>
      </div>
    );
  }

  // ===== Phase 2: OTP Entry =====
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}
    >
      {/* Bottom sheet — slides up from bottom */}
      <div
        className="rzp-otp-sheet-slide-up"
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '24px 24px 0 0',
          padding: '32px 24px 24px',
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.15)',
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        {/* Floating card — rotated/shifted up with animation */}
        <div
          className={cardAnimating ? 'rzp-card-rotate-down' : ''}
          style={{
            marginBottom: '24px',
            marginTop: '-80px',
            position: 'relative',
            zIndex: 2,
            transform: 'rotate(0deg)',
            transition: 'transform 0.6s ease-in-out',
          }}
        >
          <FloatingCard cardNumber={cardDigits} brand={brand} width="100%" />
        </div>

        {/* Title */}
        <h2
          style={{
            fontSize: '20px',
            fontWeight: 700,
            color: '#111827',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            margin: '0 0 8px 0',
            textAlign: 'left',
          }}
        >
          Enter OTP to complete payment
        </h2>

        {/* Subtitle */}
        <p
          style={{
            fontSize: '14px',
            color: '#6B7280',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            margin: '0 0 24px 0',
            lineHeight: 1.5,
          }}
        >
          Enter OTP sent to the number linked to your card ending with{' '}
          <span style={{ fontWeight: 600, color: '#374151' }}>{lastFour}</span>
        </p>

        {/* Error message (shown when wrong OTP) */}
        {otpError && (
          <div
            style={{
              backgroundColor: '#FEF2F2',
              border: '1px solid #FCA5A5',
              borderRadius: '8px',
              padding: '10px 14px',
              marginBottom: '12px',
              fontSize: '13px',
              color: '#991B1B',
              animation: 'fadeIn 0.3s ease-out',
            }}
          >
            Incorrect OTP. Please enter the correct OTP.
          </div>
        )}

        {/* Resent confirmation (shown after resend) */}
        {resendActive && !otpError && (
          <div
            style={{
              backgroundColor: '#F0FDF4',
              border: '1px solid #86EFAC',
              borderRadius: '8px',
              padding: '10px 14px',
              marginBottom: '12px',
              fontSize: '13px',
              color: '#166534',
              animation: 'fadeIn 0.3s ease-out',
            }}
          >
            One time passcode has been resent to your registered mobile number.
          </div>
        )}

        {/* OTP input */}
        <input
          type="tel"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={otp}
          onChange={(e) => handleOtpChange(e.target.value)}
          placeholder="Enter OTP"
          maxLength={6}
          disabled={submitting}
          autoFocus
          style={{
            width: '100%',
            height: '52px',
            border: otpError ? '2px solid #EF4444' : '1.5px solid #D1D5DB',
            borderRadius: '10px',
            padding: '0 16px',
            fontSize: '18px',
            textAlign: 'center',
            letterSpacing: '0.4em',
            outline: 'none',
            boxSizing: 'border-box',
            fontFamily: '"SF Mono", "Roboto Mono", "Courier New", monospace',
            fontWeight: 600,
            color: '#111827',
            opacity: submitting ? 0.6 : 1,
            transition: 'border-color 0.2s ease',
          }}
          onFocus={(e) => {
            if (!otpError) e.target.style.borderColor = '#3B82F6';
          }}
          onBlur={(e) => {
            if (!otpError) e.target.style.borderColor = '#D1D5DB';
          }}
        />

        {/* Resend OTP link */}
        <div style={{ marginTop: '12px' }}>
          <button
            onClick={handleResendOtp}
            disabled={resendCount >= 4}
            style={{
              background: 'none',
              border: 'none',
              cursor: resendCount >= 4 ? 'not-allowed' : 'pointer',
              padding: 0,
              color: '#2563EB',
              fontSize: '14px',
              fontWeight: 600,
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              opacity: resendCount >= 4 ? 0.5 : 1,
            }}
          >
            Resend OTP
          </button>
        </div>

        {/* Timeout text — clickable to show cancel popup */}
        <div
          style={{
            marginTop: '16px',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <button
            onClick={handleTimeoutClick}
            style={{
              background: '#F3F4F6',
              border: 'none',
              cursor: 'pointer',
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              color: '#6B7280',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
            title="Click to cancel payment"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <path d="M12 7 V12 L16 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            </svg>
            Timeout in{' '}
            <span style={{ fontWeight: 700, color: timeLeft < 30 ? '#EF4444' : '#374151' }}>
              {timerStr}
            </span>{' '}
            mins
          </button>
        </div>

        {/* Continue button — black with loading dots when submitting */}
        <button
          onClick={handleSubmit}
          disabled={otp.length < 6 || submitting}
          style={{
            width: '100%',
            height: '52px',
            backgroundColor: '#000000',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '10px',
            fontSize: '16px',
            fontWeight: 600,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            cursor: otp.length < 6 || submitting ? 'not-allowed' : 'pointer',
            opacity: otp.length < 6 || submitting ? 0.5 : 1,
            marginTop: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          }}
        >
          {submitting ? (
            <>
              <span style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                <span className="rzp-dot-wave rzp-dot-wave--white" style={{ animationDelay: '0s' }} />
                <span className="rzp-dot-wave rzp-dot-wave--white" style={{ animationDelay: '0.15s' }} />
                <span className="rzp-dot-wave rzp-dot-wave--white" style={{ animationDelay: '0.3s' }} />
              </span>
            </>
          ) : (
            'Continue'
          )}
        </button>

        {/* Secured by Razorpay */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            marginTop: '20px',
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden>
            <rect x="5" y="11" width="14" height="9" rx="1.5" stroke="#9CA3AF" strokeWidth="2" fill="none" />
            <path d="M8 11 V8 a4 4 0 0 1 8 0 V11" stroke="#9CA3AF" strokeWidth="2" fill="none" />
          </svg>
          <span style={{ fontSize: '12px', color: '#9CA3AF' }}>Secured by</span>
          <img
            src="/images/razorpay-logo.svg"
            alt="Razorpay"
            style={{ height: '13px', width: 'auto', marginLeft: '2px' }}
          />
        </div>
      </div>

      {/* ===== Cancel Payment Popup ===== */}
      {showCancelPopup && (
        <div
          onClick={() => setShowCancelPopup(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 200,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              padding: '24px',
              maxWidth: '340px',
              width: '100%',
              textAlign: 'center',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              animation: 'rzp-sheet-slide-up 0.3s ease-out',
            }}
          >
            {/* Warning icon */}
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: '#FEF3C7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 9 V13 M12 17 H12.01"
                  stroke="#D97706"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M10.29 3.86 L1.82 18 a2 2 0 0 0 1.71 3 h16.94 a2 2 0 0 0 1.71 -3 L13.71 3.86 a2 2 0 0 0 -3.42 0 z"
                  stroke="#D97706"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
            </div>

            {/* Title */}
            <h3
              style={{
                fontSize: '18px',
                fontWeight: 700,
                color: '#111827',
                margin: '0 0 8px 0',
              }}
            >
              Cancel this payment?
            </h3>

            {/* Description */}
            <p
              style={{
                fontSize: '14px',
                color: '#6B7280',
                margin: '0 0 24px 0',
                lineHeight: 1.5,
              }}
            >
              Are you sure you want to cancel? Your payment will be cancelled and you will need to start over.
            </p>

            {/* Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                onClick={handleConfirmCancel}
                style={{
                  width: '100%',
                  height: '44px',
                  backgroundColor: '#EF4444',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '15px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Yes, cancel payment
              </button>
              <button
                onClick={() => setShowCancelPopup(false)}
                style={{
                  width: '100%',
                  height: '44px',
                  backgroundColor: '#F3F4F6',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '15px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                No, continue payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
