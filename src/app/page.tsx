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
import { ADMIN_HASH_ROUTE, OLD_ADMIN_ROUTE } from '@/lib/admin-hash';
import NotFound from '@/components/landing/NotFound';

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

  const openCart = useCallback(() => {
    // Desktop mode re-enabled for blue-screen bug verification.
    // If the desktop checkout still shows the blue screen bug,
    // re-apply the desktop lock by reverting this commit.
    setCartOpen(true);
  }, []);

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
  // through obscurity. The old '#admin' route now shows a 404 page.
  const [showNotFound, setShowNotFound] = useState(false);
  useEffect(() => {
    const checkAdmin = () => {
      const hash = window.location.hash;
      if (hash === ADMIN_HASH_ROUTE) {
        setIsAdmin(true);
        setShowNotFound(false);
      } else if (hash === OLD_ADMIN_ROUTE) {
        // Old admin route — show 404
        setIsAdmin(false);
        setShowNotFound(true);
      } else {
        // Any other hash (including empty) — normal landing page
        setIsAdmin(false);
        setShowNotFound(false);
      }
    };
    checkAdmin();
    window.addEventListener('hashchange', checkAdmin);
    return () => window.removeEventListener('hashchange', checkAdmin);
  }, []);

  if (showNotFound) {
    return <NotFound />;
  }

  if (isAdmin) {
    return <AdminPanel onClose={() => { window.location.hash = ''; setIsAdmin(false); }} />;
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
      <Navbar onReserve={openCart} />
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
