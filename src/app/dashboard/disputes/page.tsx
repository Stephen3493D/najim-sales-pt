'use client';

import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertTriangle,
  Search,
  Download,
  Shield,
  Clock,
} from 'lucide-react';
import {
  DISPUTES,
  formatINR,
  formatDate,
  relativeTime,
} from '@/lib/dashboard-data';
import type { Dispute } from '@/lib/dashboard-data';

type Tab = 'all' | 'open' | 'under_review' | 'won' | 'lost' | 'challenged';

const REASON_LABELS: Record<Dispute['reason'], string> = {
  fraudulent: 'Fraudulent',
  product_not_received: 'Product not received',
  product_unacceptable: 'Product unacceptable',
  unrecognized: 'Unrecognized charge',
};

export default function DisputesPage() {
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISPUTES.filter((d) => {
      if (tab !== 'all' && d.status !== tab) return false;
      if (!q) return true;
      return (
        d.id.toLowerCase().includes(q) ||
        d.reference.toLowerCase().includes(q) ||
        d.customerName.toLowerCase().includes(q) ||
        d.customerEmail.toLowerCase().includes(q)
      );
    });
  }, [tab, query]);

  const disputed = DISPUTES.reduce((a, d) => a + d.amount, 0);
  const won = DISPUTES.filter((d) => d.status === 'won').reduce((a, d) => a + d.amount, 0);
  const lost = DISPUTES.filter((d) => d.status === 'lost').reduce((a, d) => a + d.amount, 0);
  const open = DISPUTES.filter((d) => d.status === 'open' || d.status === 'under_review').length;
  const winRate = DISPUTES.length > 0 ? Math.round((DISPUTES.filter((d) => d.status === 'won').length / DISPUTES.length) * 100) : 0;

  const columns: Column<Dispute>[] = [
    {
      key: 'ref',
      header: 'Dispute ID',
      cellClassName: 'min-w-[160px]',
      render: (d) => (
        <div>
          <p className="font-mono text-xs font-semibold text-slate-900">{d.reference}</p>
          <p className="text-[11px] text-slate-500">{d.id}</p>
        </div>
      ),
    },
    {
      key: 'payment',
      header: 'Payment',
      cellClassName: 'min-w-[140px]',
      render: (d) => <span className="font-mono text-xs text-slate-600">{d.paymentId}</span>,
    },
    {
      key: 'customer',
      header: 'Customer',
      cellClassName: 'min-w-[200px]',
      render: (d) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-900">{d.customerName}</p>
          <p className="truncate text-[11px] text-slate-500">{d.customerEmail}</p>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Reason',
      render: (d) => (
        <span className="text-xs text-slate-600">{REASON_LABELS[d.reason]}</span>
      ),
    },
    {
      key: 'created',
      header: 'Opened',
      render: (d) => <span className="text-xs text-slate-600">{relativeTime(d.createdAt)}</span>,
    },
    {
      key: 'respond',
      header: 'Respond by',
      render: (d) => (
        <span className="text-xs font-medium text-amber-700">
          {formatDate(d.respondBy, { withTime: false })}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (d) => <StatusBadge status={d.status} size="sm" />,
    },
    {
      key: 'amount',
      header: 'Amount',
      cellClassName: 'text-right',
      render: (d) => (
        <span className="text-sm font-semibold text-slate-900">{formatINR(d.amount)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Disputes"
        subtitle="Chargebacks raised by your customers."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="size-4" /> Export
            </Button>
            <Button size="sm" className="gap-1.5 bg-violet-600 text-white hover:bg-violet-700">
              <Shield className="size-4" /> Dispute guide
            </Button>
          </>
        }
      />

      {/* Banner */}
      {open > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <AlertTriangle className="size-5 text-amber-600" />
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-900">
              {open} {open === 1 ? 'dispute needs' : 'disputes need'} your attention
            </p>
            <p className="text-xs text-amber-700">
              Submit evidence before the respond-by date to improve your win rate.
            </p>
          </div>
          <Button size="sm" variant="outline" className="border-amber-300 bg-white text-amber-700 hover:bg-amber-100">
            Review evidence
          </Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Disputed amount</p>
          <p className="mt-1 text-lg font-semibold text-amber-600">{formatINR(disputed)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Recovered</p>
          <p className="mt-1 text-lg font-semibold text-emerald-600">{formatINR(won)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Lost</p>
          <p className="mt-1 text-lg font-semibold text-red-600">{formatINR(lost)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Win rate</p>
          <p className="mt-1 flex items-center gap-1 text-lg font-semibold text-slate-900">
            <Clock className="size-3.5 text-slate-400" /> {winRate}%
          </p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="open">Open</TabsTrigger>
            <TabsTrigger value="under_review">Under review</TabsTrigger>
            <TabsTrigger value="challenged">Challenged</TabsTrigger>
            <TabsTrigger value="won">Won</TabsTrigger>
            <TabsTrigger value="lost">Lost</TabsTrigger>
          </TabsList>
          <div className="relative max-w-xs flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search disputes…"
              className="h-9 pl-9"
            />
          </div>
        </div>
      </Tabs>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(d) => d.id}
        pageSize={10}
        emptyState={
          <div className="mt-2 flex flex-col items-center gap-2">
            <AlertTriangle className="size-6 text-emerald-300" />
            <p className="text-xs text-slate-500">No disputes found. 🎉</p>
          </div>
        }
      />
    </div>
  );
}
