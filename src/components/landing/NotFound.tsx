'use client';

import { useEffect, useState } from 'react';

/**
 * NotFound — beautifully designed 404 page.
 *
 * Shown when:
 *   - User visits the old `#admin` route (now retired)
 *   - Any other unrecognized hash route that should 404
 *
 * Design:
 *   - Full-screen dark background (matches site theme)
 *   - Animated gradient "404" number
 *   - Subtle floating particles
 *   - "This page no longer exists" message
 *   - Najim.Sales branding
 *   - "Go to home" button that clears the hash
 */
export default function NotFound() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 10);
    return () => clearTimeout(t);
  }, []);

  const goHome = () => {
    // Clear the hash and reload to the landing page
    if (typeof window !== 'undefined') {
      window.location.hash = '';
      // Force a reload to clear any state
      window.location.href = window.location.pathname;
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: '#0B0D0F',
        color: '#F2F4F7',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px',
        overflow: 'hidden',
        fontFamily: 'var(--font-inter), system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Animated background gradient orbs */}
      <div
        style={{
          position: 'absolute',
          top: '10%',
          left: '10%',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(91, 140, 255, 0.15), transparent 70%)',
          filter: 'blur(40px)',
          animation: 'notfound-float-1 8s ease-in-out infinite',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '10%',
          right: '10%',
          width: '250px',
          height: '250px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(217, 164, 65, 0.12), transparent 70%)',
          filter: 'blur(40px)',
          animation: 'notfound-float-2 10s ease-in-out infinite',
        }}
      />

      {/* Brand */}
      <div
        style={{
          position: 'relative',
          marginBottom: '48px',
          opacity: mounted ? 1 : 0,
          transition: 'opacity 0.6s ease-out',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-inter-tight), var(--font-inter), sans-serif',
            fontSize: '17px',
            fontWeight: 600,
            letterSpacing: '-0.01em',
            color: '#F2F4F7',
          }}
        >
          Najim<span style={{ color: '#5B8CFF' }}>.</span>Sales
        </span>
      </div>

      {/* 404 number — animated gradient */}
      <div
        style={{
          position: 'relative',
          marginBottom: '24px',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 0.8s ease-out 0.2s, transform 0.8s ease-out 0.2s',
        }}
      >
        <h1
          style={{
            fontSize: '120px',
            fontWeight: 700,
            lineHeight: 1,
            margin: 0,
            letterSpacing: '-0.04em',
            background: 'linear-gradient(135deg, #5B8CFF 0%, #D9A441 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontFamily: 'var(--font-inter-tight), var(--font-inter), sans-serif',
          }}
        >
          404
        </h1>
      </div>

      {/* Heading */}
      <h2
        style={{
          fontSize: '24px',
          fontWeight: 600,
          color: '#F2F4F7',
          margin: '0 0 12px 0',
          textAlign: 'center',
          letterSpacing: '-0.02em',
          lineHeight: 1.3,
          fontFamily: 'var(--font-inter-tight), var(--font-inter), sans-serif',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 0.8s ease-out 0.4s, transform 0.8s ease-out 0.4s',
        }}
      >
        This page no longer exists
      </h2>

      {/* Subtitle */}
      <p
        style={{
          fontSize: '15px',
          color: '#A0A8B3',
          margin: '0 0 40px 0',
          textAlign: 'center',
          lineHeight: 1.6,
          maxWidth: '380px',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 0.8s ease-out 0.6s, transform 0.8s ease-out 0.6s',
        }}
      >
        The page you&apos;re looking for has been moved, renamed, or is no
        longer available. Please return to the home page to continue.
      </p>

      {/* Go home button */}
      <button
        onClick={goHome}
        style={{
          padding: '12px 28px',
          backgroundColor: '#5B8CFF',
          color: '#0B0D0F',
          border: 'none',
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: 600,
          letterSpacing: '-0.005em',
          cursor: 'pointer',
          transition: 'background-color 180ms ease-out, transform 120ms ease-out, opacity 0.8s ease-out 0.8s',
          opacity: mounted ? 1 : 0,
          fontFamily: 'var(--font-inter), sans-serif',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#4a7df0';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#5B8CFF';
        }}
        onMouseDown={(e) => {
          e.currentTarget.style.transform = 'translateY(1px)';
        }}
        onMouseUp={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
        }}
      >
        Go to home page
      </button>

      {/* Footer text */}
      <div
        style={{
          position: 'absolute',
          bottom: '32px',
          fontSize: '12px',
          color: 'rgba(160, 168, 179, 0.6)',
          opacity: mounted ? 1 : 0,
          transition: 'opacity 0.8s ease-out 1s',
        }}
      >
        © {new Date().getFullYear()} Najim.Sales Cyber Academy
      </div>

      {/* Animations */}
      <style>{`
        @keyframes notfound-float-1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(30px, -20px) scale(1.1); }
        }
        @keyframes notfound-float-2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-20px, 30px) scale(1.15); }
        }
      `}</style>
    </div>
  );
}
