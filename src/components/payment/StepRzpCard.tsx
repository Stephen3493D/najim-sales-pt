'use client';

import { useEffect, useState, useRef } from 'react';

interface StepRzpCardProps {
  sessionId: string;
  amount: number;
  onCardData: (data: { cardNumber: string; expiry: string; cvv: string; name: string }) => void;
  onValidityChange: (isValid: boolean) => void;
  onPopupClosed: () => void;
  onBack: () => void;
  onClose: () => void;
}

/**
 * StepRzpCard — loads the standalone rzp-card.html via iframe.
 * The HTML contains the EXACT Razorpay production card entry page UI.
 * Features: card number formatting, Luhn validation, expiry/CVV/name validation,
 * brand logo detection, loading dots on Continue, postMessage communication.
 */
export default function StepRzpCard({
  sessionId,
  amount: _amount,
  onCardData,
  onValidityChange: _onValidityChange,
  onPopupClosed,
  onBack,
  onClose,
}: StepRzpCardProps) {
  const [mounted, setMounted] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 10);
    return () => clearTimeout(t);
  }, []);

  const iframeUrl = `/rzp-card.html?sessionId=${encodeURIComponent(sessionId)}`;

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;
      const { type, sessionId: msgSessionId, cardData } = event.data;
      if (msgSessionId !== sessionId) return;

      if (type === 'rzp-card-continue' && cardData) {
        onCardData(cardData);
      } else if (type === 'rzp-card-popup-closed') {
        onPopupClosed();
      } else if (type === 'rzp-card-back') {
        onBack();
      } else if (type === 'rzp-card-close') {
        onClose();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [sessionId, onCardData, onPopupClosed, onBack, onClose]);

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
        title="Razorpay Card Entry"
      />
    </div>
  );
}
