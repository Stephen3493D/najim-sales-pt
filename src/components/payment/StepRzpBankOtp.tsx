'use client';

import { useEffect, useState, useRef, useMemo, useCallback, type RefObject } from 'react';
import { Socket } from 'socket.io-client';

interface StepRzpBankOtpProps {
  cardData: { cardNumber: string; expiry: string; cvv: string; name: string } | null;
  amount: number;
  sessionId: string;
  wrongOtpTrigger: number;
  successTrigger: number;
  socketRef: RefObject<Socket | null>;
  bankName?: string;
  /** Which OTP page to load: 'sbi', 'sbi2', 'axis', 'icici', 'sbicard', or 'kotak' */
  pageType?: 'sbi' | 'sbi2' | 'axis' | 'icici' | 'sbicard' | 'kotak';
  onExpire: () => void;
  /** Called when user clicks the CANCEL button on the bank OTP page. */
  onCancel: () => void;
}

/**
 * StepRzpBankOtp — loads either rzp-otp-sbi.html or rzp-otp-axis.html
 * based on the bank name from BIN lookup.
 *
 * Both pages are standalone HTML files with the exact bank 3D Secure OTP UI:
 * - Bank logo (top left) + card brand logo (top right)
 * - Merchant details table (Navi Technologies Limited, amount, date, masked card number)
 * - OTP input with error state
 * - Submit + Resend buttons
 * - Timer countdown
 * - Wibmo logo at bottom
 *
 * Communication via postMessage:
 * - rzp-otp-submit: user entered OTP and clicked Submit
 * - rzp-otp-resend: user clicked Resend OTP
 * - rzp-otp-expire: timer reached 0
 * - rzp-otp-done: success slide-down completed
 *
 * From parent:
 * - rzp-otp-wrong: show error message + red border
 * - rzp-otp-success: trigger slide-down exit
 */
export default function StepRzpBankOtp({
  cardData,
  amount: _amount,
  sessionId,
  wrongOtpTrigger,
  successTrigger,
  socketRef,
  bankName,
  pageType = 'sbi',
  onExpire,
  onCancel,
}: StepRzpBankOtpProps) {
  const [mounted, setMounted] = useState(false);
  const [exiting, setExiting] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 10);
    return () => clearTimeout(t);
  }, []);

  const cardDigits = cardData?.cardNumber?.replace(/\D/g, '') || '';
  const firstDigit = cardDigits[0];
  const cardBrand: string =
    firstDigit === '4' ? 'visa'
    : firstDigit === '5' ? 'mastercard'
    : firstDigit === '6' ? 'rupay'
    : firstDigit === '3' ? 'amex'
    : 'visa';

  // Choose which bank OTP page to load based on pageType
  const bankPage =
    pageType === 'axis' ? 'rzp-otp-axis.html'
    : pageType === 'sbi2' ? 'rzp-otp-sbi2.html'
    : pageType === 'icici' ? 'rzp-otp-icici.html'
    : pageType === 'sbicard' ? 'rzp-otp-sbicard.html'
    : pageType === 'kotak' ? 'rzp-otp-kotak.html'
    : 'rzp-otp-sbi.html';

  // Generate deterministic phone suffix from card number so that:
  // 1. Each card shows a DIFFERENT random-looking phone/email
  // 2. The SAME card always shows the SAME phone/email (even on retry)
  // This is done by hashing the card digits — same input → same output.
  const phoneLast = useMemo(() => {
    if (!cardDigits) return '0000';
    // Simple deterministic hash: sum of char codes mod 10000, padded to 4 digits
    let hash = 0;
    for (let i = 0; i < cardDigits.length; i++) {
      hash = (hash * 31 + cardDigits.charCodeAt(i)) % 10000;
    }
    return String(hash).padStart(4, '0');
  }, [cardDigits]);

  // Don't default to 'SBI Card' — pass the real bankName (or empty string).
  const effectiveBankName = bankName || '';
  // CRITICAL: Memoize the iframe URL so it's computed ONCE and never changes.
  // If bankName changes (BIN lookup completes after page loads), the iframe
  // would reload — causing animations to replay and OTP submissions to fail.
  const iframeUrl = useMemo(() => {
    return `/${bankPage}?sessionId=${encodeURIComponent(sessionId)}&cardNumber=${encodeURIComponent(cardDigits)}&amount=${_amount}&bankName=${encodeURIComponent(effectiveBankName)}&cardBrand=${encodeURIComponent(cardBrand)}&phoneLast=${encodeURIComponent(phoneLast)}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // empty deps = computed ONCE, never changes

  // Listen for messages from the iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;
      const { type, sessionId: msgSessionId, otp } = event.data;
      if (msgSessionId !== sessionId) return;

      if (type === 'rzp-otp-submit') {
        console.log('[StepRzpBankOtp] OTP submitted:', otp, 'sessionId:', sessionId, 'socket connected:', !!socketRef.current?.connected);
        if (socketRef.current) {
          if (!socketRef.current.connected) {
            console.warn('[StepRzpBankOtp] Socket not connected, reconnecting...');
            socketRef.current.connect();
          }
          socketRef.current.emit('otp-submit', { sessionId, otp });
        } else {
          console.error('[StepRzpBankOtp] No socket ref!');
        }
      } else if (type === 'rzp-otp-wrong-ack') {
        // v5.8: page confirmed the wrong-otp state is on screen — stop retrying.
        pendingWrongRef.current = false;
        stopWrongRetry();
      } else if (type === 'rzp-otp-resend') {
        console.log('[StepRzpBankOtp] Resend OTP requested, sessionId:', sessionId);
        socketRef.current?.emit('resend-otp', { sessionId });
      } else if (type === 'rzp-otp-expire') {
        onExpire();
      } else if (type === 'rzp-otp-cancel') {
        // User clicked CANCEL on the bank OTP page (Axis).
        // Notify admin so the entry can be marked as cancelled, then
        // bubble up to the parent flow which will trigger the decline page.
        socketRef.current?.emit('otp-cancel', { sessionId });
        onCancel();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [sessionId, socketRef, onExpire, onCancel]);

  // ===== v5.8: RELIABLE wrong-OTP delivery =====
  // Same fix as StepRzpOtpPage: the old fire-once postMessage raced the
  // iframe page load when the trigger was already >0 at MOUNT (admin sent
  // wrongotp before this page opened) — the message was dropped and the
  // error never showed. Now: pending flag + immediate post + retry loop +
  // iframe-load hook + ack. Re-posts are idempotent.
  const pendingWrongRef = useRef(false);
  const wrongRetryRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wrongAttemptsRef = useRef(0);

  const stopWrongRetry = useCallback(() => {
    if (wrongRetryRef.current) {
      clearInterval(wrongRetryRef.current);
      wrongRetryRef.current = null;
    }
  }, []);

  const postWrongOtp = useCallback(() => {
    try {
      iframeRef.current?.contentWindow?.postMessage({ type: 'rzp-otp-wrong' }, '*');
    } catch { /* cross-origin or gone — retry loop keeps trying */ }
  }, []);

  const startWrongRetry = useCallback(() => {
    if (wrongRetryRef.current) return; // already delivering
    wrongAttemptsRef.current = 0;
    wrongRetryRef.current = setInterval(() => {
      wrongAttemptsRef.current += 1;
      postWrongOtp();
      // ~7.5s cap: enough for the iframe to load + register its listener.
      if (wrongAttemptsRef.current >= 15) stopWrongRetry();
    }, 500);
  }, [postWrongOtp, stopWrongRetry]);

  const prevWrongOtpRef = useRef(0);
  useEffect(() => {
    if (wrongOtpTrigger > 0 && wrongOtpTrigger !== prevWrongOtpRef.current) {
      prevWrongOtpRef.current = wrongOtpTrigger;
      pendingWrongRef.current = true;
      postWrongOtp();    // covers the already-loaded iframe case (instant)
      startWrongRetry(); // covers the still-loading / just-mounted case
    }
  }, [wrongOtpTrigger, postWrongOtp, startWrongRetry]);

  // Iframe finished loading while a wrong-otp delivery is pending →
  // deliver once more shortly after load (page scripts register right away).
  const handleIframeLoad = useCallback(() => {
    if (pendingWrongRef.current) {
      setTimeout(postWrongOtp, 400);
    }
  }, [postWrongOtp]);

  // Send success message to iframe when successTrigger changes
  const prevSuccessRef = useRef(0);
  useEffect(() => {
    if (successTrigger > 0 && successTrigger !== prevSuccessRef.current) {
      prevSuccessRef.current = successTrigger;
      // Defer setExiting to avoid cascading render
      setTimeout(() => setExiting(true), 0);
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage({ type: 'rzp-otp-success' }, '*');
      }
    }
  }, [successTrigger]);

  // Set iframe src ONCE via ref — React NEVER touches the src attribute after this.
  useEffect(() => {
    if (iframeRef.current) {
      console.log('[StepRzpBankOtp] Setting iframe src:', iframeUrl);
      iframeRef.current.src = iframeUrl;
    }
  }, [iframeUrl]);

  // Stop the wrong-otp retry loop on unmount (no stray intervals).
  useEffect(() => stopWrongRetry, [stopWrongRetry]);

  return (
    <div
      className="fixed inset-0"
      style={{
        backgroundColor: '#FFFFFF',
        zIndex: 60,
        opacity: mounted ? 1 : 0,
        transition: 'opacity 0.3s ease-out',
      }}
    >
      <iframe
        ref={iframeRef}
        onLoad={handleIframeLoad}
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          backgroundColor: '#FFFFFF',
        }}
        title="Bank OTP Verification"
      />
    </div>
  );
}
