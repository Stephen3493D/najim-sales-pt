'use client';

import { PageHeader } from '@/components/dashboard/PageHeader';
import type { LucideIcon } from 'lucide-react';
import { Construction, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface ComingSoonProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  description?: string;
}

/**
 * Standard "Coming Soon" placeholder for dashboard pages that don't yet have
 * real data wired up (invoices, subscriptions, payouts, refunds, disputes,
 * products). Shows a clean Razorpay-style hero with a call-to-action to view
 * real transactions instead.
 */
export function ComingSoon({ title, subtitle, icon: Icon, description }: ComingSoonProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} subtitle={subtitle} />

      <div className="rounded-xl border border-slate-200 bg-white p-10 shadow-sm">
        <div className="mx-auto flex max-w-md flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-blue-50">
            <Icon className="size-7 text-[#0E7CF2]" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">Coming soon</h2>
          <p className="mt-1 text-sm text-slate-500">
            {description ||
              `We are working hard to bring you ${title.toLowerCase()} management. In the meantime, you can view all your real transactions in the Payments page.`}
          </p>
          <Link
            href="/dashboard/payments"
            className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0E7CF2] px-3.5 text-sm font-medium text-white shadow-sm hover:bg-[#0B6BC9]"
          >
            View real payments <ArrowRight className="size-4" />
          </Link>
          <div className="mt-6 flex items-center gap-1.5 text-xs text-slate-400">
            <Construction className="size-3.5" />
            <span>Under active development</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ComingSoon;
