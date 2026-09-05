'use client';

import { cn } from '@/lib/utils';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  delta?: number; // percentage change
  deltaLabel?: string;
  /** When true, delta is shown in green for positive (e.g. revenue up).
   *  When false, delta is shown in red for positive (e.g. failed payments up). */
  positiveIsGood?: boolean;
  icon?: LucideIcon;
  iconBg?: string;
  iconColor?: string;
  footer?: React.ReactNode;
  className?: string;
}

export function StatCard({
  title,
  value,
  delta,
  deltaLabel,
  positiveIsGood = true,
  icon: Icon,
  iconBg = 'bg-blue-50',
  iconColor = 'text-[#0E7CF2]',
  footer,
  className,
}: StatCardProps) {
  const isUp = (delta ?? 0) >= 0;
  // positiveIsGood=true  → green when delta is up
  // positiveIsGood=false → red when delta is up (e.g. failed payments going up is bad)
  const deltaColor = positiveIsGood
    ? isUp
      ? 'text-emerald-600'
      : 'text-red-600'
    : isUp
    ? 'text-red-600'
    : 'text-emerald-600';

  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            {value}
          </p>
        </div>
        {Icon ? (
          <div className={cn('flex size-10 items-center justify-center rounded-xl', iconBg)}>
            <Icon className={cn('size-5', iconColor)} />
          </div>
        ) : null}
      </div>
      {(delta !== undefined || deltaLabel) && (
        <div className="mt-4 flex items-center gap-2 text-xs">
          {delta !== undefined && (
            <span
              className={cn('inline-flex items-center gap-0.5 font-semibold', deltaColor)}
            >
              {isUp ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
              {Math.abs(delta)}%
            </span>
          )}
          {deltaLabel && <span className="text-slate-500">{deltaLabel}</span>}
        </div>
      )}
      {footer && <div className="mt-3 text-xs text-slate-500">{footer}</div>}
    </div>
  );
}

export default StatCard;
