'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  CreditCard,
  XCircle,
  Wallet,
  ArrowRight,
  ArrowUpRight,
  Users,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { RevenueChart } from '@/components/dashboard/charts/RevenueChart';
import { PaymentMethodChart } from '@/components/dashboard/charts/PaymentMethodChart';
import { PaymentMethodBadge } from '@/components/dashboard/PaymentMethodBadge';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { DeleteTransactionModal } from '@/components/dashboard/DeleteTransactionModal';
import {
  useDashboardData,
} from '@/hooks/use-dashboard-data';
import {
  computeStats,
  formatINR,
  formatDate,
  relativeTime,
  type DashboardTransaction,
} from '@/lib/dashboard-data';

export default function DashboardHomePage() {
  const { transactions, loading, removeTransaction } = useDashboardData();
  const stats = useMemo(() => computeStats(transactions), [transactions]);
  const recent = useMemo(() => transactions.slice(0, 10), [transactions]);

  const [deleteTarget, setDeleteTarget] = useState<DashboardTransaction | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleDeleteClick = (t: DashboardTransaction) => {
    setDeleteTarget(t);
    setDeleteOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Welcome back 👋"
        subtitle="Here is what is happening with your business today."
        actions={
          <Link
            href="/dashboard/payments"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0E7CF2] px-3.5 text-sm font-medium text-white shadow-sm hover:bg-[#0B6BC9]"
          >
            View payments <ArrowRight className="size-4" />
          </Link>
        }
      />

      {/* 4 stat cards — Razorpay-style */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatINR(stats.totalRevenuePaise)}
          delta={12.4}
          deltaLabel="vs last 30 days"
          icon={TrendingUp}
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
          iconColor="text-[#0E7CF2]"
        />
        <StatCard
          title="Failed Payments"
          value={String(stats.failedPayments)}
          delta={-2.3}
          deltaLabel="vs last 30 days"
          positiveIsGood={false}
          icon={XCircle}
          iconBg="bg-red-50"
          iconColor="text-red-600"
        />
        <StatCard
          title="Net Amount"
          value={formatINR(stats.netAmountPaise)}
          delta={8.1}
          deltaLabel="net of refunds"
          icon={Wallet}
          iconBg="bg-violet-50"
          iconColor="text-violet-600"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart transactions={transactions} />
        </div>
        <div>
          <PaymentMethodChart transactions={transactions} />
        </div>
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Customers"
          value={String(stats.totalCustomers)}
          icon={Users}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          delta={4.1}
          deltaLabel="unique payers"
        />
        <StatCard
          title="Avg Order Value"
          value={formatINR(stats.avgOrderValuePaise)}
          icon={TrendingUp}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
          delta={2.7}
          deltaLabel="vs last 30 days"
        />
        <StatCard
          title="Pending + OTP"
          value={String(stats.pendingPayments + stats.otpPayments)}
          icon={Clock}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          footer={<span>{stats.pendingPayments} pending · {stats.otpPayments} OTP</span>}
        />
      </div>

      {/* Recent transactions table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Recent transactions</h2>
            <p className="text-xs text-slate-500">
              Latest {recent.length} of {transactions.length} total · updates every 10s
            </p>
          </div>
          <Link
            href="/dashboard/payments"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#0E7CF2] hover:text-[#0B6BC9]"
          >
            View all <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
            <ShieldCheck className="size-4 animate-pulse text-[#0E7CF2]" />
            Loading real-time transactions…
          </div>
        ) : recent.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100">
              <CreditCard className="size-6 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-700">No transactions yet</p>
            <p className="text-xs text-slate-500">
              New payments will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recent.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-slate-50"
              >
                <PaymentMethodBadge
                  brand={t.cardBrand}
                  cardLast4={t.cardLast4}
                  bankName={t.bankName}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {t.customerName || t.customerEmail || 'Unknown customer'}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    <span className="font-mono">{t.id.slice(0, 16)}{t.id.length > 16 ? '…' : ''}</span>
                    {' · '}
                    {relativeTime(t.createdAt)}
                  </p>
                </div>
                <div className="hidden text-right sm:block">
                  <StatusBadge status={t.status} size="sm" />
                </div>
                <div className="text-right">
                  <p
                    className={
                      t.status === 'rejected'
                        ? 'text-sm font-medium text-slate-400 line-through'
                        : 'text-sm font-semibold text-slate-900'
                    }
                  >
                    {formatINR(t.amount)}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {formatDate(t.createdAt, { withTime: false })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteClick(t)}
                  className="ml-1 flex size-8 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete transaction"
                  title="Delete transaction"
                >
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <DeleteTransactionModal
        transaction={deleteTarget}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={removeTransaction}
      />
    </div>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}
