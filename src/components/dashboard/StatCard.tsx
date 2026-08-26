'use client';

import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  delta?: number; // percentage change
  deltaLabel?: string;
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
  icon: Icon,
  iconBg = 'bg-violet-50',
  iconColor = 'text-violet-600',
  footer,
  className,
}: StatCardProps) {
  const isUp = (delta ?? 0) >= 0;
  return (
    <Card className={cn('rounded-xl border-slate-200/80 shadow-sm hover:shadow-md transition-shadow', className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 truncate">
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
                className={cn(
                  'inline-flex items-center gap-0.5 font-semibold',
                  isUp ? 'text-emerald-600' : 'text-red-600'
                )}
              >
                {isUp ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
                {Math.abs(delta)}%
              </span>
            )}
            {deltaLabel && <span className="text-slate-500">{deltaLabel}</span>}
          </div>
        )}
        {footer && <div className="mt-3 text-xs text-slate-500">{footer}</div>}
      </CardContent>
    </Card>
  );
}

export default StatCard;
