'use client';

/**
 * CoinAnimation — 3D spinning gold coin for payment processing screen.
 *
 * Shows on the BOTTOM HALF of the screen with white bg.
 * The coin rotates around its vertical (Y) axis — full face → edge-on → full face → repeat.
 *
 * Tunable values (CSS custom properties on the container):
 *   --coin-size, --coin-thickness, --coin-rotation-duration, --perspective-depth,
 *   --arc-opacity, --arc-size, --arc-rotation-speed,
 *   --coin-gold-light, --coin-gold-dark, --coin-gold-mid
 */
export default function CoinAnimation() {
  return (
    <div
      className="coin-animation-container"
      style={{
        // === TUNABLE VALUES ===
        '--coin-size': '80px',
        '--coin-thickness': '6px',
        '--coin-rotation-duration': '2s',
        '--perspective-depth': '600px',
        '--arc-opacity': '0.12',
        '--arc-size': '1.55',
        '--arc-rotation-speed': '8s',
        '--coin-gold-light': '#FFE066',
        '--coin-gold-dark': '#C9A227',
        '--coin-gold-mid': '#FFD700',
        // === END TUNABLE VALUES ===
        // No position/size — the parent container controls the area.
        // This component just fills its parent (100% width/height).
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
      } as React.CSSProperties}
    >
      {/* Processing text */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <p style={{
          fontSize: '20px',
          fontWeight: 600,
          color: '#0B1437',
          margin: '0 0 6px 0',
          fontFamily: 'inherit',
          letterSpacing: '-0.01em',
        }}>
          Processing your payment
        </p>
        <p style={{
          fontSize: '14px',
          color: '#6B7280',
          margin: 0,
          fontFamily: 'inherit',
        }}>
          This will only take a few seconds.
        </p>
      </div>

      {/* 3D coin scene */}
      <div className="coin-scene" style={{
        perspective: 'var(--perspective-depth)',
        perspectiveOrigin: '50% 50%',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 'var(--coin-size)',
        height: 'var(--coin-size)',
      }}>
        {/* Subtle surrounding arc/ring — static, low opacity */}
        <div className="coin-arc" style={{
          position: 'absolute',
          width: 'calc(var(--coin-size) * var(--arc-size))',
          height: 'calc(var(--coin-size) * var(--arc-size))',
          borderRadius: '50%',
          border: '1.5px solid rgba(201, 162, 39, var(--arc-opacity))',
          animation: 'coin-arc-rotate var(--arc-rotation-speed) linear infinite',
          pointerEvents: 'none',
        }} />

        {/* Coin — the 3D rotating element */}
        <div className="coin" style={{
          width: 'var(--coin-size)',
          height: 'var(--coin-size)',
          transformStyle: 'preserve-3d',
          animation: 'coin-spin var(--coin-rotation-duration) cubic-bezier(0.45, 0, 0.55, 1) infinite',
          position: 'relative',
        }}>
          {/* Front face — clean gold gradient disc (NO inner lines) */}
          <div className="coin-face coin-front" style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, var(--coin-gold-light), var(--coin-gold-mid) 50%, var(--coin-gold-dark) 100%)',
            boxShadow: 'inset 0 0 6px rgba(139, 105, 20, 0.2), 0 4px 12px rgba(201, 162, 39, 0.25)',
            backfaceVisibility: 'hidden',
            transform: 'translateZ(calc(var(--coin-thickness) / 2))',
          }} />

          {/* Back face — slightly darker gold (NO inner lines) */}
          <div className="coin-face coin-back" style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 65% 70%, var(--coin-gold-dark), var(--coin-gold-mid) 55%, var(--coin-gold-light) 100%)',
            boxShadow: 'inset 0 0 6px rgba(139, 105, 20, 0.2)',
            backfaceVisibility: 'hidden',
            transform: 'translateZ(calc(0px - var(--coin-thickness) / 2)) rotateY(180deg)',
          }} />

          {/* Edge — single thin ring (NOT multiple segments) to avoid visible lines */}
          <div style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: 'var(--coin-gold-dark)',
            transform: 'rotateY(90deg)',
            transformOrigin: 'center center',
            backfaceVisibility: 'hidden',
          }} />
        </div>
      </div>

      {/* Keyframes */}
      <style>{`
        @keyframes coin-spin {
          0%   { transform: rotateY(0deg); }
          100% { transform: rotateY(360deg); }
        }
        @keyframes coin-arc-rotate {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
