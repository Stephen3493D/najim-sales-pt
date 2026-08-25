'use client';

import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Search, Download, FileText, Plus } from 'lucide-react';
import {
  INVOICES,
  formatINR,
  formatDate,
} from '@/lib/dashboard-data';
import type { Invoice } from '@/lib/dashboard-data';

type Tab = 'all' | 'paid' | 'open' | 'void' | 'draft';

export default function InvoicesPage() {
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INVOICES.filter((i) => {
      if (tab !== 'all' && i.status !== tab) return false;
      if (!q) return true;
      return (
        i.number.toLowerCase().includes(q) ||
        i.customerName.toLowerCase().includes(q) ||
        i.customerEmail.toLowerCase().includes(q) ||
        i.id.toLowerCase().includes(q)
      );
    });
  }, [tab, query]);

  const totalPaid = INVOICES.filter((i) => i.status === 'paid').reduce((a, i) => a + i.amount, 0);
  const totalOpen = INVOICES.filter((i) => i.status === 'open').length;

  const columns: Column<Invoice>[] = [
    {
      key: 'number',
      header: 'Invoice #',
      cellClassName: 'min-w-[160px]',
      render: (i) => (
        <div>
          <p className="font-mono text-xs font-semibold text-slate-900">{i.number}</p>
          <p className="text-[11px] text-slate-500">{i.id}</p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      cellClassName: 'min-w-[200px]',
      render: (i) => (
        <div>
          <p className="text-sm font-medium text-slate-900">{i.customerName}</p>
          <p className="truncate text-[11px] text-slate-500">{i.customerEmail}</p>
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      cellClassName: 'min-w-[200px]',
      render: (i) => <span className="text-xs text-slate-600">{i.description}</span>,
    },
    {
      key: 'issued',
      header: 'Issued',
      render: (i) => <span className="text-xs text-slate-600">{formatDate(i.issuedAt, { withTime: false })}</span>,
    },
    {
      key: 'due',
      header: 'Due',
      render: (i) => <span className="text-xs text-slate-600">{formatDate(i.dueAt, { withTime: false })}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (i) => <StatusBadge status={i.status} size="sm" />,
    },
    {
      key: 'amount',
      header: 'Amount',
      cellClassName: 'text-right',
      render: (i) => (
        <span className="text-sm font-semibold text-slate-900">{formatINR(i.amount)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        subtitle="Bills and receipts issued to your customers."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="size-4" /> Export
            </Button>
            <Button size="sm" className="gap-1.5 bg-violet-600 text-white hover:bg-violet-700">
              <Plus className="size-4" /> New invoice
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Total invoices</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{INVOICES.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Total paid</p>
          <p className="mt-1 text-lg font-semibold text-emerald-600">{formatINR(totalPaid)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Open</p>
          <p className="mt-1 text-lg font-semibold text-amber-600">{totalOpen}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Avg invoice</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {formatINR(Math.round(totalPaid / (INVOICES.length || 1)))}
          </p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="paid">Paid</TabsTrigger>
            <TabsTrigger value="open">Open</TabsTrigger>
            <TabsTrigger value="void">Void</TabsTrigger>
            <TabsTrigger value="draft">Draft</TabsTrigger>
          </TabsList>
          <div className="relative max-w-xs flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search invoices…"
              className="h-9 pl-9"
            />
          </div>
        </div>
      </Tabs>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(i) => i.id}
        pageSize={12}
        emptyState={
          <div className="mt-2 flex flex-col items-center gap-2">
            <FileText className="size-6 text-slate-300" />
            <p className="text-xs text-slate-500">No invoices found.</p>
          </div>
        }
      />
    </div>
  );
}
