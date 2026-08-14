'use client';

import { useEffect, useState } from 'react';

interface LoadingTransitionProps {
  /** Duration of the loading state in ms (default 3000) */
  duration?: number;
  /** Called when the loading completes */
  onComplete: () => void;
}

/**
 * Full-screen loading transition.
 *
 * Behavior:
 * - Background is blurred in real-time (backdrop-filter)
 * - Center spinner shows 3 dots going up/down in sequence (wave animation)
 * - After `duration` ms, calls onComplete()
 *
 * Animation: 3 dots where:
 * - Dot 1 goes up, dot 2 goes down, dot 3 follows dot 1's pattern
 * - When dots 1 and 3 come down, dot 2 goes up
 * - Bounce effect at top and bottom (subtle, not too much)
 *
 * The wave cycle = 600ms (smooth, continuous for the duration)
 */
export default function LoadingTransition({
  duration = 3000,
  onComplete,
}: LoadingTransitionProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false);
      // Small fade-out delay before calling onComplete
      setTimeout(onComplete, 200);
    }, duration);
    return () => clearTimeout(t);
  }, [duration, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        backgroundColor: 'rgba(11, 13, 15, 0.5)',
      }}
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="flex flex-col items-center gap-6">
        {/* 3-dot wave loader */}
        <div className="flex items-end gap-2 h-10" aria-hidden>
          <Dot delay={0} />
          <Dot delay={150} />
          <Dot delay={300} />
        </div>

        <p className="text-sm font-medium text-white/90 tracking-wide">
          Preparing secure checkout…
        </p>
      </div>
    </div>
  );
}

/* Single dot with wave animation — bounces up/down with offset */
function Dot({ delay }: { delay: number }) {
  return (
    <div
      className="w-3 h-3 rounded-full bg-white"
      style={{
        animation: `loading-wave 900ms cubic-bezier(0.4, 0, 0.2, 1) ${delay}ms infinite`,
        boxShadow: '0 0 12px rgba(255, 255, 255, 0.4)',
      }}
    />
  );
}
