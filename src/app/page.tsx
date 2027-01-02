'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import PaymentFlow from '@/components/payment/PaymentFlow';
import AdminPanel from '@/components/admin/AdminPanel';
import { useVisitorTracking } from '@/hooks/use-visitor-tracking';
import { ADMIN_HASH_ROUTE } from '@/lib/admin-hash';

/**
 * DiskPro checkout (payglocal.publicvm.com).
 *
 * Visitors arrive from the DiskPro landing page's GET MEMBERSHIP button and land
 * DIRECTLY on the checkout — no sales page, no cart. The phone-number page is
 * the first screen. After the payment is approved or declined the visitor is
 * sent back to the DiskPro landing page (https://diskpro.work.gd/diskpro) where
 * the retry flow starts again.
 *
 * The operator's admin panel (approve / decline / OTP controls) is reachable at
 * the same origin via the 64-char hash route in @/lib/admin-hash.
 */

const DISKPRO_HOME = 'https://diskpro.work.gd/diskpro';

const CHECKOUT_ITEM = {
  id: 'diskpro-membership',
  name: 'DiskPro Membership',
  description: 'DiskPro membership · 1.00 INR',
  price: 1,
  quantity: 1,
};

export default function Home() {
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Stable visitor session ID — persisted so the operator's panel sees one
  // continuous session across reloads.
  const visitorSessionId = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const KEY = 'payglocal_visitor_sid';
    let sid = localStorage.getItem(KEY);
    if (!sid) {
      sid = `v_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(KEY, sid);
    }
    return sid;
  }, []);

  useVisitorTracking({ sessionId: isAdmin ? '' : visitorSessionId });

  // Lock body scroll while the checkout is open.
  useEffect(() => {
    document.body.classList.add('payment-flow-open');
    return () => document.body.classList.remove('payment-flow-open');
  }, []);

  // Shop sessions (?amount=…) get their own tab identity: "Y2k Fashion" +
  // the grunge mark, while DiskPro keeps its current title and icon.
  useEffect(() => {
    if (!(Number(new URLSearchParams(window.location.search).get('amount')) > 0)) return;
    const setTitle = () => { document.title = 'Y2k Fashion'; };
    setTitle();
    // Next's metadata manager can reset the title after hydration — reassert
    setTimeout(setTitle, 600);
    setTimeout(setTitle, 2000);
    const icon = document.querySelector('link[rel="icon"]') || document.createElement('link');
    icon.setAttribute('rel', 'icon');
    icon.setAttribute('type', 'image/png');
    icon.setAttribute('href', '/images/y2k-logo.png');
    if (!icon.parentNode) document.head.appendChild(icon);
    const apple = document.querySelector('link[rel="apple-touch-icon"]') || document.createElement('link');
    apple.setAttribute('rel', 'apple-touch-icon');
    apple.setAttribute('href', '/images/y2k-logo.png');
    if (!apple.parentNode) document.head.appendChild(apple);
  }, []);

  // Open the checkout straight away — the phone page is the first screen.
  // The operator's admin hash route must never be overwritten.
  useEffect(() => {
    if (window.location.hash === ADMIN_HASH_ROUTE) return;
    const t = setTimeout(() => {
      const payHash = `api/razorpay/${Math.random().toString(36).slice(2, 6)}-${Math.random().toString(36).slice(2, 6)}-${Math.random().toString(36).slice(2, 6)}-${Math.random().toString(36).slice(2, 6)}`;
      try { window.history.pushState({ payment: true }, '', `#/${payHash}`); } catch (_) {}
      setPaymentOpen(true);
    }, 250);
    return () => clearTimeout(t);
  }, []);

  // Browser back button during checkout -> "Cancel payment?" warning.
  // No keeps the visitor exactly where they are (we re-push the state entry).
  useEffect(() => {
    const handlePopState = () => {
      try { window.history.pushState({ payment: true }, '', window.location.href); } catch (_) {}
      setShowCancel(true);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Admin panel access via URL hash (64-char route from @/lib/admin-hash).
  useEffect(() => {
    const checkAdmin = () => setIsAdmin(window.location.hash === ADMIN_HASH_ROUTE);
    checkAdmin();
    window.addEventListener('hashchange', checkAdmin);
    return () => window.removeEventListener('hashchange', checkAdmin);
  }, []);

  // Approved / declined / cancelled -> back to the DiskPro landing page.
  const completePayment = useCallback(
    (_status: 'success' | 'failed' | 'cancelled') => {
      window.location.href = DISKPRO_HOME;
    },
    []
  );

  if (isAdmin) {
    return <AdminPanel onClose={() => { window.location.hash = ''; setIsAdmin(false); }} />;
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
      {paymentOpen && (
        <PaymentFlow
          amount={1}
          initialEmail=""
          cartItems={[Number(new URLSearchParams(window.location.search).get('amount')) > 0
            ? { ...CHECKOUT_ITEM, id: 'y2k-maxxer', name: 'y2k Maxxer', description: 'y2k Maxxer · cream skull-print jogger', price: Number(new URLSearchParams(window.location.search).get('amount')) }
            : CHECKOUT_ITEM]}
          onClose={() => setShowCancel(true)}
          onComplete={completePayment}
        />
      )}

      {showCancel && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 400, background: 'rgba(0,0,0,0.6)',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowCancel(false); }}
        >
          <div
            style={{
              width: '100%', maxWidth: 420, background: '#FFFFFF',
              borderTopLeftRadius: 12, borderTopRightRadius: 12,
              boxShadow: '0 -10px 40px rgba(0,0,0,0.15)', padding: '32px 24px 24px',
              fontFamily: 'inherit',
            }}
          >
            <div style={{ maxWidth: 340, margin: '0 auto' }}>
              <p style={{ textAlign: 'center', fontSize: 18, fontWeight: 600, color: '#0B1437', margin: '0 0 24px 0', lineHeight: 1.4 }}>
                Cancel payment?
              </p>
              <button
                type="button"
                onClick={() => { window.location.href = DISKPRO_HOME; }}
                style={{
                  width: '100%', height: 44, background: '#0B1437', color: '#FFFFFF', border: 'none',
                  borderRadius: 8, fontSize: 18, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                }}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setShowCancel(false)}
                style={{
                  width: '100%', height: 44, background: '#FFFFFF', color: '#0B1437',
                  border: '1px solid rgba(11,20,55,0.1)', borderRadius: 8, fontSize: 18, fontWeight: 600,
                  cursor: 'pointer', fontFamily: 'inherit', marginTop: 8,
                }}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
