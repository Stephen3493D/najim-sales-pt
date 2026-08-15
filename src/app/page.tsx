'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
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

  // Lock body scroll when payment flow is active
  useEffect(() => {
    if (paymentOpen) {
      document.body.classList.add('payment-flow-open');
    } else {
      document.body.classList.remove('payment-flow-open');
    }
    return () => document.body.classList.remove('payment-flow-open');
  }, [paymentOpen]);

  // Check if user is on desktop (width >= 768px)
  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;

  const openCart = useCallback(() => {
    if (isDesktop) {
      setShowDesktopWarning(true);
      return;
    }
    setCartOpen(true);
  }, [isDesktop]);

  const closeCart = useCallback(() => setCartOpen(false), []);

  const pendingPaymentRef = useRef<{ email: string; qty: number } | null>(null);

  const startPayment = useCallback((email: string, qty: number) => {
    pendingPaymentRef.current = { email, qty };
    setCartOpen(false);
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
      if (status === 'success') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  // Admin panel access via URL hash
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdmin = () => setIsAdmin(window.location.hash === '#admin');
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

      {/* Desktop warning — shows when user tries to checkout on PC */}
      {showDesktopWarning && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)', backdropFilter: 'blur(8px)' }}
          onClick={() => setShowDesktopWarning(false)}
        >
          <div
            style={{
              backgroundColor: '#111418',
              border: '1px solid #EF4444',
              borderRadius: '16px',
              padding: '32px 28px',
              maxWidth: '380px',
              textAlign: 'center',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M12 9 V13 M12 17 H12.01" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="12" cy="12" r="10" stroke="#EF4444" strokeWidth="2" fill="none" />
              </svg>
            </div>
            <h3
              style={{
                fontSize: '20px',
                fontWeight: 700,
                color: '#FFFFFF',
                marginBottom: '10px',
              }}
            >
              Mobile Checkout Only
            </h3>
            <p
              style={{
                fontSize: '14px',
                color: '#9CA3AF',
                lineHeight: 1.6,
                marginBottom: '20px',
              }}
            >
              For your security, checkout is only available on mobile devices.
              Please open this page on your phone to complete your purchase.
            </p>
            <button
              onClick={() => setShowDesktopWarning(false)}
              style={{
                width: '100%',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: '#EF4444',
                color: '#FFFFFF',
                fontSize: '14px',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Got it
            </button>
          </div>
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
