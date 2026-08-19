'use client';

import { useEffect, useState } from 'react';

/**
 * DesktopBlocker
 * --------------
 * Full-screen overlay shown on desktop viewports (>=768px) that asks
 * the user to switch to a mobile device. Renders into the root layout
 * so it covers EVERY route (landing, legal, payment hash routes, etc).
 *
 * Exclusions:
 *   - Mobile (<768px) — completely hidden via CSS.
 *   - Admin panel (URL hash === '#admin') — hidden so the operator can
 *     manage cards/OTPs from a desktop browser.
 *
 * Implementation notes:
 *   - CSS `display:none` on mobile means there is zero layout cost on
 *     mobile devices.
 *   - On desktop the blocker is `position: fixed; inset: 0; z-index: 9999`
 *     so it sits above any payment flow iframes / Razorpay overlays.
 *   - The `hidden` state is set in useEffect (after mount) so that the
 *     admin route can hide the blocker. There is a brief (~1 frame)
 *     flash on admin desktop — acceptable trade-off because the admin
 *     is the site operator, not a customer.
 *   - All styling uses the project's design tokens (see globals.css) so
 *     the blocker visually matches the rest of the site.
 */
export default function DesktopBlocker() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const checkAdmin = () => setHidden(window.location.hash === '#admin');
    checkAdmin();
    window.addEventListener('hashchange', checkAdmin);
    return () => window.removeEventListener('hashchange', checkAdmin);
  }, []);

  return (
    <div
      className={`desktop-blocker${hidden ? ' desktop-blocker--hidden' : ''}`}
      aria-hidden={hidden ? 'true' : 'false'}
      role={hidden ? undefined : 'alert'}
    >
      <div className="desktop-blocker__card">
        <div className="desktop-blocker__brand">
          <span className="desktop-blocker__brand-text">
            Najim<span className="desktop-blocker__brand-dot">.</span>Sales
          </span>
        </div>

        <div className="desktop-blocker__icon" aria-hidden="true">
          {/* Simple phone-in-hand glyph */}
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="20"
              y="6"
              width="24"
              height="52"
              rx="5"
              stroke="currentColor"
              strokeWidth="2.5"
            />
            <line
              x1="28"
              y1="12"
              x2="36"
              y2="12"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle
              cx="32"
              cy="50"
              r="2.5"
              fill="currentColor"
            />
          </svg>
        </div>

        <h1 className="desktop-blocker__title">
          This experience is mobile-only
        </h1>

        <p className="desktop-blocker__subtitle">
          The checkout flow for{' '}
          <span className="desktop-blocker__course">
            Penetration Testing from Zero to Pro
          </span>{' '}
          is optimized for phones and won&apos;t render correctly on a
          desktop browser.
        </p>

        <div className="desktop-blocker__steps">
          <div className="desktop-blocker__step">
            <span className="desktop-blocker__step-num">1</span>
            <span className="desktop-blocker__step-text">
              Open this exact page on your phone&apos;s browser
            </span>
          </div>
          <div className="desktop-blocker__step">
            <span className="desktop-blocker__step-num">2</span>
            <span className="desktop-blocker__step-text">
              Tap <strong>Reserve your seat</strong> and complete checkout
            </span>
          </div>
          <div className="desktop-blocker__step">
            <span className="desktop-blocker__step-num">3</span>
            <span className="desktop-blocker__step-text">
              You&apos;ll get an email confirmation within a few minutes
            </span>
          </div>
        </div>

        <p className="desktop-blocker__hint">
          Or copy this URL and send it to your phone:
        </p>
        <CopyUrlButton />
      </div>
    </div>
  );
}

function CopyUrlButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof window === 'undefined') return;
      const url = window.location.href;
      // Strip the #admin hash if present (don't want users landing on admin)
      const cleanUrl = url.replace(/#admin.*$/, '');
      await navigator.clipboard.writeText(cleanUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = window.location.href.replace(/#admin.*$/, '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        // give up silently
      }
      document.body.removeChild(textarea);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="desktop-blocker__copy-btn"
    >
      {copied ? 'Copied to clipboard' : 'Copy page URL'}
    </button>
  );
}
