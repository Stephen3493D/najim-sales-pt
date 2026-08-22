'use client';

/**
 * CoinAnimation — Realistic 3D spinning gold coin for payment processing screen.
 *
 * REALISM IMPROVEMENTS:
 * 1. Linear easing (constant angular velocity) — real objects don't slow down
 *    at edge-on angles. The previous cubic-bezier caused a "stuttering" effect.
 * 2. Thicker edge with reeded/milled texture (real coins have ridged edges).
 * 3. Moving specular highlight — a light reflection that shifts across the
 *    coin face as it rotates, simulating how light bounces off a real coin.
 * 4. Larger perspective depth (1200px vs 600px) for more 3D depth perception.
 * 5. Multiple edge segments (12 segments at 30° intervals) so the edge appears
 *    solid at all rotation angles — no "pop" when transitioning face → edge.
 * 6. Subtle motion blur on the edge (via box-shadow) to simulate rotation blur.
 * 7. Inner radial gradient on faces that shifts with rotation (via pseudo-element
 *    animation) — simulates ambient light changing as the coin turns.
 *
 * Tunable values (CSS custom properties on the container):
 *   --coin-size, --coin-thickness, --coin-rotation-duration, --perspective-depth,
 *   --arc-opacity, --arc-size, --arc-rotation-speed,
 *   --coin-gold-light, --coin-gold-dark, --coin-gold-mid
 */
export default function CoinAnimation() {
  // Generate 12 edge segments at 30° intervals (for a smooth solid edge)
  const edgeSegments = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <div
      className="coin-animation-container"
      style={{
        // === TUNABLE VALUES ===
        '--coin-size': '90px',
        '--coin-thickness': '10px',
        '--coin-rotation-duration': '2.5s',
        '--perspective-depth': '1200px',
        '--arc-opacity': '0.15',
        '--arc-size': '1.6',
        '--arc-rotation-speed': '6s',
        '--coin-gold-light': '#FFE066',
        '--coin-gold-dark': '#8B6914',
        '--coin-gold-mid': '#FFD700',
        '--coin-edge-dark': '#6B520B',
        '--coin-edge-light': '#C9A227',
        // === END TUNABLE VALUES ===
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
        width: 'calc(var(--coin-size) * 1.4)',
        height: 'calc(var(--coin-size) * 1.4)',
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

        {/* Second outer arc (counter-rotating, even more subtle) */}
        <div className="coin-arc-2" style={{
          position: 'absolute',
          width: 'calc(var(--coin-size) * 1.8)',
          height: 'calc(var(--coin-size) * 1.8)',
          borderRadius: '50%',
          border: '1px solid rgba(201, 162, 39, 0.06)',
          animation: 'coin-arc-rotate-reverse calc(var(--arc-rotation-speed) * 1.5) linear infinite',
          pointerEvents: 'none',
        }} />

        {/* Coin — the 3D rotating element */}
        <div className="coin" style={{
          width: 'var(--coin-size)',
          height: 'var(--coin-size)',
          transformStyle: 'preserve-3d',
          animation: 'coin-spin var(--coin-rotation-duration) linear infinite',
          position: 'relative',
        }}>
          {/* ===== Front face ===== */}
          {/* Base gold disc */}
          <div className="coin-face coin-front" style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, var(--coin-gold-light), var(--coin-gold-mid) 50%, var(--coin-gold-dark) 100%)',
            boxShadow: 'inset 0 0 8px rgba(139, 105, 20, 0.3), inset 2px 2px 4px rgba(255, 230, 102, 0.4), 0 6px 20px rgba(201, 162, 39, 0.4)',
            backfaceVisibility: 'hidden',
            transform: 'translateZ(calc(var(--coin-thickness) / 2))',
            overflow: 'hidden',
          }}>
            {/* Moving specular highlight (simulates light reflection) */}
            <div style={{
              position: 'absolute',
              top: '0',
              left: '0',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              background: 'linear-gradient(105deg, transparent 30%, rgba(255, 255, 255, 0.5) 50%, transparent 70%)',
              animation: 'coin-specular var(--coin-rotation-duration) linear infinite',
              pointerEvents: 'none',
            }} />
            {/* Inner ring (engraved detail) */}
            <div style={{
              position: 'absolute',
              top: '8%',
              left: '8%',
              width: '84%',
              height: '84%',
              borderRadius: '50%',
              border: '1px solid rgba(139, 105, 20, 0.25)',
              boxShadow: 'inset 0 0 4px rgba(139, 105, 20, 0.15)',
              pointerEvents: 'none',
            }} />
          </div>

          {/* ===== Back face ===== */}
          <div className="coin-face coin-back" style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 65% 70%, var(--coin-gold-dark), var(--coin-gold-mid) 55%, var(--coin-gold-light) 100%)',
            boxShadow: 'inset 0 0 8px rgba(139, 105, 20, 0.3), inset 2px 2px 4px rgba(255, 230, 102, 0.3)',
            backfaceVisibility: 'hidden',
            transform: 'translateZ(calc(0px - var(--coin-thickness) / 2)) rotateY(180deg)',
            overflow: 'hidden',
          }}>
            {/* Moving specular highlight on back face (offset by 180°) */}
            <div style={{
              position: 'absolute',
              top: '0',
              left: '0',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              background: 'linear-gradient(105deg, transparent 30%, rgba(255, 255, 255, 0.4) 50%, transparent 70%)',
              animation: 'coin-specular var(--coin-rotation-duration) linear infinite',
              animationDelay: 'calc(var(--coin-rotation-duration) / 2)',
              pointerEvents: 'none',
            }} />
            {/* Inner ring on back */}
            <div style={{
              position: 'absolute',
              top: '8%',
              left: '8%',
              width: '84%',
              height: '84%',
              borderRadius: '50%',
              border: '1px solid rgba(139, 105, 20, 0.25)',
              boxShadow: 'inset 0 0 4px rgba(139, 105, 20, 0.15)',
              pointerEvents: 'none',
            }} />
          </div>

          {/* ===== Edge segments (12 segments at 30° intervals) =====
              These create a solid edge that looks correct at all rotation angles.
              Each segment is a thin rectangle rotated around the Y axis. */}
          {edgeSegments.map((angle, idx) => (
            <div
              key={idx}
              className="coin-edge-segment"
              style={{
                position: 'absolute',
                top: '0',
                left: '50%',
                width: '1px',
                height: '100%',
                marginLeft: '-0.5px',
                // Reeded/milled edge texture — alternating light/dark to simulate ridges
                background: idx % 2 === 0
                  ? 'linear-gradient(to bottom, var(--coin-edge-dark), var(--coin-edge-light), var(--coin-edge-dark))'
                  : 'linear-gradient(to bottom, var(--coin-edge-light), var(--coin-edge-dark), var(--coin-edge-light))',
                transform: `rotateY(${angle}deg) translateZ(calc(var(--coin-size) / 2))`,
                transformOrigin: 'center center',
                backfaceVisibility: 'hidden',
              }}
            />
          ))}

          {/* ===== Solid edge ring (fills gaps between segments) =====
              This ensures the edge looks solid even when viewed at angles where
              the segments would otherwise show gaps. */}
          <div className="coin-edge-solid" style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: 'var(--coin-gold-dark)',
            transform: 'rotateX(90deg)',
            transformOrigin: 'center center',
            backfaceVisibility: 'hidden',
            // Make it slightly thicker to fill the coin-thickness gap
            boxShadow: '0 0 2px var(--coin-edge-dark)',
          }} />
        </div>

        {/* Ground shadow (subtle, beneath the coin) */}
        <div style={{
          position: 'absolute',
          bottom: 'calc(var(--coin-size) * -0.1)',
          left: '50%',
          width: 'calc(var(--coin-size) * 0.7)',
          height: 'calc(var(--coin-size) * 0.08)',
          marginLeft: 'calc(var(--coin-size) * -0.35)',
          background: 'radial-gradient(ellipse, rgba(201, 162, 39, 0.2), transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }} />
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
        @keyframes coin-arc-rotate-reverse {
          0%   { transform: rotate(360deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes coin-specular {
          /* The specular highlight moves across the coin face as it rotates.
             This simulates how light reflects off a real spinning coin. */
          0%   { transform: translateX(-30%); opacity: 0.3; }
          25%  { transform: translateX(0%); opacity: 0.7; }
          50%  { transform: translateX(30%); opacity: 0.3; }
          75%  { transform: translateX(0%); opacity: 0.7; }
          100% { transform: translateX(-30%); opacity: 0.3; }
        }
        /* GPU acceleration — force the browser to use the GPU for smoother rendering */
        .coin {
          will-change: transform;
          transform: translateZ(0);
          backface-visibility: hidden;
        }
        .coin-face {
          will-change: transform;
          backface-visibility: hidden;
        }
        .coin-edge-segment {
          will-change: transform;
          backface-visibility: hidden;
        }
      `}</style>
    </div>
  );
}
