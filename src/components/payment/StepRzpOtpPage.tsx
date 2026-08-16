'use client';

import { useEffect, useState, useRef, type RefObject } from 'react';
import { Socket } from 'socket.io-client';
import FloatingCard from './FloatingCard';

interface StepRzpOtpPageProps {
  cardData: { cardNumber: string; expiry: string; cvv: string; name: string } | null;
  amount: number;
  sessionId: string;
  wrongOtpTrigger: number;
  successTrigger: number;
  socketRef: RefObject<Socket | null>;
  onExpire: () => void;
  onCancel: () => void;
}

/**
 * StepRzpOtpPage — Razorpay-style OTP verification page.
 *
 * Layout (matching reference exactly):
 * - Modal with NO border radius on top (card is flush/full-bleed)
 * - Card occupies the TOP portion of the modal (no white padding around it)
 * - White content area BELOW the card with:
 *   - Heading: "Enter OTP to complete payment" (CENTERED, bold, 18px)
 *   - Subtitle: "Enter OTP sent to...ending with XXXX" (CENTERED, gray, 14px)
 *   - OTP input (border 1px, height 48px, centered text, letter-spacing)
 *   - Resend OTP link (CENTERED, blue, 14px)
 *   - Continue button (black, full width, 48px)
 *   - Timeout pill (CENTERED, below Continue)
 *   - Secured by Razorpay (CENTERED, bottom)
 *
 * Three phases (sequential):
 * 1. 'sending' (4s): Card front + "Sending OTP" bar
 * 2. 'flipping' (0.7s): Card rotates to back
 * 3. 'entry': OTP input form
 */
export default function StepRzpOtpPage({
  cardData,
  amount: _amount,
  sessionId,
  wrongOtpTrigger,
  successTrigger,
  socketRef,
  onExpire,
  onCancel,
}: StepRzpOtpPageProps) {
  const [phase, setPhase] = useState<'sending' | 'flipping' | 'entry'>('sending');
  const [cardFlipped, setCardFlipped] = useState(false);
  const [sendingBarFading, setSendingBarFading] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [timeLeft, setTimeLeft] = useState(179);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resendCount, setResendCount] = useState(0);
  const [showCancelPopup, setShowCancelPopup] = useState(false);
  const [exiting, setExiting] = useState(false);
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

  // Trigger slide-up animation on mount
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 10);
    return () => clearTimeout(t);
  }, []);

  // Phase 1 → Phase 2 transition after 4 seconds
  useEffect(() => {
    const t1 = setTimeout(() => {
      setSendingBarFading(true);
      setCardFlipped(true);
      setPhase('flipping');
      const t2 = setTimeout(() => {
        setPhase('entry');
      }, 700);
      return () => clearTimeout(t2);
    }, 4000);
    return () => clearTimeout(t1);
  }, []);

  // Watch wrongOtpTrigger — render-phase state update
  const [prevWrongOtp, setPrevWrongOtp] = useState(0);
  if (wrongOtpTrigger !== prevWrongOtp) {
    setPrevWrongOtp(wrongOtpTrigger);
    if (wrongOtpTrigger > 0) {
      setOtpError(true);
      setOtp('');
      setSubmitting(false);
      setTimeLeft(179);
    }
  }

  // Watch successTrigger — slide down and exit
  const [prevSuccess, setPrevSuccess] = useState(0);
  if (successTrigger !== prevSuccess) {
    setPrevSuccess(successTrigger);
    if (successTrigger > 0) {
      setExiting(true);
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
    setTimeLeft(179);
  };

  const handleSubmit = () => {
    if (otp.length < 6 || submitting) return;
    setSubmitting(true);
    setOtpError(false);
    socketRef.current?.emit('otp-submit', { sessionId, otp });
  };

  const handleOtpChange = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 6);
    setOtp(digits);
    if (otpError) setOtpError(false);
  };

  return (
    <div
      className="fixed inset-0 flex flex-col justify-end"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        zIndex: 60,
        transform: exiting ? 'translateY(100%)' : mounted ? 'translateY(0)' : 'translateY(100%)',
        transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* ===== Modal container — card is flush with top, NO border radius on top ===== */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px 16px 0 0',
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.15)',
          maxWidth: '420px',
          width: '100%',
          margin: '0 auto',
          overflow: 'hidden', // Card flush with top — no gap
        }}
      >
        {/* ===== Floating card — FLUSH with modal top (no white padding) ===== */}
        <div style={{ padding: '0', position: 'relative' }}>
          <FloatingCard cardNumber={cardDigits} brand={brand} flipped={cardFlipped} />
        </div>

        {/* ===== White content area below card ===== */}
        <div style={{ padding: '24px 24px 24px' }}>
          {/* ===== Phase 1: Sending OTP bar ===== */}
          {phase === 'sending' && (
            <div className={sendingBarFading ? 'rzp-send-bar-fade-out' : ''}>
              <div
                style={{
                  backgroundColor: '#000000',
                  borderRadius: '10px',
                  height: '48px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                }}
              >
                <span
                  style={{
                    color: '#FFFFFF',
                    fontSize: '15px',
                    fontWeight: 600,
                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                  }}
                >
                  Sending OTP
                </span>
                <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                  <span className="rzp-dot-wave" style={{ animationDelay: '0s' }} />
                  <span className="rzp-dot-wave" style={{ animationDelay: '0.15s' }} />
                  <span className="rzp-dot-wave" style={{ animationDelay: '0.3s' }} />
                </div>
              </div>
            </div>
          )}

          {/* ===== Phase 3: OTP Entry form ===== */}
          {phase === 'entry' && (
            <div className="rzp-otp-entry-fade-in">
              {/* Heading — CENTERED */}
              <h2
                style={{
                  fontSize: '18px',
                  fontWeight: 700,
                  color: '#111827',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                  margin: '0 0 8px 0',
                  textAlign: 'center',
                }}
              >
                Enter OTP to complete payment
              </h2>

              {/* Subtitle — CENTERED, with error state replacing text */}
              <p
                style={{
                  fontSize: '14px',
                  color: otpError ? '#EF4444' : '#6B7280',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                  margin: '0 0 20px 0',
                  lineHeight: 1.5,
                  textAlign: 'center',
                  transition: 'color 0.2s ease',
                }}
              >
                {otpError
                  ? 'Incorrect OTP. Please enter the correct OTP.'
                  : <>Enter OTP sent to the number linked to your card ending with <span style={{ fontWeight: 600, color: '#374151' }}>{lastFour}</span></>
                }
              </p>

              {/* OTP input — centered text, wide letter spacing */}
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
                  height: '48px',
                  border: otpError ? '1px solid #EF4444' : '1px solid #D1D5DB',
                  borderRadius: '6px',
                  padding: '0 16px',
                  fontSize: '16px',
                  textAlign: 'center',
                  letterSpacing: '8px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                  fontWeight: 500,
                  color: '#111827',
                  opacity: submitting ? 0.6 : 1,
                  transition: 'border-color 0.2s ease',
                  caretColor: '#2563EB',
                }}
                onFocus={(e) => { if (!otpError) e.target.style.borderColor = '#2563EB'; }}
                onBlur={(e) => { if (!otpError) e.target.style.borderColor = '#D1D5DB'; }}
              />

              {/* Resend OTP — CENTERED */}
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '12px' }}>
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
                    fontWeight: 500,
                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    opacity: resendCount >= 4 ? 0.5 : 1,
                  }}
                >
                  Resend OTP
                </button>
              </div>

              {/* Continue button — black, full width */}
              <button
                onClick={handleSubmit}
                disabled={otp.length < 6 || submitting}
                style={{
                  width: '100%',
                  height: '48px',
                  backgroundColor: '#000000',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: 600,
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                  cursor: otp.length < 6 || submitting ? 'not-allowed' : 'pointer',
                  opacity: otp.length < 6 || submitting ? 0.5 : 1,
                  marginTop: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {submitting ? (
                  <span style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                    <span className="rzp-dot-wave rzp-dot-wave--white" style={{ animationDelay: '0s' }} />
                    <span className="rzp-dot-wave rzp-dot-wave--white" style={{ animationDelay: '0.15s' }} />
                    <span className="rzp-dot-wave rzp-dot-wave--white" style={{ animationDelay: '0.3s' }} />
                  </span>
                ) : 'Continue'}
              </button>

              {/* Timeout pill — CENTERED, below Continue */}
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '12px' }}>
                <button
                  onClick={() => setShowCancelPopup(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '4px 8px',
                    fontSize: '12px',
                    color: '#9CA3AF',
                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    fontWeight: 400,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    <path d="M12 7 V12 L16 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                  </svg>
                  Timeout in{' '}
                  <span style={{ fontWeight: 500, color: timeLeft < 30 ? '#EF4444' : '#6B7280' }}>{timerStr}</span>{' '}
                  mins
                </button>
              </div>

              {/* Secured by Razorpay — CENTERED, bottom */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginTop: '16px' }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <rect x="5" y="11" width="14" height="9" rx="1.5" stroke="#9CA3AF" strokeWidth="2" fill="none" />
                  <path d="M8 11 V8 a4 4 0 0 1 8 0 V11" stroke="#9CA3AF" strokeWidth="2" fill="none" />
                </svg>
                <span style={{ fontSize: '12px', color: '#9CA3AF' }}>Secured by</span>
                <img src="/images/razorpay-logo.svg" alt="Razorpay" style={{ height: '13px', width: 'auto', marginLeft: '2px' }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===== Cancel Payment Popup ===== */}
      {showCancelPopup && (
        <div
          onClick={() => setShowCancelPopup(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 200,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '24px', animation: 'fadeIn 0.2s ease-out',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px',
              maxWidth: '340px', width: '100%', textAlign: 'center',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            }}
          >
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 9 V13 M12 17 H12.01" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
                <path d="M10.29 3.86 L1.82 18 a2 2 0 0 0 1.71 3 h16.94 a2 2 0 0 0 1.71 -3 L13.71 3.86 a2 2 0 0 0 -3.42 0 z" stroke="#D97706" strokeWidth="2" strokeLinejoin="round" fill="none" />
              </svg>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Cancel this payment?</h3>
            <p style={{ fontSize: '14px', color: '#6B7280', margin: '0 0 24px 0', lineHeight: 1.5 }}>
              Are you sure you want to cancel? Your payment will be cancelled and you will need to start over.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button onClick={() => { setShowCancelPopup(false); onCancel(); }} style={{ width: '100%', height: '44px', backgroundColor: '#EF4444', color: '#FFFFFF', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}>Yes, cancel payment</button>
              <button onClick={() => setShowCancelPopup(false)} style={{ width: '100%', height: '44px', backgroundColor: '#F3F4F6', color: '#374151', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}>No, continue payment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
