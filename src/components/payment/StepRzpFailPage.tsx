'use client';

import { useEffect, useState, useRef } from 'react';

export type FailReasonCode =
  | 'incorrect-otp'
  | 'otp-timeout'
  | 'user-cancelled'
  | 'bank-decline'
  | 'card-declined'
  | 'insufficient-funds'
  | 'network-issue'
  | 'payment-declined'
  | 'generic-fail';

interface StepRzpFailPageProps {
  sessionId: string;
  /** Reason code — drives title/subtitle/body in the decline page. */
  reasonCode?: FailReasonCode;
  /** Legacy free-text reason (overrides body if provided). */
  reason?: string;
  amount: number;
  onRetry: (method?: string) => void;
  onClose: () => void;
  onBack: () => void;
}

/**
 * StepRzpFailPage — loads the standalone rzp-fail.html via iframe.
 *
 * The HTML file contains the EXACT Razorpay production decline/recovery UI.
 * Dynamic data (reasonCode, reason, amount, sessionId) is passed via URL params.
 * Communication between React and the iframe happens via postMessage.
 *
 * Events from iframe → React:
 * - rzp-fail-retry: user clicked retry
 * - rzp-fail-show-all: user clicked "Show All Options"
 * - rzp-fail-close: user clicked close (X) button
 * - rzp-fail-back: user clicked back button
 */
export default function StepRzpFailPage({
  sessionId,
  reasonCode,
  reason,
  amount,
  onRetry,
  onClose,
  onBack,
}: StepRzpFailPageProps) {
  const [mounted, setMounted] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Trigger slide-up animation on mount
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 10);
    return () => clearTimeout(t);
  }, []);

  // Build the iframe URL with dynamic data — reasonCode drives the UI;
  // legacy `reason` is also passed for backward compatibility.
  const code = reasonCode || 'payment-declined';
  const qs = new URLSearchParams({
    reasonCode: code,
    amount: String(amount),
    sessionId,
  });
  if (reason) qs.set('reason', reason);
  const iframeUrl = `/rzp-fail.html?${qs.toString()}`;

  // Listen for messages from the iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;
      const { type, sessionId: msgSessionId, method } = event.data;
      if (msgSessionId !== sessionId) return;

      if (type === 'rzp-fail-retry') {
        // Retry with the selected method (default: card)
        onRetry(method || 'card');
      } else if (type === 'rzp-fail-show-qr') {
        // Show QR — go back to payment methods and select UPI
        onRetry('upi');
      } else if (type === 'rzp-fail-show-all') {
        // Show all options — go back to payment methods page
        onBack();
      } else if (type === 'rzp-fail-close') {
        onClose();
      } else if (type === 'rzp-fail-back') {
        onBack();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [sessionId, onRetry, onClose, onBack]);

  return (
    <div
      className="fixed inset-0 flex flex-col justify-end"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        zIndex: 60,
        transform: mounted ? 'translateY(0)' : 'translateY(100%)',
        transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <iframe
        ref={iframeRef}
        src={iframeUrl}
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          backgroundColor: 'transparent',
        }}
        title="Razorpay Payment Failed"
      />
    </div>
  );
}
