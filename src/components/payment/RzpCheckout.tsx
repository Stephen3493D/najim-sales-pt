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
 * Animation: Simple right-to-left slide (like iOS navigation controller)
 *
 * Forward (contact → methods → card):
 * - Old page: slides from translateX(0) to translateX(-100%) — exits left
 * - New page: slides from translateX(100%) to translateX(0) — enters from right
 * - Both move simultaneously, new page fills the exact space old page left
 *
 * Back (card → methods → contact):
 * - Old page: slides from translateX(0) to translateX(100%) — exits right
 * - New page: slides from translateX(-100%) to translateX(0) — enters from left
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
    // Clear prevPage after transition completes (400ms)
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

  // Each page div gets its transform based on state:
  // - Active page: translateX(0)
  // - Previous page (exiting forward): translateX(-100%) — moved left
  // - Previous page (exiting back): translateX(100%) — moved right
  // - Hidden pages: translateX(100%) for forward direction, translateX(-100%) for back
  const getTransform = (p: Page): string => {
    if (p === page) return 'translateX(0)';
    if (p === prevPage) {
      return direction === 'forward' ? 'translateX(-100%)' : 'translateX(100%)';
    }
    // Hidden pages positioned off-screen
    // For forward direction, hidden pages wait on the right
    // For back direction, hidden pages wait on the left
    return direction === 'forward' ? 'translateX(100%)' : 'translateX(-100%)';
  };

  // Each page div style
  const pageStyle = (p: Page): React.CSSProperties => ({
    position: 'absolute',
    inset: 0,
    transform: getTransform(p),
    transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
    zIndex: p === page ? 2 : (p === prevPage ? 1 : 0),
    // Keep all pages opaque — no opacity transitions, just transform
    opacity: 1,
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
          style={{ width: '100%', height: '100%', border: 'none', backgroundColor: '#FFFFFF' }}
          title="Contact"
        />
      </div>

      {/* Methods page */}
      <div style={pageStyle('methods')}>
        <iframe
          src={methodsUrl}
          style={{ width: '100%', height: '100%', border: 'none', backgroundColor: '#FFFFFF' }}
          title="Payment Options"
        />
      </div>

      {/* Card page */}
      <div style={pageStyle('card')}>
        <iframe
          src={cardUrl}
          style={{ width: '100%', height: '100%', border: 'none', backgroundColor: '#FFFFFF' }}
          title="Card Entry"
        />
      </div>
    </div>
  );
}
