'use client';

import { cn } from '@/lib/utils';
import type { CardBrand } from '@/lib/dashboard-data';
import { CARD_BRAND_LABELS, CARD_BRAND_COLORS } from '@/lib/dashboard-data';

interface PaymentMethodBadgeProps {
  brand: CardBrand;
  cardLast4: string;
  bankName?: string;
  size?: 'sm' | 'md';
  className?: string;
}

const BRAND_SHORT: Record<CardBrand, string> = {
  visa: 'VISA',
  mastercard: 'MC',
  rupay: 'RUP',
  amex: 'AMEX',
  discover: 'DISC',
  diners: 'DIN',
  jcb: 'JCB',
  unknown: 'CARD',
};

export function PaymentMethodBadge({
  brand,
  cardLast4,
  bankName,
  size = 'md',
  className,
}: PaymentMethodBadgeProps) {
  const isSmall = size === 'sm';
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span
        className={cn(
          'dash-card-brand',
          isSmall ? 'h-6 w-9 text-[9px]' : 'h-7 w-10 text-[10px]'
        )}
        style={{ backgroundColor: CARD_BRAND_COLORS[brand] }}
      >
        {BRAND_SHORT[brand]}
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-medium text-slate-700">
          •••• {cardLast4}
        </span>
        <span className="block text-[10px] uppercase tracking-wide text-slate-400">
          {CARD_BRAND_LABELS[brand]}
          {bankName ? ` · ${bankName}` : ''}
        </span>
      </span>
    </div>
  );
}

export default PaymentMethodBadge;
