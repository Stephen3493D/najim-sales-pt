'use client';

import { useState, useRef, useEffect } from 'react';

interface ContinueButtonProps {
  /** Button label (e.g. "Continue", "Pay") */
  label: string;
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Click handler — async function that resolves when the next step is ready */
  onClick: () => void;
  /** Whether to use full width (Razorpay default: true). If false, uses min-width */
  fullWidth?: boolean;
}

/**
 * Razorpay-style Continue button (EXACT match to reference).
 *
 * Reference classes: "flex items-center justify-center rounded-lg bg-cta text-on-cta
 * hover:bg-cta-hover p-3 font-heading text-lg h-11 font-semibold active:p-0
 * active:pl-[1px] active:pt-[1px] w-full"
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
  fullWidth = true,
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
      style={fullWidth ? undefined : { minWidth: 140, width: 'auto' }}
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

