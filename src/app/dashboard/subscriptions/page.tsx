'use client';

import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Search, Download, Plus, Repeat } from 'lucide-react';
import {
  SUBSCRIPTIONS,
  formatINR,
  formatDate,
  relativeTime,
} from '@/lib/dashboard-data';
import type { Subscription } from '@/lib/dashboard-data';

type Tab = 'all' | 'active' | 'trialing' | 'past_due' | 'canceled' | 'paused';

export default function SubscriptionsPage() {
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUBSCRIPTIONS.filter((s) => {
      if (tab !== 'all' && s.status !== tab) return false;
      if (!q) return true;
      return (
        s.customerName.toLowerCase().includes(q) ||
        s.customerEmail.toLowerCase().includes(q) ||
        s.plan.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
      );
    });
  }, [tab, query]);

  const mrr = SUBSCRIPTIONS.filter((s) => s.status === 'active' && s.cadence === 'monthly').reduce(
    (a, s) => a + s.amount,
    0
  );
  const arr = mrr * 12;
  const activeCount = SUBSCRIPTIONS.filter((s) => s.status === 'active').length;

  const columns: Column<Subscription>[] = [
    {
      key: 'id',
      header: 'Subscription ID',
      cellClassName: 'min-w-[160px]',
      render: (s) => (
        <div>
          <p className="font-mono text-xs font-medium text-slate-900">{s.id}</p>
          <p className="text-[11px] text-slate-500">{s.plan}</p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      cellClassName: 'min-w-[200px]',
      render: (s) => (
        <div className="flex items-center gap-3">
          <Avatar className="size-8 ring-1 ring-slate-200">
            <AvatarFallback className="bg-gradient-to-br from-slate-100 to-slate-200 text-[11px] font-semibold text-slate-700">
              {s.customerName.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900">{s.customerName}</p>
            <p className="truncate text-[11px] text-slate-500">{s.customerEmail}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'cadence',
      header: 'Cadence',
      render: (s) => <span className="text-xs capitalize text-slate-600">{s.cadence}</span>,
    },
    {
      key: 'started',
      header: 'Started',
      render: (s) => <span className="text-xs text-slate-600">{relativeTime(s.startedAt)}</span>,
    },
    {
      key: 'renews',
      header: 'Renews',
      render: (s) => <span className="text-xs text-slate-600">{formatDate(s.currentPeriodEnd, { withTime: false })}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <StatusBadge status={s.status} size="sm" />,
    },
    {
      key: 'amount',
      header: 'Amount',
      cellClassName: 'text-right',
      render: (s) => (
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-900">{formatINR(s.amount)}</p>
          <p className="text-[11px] text-slate-500">per {s.cadence === 'monthly' ? 'month' : s.cadence === 'yearly' ? 'year' : 'week'}</p>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscriptions"
        subtitle="Recurring revenue & subscription lifecycle."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="size-4" /> Export
            </Button>
            <Button size="sm" className="gap-1.5 bg-violet-600 text-white hover:bg-violet-700">
              <Plus className="size-4" /> New plan
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">MRR</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{formatINR(mrr)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">ARR (projected)</p>
          <p className="mt-1 text-lg font-semibold text-emerald-600">{formatINR(arr)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Active subs</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Total</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{SUBSCRIPTIONS.length}</p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="trialing">Trialing</TabsTrigger>
            <TabsTrigger value="past_due">Past due</TabsTrigger>
            <TabsTrigger value="canceled">Canceled</TabsTrigger>
          </TabsList>
          <div className="relative max-w-xs flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subscriptions…"
              className="h-9 pl-9"
            />
          </div>
        </div>
      </Tabs>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(s) => s.id}
        pageSize={12}
        emptyState={
          <div className="mt-2 flex flex-col items-center gap-2">
            <Repeat className="size-6 text-slate-300" />
            <p className="text-xs text-slate-500">No subscriptions found.</p>
          </div>
        }
      />
    </div>
  );
}
