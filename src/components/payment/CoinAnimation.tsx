'use client';

/**
 * CoinAnimation — Ultra-realistic 3D spinning gold coin.
 *
 * ADVANCED REALISM TECHNIQUES:
 *
 * 1. METALLIC GOLD SURFACE — multiple layered radial gradients:
 *    - Base: radial gradient (light center → dark edge)
 *    - Specular: animated highlight that moves across the face
 *    - Engraved ring: inner border with inset shadow
 *    - Color depth: 5-stop gradient (highlight → light → mid → dark → shadow)
 *
 * 2. SOLID EDGE via conic-gradient — instead of 12 separate segments (which
 *    created visible gaps), the edge uses a single conic-gradient that
 *    creates a reeded/milled texture (alternating light/dark ridges) and
 *    looks solid at ALL rotation angles. No "pop" when face → edge.
 *
 * 3. REALISTIC LIGHT REFLECTION — animated specular highlight:
 *    - A diagonal linear gradient overlay that translates X as the coin
 *      rotates, simulating how light bounces off a real coin
 *    - Opacity fades in/out so the reflection is most visible at face-on
 *      angles and invisible at edge-on (like reality)
 *
 * 4. SMOOTH SPIN — linear easing (constant angular velocity):
 *    - Real objects don't slow down at edge-on angles
 *    - 2.8s rotation duration (not too fast, not too slow)
 *
 * 5. GPU ACCELERATION — forces the browser to use the GPU:
 *    - will-change: transform
 *    - transform: translateZ(0)
 *    - backface-visibility: hidden
 *
 * 6. GROUND SHADOW — elliptical radial gradient beneath the coin that
 *    simulates the coin's shadow on the surface.
 *
 * 7. AMBIENT GLOW — subtle golden halo around the coin.
 *
 * 8. DEPTH — larger perspective (1500px) for more realistic 3D depth.
 */
export default function CoinAnimation() {
  // Specular highlight gradient (light reflection on coin face)
  const SPECULAR_GRADIENT = 'linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.6) 48%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0.6) 52%, transparent 65%)';
  const SPECULAR_GRADIENT_BACK = 'linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.5) 48%, rgba(255,255,255,0.7) 50%, rgba(255,255,255,0.5) 52%, transparent 65%)';
  // Metallic gold face gradient
  const FACE_GRADIENT_FRONT = 'radial-gradient(circle at 35% 30%, var(--coin-gold-highlight) 0%, var(--coin-gold-light) 20%, var(--coin-gold-mid) 45%, var(--coin-gold-dark) 80%, var(--coin-gold-shadow) 100%)';
  const FACE_GRADIENT_BACK = 'radial-gradient(circle at 65% 70%, var(--coin-gold-highlight) 0%, var(--coin-gold-light) 20%, var(--coin-gold-mid) 45%, var(--coin-gold-dark) 80%, var(--coin-gold-shadow) 100%)';
  // Reeded/milled edge via conic-gradient (alternating light/dark ridges every 5°)
  const EDGE_CONIC = Array.from({ length: 72 }, (_, i) => {
    const angle = i * 5;
    const color = i % 2 === 0 ? 'var(--coin-edge-dark)' : 'var(--coin-edge-light)';
    return `${color} ${angle}deg`;
  }).join(', ');
  const EDGE_GRADIENT = `conic-gradient(from 0deg, ${EDGE_CONIC})`;

  return (
    <div
      className="coin-animation-container"
      style={{
        // === TUNABLE VALUES ===
        '--coin-size': '100px',
        '--coin-thickness': '12px',
        '--coin-rotation-duration': '2.8s',
        '--perspective-depth': '1500px',
        '--coin-gold-highlight': '#FFF8DC',
        '--coin-gold-light': '#FFE066',
        '--coin-gold-mid': '#FFD700',
        '--coin-gold-dark': '#B8860B',
        '--coin-gold-shadow': '#8B6914',
        '--coin-edge-light': '#D4AF37',
        '--coin-edge-dark': '#6B520B',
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
        width: 'calc(var(--coin-size) * 1.8)',
        height: 'calc(var(--coin-size) * 1.8)',
      }}>
        {/* Ambient glow (subtle golden halo) */}
        <div style={{
          position: 'absolute',
          width: 'calc(var(--coin-size) * 1.6)',
          height: 'calc(var(--coin-size) * 1.6)',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 215, 0, 0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
          animation: 'coin-glow-pulse 3s ease-in-out infinite',
        }} />

        {/* Coin — the 3D rotating element */}
        <div className="coin" style={{
          width: 'var(--coin-size)',
          height: 'var(--coin-size)',
          transformStyle: 'preserve-3d',
          animation: 'coin-spin var(--coin-rotation-duration) linear infinite',
          position: 'relative',
          willChange: 'transform',
          transform: 'translateZ(0)',
        }}>
          {/* ===== FRONT FACE ===== */}
          <div className="coin-face coin-front" style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            // Layered metallic gold gradient — 5 stops for depth
            background: FACE_GRADIENT_FRONT,
            // Inset shadows for 3D depth (highlight top-left, shadow bottom-right)
            boxShadow: `
              inset 0 0 12px rgba(139, 105, 20, 0.4),
              inset 3px 3px 6px rgba(255, 248, 220, 0.5),
              inset -3px -3px 6px rgba(107, 82, 11, 0.3),
              0 8px 24px rgba(201, 162, 39, 0.5)
            `,
            backfaceVisibility: 'hidden',
            transform: 'translateZ(calc(var(--coin-thickness) / 2))',
            overflow: 'hidden',
          }}>
            {/* Moving specular highlight (light reflection) */}
            <div style={{
              position: 'absolute',
              top: '0',
              left: '-50%',
              width: '200%',
              height: '100%',
              background: SPECULAR_GRADIENT,
              animation: 'coin-specular var(--coin-rotation-duration) linear infinite',
              pointerEvents: 'none',
              borderRadius: '50%',
            }} />
            {/* Inner engraved ring (decorative detail) */}
            <div style={{
              position: 'absolute',
              top: '6%',
              left: '6%',
              width: '88%',
              height: '88%',
              borderRadius: '50%',
              border: '1.5px solid rgba(107, 82, 11, 0.3)',
              boxShadow: 'inset 0 0 6px rgba(139, 105, 20, 0.2)',
              pointerEvents: 'none',
            }} />
            {/* Second inner ring (finer detail) */}
            <div style={{
              position: 'absolute',
              top: '12%',
              left: '12%',
              width: '76%',
              height: '76%',
              borderRadius: '50%',
              border: '0.5px solid rgba(107, 82, 11, 0.2)',
              pointerEvents: 'none',
            }} />
          </div>

          {/* ===== BACK FACE ===== */}
          <div className="coin-face coin-back" style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: FACE_GRADIENT_BACK,
            boxShadow: `
              inset 0 0 12px rgba(139, 105, 20, 0.4),
              inset 3px 3px 6px rgba(255, 248, 220, 0.4),
              inset -3px -3px 6px rgba(107, 82, 11, 0.3)
            `,
            backfaceVisibility: 'hidden',
            transform: 'translateZ(calc(0px - var(--coin-thickness) / 2)) rotateY(180deg)',
            overflow: 'hidden',
          }}>
            {/* Specular highlight on back (offset by 180°) */}
            <div style={{
              position: 'absolute',
              top: '0',
              left: '-50%',
              width: '200%',
              height: '100%',
              background: SPECULAR_GRADIENT_BACK,
              animation: 'coin-specular var(--coin-rotation-duration) linear infinite',
              animationDelay: 'calc(var(--coin-rotation-duration) / 2)',
              pointerEvents: 'none',
              borderRadius: '50%',
            }} />
            {/* Inner engraved rings on back */}
            <div style={{
              position: 'absolute',
              top: '6%',
              left: '6%',
              width: '88%',
              height: '88%',
              borderRadius: '50%',
              border: '1.5px solid rgba(107, 82, 11, 0.3)',
              boxShadow: 'inset 0 0 6px rgba(139, 105, 20, 0.2)',
              pointerEvents: 'none',
            }} />
            <div style={{
              position: 'absolute',
              top: '12%',
              left: '12%',
              width: '76%',
              height: '76%',
              borderRadius: '50%',
              border: '0.5px solid rgba(107, 82, 11, 0.2)',
              pointerEvents: 'none',
            }} />
          </div>

          {/* ===== SOLID EDGE via conic-gradient =====
              This creates a reeded/milled texture (alternating light/dark ridges)
              that looks solid at ALL rotation angles. No visible gaps. */}
          <div className="coin-edge" style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            // Conic gradient creates the reeded edge texture (72 ridges at 5° intervals)
            background: EDGE_GRADIENT,
            transform: 'rotateX(90deg)',
            transformOrigin: 'center center',
            backfaceVisibility: 'hidden',
          }} />
        </div>

        {/* Ground shadow (elliptical, beneath the coin) */}
        <div style={{
          position: 'absolute',
          bottom: 'calc(var(--coin-size) * -0.05)',
          left: '50%',
          width: 'calc(var(--coin-size) * 0.8)',
          height: 'calc(var(--coin-size) * 0.1)',
          marginLeft: 'calc(var(--coin-size) * -0.4)',
          background: 'radial-gradient(ellipse, rgba(139, 105, 20, 0.25) 0%, transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none',
          animation: 'coin-shadow-pulse var(--coin-rotation-duration) linear infinite',
        }} />
      </div>

      {/* Keyframes */}
      <style>{`
        @keyframes coin-spin {
          0%   { transform: rotateY(0deg); }
          100% { transform: rotateY(360deg); }
        }
        @keyframes coin-specular {
          /* The specular highlight sweeps across the coin face as it rotates.
             Most visible at face-on (0%, 100%), invisible at edge-on (50%). */
          0%   { transform: translateX(0%); opacity: 0.9; }
          25%  { transform: translateX(50%); opacity: 0.3; }
          50%  { transform: translateX(0%); opacity: 0; }
          75%  { transform: translateX(-50%); opacity: 0.3; }
          100% { transform: translateX(0%); opacity: 0.9; }
        }
        @keyframes coin-glow-pulse {
          /* Subtle pulsing glow around the coin */
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50%      { opacity: 1; transform: scale(1.05); }
        }
        @keyframes coin-shadow-pulse {
          /* Shadow shrinks slightly when coin is edge-on (less surface area) */
          0%, 100% { transform: scaleX(1); opacity: 1; }
          50%      { transform: scaleX(0.3); opacity: 0.4; }
        }
        /* GPU acceleration — force smooth rendering */
        .coin {
          will-change: transform;
          transform: translateZ(0);
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .coin-face {
          will-change: transform;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .coin-edge {
          will-change: transform;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
      `}</style>
    </div>
  );
}
