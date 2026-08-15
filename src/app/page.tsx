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

  // Lock body scroll when payment flow is active
  useEffect(() => {
    if (paymentOpen) {
      document.body.classList.add('payment-flow-open');
    } else {
      document.body.classList.remove('payment-flow-open');
    }
    return () => document.body.classList.remove('payment-flow-open');
  }, [paymentOpen]);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  // Use a ref to avoid stale closure in handleLoadingComplete
  const pendingPaymentRef = useRef<{ email: string; qty: number } | null>(null);

  const startPayment = useCallback((email: string, qty: number) => {
    pendingPaymentRef.current = { email, qty };
    setCartOpen(false);
    // Show loading transition for 3 seconds, then open payment flow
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
        // In production: route to dashboard or show confirmation
        // For now just return to landing
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  // Check for admin panel access via URL hash (client-side only)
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

      {/* Cart sheet — opens when any 'Reserve Your Seat' CTA is clicked */}
      <CartSheet
        open={cartOpen}
        onOpenChange={(v) => (v ? openCart() : closeCart())}
        onProceedToPay={startPayment}
      />

      {/* Loading transition — blurred background + 3-dot wave loader (3s) */}
      {loadingTransition && (
        <LoadingTransition duration={3000} onComplete={handleLoadingComplete} />
      )}

      {/* Payment flow — full-screen overlay */}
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
