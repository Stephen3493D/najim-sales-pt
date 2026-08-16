'use client';

import { useEffect } from 'react';

interface RazorpayUrlBarProps {
  /** Random hash for the URL path, e.g. "a8f3b2c1d4e5f6a7" */
  hash: string;
  /** Visual variant — 'light' (white bg, for pages with white top) or 'dark' (translucent over colored bg) */
  variant?: 'light' | 'dark';
  /** Whether to also push this URL into the browser's history (window.history.pushState) */
  pushBrowserHistory?: boolean;
}

/**
 * Faux browser address-bar strip — mimics Chrome's URL bar.
 *
 * Shows ONLY the path: "api/razorpay/<hash>" (no domain — by design).
 * Visually styled like a real address bar so it reads as a genuine
 * Razorpay-hosted payment endpoint:
 *
 *   ┌─────────────────────────────────────────┐
 *   │  🔒  api/razorpay/a8f3b2c1d4e5f6a7     │
 *   └─────────────────────────────────────────┘
 *
 * - Slim 34px height, white bg, subtle shadow.
 * - Lock icon on left (SSL cue).
 * - URL text centered, gray, monospace.
 * - Optional `pushBrowserHistory` will also update the real browser URL
 *   via window.history.pushState (the domain stays the same — only the
 *   path changes — which is the maximum browsers allow).
 */
export default function RazorpayUrlBar({
  hash,
  variant = 'light',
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

  const isDark = variant === 'dark';

  const barBg = isDark ? 'rgba(255,255,255,0.16)' : '#FFFFFF';
  const barBorderBottom = isDark ? 'rgba(255,255,255,0.12)' : '1px solid #E5E7EB';
  const urlColor = isDark ? '#FFFFFF' : '#4B5563';
  const lockColor = isDark ? '#FFFFFF' : '#16A34A';

  return (
    <div
      role="navigation"
      aria-label="Browser address bar"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '34px',
        backgroundColor: barBg,
        borderBottom: barBorderBottom,
        padding: '0 12px',
        flexShrink: 0,
        position: 'relative',
        zIndex: 60,
        boxShadow: isDark ? 'none' : '0 1px 2px rgba(0,0,0,0.04)',
      }}
    >
      {/* Lock icon */}
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        style={{ marginRight: '6px', flexShrink: 0 }}
        aria-hidden
      >
        <rect
          x="5"
          y="11"
          width="14"
          height="9"
          rx="1.5"
          stroke={lockColor}
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M8 11 V8 a4 4 0 0 1 8 0 V11"
          stroke={lockColor}
          strokeWidth="2"
          fill="none"
        />
      </svg>

      {/* URL text — shows ONLY the path (no domain) */}
      <span
        style={{
          fontSize: '12.5px',
          color: urlColor,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif',
          fontWeight: 400,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          letterSpacing: '0.01em',
          userSelect: 'none',
        }}
      >
        api/razorpay/{hash}
      </span>
    </div>
  );
}
