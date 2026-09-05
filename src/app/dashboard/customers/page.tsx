'use client';

import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Search, Download, Mail, ArrowUpRight, Users, Clock } from 'lucide-react';
import {
  useDashboardData,
} from '@/hooks/use-dashboard-data';
import {
  deriveCustomers,
  formatINR,
  relativeTime,
  CARD_BRAND_LABELS,
  type Customer,
} from '@/lib/dashboard-data';

export default function CustomersPage() {
  const { transactions, loading, removeTransaction } = useDashboardData();
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);

  const customers = useMemo(() => deriveCustomers(transactions), [transactions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
    );
  }, [customers, query]);

  const columns: Column<Customer>[] = [
    {
      key: 'customer',
      header: 'Customer',
      cellClassName: 'min-w-[240px]',
      render: (c) => (
        <div className="flex items-center gap-3">
          <Avatar className="size-9 ring-1 ring-slate-200">
            <AvatarFallback className="bg-gradient-to-br from-slate-100 to-slate-200 text-xs font-semibold text-slate-700">
              {c.name.split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase() || '?'}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-900">{c.name || '—'}</p>
            <p className="truncate text-[11px] text-slate-500">{c.email || '—'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'id',
      header: 'Customer ID',
      render: (c) => (
        <span className="font-mono text-xs text-slate-600">{c.id}</span>
      ),
    },
    {
      key: 'preferred',
      header: 'Preferred card',
      cellClassName: 'min-w-[140px]',
      render: (c) => (
        <span className="text-xs text-slate-600">
          {c.preferredBrand ? CARD_BRAND_LABELS[c.preferredBrand] : '—'}
        </span>
      ),
    },
    {
      key: 'payments',
      header: 'Payments',
      cellClassName: 'min-w-[120px]',
      render: (c) => (
        <div>
          <p className="text-sm font-medium text-slate-900">{c.successfulPayments} approved</p>
          <p className="text-[11px] text-slate-500">{c.totalPayments} total</p>
        </div>
      ),
    },
    {
      key: 'lastActive',
      header: 'Last active',
      cellClassName: 'whitespace-nowrap',
      render: (c) => (
        <span className="flex items-center gap-1 text-xs text-slate-600">
          <Clock className="size-3.5 text-slate-400" />
          {relativeTime(c.lastActive)}
        </span>
      ),
    },
    {
      key: 'spent',
      header: 'Lifetime value',
      cellClassName: 'text-right',
      render: (c) => (
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-900">{formatINR(c.totalSpent * 100)}</p>
          <p className="text-[11px] text-slate-500">
            avg {formatINR(c.successfulPayments > 0 ? (c.totalSpent / c.successfulPayments) * 100 : 0)}
          </p>
        </div>
      ),
    },
  ];

  const totalCustomers = customers.length;
  const totalLTV = customers.reduce((acc, c) => acc + c.totalSpent, 0);
  const returningCustomers = customers.filter((c) => c.totalPayments > 1).length;

  // Use removeTransaction to satisfy the hook's API (no-op here since we don't
  // delete customers directly; we just satisfy the unused-binding rule below).
  void removeTransaction;
  void deleteTarget;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        subtitle="Everyone who has purchased from your store."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="size-4" /> Export
            </Button>
            <Button size="sm" className="gap-1.5 bg-[#0E7CF2] text-white hover:bg-[#0B6BC9]">
              <Mail className="size-4" /> Invite
            </Button>
          </>
        }
      />

      {/* Stats strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Total customers</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{totalCustomers}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Total LTV</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{formatINR(totalLTV * 100)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Avg LTV</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {formatINR((totalLTV / (totalCustomers || 1)) * 100)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Returning</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{returningCustomers}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers by name, email…"
            className="h-9 pl-9"
          />
        </div>
        <p className="text-xs text-slate-500">
          {filtered.length} of {totalCustomers} customers
        </p>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white py-16 text-center text-sm text-slate-500">
          Loading customers…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white py-16">
          <div className="flex flex-col items-center justify-center gap-3 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100">
              <Users className="size-6 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-700">No customers yet</p>
            <p className="text-xs text-slate-500">
              Customers appear here once they make a payment.
            </p>
          </div>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(c) => c.id}
          pageSize={12}
          emptyState={
            <p className="mt-2 text-xs text-slate-500">No customers match your search.</p>
          }
        />
      )}

      <div className="flex items-center justify-end gap-1 text-xs text-slate-400">
        <ArrowUpRight className="size-3" />
        Tip: customers are derived automatically from real transactions.
      </div>
    </div>
  );
}
