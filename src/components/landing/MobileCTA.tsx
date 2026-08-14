'use client';

import { useState, useEffect } from 'react';
import { Heart, ShieldCheck, Lock, TrendingDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Sticky bottom CTA bar — only visible on mobile / small screens.
 *
 * Behaviour:
 *  - Hidden on screens >= md (768px) — desktop uses inline CTA in hero
 *  - Appears after scrolling 120px down (so it doesn't cover hero CTAs)
 *  - Stays pinned to bottom, respects iOS safe area via env(safe-area-inset-bottom)
 *  - "Like" button toggles state with haptic-like animation
 *  - "Proceed to Buy" jumps to #pricing
 */
export default function MobileCTA() {
  const [visible, setVisible] = useState(false);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const pricingEl = document.getElementById('pricing');
      let pricingInView = false;
      if (pricingEl) {
        const rect = pricingEl.getBoundingClientRect();
        // Card is "in view" if any part of it intersects the viewport
        pricingInView = rect.top < window.innerHeight && rect.bottom > 0;
      }
      // Hide sticky bar only when pricing card is actually on screen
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

  const toggleLike = () => {
    setLiked((v) => !v);
    // Light haptic feedback if supported
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(10);
    }
  };

  return (
    <div
      className={`md:hidden fixed bottom-0 left-0 right-0 z-40 transition-all duration-300 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'
      }`}
      style={{
        // Respect iOS safe area at the bottom
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {/* Gradient fade so content scrolls smoothly behind the bar */}
      <div className="h-3 bg-gradient-to-t from-background to-transparent" />

      <div className="bg-card/95 backdrop-blur-xl border-t border-border shadow-2xl shadow-black/50">
        {/* Trust strip */}
        <div className="flex items-center justify-center gap-3 pt-2 pb-1 text-[10px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Lock className="h-2.5 w-2.5 text-emerald-400" />
            SSL Secured
          </span>
          <span className="text-border">·</span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-2.5 w-2.5 text-emerald-400" />
            7-day refund
          </span>
          <span className="text-border">·</span>
          <span className="inline-flex items-center gap-1 text-amber-400">
            <TrendingDown className="h-2.5 w-2.5" />
            36% OFF
          </span>
        </div>

        {/* Main CTA row */}
        <div className="flex items-center gap-3 px-3 py-2.5">
          {/* Price block */}
          <div className="flex-shrink-0">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-foreground leading-none">
                ₹29,500
              </span>
              <span className="text-[11px] text-muted-foreground line-through leading-none">
                ₹45,999
              </span>
            </div>
            <div className="text-[10px] text-emerald-400 font-semibold mt-0.5">
              Save ₹16,499 today
            </div>
          </div>

          {/* Like button */}
          <button
            type="button"
            onClick={toggleLike}
            aria-label={liked ? 'Unlike this course' : 'Like this course'}
            aria-pressed={liked}
            className={`flex-shrink-0 inline-flex h-12 w-12 items-center justify-center rounded-xl border transition-all active:scale-95 ${
              liked
                ? 'border-rose-500 bg-rose-500/10 text-rose-400'
                : 'border-border bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            <Heart
              className={`h-5 w-5 transition-transform ${liked ? 'fill-rose-400 scale-110' : ''}`}
            />
          </button>

          {/* Proceed to Buy */}
          <Button
            asChild
            className="flex-1 h-12 bg-emerald-500 text-black hover:bg-emerald-400 font-bold text-sm shadow-lg shadow-emerald-500/30"
          >
            <a href="#pricing" aria-label="Proceed to buy the course">
              Proceed to Buy
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
