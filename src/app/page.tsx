'use client';

import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import Navbar from '@/components/landing/Navbar';
import Hero from '@/components/landing/Hero';
import TrustStrip from '@/components/landing/TrustStrip';
import SkillMap from '@/components/landing/SkillMap';
import WhyThisCourse from '@/components/landing/WhyThisCourse';
import SeeWhatYouGet from '@/components/landing/SeeWhatYouGet';
import Curriculum from '@/components/landing/Curriculum';
import Instructor from '@/components/landing/Instructor';
import Testimonials from '@/components/landing/Testimonials';
import Pricing from '@/components/landing/Pricing';
import FAQ from '@/components/landing/FAQ';
import Footer from '@/components/landing/Footer';
import MobileCTA from '@/components/landing/MobileCTA';
import CartSheet from '@/components/landing/CartSheet';
import PaymentFlow from '@/components/payment/PaymentFlow';
import LoadingTransition from '@/components/payment/LoadingTransition';
import AdminPanel from '@/components/admin/AdminPanel';
import { useVisitorTracking } from '@/hooks/use-visitor-tracking';
import { ADMIN_HASH_ROUTE } from '@/lib/admin-hash';

const COURSE_ITEM = {
  id: 'penetration-testing-zero-to-pro',
  name: 'Penetration Testing — Zero to Pro',
  description:
    '6-month practitioner-led program · 200+ live hours · 50+ labs · capstone engagements · certification prep · lifetime access',
  price: 29500,
  originalPrice: 45999,
  image: '/images/hero-lab.png',
};

export default function Home() {
  const [cartOpen, setCartOpen] = useState(false);
  const [loadingTransition, setLoadingTransition] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [cartQty, setCartQty] = useState(1);
  const [cartEmail, setCartEmail] = useState('');
  const [showDesktopWarning, setShowDesktopWarning] = useState(false);

  // Stable visitor session ID — generated once per browser tab, persisted
  // to localStorage so the same visitor across page reloads is the same session.
  // NOT shown to admin — admin uses IP for "returning visitor" detection.
  const visitorSessionId = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const KEY = 'najim_visitor_sid';
    let sid = localStorage.getItem(KEY);
    if (!sid) {
      sid = `v_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(KEY, sid);
    }
    return sid;
  }, []);

  // Real-time visitor tracking — fires /visit on mount, heartbeats every 15s,
  // sends /leave on unmount, persists across payment flow (same SPA).
  // Disabled when admin panel is open (don't count ourselves as a visitor).
  const [isAdmin, setIsAdmin] = useState(false);
  useVisitorTracking({ sessionId: isAdmin ? '' : visitorSessionId });

  // Lock body scroll when payment flow is active
  useEffect(() => {
    if (paymentOpen) {
      document.body.classList.add('payment-flow-open');
    } else {
      document.body.classList.remove('payment-flow-open');
    }
    return () => document.body.classList.remove('payment-flow-open');
  }, [paymentOpen]);

  const [stockOut, setStockOut] = useState(false);

  // Fetch stock status on mount + listen for real-time changes via socket
  useEffect(() => {
    const wsUrl = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
      ? 'http://localhost:3003' : 'https://najim-sales-admin-ws.onrender.com';
    // Initial fetch
    fetch(`${wsUrl}/stock-status`).then(r => r.json()).then(data => {
      setStockOut(!!data?.stockOut);
    }).catch(() => {});
    // Poll every 10s as a fallback (in case socket isn't connected)
    const poll = setInterval(() => {
      fetch(`${wsUrl}/stock-status`).then(r => r.json()).then(data => {
        setStockOut(!!data?.stockOut);
      }).catch(() => {});
    }, 10000);
    return () => clearInterval(poll);
  }, []);

  const openCart = useCallback(() => {
    // If stock is out, don't open the cart
    if (stockOut) return;
    setCartOpen(true);
    // Notify admin panel that visitor opened the cart page
    try {
      const wsUrl = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
        ? 'http://localhost:3003' : 'https://najim-sales-admin-ws.onrender.com';
      fetch(`${wsUrl}/visitor-page`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: visitorSessionId, pageName: 'cart' }),
        keepalive: true,
      }).catch(() => {});
    } catch { /* ignore */ }
  }, [stockOut, visitorSessionId]);

  const closeCart = useCallback(() => setCartOpen(false), []);

  const pendingPaymentRef = useRef<{ email: string; qty: number } | null>(null);

  const startPayment = useCallback((email: string, qty: number) => {
    pendingPaymentRef.current = { email, qty };
    setCartOpen(false);
    // Set URL hash to simulate payment gateway routing
    const payHash = `api/razorpay/${Math.random().toString(36).slice(2, 6)}-${Math.random().toString(36).slice(2, 6)}-${Math.random().toString(36).slice(2, 6)}-${Math.random().toString(36).slice(2, 6)}`;
    window.history.pushState({ payment: true }, '', `#/${payHash}`);
    setLoadingTransition(true);
  }, []);

  const handleLoadingComplete = useCallback(() => {
    const pending = pendingPaymentRef.current;
    if (pending) {
      setCartEmail(pending.email);
      setCartQty(pending.qty);
    }
    setLoadingTransition(false);
    setPaymentOpen(true);
  }, []);

  const completePayment = useCallback(
    (status: 'success' | 'failed' | 'cancelled') => {
      setPaymentOpen(false);
      // Clear the payment URL hash back to landing page
      window.history.pushState({}, '', window.location.pathname);
      if (status === 'success') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  // Handle back button during payment — warn user
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (paymentOpen) {
        e.preventDefault();
        const confirm = window.confirm('Are you sure you want to leave? Your payment progress will be lost and you will need to start over.');
        if (confirm) {
          setPaymentOpen(false);
          window.history.pushState({}, '', window.location.pathname);
        } else {
          // Push state back to keep user on payment page
          window.history.pushState({ payment: true }, '', window.location.hash);
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [paymentOpen]);

  // Admin panel access via URL hash (isAdmin state declared earlier for
  // useVisitorTracking — don't track admin as a visitor).
  // Route changed from '#admin' to a 64-char alphanumeric hash for security
  // through obscurity. Any non-matching hash (including the old '#admin'
  // route) just shows the normal landing page — no 404, no special handling.
  useEffect(() => {
    const checkAdmin = () => {
      const hash = window.location.hash;
      if (hash === ADMIN_HASH_ROUTE) {
        setIsAdmin(true);
      } else {
        // Any other hash (including '#admin' or empty) — normal landing page.
        // The old '#admin' route no longer shows a 404; it just loads the
        // landing page like any other URL.
        setIsAdmin(false);
      }
    };
    checkAdmin();
    window.addEventListener('hashchange', checkAdmin);
    return () => window.removeEventListener('hashchange', checkAdmin);
  }, []);

  if (isAdmin) {
    return <AdminPanel onClose={() => { window.location.hash = ''; setIsAdmin(false); }} />;
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
      <Navbar onReserve={openCart} />
      {/* Stock-out banner — shown when admin sets stock to OUT */}
      {stockOut && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
          backgroundColor: '#EF4444', color: '#FFFFFF',
          padding: '10px 16px', textAlign: 'center',
          fontSize: '14px', fontWeight: 600,
          fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
          boxShadow: '0 2px 8px rgba(239,68,68,0.3)',
        }}>
          This course is currently sold out. Please check back later.
        </div>
      )}
      <main className="flex-1">
        <Hero onReserve={openCart} />
        <TrustStrip />
        <SkillMap />
        <WhyThisCourse />
        <SeeWhatYouGet />
        <Curriculum />
        <Instructor />
        <Testimonials />
        <Pricing onReserve={openCart} />
        <FAQ />
      </main>
      <Footer />
      <MobileCTA onReserve={openCart} />
      <div className="h-16 md:hidden" aria-hidden="true" />

      {/* Desktop toast — simple red text at bottom, auto-dismisses in 5s */}
      {showDesktopWarning && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            color: '#EF4444',
            fontSize: '14px',
            fontWeight: 500,
            backgroundColor: 'rgba(11, 13, 15, 0.9)',
            padding: '12px 24px',
            borderRadius: '8px',
            zIndex: 200,
            textAlign: 'center',
            maxWidth: '90vw',
          }}
        >
          For the best checkout experience, please open this page on a mobile device.
        </div>
      )}

      {/* Cart sheet — only opens on mobile */}
      <CartSheet
        open={cartOpen}
        onOpenChange={(v) => (v ? openCart() : closeCart())}
        onProceedToPay={startPayment}
      />

      {/* Loading transition */}
      {loadingTransition && (
        <LoadingTransition duration={3000} onComplete={handleLoadingComplete} />
      )}

      {/* Payment flow — full-screen overlay (mobile only) */}
      {paymentOpen && (
        <PaymentFlow
          amount={COURSE_ITEM.price * cartQty}
          initialEmail={cartEmail}
          cartItems={[{ ...COURSE_ITEM, quantity: cartQty }]}
          onClose={() => setPaymentOpen(false)}
          onComplete={completePayment}
        />
      )}
    </div>
  );
}
