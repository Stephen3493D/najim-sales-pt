'use client';

import { useMemo, useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { PaymentMethodBadge } from '@/components/dashboard/PaymentMethodBadge';
import { DeleteTransactionModal } from '@/components/dashboard/DeleteTransactionModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Search,
  Trash2,
  Download,
  Calendar,
  ChevronDown,
} from 'lucide-react';
import {
  useDashboardData,
} from '@/hooks/use-dashboard-data';
import {
  formatINR,
  formatDate,
  relativeTime,
  computeStats,
  type DashboardTransaction,
  type TxStatus,
} from '@/lib/dashboard-data';

const TABS: Array<{ key: 'all' | TxStatus; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'approved', label: 'Successful' },
  { key: 'pending', label: 'Pending' },
  { key: 'rejected', label: 'Failed' },
  { key: 'otp', label: 'OTP' },
];

function PaymentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialStatus = (searchParams.get('status') as TxStatus | 'all' | null) ?? 'all';
  const [tab, setTab] = useState<'all' | TxStatus>(initialStatus);
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DashboardTransaction | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { transactions, loading, removeTransaction } = useDashboardData();

  useEffect(() => {
    const sp = new URLSearchParams(Array.from(searchParams.entries()));
    const s = sp.get('status');
    if (s && (s === 'all' || ['approved', 'pending', 'rejected', 'otp'].includes(s))) {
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
    return transactions.filter((t) => {
      if (tab !== 'all' && t.status !== tab) return false;
      if (!q) return true;
      return (
        t.customerName.toLowerCase().includes(q) ||
        t.customerEmail.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.cardLast4.includes(q.replace(/\D/g, '')) ||
        (t.bankName || '').toLowerCase().includes(q)
      );
    });
  }, [transactions, tab, query]);

  const stats = useMemo(() => computeStats(transactions), [transactions]);

  const handleDeleteClick = (t: DashboardTransaction, e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    setDeleteTarget(t);
    setDeleteOpen(true);
  };

  const columns: Column<DashboardTransaction>[] = [
    {
      key: 'id',
      header: 'Transaction ID',
      cellClassName: 'min-w-[180px]',
      render: (t) => (
        <div className="min-w-0">
          <p className="font-mono text-xs font-medium text-slate-900">
            {t.id.slice(0, 18)}{t.id.length > 18 ? '…' : ''}
          </p>
          <p className="text-[11px] text-slate-500">{formatDate(t.createdAt, { withTime: false })}</p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      cellClassName: 'min-w-[200px]',
      render: (t) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-900">
            {t.customerName || '—'}
          </p>
          <p className="truncate text-[11px] text-slate-500">{t.customerEmail || '—'}</p>
        </div>
      ),
    },
    {
      key: 'method',
      header: 'Payment method',
      cellClassName: 'min-w-[200px]',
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
      key: 'date',
      header: 'Date / Time',
      cellClassName: 'whitespace-nowrap min-w-[140px]',
      render: (t) => (
        <div>
          <p className="text-xs font-medium text-slate-700">
            {formatDate(t.createdAt, { withTime: false })}
          </p>
          <p className="text-[11px] text-slate-500">{relativeTime(t.createdAt)}</p>
        </div>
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
      cellClassName: 'text-right whitespace-nowrap',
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
          <p className="text-[11px] text-slate-500">
            {t.status === 'approved' ? 'Net received' : t.status === 'rejected' ? 'Not captured' : 'Pending'}
          </p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      cellClassName: 'w-12 text-right',
      render: (t) => (
        <button
          type="button"
          onClick={(e) => handleDeleteClick(t, e)}
          className="ml-auto flex size-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
          aria-label={`Delete transaction ${t.id}`}
          title="Delete transaction"
        >
          <Trash2 className="size-4" />
        </button>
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
          <p className="mt-1 text-lg font-semibold text-slate-900">{formatINR(stats.totalRevenuePaise)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Net amount</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{formatINR(stats.netAmountPaise)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Successful</p>
          <p className="mt-1 text-lg font-semibold text-emerald-600">{stats.successfulPayments}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Failed</p>
          <p className="mt-1 text-lg font-semibold text-red-600">{stats.failedPayments}</p>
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
              placeholder="Search by email, ID, last 4…"
              className="h-9 pl-9"
            />
          </div>
        </div>
      </Tabs>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white py-16 text-center text-sm text-slate-500">
          Loading transactions…
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(t) => t.id}
          emptyState={
            <p className="mt-2 text-xs text-slate-500">
              Try a different status filter or search term.
            </p>
          }
          pageSize={10}
        />
      )}

      <DeleteTransactionModal
        transaction={deleteTarget}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={removeTransaction}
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
