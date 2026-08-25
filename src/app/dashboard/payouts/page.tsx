'use client';

import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Banknote,
  Search,
  Download,
  Building2,
  ArrowUpRight,
} from 'lucide-react';
import {
  PAYOUTS,
  formatINR,
  formatDate,
  relativeTime,
} from '@/lib/dashboard-data';
import type { Payout } from '@/lib/dashboard-data';

type Tab = 'all' | 'paid' | 'pending' | 'in_transit' | 'failed';

export default function PayoutsPage() {
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PAYOUTS.filter((p) => {
      if (tab !== 'all' && p.status !== tab) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        p.method.toLowerCase().includes(q) ||
        p.bankAccountLast4.includes(q)
      );
    });
  }, [tab, query]);

  const totalPaid = PAYOUTS.filter((p) => p.status === 'paid').reduce((a, p) => a + p.amount, 0);
  const totalPending = PAYOUTS.filter((p) => p.status !== 'paid').reduce((a, p) => a + p.amount, 0);
  const lastPayout = PAYOUTS.find((p) => p.status === 'paid');

  const columns: Column<Payout>[] = [
    {
      key: 'ref',
      header: 'Payout ID',
      cellClassName: 'min-w-[160px]',
      render: (p) => (
        <div>
          <p className="font-mono text-xs font-semibold text-slate-900">{p.reference}</p>
          <p className="text-[11px] text-slate-500">{p.id}</p>
        </div>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      render: (p) => (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-slate-700">
          {p.method}
        </span>
      ),
    },
    {
      key: 'bank',
      header: 'Bank account',
      render: (p) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-600">
          <Building2 className="size-3.5 text-slate-400" />
          <span>HDFC •••• {p.bankAccountLast4}</span>
        </div>
      ),
    },
    {
      key: 'scheduled',
      header: 'Scheduled',
      render: (p) => (
        <span className="text-xs text-slate-600">{formatDate(p.scheduledAt, { withTime: false })}</span>
      ),
    },
    {
      key: 'arrived',
      header: 'Arrived',
      render: (p) =>
        p.arrivedAt ? (
          <span className="text-xs text-emerald-600">{relativeTime(p.arrivedAt)}</span>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => <StatusBadge status={p.status} size="sm" />,
    },
    {
      key: 'amount',
      header: 'Amount',
      cellClassName: 'text-right',
      render: (p) => (
        <div className="flex items-center justify-end gap-1.5">
          <ArrowUpRight className="size-3.5 text-emerald-500" />
          <span className="text-sm font-semibold text-slate-900">{formatINR(p.amount)}</span>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payouts"
        subtitle="Money settled to your bank account."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="size-4" /> Export
            </Button>
            <Button size="sm" className="gap-1.5 bg-violet-600 text-white hover:bg-violet-700">
              <Banknote className="size-4" /> New payout
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Total paid out</p>
          <p className="mt-1 text-lg font-semibold text-emerald-600">{formatINR(totalPaid)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">In transit</p>
          <p className="mt-1 text-lg font-semibold text-amber-600">{formatINR(totalPending)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Last payout</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {lastPayout ? formatINR(lastPayout.amount) : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Total payouts</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{PAYOUTS.length}</p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="paid">Paid</TabsTrigger>
            <TabsTrigger value="in_transit">In transit</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="failed">Failed</TabsTrigger>
          </TabsList>
          <div className="relative max-w-xs flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search payouts…"
              className="h-9 pl-9"
            />
          </div>
        </div>
      </Tabs>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(p) => p.id}
        pageSize={12}
        emptyState={
          <div className="mt-2 flex flex-col items-center gap-2">
            <Banknote className="size-6 text-slate-300" />
            <p className="text-xs text-slate-500">No payouts found.</p>
          </div>
        }
      />
    </div>
  );
}
