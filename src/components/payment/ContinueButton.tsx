'use client';

import { useState, useRef, useEffect } from 'react';

interface ContinueButtonProps {
  /** Button label (e.g. "Continue", "Pay") */
  label: string;
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Click handler — async function that resolves when the next step is ready */
  onClick: () => void;
  /** Min width for the button (default 140px) */
  minWidth?: number;
}

/**
 * Razorpay-style Continue button.
 *
 * Behavior:
 * - On click, immediately hides the label text and shows a 3-dot wave loader
 *   inside the button for 1.5s, then calls onClick().
 * - The 3 dots animate: dot 1 up, dot 2 down, dot 3 follows dot 1
 *   (wave pattern with subtle bounce at top/bottom)
 * - If disabled, button is greyed out and not clickable
 */
export default function ContinueButton({
  label,
  disabled = false,
  onClick,
  minWidth = 140,
}: ContinueButtonProps) {
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = () => {
    if (disabled || loading) return;
    setLoading(true);
    // Show loader for 1.5s, then call onClick
    timerRef.current = setTimeout(() => {
      onClick();
      // Brief delay before resetting loading state (in case parent stays mounted)
      timerRef.current = setTimeout(() => setLoading(false), 100);
    }, 1500);
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled || loading}
      className="rz-cta"
      style={{ minWidth }}
      aria-busy={loading}
      aria-label={loading ? 'Loading' : label}
    >
      {loading ? (
        <span className="btn-loader" aria-hidden>
          <span className="btn-loader-dot" />
          <span className="btn-loader-dot" />
          <span className="btn-loader-dot" />
        </span>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}
