'use client';

import { useState, useEffect } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Curriculum', href: '#curriculum' },
  { label: 'Outcomes', href: '#outcomes' },
  { label: 'Instructor', href: '#instructor' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
];

export default function Navbar({ onReserve }: { onReserve?: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-background/85 backdrop-blur-xl border-b border-border'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <nav className="container-editorial">
          <div className="flex h-16 items-center justify-between">
            {/* Brand — minimal, no shield icon */}
            <a href="#" className="flex items-center gap-2.5 group" aria-label="Najim Sales — home">
              <span
                className="font-display text-base font-semibold tracking-tight text-foreground"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Najim<span className="text-primary">.</span>Sales
              </span>
              <span className="hidden sm:inline eyebrow text-[10px] border-l border-border pl-2.5 ml-0.5">
                Cyber Academy
              </span>
            </a>

            {/* Desktop nav — hidden on mobile (and inside 430px shell) */}
            <div className="hidden md:flex items-center gap-7 app-desktop-only">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200"
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Desktop CTA — hidden on mobile */}
            <div className="hidden md:flex items-center app-desktop-only">
              <button
                onClick={onReserve}
                className="btn-primary-physical inline-flex items-center gap-1.5 h-9 px-4 text-sm font-semibold"
              >
                Reserve Your Seat
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.25} />
              </button>
            </div>

            {/* Mobile hamburger — always visible inside 430px shell */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center text-foreground app-mobile-always"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute top-0 right-0 h-full w-[85%] max-w-sm bg-background border-l border-border flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 border-b border-border">
              <span
                className="font-semibold text-base text-foreground"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Najim<span className="text-primary">.</span>Sales
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center text-muted-foreground hover:text-foreground"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6">
              <div className="eyebrow mb-4">Navigation</div>
              <div className="space-y-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between py-3 text-base font-medium text-foreground border-b border-border"
                  >
                    {link.label}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </a>
                ))}
              </div>
            </div>

            <div className="p-5 border-t border-border space-y-3">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onReserve?.();
                }}
                className="btn-primary-physical flex items-center justify-center gap-2 h-11 text-sm font-semibold"
              >
                Reserve Your Seat — ₹29,500
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#curriculum"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center h-11 text-sm font-medium text-muted-foreground border border-border rounded-lg hover:bg-muted"
              >
                Explore Curriculum
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
