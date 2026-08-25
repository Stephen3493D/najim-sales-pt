'use client';

import { useMemo, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { PaymentMethodBadge } from '@/components/dashboard/PaymentMethodBadge';
import { TransactionDetailModal } from '@/components/dashboard/TransactionDetailModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Search,
  Download,
  Filter,
  Calendar,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import {
  TRANSACTIONS,
  formatINR,
  formatDate,
  relativeTime,
  getStats,
} from '@/lib/dashboard-data';
import type { Transaction, TxStatus } from '@/lib/dashboard-data';
import { Suspense } from 'react';

const TABS: Array<{ key: 'all' | TxStatus; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'successful', label: 'Successful' },
  { key: 'pending', label: 'Pending' },
  { key: 'failed', label: 'Failed' },
  { key: 'refunded', label: 'Refunded' },
];

function PaymentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialStatus = (searchParams.get('status') as TxStatus | 'all' | null) ?? 'all';
  const [tab, setTab] = useState<'all' | TxStatus>(initialStatus);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const sp = new URLSearchParams(Array.from(searchParams.entries()));
    const s = sp.get('status');
    if (s && (s === 'all' || ['successful', 'pending', 'failed', 'refunded'].includes(s))) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTab(s as 'all' | TxStatus);
    }
  }, [searchParams]);

  const setTabAndUrl = (t: 'all' | TxStatus) => {
    setTab(t);
    const sp = new URLSearchParams(searchParams.toString());
    if (t === 'all') sp.delete('status');
    else sp.set('status', t);
    router.replace(`/dashboard/payments${sp.toString() ? `?${sp.toString()}` : ''}`);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRANSACTIONS.filter((t) => {
      if (tab !== 'all' && t.status !== tab) return false;
      if (!q) return true;
      return (
        t.customerName.toLowerCase().includes(q) ||
        t.customerEmail.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.reference.toLowerCase().includes(q) ||
        (t.last4 ?? '').includes(q) ||
        (t.upiId ?? '').toLowerCase().includes(q)
      );
    });
  }, [tab, query]);

  const stats = useMemo(() => getStats(), []);

  const columns: Column<Transaction>[] = [
    {
      key: 'expand',
      header: '',
      cellClassName: 'w-6',
      render: () => <ChevronRight className="size-4 text-slate-400" />,
    },
    {
      key: 'ref',
      header: 'Payment ID',
      cellClassName: 'min-w-[180px]',
      render: (t) => (
        <div className="min-w-0">
          <p className="font-mono text-xs font-medium text-slate-900">{t.reference}</p>
          <p className="text-[11px] text-slate-500">{formatDate(t.date, { withTime: false })}</p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      cellClassName: 'min-w-[180px]',
      render: (t) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-900">{t.customerName}</p>
          <p className="truncate text-[11px] text-slate-500">{t.customerEmail}</p>
        </div>
      ),
    },
    {
      key: 'method',
      header: 'Payment method',
      cellClassName: 'min-w-[180px]',
      render: (t) => (
        <PaymentMethodBadge mode={t.paymentMode} last4={t.last4} upiId={t.upiId} bank={t.bank} size="sm" />
      ),
    },
    {
      key: 'date',
      header: 'Date',
      cellClassName: 'whitespace-nowrap',
      render: (t) => (
        <span className="text-xs text-slate-600">{relativeTime(t.date)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => <StatusBadge status={t.status} />,
    },
    {
      key: 'amount',
      header: 'Amount',
      cellClassName: 'text-right',
      render: (t) => (
        <div className="text-right">
          <p
            className={
              t.status === 'failed'
                ? 'text-sm font-medium text-slate-400 line-through'
                : 'text-sm font-semibold text-slate-900'
            }
          >
            {formatINR(t.amount)}
          </p>
          <p className="text-[11px] text-slate-500">
            {t.status === 'refunded'
              ? `Refunded ${formatINR(t.refundAmount ?? 0)}`
              : `Net ${formatINR(t.netAmount)}`}
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        subtitle="Track every payment across your store in real time."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Calendar className="size-4" /> Last 30 days
              <ChevronDown className="size-3.5" />
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="size-4" /> Export
            </Button>
          </>
        }
      />

      {/* Stat strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Gross volume</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{formatINR(stats.totalRevenue)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Net volume</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{formatINR(stats.netVolume)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Refunds</p>
          <p className="mt-1 text-lg font-semibold text-violet-600">{formatINR(stats.refundedAmount)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Fees</p>
          <p className="mt-1 text-lg font-semibold text-slate-700">{formatINR(stats.feesCollected)}</p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTabAndUrl(v as 'all' | TxStatus)}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            {TABS.map((t) => (
              <TabsTrigger key={t.key} value={t.key}>
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="relative max-w-xs flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email, ID…"
              className="h-9 pl-9"
            />
          </div>
        </div>
      </Tabs>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(t) => t.id}
        onRowClick={(t) => {
          setSelected(t);
          setModalOpen(true);
        }}
        emptyState={
          <p className="mt-2 text-xs text-slate-500">
            Try a different status filter or search term.
          </p>
        }
        pageSize={12}
      />

      <TransactionDetailModal
        transaction={selected}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </div>
  );
}

export default function PaymentsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-slate-500">
          Loading…
        </div>
      }
    >
      <PaymentsContent />
    </Suspense>
  );
}
