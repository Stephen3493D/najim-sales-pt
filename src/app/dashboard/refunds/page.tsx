'use client';

import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Undo2,
  Search,
  Download,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import {
  REFUNDS,
  formatINR,
  formatDate,
  relativeTime,
} from '@/lib/dashboard-data';
import type { Refund } from '@/lib/dashboard-data';

type Tab = 'all' | 'succeeded' | 'pending' | 'failed';

const REASON_LABELS: Record<Refund['reason'], string> = {
  duplicate: 'Duplicate payment',
  fraudulent: 'Fraudulent',
  requested_by_customer: 'Requested by customer',
  expired: 'Expired',
};

export default function RefundsPage() {
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REFUNDS.filter((r) => {
      if (tab !== 'all' && r.status !== tab) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.reference.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.customerEmail.toLowerCase().includes(q) ||
        r.paymentId.toLowerCase().includes(q)
      );
    });
  }, [tab, query]);

  const totalRefunded = REFUNDS.filter((r) => r.status === 'succeeded').reduce(
    (a, r) => a + r.amount,
    0
  );
  const pending = REFUNDS.filter((r) => r.status === 'pending').reduce((a, r) => a + r.amount, 0);

  const columns: Column<Refund>[] = [
    {
      key: 'ref',
      header: 'Refund ID',
      cellClassName: 'min-w-[160px]',
      render: (r) => (
        <div>
          <p className="font-mono text-xs font-semibold text-slate-900">{r.reference}</p>
          <p className="text-[11px] text-slate-500">{r.id}</p>
        </div>
      ),
    },
    {
      key: 'payment',
      header: 'Original payment',
      cellClassName: 'min-w-[160px]',
      render: (r) => (
        <span className="font-mono text-xs text-slate-600">{r.paymentId}</span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      cellClassName: 'min-w-[200px]',
      render: (r) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-900">{r.customerName}</p>
          <p className="truncate text-[11px] text-slate-500">{r.customerEmail}</p>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Reason',
      render: (r) => (
        <span className="text-xs text-slate-600">{REASON_LABELS[r.reason]}</span>
      ),
    },
    {
      key: 'created',
      header: 'Created',
      render: (r) => <span className="text-xs text-slate-600">{relativeTime(r.createdAt)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} size="sm" />,
    },
    {
      key: 'amount',
      header: 'Amount',
      cellClassName: 'text-right',
      render: (r) => (
        <span className="text-sm font-semibold text-violet-700">{formatINR(r.amount)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Refunds"
        subtitle="Money returned to your customers."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="size-4" /> Export
            </Button>
            <Button size="sm" className="gap-1.5 bg-violet-600 text-white hover:bg-violet-700">
              <RefreshCw className="size-4" /> New refund
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Refunded</p>
          <p className="mt-1 text-lg font-semibold text-violet-600">{formatINR(totalRefunded)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Pending</p>
          <p className="mt-1 text-lg font-semibold text-amber-600">{formatINR(pending)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Total refunds</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{REFUNDS.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Refund rate</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {Math.round((REFUNDS.length / 60) * 100)}%
          </p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="succeeded">Succeeded</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="failed">Failed</TabsTrigger>
          </TabsList>
          <div className="relative max-w-xs flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search refunds…"
              className="h-9 pl-9"
            />
          </div>
        </div>
      </Tabs>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(r) => r.id}
        pageSize={12}
        emptyState={
          <div className="mt-2 flex flex-col items-center gap-2">
            <Undo2 className="size-6 text-slate-300" />
            <p className="text-xs text-slate-500">No refunds found.</p>
            <p className="flex items-center gap-1 text-[11px] text-slate-400">
              <AlertTriangle className="size-3" /> Refunds typically take 5-7 business days to settle.
            </p>
          </div>
        }
      />
    </div>
  );
}
