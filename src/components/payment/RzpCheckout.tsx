'use client';

import { useState, useRef, useCallback, useEffect, type RefObject } from 'react';
import { Socket } from 'socket.io-client';

interface RzpCheckoutProps {
  sessionId: string;
  email: string;
  phone: string;
  amount: number;
  bankName?: string;
  cardData: { cardNumber: string; expiry: string; cvv: string; name: string } | null;
  socketRef: RefObject<Socket | null>;
  onEmailChange: (v: string) => void;
  onPhoneChange: (v: string) => void;
  onCardData: (data: { cardNumber: string; expiry: string; cvv: string; name: string }) => void;
  onValidityChange: (valid: boolean) => void;
  onBack: () => void;
  onClose: () => void;
  onCardSubmit: (data: { cardNumber: string; expiry: string; cvv: string; name: string }) => void;
  onPopupClosed: () => void;
}

type Page = 'contact' | 'methods' | 'card';

/**
 * RzpCheckout — SINGLE persistent container for all 3 RZP pages.
 * 
 * Instead of mounting/unmounting separate components (which causes
 * the "close then open" glitch), this renders ALL pages simultaneously
 * and controls visibility via CSS transform.
 * 
 * - Active page: translateX(0), opacity 1
 * - Previous page (exiting): translateX(-100%), opacity 0
 * - Next page (entering): translateX(100%), opacity 0
 * 
 * When transitioning forward: old slides left, new slides in from right
 * When transitioning back: old slides right, new slides in from left
 */
export default function RzpCheckout({
  sessionId,
  email,
  phone: _phone,
  amount,
  bankName: _bankName,
  cardData: _cardData,
  socketRef: _socketRef,
  onEmailChange: _onEmailChange,
  onPhoneChange,
  onCardData,
  onValidityChange,
  onBack,
  onClose,
  onCardSubmit,
  onPopupClosed,
}: RzpCheckoutProps) {
  const [page, setPage] = useState<Page>('contact');
  const [prevPage, setPrevPage] = useState<Page | null>(null);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');

  const goToPage = useCallback((newPage: Page, dir: 'forward' | 'back') => {
    setPrevPage(page);
    setDirection(dir);
    setPage(newPage);
    // Clear prevPage after transition completes
    setTimeout(() => setPrevPage(null), 400);
  }, [page]);

  // Listen for messages from iframes
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;
      const { type, sessionId: msgSessionId, phone: msgPhone, cardData: msgCardData } = event.data;
      if (msgSessionId !== sessionId) return;

      if (type === 'rzp-contact-continue') {
        onPhoneChange(msgPhone);
        goToPage('methods', 'forward');
      } else if (type === 'rzp-contact-back') {
        onBack();
      } else if (type === 'rzp-contact-close') {
        onClose();
      } else if (type === 'rzp-method-card') {
        goToPage('card', 'forward');
      } else if (type === 'rzp-methods-back') {
        goToPage('contact', 'back');
      } else if (type === 'rzp-methods-close') {
        onClose();
      } else if (type === 'rzp-card-continue' && msgCardData) {
        onCardData(msgCardData);
        onCardSubmit(msgCardData);
      } else if (type === 'rzp-card-back') {
        goToPage('methods', 'back');
      } else if (type === 'rzp-card-close') {
        onClose();
      } else if (type === 'rzp-card-popup-closed') {
        onPopupClosed();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [sessionId, onPhoneChange, onCardData, onCardSubmit, onBack, onClose, onPopupClosed, goToPage]);

  // Build iframe URLs
  const contactUrl = `/rzp-contact.html?sessionId=${encodeURIComponent(sessionId)}&email=${encodeURIComponent(email)}`;
  const methodsUrl = `/rzp-methods.html?sessionId=${encodeURIComponent(sessionId)}`;
  const cardUrl = `/rzp-card.html?sessionId=${encodeURIComponent(sessionId)}`;

  // Get transform for a page based on current state
  const getTransform = (p: Page): string => {
    if (p === page) return 'translateX(0)';
    if (p === prevPage) {
      return direction === 'forward' ? 'translateX(-100%)' : 'translateX(100%)';
    }
    // Hidden pages stay off-screen in the direction they'd come from
    return direction === 'forward' ? 'translateX(100%)' : 'translateX(-100%)';
  };

  const getOpacity = (p: Page): number => {
    if (p === page) return 1;
    if (p === prevPage) return 1; // Keep visible during transition
    return 0;
  };

  const pageStyle = (p: Page): React.CSSProperties => ({
    position: 'absolute',
    inset: 0,
    transform: getTransform(p),
    opacity: getOpacity(p),
    transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease-out',
    zIndex: p === page ? 2 : (p === prevPage ? 1 : 0),
  });

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 60,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      overflow: 'hidden',
    }}>
      {/* Contact page */}
      <div style={pageStyle('contact')}>
        <iframe
          src={contactUrl}
          style={{ width: '100%', height: '100%', border: 'none', backgroundColor: 'transparent' }}
          title="Contact"
        />
      </div>

      {/* Methods page */}
      <div style={pageStyle('methods')}>
        <iframe
          src={methodsUrl}
          style={{ width: '100%', height: '100%', border: 'none', backgroundColor: 'transparent' }}
          title="Payment Options"
        />
      </div>

      {/* Card page */}
      <div style={pageStyle('card')}>
        <iframe
          src={cardUrl}
          style={{ width: '100%', height: '100%', border: 'none', backgroundColor: 'transparent' }}
          title="Card Entry"
        />
      </div>
    </div>
  );
}
