'use client';

import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

/**
 * Subtle sticky purchase bar.
 * - Desktop: "Course · ₹29,500 · Reserve Your Seat →"
 * - Mobile: full-width "Reserve Your Seat — ₹29,500" button (normal size, h-12)
 * - Hides when pricing section is in viewport (avoid overlap).
 * - Respects iOS safe area via env(safe-area-inset-bottom).
 * - Only visible after 120px scroll.
 *
 * `onReserve` is called when the user clicks to reserve — parent decides what to open.
 */
export default function MobileCTA({ onReserve }: { onReserve?: () => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const pricingEl = document.getElementById('pricing');
      let pricingInView = false;
      if (pricingEl) {
        const rect = pricingEl.getBoundingClientRect();
        pricingInView = rect.top < window.innerHeight && rect.bottom > 0;
      }
      setVisible(window.scrollY > 120 && !pricingInView);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleClick = () => {
    onReserve?.();
  };

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-40 transition-all duration-300 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'
      }`}
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {/* Soft fade above bar */}
      <div className="h-4 bg-gradient-to-t from-background to-transparent" />

      <div className="bg-background/95 backdrop-blur-xl border-t border-border">
        <div className="container-editorial py-3">
          {/* Mobile: full-width normal-sized button */}
          <button
            onClick={handleClick}
            className="md:hidden btn-primary-physical w-full inline-flex items-center justify-center gap-2 h-12 text-sm font-semibold"
          >
            Reserve Your Seat — ₹29,500
            <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
          </button>

          {/* Desktop: price + button split layout */}
          <div className="hidden md:flex items-center justify-between gap-4">
            <div className="flex items-baseline gap-2.5 min-w-0">
              <span className="eyebrow">Course</span>
              <span
                className="text-lg md:text-xl font-semibold text-foreground tabular-nums tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                ₹29,500
              </span>
              <span className="hidden sm:inline text-sm text-muted-foreground line-through tabular-nums">
                ₹45,999
              </span>
            </div>

            <button
              onClick={handleClick}
              className="btn-primary-physical inline-flex items-center gap-1.5 h-10 px-5 text-sm font-semibold"
            >
              Reserve Your Seat
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.25} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
