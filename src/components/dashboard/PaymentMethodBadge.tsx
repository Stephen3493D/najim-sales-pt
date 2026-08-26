'use client';

import { cn } from '@/lib/utils';
import type { PaymentMode } from '@/lib/dashboard-data';
import { PAYMENT_MODE_LABELS } from '@/lib/dashboard-data';

interface PaymentMethodBadgeProps {
  mode: PaymentMode;
  last4?: string;
  upiId?: string;
  bank?: string;
  size?: 'sm' | 'md';
  className?: string;
}

const MODE_BG: Record<PaymentMode, string> = {
  visa: 'bg-[#1A1F71] text-white',
  mastercard: 'bg-[#EB001B] text-white',
  rupay: 'bg-[#0979B8] text-white',
  amex: 'bg-[#2E77BC] text-white',
  upi: 'bg-[#0EA5E9] text-white',
  netbanking: 'bg-[#475569] text-white',
};

const MODE_SHORT: Record<PaymentMode, string> = {
  visa: 'VISA',
  mastercard: 'MC',
  rupay: 'RUP',
  amex: 'AMEX',
  upi: 'UPI',
  netbanking: 'NB',
};

export function PaymentMethodBadge({
  mode,
  last4,
  upiId,
  bank,
  size = 'md',
  className,
}: PaymentMethodBadgeProps) {
  const isSmall = size === 'sm';
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-md font-bold tracking-tight',
          isSmall ? 'h-6 min-w-9 px-1 text-[10px]' : 'h-7 min-w-10 px-1.5 text-[11px]',
          MODE_BG[mode]
        )}
      >
        {MODE_SHORT[mode]}
      </span>
      <span className="min-w-0">
        {mode === 'upi' && upiId ? (
          <span className="block truncate text-xs text-slate-700 max-w-[160px]">{upiId}</span>
        ) : mode === 'netbanking' && bank ? (
          <span className="block truncate text-xs text-slate-700 max-w-[160px]">{bank}</span>
        ) : last4 ? (
          <span className="block text-xs text-slate-700">•••• {last4}</span>
        ) : null}
        <span className="block text-[10px] uppercase tracking-wide text-slate-400">
          {PAYMENT_MODE_LABELS[mode]}
        </span>
      </span>
    </div>
  );
}

export default PaymentMethodBadge;
