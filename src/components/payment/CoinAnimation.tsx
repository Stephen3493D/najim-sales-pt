'use client';

/**
 * CoinAnimation — 3D spinning gold coin for payment processing screen.
 *
 * Visual reference: keyframe sheet showing a gold coin rotating around its
 * vertical (Y) axis — full face → edge-on → full face → repeat.
 *
 * Implementation:
 *   - CSS 3D transforms (perspective + rotateY) for the coin
 *   - The coin is a cylinder-like shape with a gold face + edge thickness
 *   - A subtle static arc/ring surrounds the coin (low opacity, pale gold)
 *   - Text above: "Processing your payment" + "This will only take a few seconds."
 *   - White background (matches the processing screen)
 *
 * Tunable values (CSS custom properties on the container):
 *   --coin-size:          diameter of the coin (default 80px)
 *   --coin-thickness:     3D edge depth (default 8px)
 *   --coin-rotation-duration: full rotation cycle (default 2s)
 *   --perspective-depth:   3D perspective (default 600px)
 *   --arc-opacity:         surrounding ring opacity (default 0.15)
 *   --arc-size:            surrounding ring size multiplier (default 1.5)
 *   --arc-rotation-speed:  ring rotation speed (default 8s)
 *   --coin-gold-light:     highlight color (default #FFE066)
 *   --coin-gold-dark:      shadow color (default #C9A227)
 */
export default function CoinAnimation() {
  return (
    <div
      className="coin-animation-container"
      style={{
        // === TUNABLE VALUES ===
        '--coin-size': '80px',
        '--coin-thickness': '8px',
        '--coin-rotation-duration': '2s',
        '--perspective-depth': '600px',
        '--arc-opacity': '0.12',
        '--arc-size': '1.55',
        '--arc-rotation-speed': '8s',
        '--coin-gold-light': '#FFE066',
        '--coin-gold-dark': '#C9A227',
        '--coin-gold-mid': '#FFD700',
        // === END TUNABLE VALUES ===
        position: 'absolute',
        inset: 0,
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
          {/* Front face — gold gradient disc */}
          <div className="coin-face coin-front" style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, var(--coin-gold-light), var(--coin-gold-mid) 45%, var(--coin-gold-dark) 100%)',
            boxShadow: 'inset 0 0 8px rgba(139, 105, 20, 0.3), 0 4px 12px rgba(201, 162, 39, 0.25)',
            backfaceVisibility: 'hidden',
            transform: 'translateZ(calc(var(--coin-thickness) / 2))',
          }}>
            {/* Subtle inner rim */}
            <div style={{
              position: 'absolute',
              inset: '3px',
              borderRadius: '50%',
              border: '1px solid rgba(255, 224, 102, 0.4)',
            }} />
          </div>

          {/* Back face — slightly darker gold */}
          <div className="coin-face coin-back" style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 65% 70%, var(--coin-gold-dark), var(--coin-gold-mid) 55%, var(--coin-gold-light) 100%)',
            boxShadow: 'inset 0 0 8px rgba(139, 105, 20, 0.3)',
            backfaceVisibility: 'hidden',
            transform: 'translateZ(calc(0px - var(--coin-thickness) / 2)) rotateY(180deg)',
          }}>
            <div style={{
              position: 'absolute',
              inset: '3px',
              borderRadius: '50%',
              border: '1px solid rgba(201, 162, 39, 0.4)',
            }} />
          </div>

          {/* Edge — thin cylindrical rim connecting front + back faces */}
          {/* Created with multiple thin segments to simulate the cylinder edge */}
          {Array.from({ length: 20 }).map((_, i) => {
            const angle = (i / 20) * 180;
            const x = Math.cos((angle * Math.PI) / 180) * 50;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: '2px',
                  height: '100%',
                  background: 'linear-gradient(to bottom, var(--coin-gold-dark), var(--coin-gold-mid), var(--coin-gold-dark))',
                  transform: `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${(Math.sin((angle * Math.PI) / 180) * 50)}px)`,
                  transformOrigin: 'center center',
                  backfaceVisibility: 'hidden',
                }}
              />
            );
          })}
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
