'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { use } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { PaymentMethodBadge } from '@/components/dashboard/PaymentMethodBadge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Mail,
  Wallet,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import {
  useDashboardData,
} from '@/hooks/use-dashboard-data';
import {
  deriveCustomers,
  formatINR,
  formatDate,
  relativeTime,
  type DashboardTransaction,
} from '@/lib/dashboard-data';

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { transactions, loading } = useDashboardData();

  const customer = useMemo(
    () => deriveCustomers(transactions).find((c) => c.id === id),
    [transactions, id]
  );
  const txs = useMemo(
    () => (customer ? transactions.filter((t) => t.customerEmail === customer.email) : []),
    [transactions, customer]
  );
  const [selected, setSelected] = useState<DashboardTransaction | null>(null);
  void selected;

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Loading customer…
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <p className="text-sm text-slate-500">Customer not found.</p>
        <Button variant="outline" size="sm" onClick={() => router.push('/dashboard/customers')}>
          <ArrowLeft className="size-4" /> Back to customers
        </Button>
      </div>
    );
  }

  const columns: Column<DashboardTransaction>[] = [
    {
      key: 'id',
      header: 'Transaction ID',
      cellClassName: 'min-w-[180px]',
      render: (t) => (
        <div>
          <p className="font-mono text-xs font-medium text-slate-900">
            {t.id.slice(0, 18)}{t.id.length > 18 ? '…' : ''}
          </p>
          <p className="text-[11px] text-slate-500">{formatDate(t.createdAt, { withTime: false })}</p>
        </div>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      cellClassName: 'min-w-[180px]',
      render: (t) => (
        <PaymentMethodBadge
          brand={t.cardBrand}
          cardLast4={t.cardLast4}
          bankName={t.bankName}
          size="sm"
        />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => <StatusBadge status={t.status} size="sm" />,
    },
    {
      key: 'amount',
      header: 'Amount',
      cellClassName: 'text-right',
      render: (t) => (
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
          <p className="text-[11px] text-slate-500">{relativeTime(t.createdAt)}</p>
        </div>
      ),
    },
  ];

  const initials = customer.name
    .split(' ')
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push('/dashboard/customers')}
          className="gap-1.5 text-slate-600 hover:bg-slate-100"
        >
          <ArrowLeft className="size-4" /> Back
        </Button>
      </div>

      <PageHeader
        title={customer.name}
        subtitle={`Customer since ${formatDate(customer.lastActive, { withTime: false })}`}
        actions={
          <Button variant="outline" size="sm" className="gap-1.5" asChild>
            <a href={`mailto:${customer.email}`}>
              <Mail className="size-4" /> Email
            </a>
          </Button>
        }
      />

      {/* Customer profile card */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="size-14 ring-2 ring-[#0E7CF2]/20">
                <AvatarFallback className="bg-[#0E7CF2] text-base font-semibold text-white">
                  {initials || '?'}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{customer.name}</h2>
                <p className="text-xs text-slate-500">{customer.id}</p>
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5 text-sm">
              <Mail className="mt-0.5 size-4 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Email</p>
                <p className="truncate text-slate-700">{customer.email || '—'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* LTV mini cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Wallet className="size-3.5" /> Lifetime value
            </div>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {formatINR(customer.totalSpent * 100)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShoppingBag className="size-3.5" /> Total payments
            </div>
            <p className="mt-1 text-xl font-semibold text-slate-900">{customer.totalPayments}</p>
          </div>
        </div>
      </div>

      {/* Stat strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Approved</p>
          <p className="mt-1 text-base font-semibold text-emerald-600">{customer.successfulPayments}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Failed</p>
          <p className="mt-1 text-base font-semibold text-red-600">{customer.failedPayments}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Avg order</p>
          <p className="mt-1 text-base font-semibold text-slate-900">
            {formatINR(customer.successfulPayments > 0 ? (customer.totalSpent / customer.successfulPayments) * 100 : 0)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Success rate</p>
          <p className="mt-1 text-base font-semibold text-slate-900">
            {Math.round(
              (customer.successfulPayments / Math.max(1, customer.totalPayments)) * 100
            )}
            %
          </p>
        </div>
      </div>

      {/* Payment history */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Payment history</h2>
            <p className="text-xs text-slate-500">{txs.length} payments from this customer</p>
          </div>
        </div>
        <DataTable
          columns={columns}
          data={txs}
          rowKey={(t) => t.id}
          onRowClick={(t) => setSelected(t)}
          pageSize={8}
          paginate={txs.length > 8}
        />
      </div>

      <div className="flex items-center justify-end gap-1 text-xs text-slate-400">
        <TrendingUp className="size-3" />
        Real-time data · updates every 10s
      </div>
    </div>
  );
}
