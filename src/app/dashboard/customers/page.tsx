'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Search, Download, Mail, MapPin, ArrowUpRight, Users } from 'lucide-react';
import {
  CUSTOMERS,
  formatINR,
  formatDate,
  relativeTime,
} from '@/lib/dashboard-data';
import type { Customer } from '@/lib/dashboard-data';

export default function CustomersPage() {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CUSTOMERS;
    return CUSTOMERS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
    );
  }, [query]);

  const columns: Column<Customer>[] = [
    {
      key: 'expand',
      header: '',
      cellClassName: 'w-6',
      render: () => <ArrowUpRight className="size-4 text-slate-400" />,
    },
    {
      key: 'customer',
      header: 'Customer',
      cellClassName: 'min-w-[240px]',
      render: (c) => (
        <div className="flex items-center gap-3">
          <Avatar className="size-9 ring-1 ring-slate-200">
            <AvatarFallback className="bg-gradient-to-br from-slate-100 to-slate-200 text-xs font-semibold text-slate-700">
              {c.name.split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <Link
              href={`/dashboard/customers/${c.id}`}
              className="text-sm font-medium text-slate-900 hover:text-violet-700"
            >
              {c.name}
            </Link>
            <p className="truncate text-[11px] text-slate-500">{c.email}</p>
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
      key: 'location',
      header: 'Location',
      cellClassName: 'min-w-[140px]',
      render: (c) => (
        <div className="flex items-center gap-1 text-xs text-slate-600">
          <MapPin className="size-3.5 text-slate-400" />
          <span className="truncate">
            {c.city}, {c.state}
          </span>
        </div>
      ),
    },
    {
      key: 'payments',
      header: 'Payments',
      render: (c) => (
        <div>
          <p className="text-sm font-medium text-slate-900">{c.successfulPayments} successful</p>
          <p className="text-[11px] text-slate-500">{c.totalPayments} total</p>
        </div>
      ),
    },
    {
      key: 'spent',
      header: 'Lifetime value',
      cellClassName: 'text-right',
      render: (c) => (
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-900">{formatINR(c.totalSpent)}</p>
          <p className="text-[11px] text-slate-500">Last active {relativeTime(c.lastActive)}</p>
        </div>
      ),
    },
  ];

  const totalCustomers = CUSTOMERS.length;
  const totalLTV = CUSTOMERS.reduce((acc, c) => acc + c.totalSpent, 0);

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
            <Button size="sm" className="gap-1.5 bg-violet-600 text-white hover:bg-violet-700">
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
          <p className="mt-1 text-lg font-semibold text-slate-900">{formatINR(totalLTV)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Avg LTV</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {formatINR(Math.round(totalLTV / (totalCustomers || 1)))}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Returning</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {CUSTOMERS.filter((c) => c.totalPayments > 1).length}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers by name, email, city…"
            className="h-9 pl-9"
          />
        </div>
        <p className="text-xs text-slate-500">
          {filtered.length} of {totalCustomers} customers
        </p>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(c) => c.id}
        onRowClick={(c) => {
          window.location.href = `/dashboard/customers/${c.id}`;
        }}
        pageSize={12}
        emptyState={
          <p className="mt-2 text-xs text-slate-500">No customers match your search.</p>
        }
      />
    </div>
  );
}
