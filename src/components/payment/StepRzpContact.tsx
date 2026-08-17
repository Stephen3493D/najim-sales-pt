'use client';

import { useEffect, useState, useRef } from 'react';

interface StepRzpContactProps {
  sessionId: string;
  email: string;
  phone: string;
  onPhoneChange: (phone: string) => void;
  onEmailChange: (email: string) => void;
  onContinue: () => void;
  onBack: () => void;
  onClose: () => void;
}

/**
 * StepRzpContact — loads the standalone rzp-contact.html via iframe.
 * The HTML contains the EXACT Razorpay production contact details page UI.
 * Features: auto-continue when phone reaches 10 valid digits, loading dots.
 */
export default function StepRzpContact({
  sessionId,
  email,
  phone: _phone,
  onPhoneChange: _onPhoneChange,
  onEmailChange: _onEmailChange,
  onContinue,
  onBack,
  onClose,
}: StepRzpContactProps) {
  const [mounted, setMounted] = useState(false);
  const [exiting, setExiting] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 10);
    return () => clearTimeout(t);
  }, []);

  const iframeUrl = `/rzp-contact.html?sessionId=${encodeURIComponent(sessionId)}&email=${encodeURIComponent(email)}`;

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;
      const { type, sessionId: msgSessionId, phone } = event.data;
      if (msgSessionId !== sessionId) return;

      if (type === 'rzp-contact-continue') {
        _onPhoneChange(phone);
        // Show loading dots for 1.5s, then start sliding out
        // After 200ms (halfway), transition to next page so new page
        // slides in while old page is still sliding out (overlapping)
        setTimeout(() => {
          setExiting(true);
          setTimeout(() => {
            onContinue();
          }, 200);
        }, 1500);
      } else if (type === 'rzp-contact-back') {
        onBack();
      } else if (type === 'rzp-contact-close') {
        onClose();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [sessionId, _onPhoneChange, onContinue, onBack, onClose]);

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
        title="Razorpay Contact Details"
      />
    </div>
  );
}
