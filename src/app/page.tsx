'use client';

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

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <TrustStrip />
        <SkillMap />
        <WhyThisCourse />
        <SeeWhatYouGet />
        <Curriculum />
        <Instructor />
        <Testimonials />
        <Pricing />
        <FAQ />
      </main>
      <Footer />
      <MobileCTA />
      {/* Spacer for mobile so content above footer doesn't get hidden behind sticky CTA */}
      <div className="h-16 md:hidden" aria-hidden="true" />
    </div>
  );
}
