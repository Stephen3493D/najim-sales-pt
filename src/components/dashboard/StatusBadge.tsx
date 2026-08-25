'use client';

import { cn } from '@/lib/utils';
import type { TxStatus } from '@/lib/dashboard-data';

interface StatusBadgeProps {
  status: TxStatus | 'paid' | 'pending' | 'failed' | 'in_transit' | 'open' | 'won' | 'lost' | 'under_review' | 'succeeded' | 'active' | 'trialing' | 'canceled' | 'past_due' | 'paused' | 'challenged' | 'void' | 'draft' | 'review';
  className?: string;
  size?: 'sm' | 'md';
}

const MAP: Record<string, { label: string; cls: string; dot: string }> = {
  successful: { label: 'Successful', cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200', dot: 'bg-emerald-500' },
  succeeded: { label: 'Succeeded', cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200', dot: 'bg-emerald-500' },
  paid: { label: 'Paid', cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200', dot: 'bg-emerald-500' },
  active: { label: 'Active', cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200', dot: 'bg-emerald-500' },
  won: { label: 'Won', cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200', dot: 'bg-emerald-500' },

  pending: { label: 'Pending', cls: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200', dot: 'bg-amber-500' },
  in_transit: { label: 'In Transit', cls: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200', dot: 'bg-amber-500' },
  trialing: { label: 'Trialing', cls: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200', dot: 'bg-amber-500' },
  under_review: { label: 'Under Review', cls: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200', dot: 'bg-amber-500' },
  open: { label: 'Open', cls: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200', dot: 'bg-amber-500' },
  past_due: { label: 'Past Due', cls: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200', dot: 'bg-amber-500' },
  review: { label: 'In Review', cls: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200', dot: 'bg-amber-500' },
  challenged: { label: 'Challenged', cls: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200', dot: 'bg-amber-500' },

  failed: { label: 'Failed', cls: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200', dot: 'bg-red-500' },
  lost: { label: 'Lost', cls: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200', dot: 'bg-red-500' },
  canceled: { label: 'Canceled', cls: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200', dot: 'bg-red-500' },

  refunded: { label: 'Refunded', cls: 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200', dot: 'bg-violet-500' },
  void: { label: 'Void', cls: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200', dot: 'bg-slate-400' },
  draft: { label: 'Draft', cls: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200', dot: 'bg-slate-400' },
  paused: { label: 'Paused', cls: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200', dot: 'bg-slate-400' },
};

export function StatusBadge({ status, className, size = 'md' }: StatusBadgeProps) {
  const m = MAP[status] ?? { label: status, cls: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200', dot: 'bg-slate-400' };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs',
        m.cls,
        className
      )}
    >
      <span className={cn('size-1.5 rounded-full', m.dot)} />
      {m.label}
    </span>
  );
}

export default StatusBadge;
