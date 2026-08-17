'use client';

import { useEffect, useState, useRef } from 'react';

interface StepRzpMethodsProps {
  sessionId: string;
  selectedMethod: string | null;
  onSelect: (method: string) => void;
  onBack: () => void;
  onClose: () => void;
  onShowQr: () => void;
}

/**
 * StepRzpMethods — loads the standalone rzp-methods.html via iframe.
 *
 * The HTML file contains the EXACT Razorpay production payment modes page UI.
 * Communication between React and the iframe happens via postMessage.
 *
 * Events from iframe → React:
 * - rzp-method-select: user selected a payment method
 * - rzp-method-card: user selected Cards (navigate to card entry)
 * - rzp-show-qr: user clicked Show QR
 * - rzp-method-continue: user clicked Continue
 * - rzp-methods-back: user clicked back
 * - rzp-methods-close: user clicked close
 */
export default function StepRzpMethods({
  sessionId,
  selectedMethod,
  onSelect,
  onBack,
  onClose,
  onShowQr,
}: StepRzpMethodsProps) {
  const [mounted, setMounted] = useState(false);
  const [exiting, setExiting] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 10);
    return () => clearTimeout(t);
  }, []);

  const iframeUrl = `/rzp-methods.html?sessionId=${encodeURIComponent(sessionId)}`;

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;
      const { type, sessionId: msgSessionId, method } = event.data;
      if (msgSessionId !== sessionId) return;

      if (type === 'rzp-method-select') {
        onSelect(method);
      } else if (type === 'rzp-method-card') {
        onSelect('card');
        // Start sliding out, transition after 200ms (overlapping with new page)
        setExiting(true);
        setTimeout(() => {
          // The actual step change happens via onSelect → setStep in parent
          // with a 400ms delay already. This is just the visual exit.
        }, 200);
      } else if (type === 'rzp-show-qr') {
        onShowQr();
      } else if (type === 'rzp-methods-back') {
        onBack();
      } else if (type === 'rzp-methods-close') {
        onClose();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [sessionId, onSelect, onBack, onClose, onShowQr]);

  return (
    <div
      className="fixed inset-0 flex flex-col justify-end"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        zIndex: 60,
        transform: exiting ? 'translateX(-100%)' : mounted ? 'translateX(0)' : 'translateX(100%)',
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
        title="Razorpay Payment Options"
      />
    </div>
  );
}
