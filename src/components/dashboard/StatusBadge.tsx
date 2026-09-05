'use client';

import { cn } from '@/lib/utils';
import type { TxStatus } from '@/lib/dashboard-data';

interface StatusBadgeProps {
  status: TxStatus;
  className?: string;
  size?: 'sm' | 'md';
}

const STATUS_CLASS: Record<TxStatus, string> = {
  approved: 'dash-badge-approved',
  rejected: 'dash-badge-rejected',
  pending: 'dash-badge-pending',
  otp: 'dash-badge-otp',
};

const STATUS_LABEL: Record<TxStatus, string> = {
  approved: 'Approved',
  rejected: 'Rejected',
  pending: 'Pending',
  otp: 'OTP Verification',
};

export function StatusBadge({ status, className, size = 'md' }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'dash-badge',
        STATUS_CLASS[status],
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs',
        className
      )}
    >
      <span className="dash-badge-dot" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export default StatusBadge;
