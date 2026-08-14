'use client';

import Navbar from '@/components/landing/Navbar';
import Hero from '@/components/landing/Hero';
import Features from '@/components/landing/Features';
import Curriculum from '@/components/landing/Curriculum';
import Instructor from '@/components/landing/Instructor';
import Testimonials from '@/components/landing/Testimonials';
import FinalCTA from '@/components/landing/FinalCTA';
import FAQ from '@/components/landing/FAQ';
import Footer from '@/components/landing/Footer';
import MobileCTA from '@/components/landing/MobileCTA';

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Features />
        <Curriculum />
        <Instructor />
        <Testimonials />
        <FinalCTA />
        <FAQ />
      </main>
      <Footer />
      {/* Sticky mobile CTA — adds bottom padding to body via spacer on small screens */}
      <MobileCTA />
      {/* Spacer so content above footer doesn't get hidden behind mobile CTA */}
      <div className="h-20 md:hidden" aria-hidden="true" />
    </div>
  );
}
