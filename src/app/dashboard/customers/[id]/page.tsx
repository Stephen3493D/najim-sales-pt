'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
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
  Phone,
  MapPin,
  Calendar,
  Download,
  Wallet,
  Receipt,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import {
  getCustomerById,
  getCustomerTransactions,
  formatINR,
  formatDate,
  relativeTime,
} from '@/lib/dashboard-data';
import type { Transaction } from '@/lib/dashboard-data';

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [selected, setSelected] = useState<Transaction | null>(null);

  const customer = useMemo(() => getCustomerById(id), [id]);
  const txs = useMemo(() => (customer ? getCustomerTransactions(customer.email) : []), [customer]);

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

  const columns: Column<Transaction>[] = [
    {
      key: 'ref',
      header: 'Payment ID',
      cellClassName: 'min-w-[180px]',
      render: (t) => (
        <div>
          <p className="font-mono text-xs font-medium text-slate-900">{t.reference}</p>
          <p className="text-[11px] text-slate-500">{formatDate(t.date, { withTime: false })}</p>
        </div>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      cellClassName: 'min-w-[180px]',
      render: (t) => (
        <PaymentMethodBadge mode={t.paymentMode} last4={t.last4} upiId={t.upiId} bank={t.bank} size="sm" />
      ),
    },
    {
      key: 'desc',
      header: 'Description',
      render: (t) => <span className="text-xs text-slate-600">{t.description}</span>,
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
          <p className="text-sm font-semibold text-slate-900">{formatINR(t.amount)}</p>
          <p className="text-[11px] text-slate-500">Net {formatINR(t.netAmount)}</p>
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
        subtitle={`Customer since ${formatDate(customer.createdAt, { withTime: false })}`}
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Mail className="size-4" /> Email
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="size-4" /> Export
            </Button>
          </>
        }
      />

      {/* Customer profile card */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="size-14 ring-2 ring-violet-100">
                <AvatarFallback className="bg-gradient-to-br from-violet-500 to-indigo-600 text-base font-semibold text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{customer.name}</h2>
                <p className="text-xs text-slate-500">{customer.id}</p>
              </div>
            </div>
            <StatusBadge status="active" />
          </div>

          <Separator className="my-4" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5 text-sm">
              <Mail className="mt-0.5 size-4 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Email</p>
                <p className="truncate text-slate-700">{customer.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-sm">
              <Phone className="mt-0.5 size-4 shrink-0 text-slate-400" />
              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Phone</p>
                <p className="text-slate-700">{customer.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-sm">
              <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Location</p>
                <p className="text-slate-700">
                  {customer.city}, {customer.state}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-sm">
              <Calendar className="mt-0.5 size-4 shrink-0 text-slate-400" />
              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Last active</p>
                <p className="text-slate-700">{relativeTime(customer.lastActive)}</p>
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
              {formatINR(customer.totalSpent)}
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
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Successful</p>
          <p className="mt-1 text-base font-semibold text-emerald-600">{customer.successfulPayments}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Failed</p>
          <p className="mt-1 text-base font-semibold text-red-600">{customer.failedPayments}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Avg order</p>
          <p className="mt-1 text-base font-semibold text-slate-900">
            {formatINR(Math.round(customer.totalSpent / (customer.successfulPayments || 1)))}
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
          <Link
            href="/dashboard/payments"
            className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:text-violet-700"
          >
            <Receipt className="size-3.5" /> All payments
          </Link>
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

      {selected && (
        <div className="text-xs text-slate-500">
          Tip: click any row to view payment details. Selected: {selected.reference}
        </div>
      )}
    </div>
  );
}
