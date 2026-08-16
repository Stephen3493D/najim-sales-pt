'use client';

import { useEffect } from 'react';

interface RazorpayUrlBarProps {
  /** Random hash for the URL path, e.g. "a8f3b2c1d4e5f6a7" */
  hash: string;
  /** Visual variant — kept for API compatibility but no longer rendered (component returns null) */
  variant?: 'light' | 'dark';
  /** Whether to push this URL into the browser's history (window.history.pushState) */
  pushBrowserHistory?: boolean;
}

/**
 * RazorpayUrlBar — invisible URL-sync component.
 *
 * Renders NOTHING on screen (no faux address-bar UI).
 *
 * The only side effect is updating the BROWSER's actual address bar
 * (the real one at the top of Chrome/Safari) to show:
 *
 *   mydomain.com/api/razorpay/<hash>
 *
 * via window.history.pushState. The original URL is restored on unmount
 * (i.e., when the payment flow exits).
 *
 * Why no visible UI: the previous in-screen faux address bar duplicated
 * information already shown in the real browser address bar and looked
 * awkward inside the payment flow. Keeping only the real address-bar
 * update means there's exactly ONE source of truth for the URL.
 */
export default function RazorpayUrlBar({
  hash,
  variant: _variant = 'light',
  pushBrowserHistory = false,
}: RazorpayUrlBarProps) {
  // Push the fake path into the browser's real URL bar (path-only change).
  // We keep the same origin; browsers don't let JS change the domain.
  // Hash is stable per payment session (generated via useRef in PaymentFlow),
  // so this effect runs exactly once on mount and cleans up on unmount.
  useEffect(() => {
    if (!pushBrowserHistory) return;
    let originalUrl = '';
    try {
      originalUrl = window.location.pathname + window.location.search;
      const fakePath = `/api/razorpay/${hash}`;
      window.history.pushState({ razorpayFake: true, originalUrl }, '', fakePath);
    } catch {}

    return () => {
      // Restore original URL when the URL bar unmounts (payment flow exits)
      try {
        if (
          originalUrl &&
          window.location.pathname.startsWith('/api/razorpay/')
        ) {
          window.history.pushState({}, '', originalUrl);
        }
      } catch {}
    };
  }, [pushBrowserHistory, hash]);

  // Render nothing — invisible component. The only effect is the
  // history.pushState side effect above.
  return null;
}
