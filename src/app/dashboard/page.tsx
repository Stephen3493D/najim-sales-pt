'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Banknote,
  CreditCard,
  TrendingUp,
  Users,
  XCircle,
  ArrowUpRight,
  AlertTriangle,
  Wallet,
  ArrowRight,
} from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { RevenueChart } from '@/components/dashboard/charts/RevenueChart';
import { PaymentVolumeChart } from '@/components/dashboard/charts/PaymentVolumeChart';
import { PaymentMethodChart } from '@/components/dashboard/charts/PaymentMethodChart';
import { PaymentMethodBadge } from '@/components/dashboard/PaymentMethodBadge';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { PageHeader } from '@/components/dashboard/PageHeader';
import {
  TRANSACTIONS,
  getStats,
  formatINR,
  formatDate,
  relativeTime,
  DISPUTES,
  PAYOUTS,
} from '@/lib/dashboard-data';
import { TransactionDetailModal } from '@/components/dashboard/TransactionDetailModal';
import type { Transaction } from '@/lib/dashboard-data';

export default function DashboardHomePage() {
  const stats = useMemo(() => getStats(), []);
  const recent = useMemo(() => TRANSACTIONS.slice(0, 8), []);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const nextPayout = PAYOUTS.find((p) => p.status === 'pending' || p.status === 'in_transit');
  const openDisputes = DISPUTES.filter((d) => d.status === 'open' || d.status === 'under_review').length;

  const openTx = (t: Transaction) => {
    setSelected(t);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Welcome back, Navi 👋"
        subtitle="Here's what's happening with your business today."
        actions={
          <Link
            href="/dashboard/payments"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-violet-600 px-3.5 text-sm font-medium text-white shadow-sm hover:bg-violet-700"
          >
            View payments <ArrowRight className="size-4" />
          </Link>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatINR(stats.totalRevenue)}
          delta={12.4}
          deltaLabel="vs last 30 days"
          icon={TrendingUp}
          iconBg="bg-violet-50"
          iconColor="text-violet-600"
        />
        <StatCard
          title="Available Balance"
          value={formatINR(stats.availableBalance)}
          delta={8.1}
          deltaLabel="net of fees & refunds"
          icon={Wallet}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <StatCard
          title="Successful Payments"
          value={String(stats.successfulPayments)}
          delta={6.2}
          deltaLabel={`${stats.successRate}% success rate`}
          icon={CreditCard}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />
        <StatCard
          title="Failed Payments"
          value={String(stats.failedPayments)}
          delta={-2.3}
          deltaLabel="vs last 30 days"
          icon={XCircle}
          iconBg="bg-red-50"
          iconColor="text-red-600"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div>
          <PaymentMethodChart />
        </div>
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Customers"
          value={String(stats.totalCustomers)}
          icon={Users}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          delta={4.1}
          deltaLabel="new this week"
        />
        <StatCard
          title="Avg Order Value"
          value={formatINR(stats.avgOrderValue)}
          icon={TrendingUp}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
          delta={2.7}
          deltaLabel="vs last 30 days"
        />
        <StatCard
          title="Next Payout"
          value={nextPayout ? formatINR(nextPayout.amount) : '—'}
          icon={Banknote}
          iconBg="bg-teal-50"
          iconColor="text-teal-600"
          footer={
            nextPayout ? (
              <span>
                {nextPayout.status === 'in_transit' ? 'In transit' : 'Scheduled'} ·{' '}
                {relativeTime(nextPayout.scheduledAt)}
              </span>
            ) : (
              'No payouts scheduled'
            )
          }
        />
        <StatCard
          title="Open Disputes"
          value={String(openDisputes)}
          icon={AlertTriangle}
          iconBg="bg-rose-50"
          iconColor="text-rose-600"
          footer={
            <span>{stats.disputesOpen} need attention</span>
          }
        />
      </div>

      {/* Recent transactions + volume chart */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Recent payments</h2>
                <p className="text-xs text-slate-500">Latest activity on your account</p>
              </div>
              <Link
                href="/dashboard/payments"
                className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:text-violet-700"
              >
                View all <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {recent.map((t) => (
                <button
                  key={t.id}
                  onClick={() => openTx(t)}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50"
                >
                  <PaymentMethodBadge mode={t.paymentMode} last4={t.last4} upiId={t.upiId} bank={t.bank} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{t.customerName}</p>
                    <p className="truncate text-[11px] text-slate-500">
                      {t.reference} · {relativeTime(t.date)}
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <StatusBadge status={t.status} size="sm" />
                  </div>
                  <div className="text-right">
                    <p
                      className={
                        t.status === 'failed'
                          ? 'text-sm font-medium text-slate-400 line-through'
                          : 'text-sm font-semibold text-slate-900'
                      }
                    >
                      {formatINR(t.amount)}
                    </p>
                    <p className="text-[10px] text-slate-400">{formatDate(t.date, { withTime: false })}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <PaymentVolumeChart />
        </div>
      </div>

      <TransactionDetailModal
        transaction={selected}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </div>
  );
}
