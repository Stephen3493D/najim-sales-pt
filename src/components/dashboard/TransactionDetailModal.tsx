'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import {
  Copy,
  Check,
  Trash2,
  Mail,
  CreditCard,
  Calendar,
  Building2,
  Hash,
} from 'lucide-react';
import { useState } from 'react';
import {
  formatINR,
  formatDate,
  CARD_BRAND_LABELS,
  type DashboardTransaction,
} from '@/lib/dashboard-data';
import { StatusBadge } from './StatusBadge';

interface Props {
  transaction: DashboardTransaction | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onDelete?: (sessionId: string) => void;
}

export function TransactionDetailModal({ transaction, open, onOpenChange, onDelete }: Props) {
  const [copied, setCopied] = useState(false);
  if (!transaction) return null;
  const t = transaction;

  const copyRef = async () => {
    try {
      await navigator.clipboard?.writeText(t.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl gap-0 p-0 sm:max-w-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-6 pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Payment
            </p>
            <DialogTitle className="mt-1 flex items-center gap-2 text-lg font-semibold text-slate-900">
              {formatINR(t.amount)}
              <StatusBadge status={t.status} />
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs text-slate-500">
              Card payment · {CARD_BRAND_LABELS[t.cardBrand]} •••• {t.cardLast4}
            </DialogDescription>
          </div>
          <div className="text-right">
            <button
              type="button"
              onClick={copyRef}
              className="group inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-mono text-slate-600 hover:bg-slate-100"
            >
              {t.id.length > 22 ? t.id.slice(0, 22) + '…' : t.id}
              {copied ? (
                <Check className="size-3 text-emerald-600" />
              ) : (
                <Copy className="size-3 opacity-0 transition-opacity group-hover:opacity-100" />
              )}
            </button>
            <p className="text-[11px] text-slate-400">{formatDate(t.createdAt)}</p>
          </div>
        </div>

        {/* Body */}
        <div className="grid gap-6 p-6 sm:grid-cols-2">
          <section>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Customer
            </p>
            <div className="mt-2 space-y-1.5">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="size-3.5 text-slate-400" />
                <span className="font-medium text-slate-900">{t.customerName || '—'}</span>
              </div>
              <p className="pl-5 text-xs text-slate-500">{t.customerEmail || '—'}</p>
            </div>
          </section>

          <section>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Payment method
            </p>
            <div className="mt-2 space-y-1.5">
              <div className="flex items-center gap-2 text-sm">
                <CreditCard className="size-3.5 text-slate-400" />
                <span className="font-medium text-slate-900">
                  {CARD_BRAND_LABELS[t.cardBrand]} •••• {t.cardLast4}
                </span>
              </div>
              {t.bankName && (
                <div className="flex items-center gap-2 pl-5 text-xs text-slate-500">
                  <Building2 className="size-3.5" />
                  <span>{t.bankName}</span>
                </div>
              )}
            </div>
          </section>

          <section>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Timeline
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
              <li className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Calendar className="size-3.5 text-slate-400" /> Created
                </span>
                <span className="font-medium text-slate-700">{formatDate(t.createdAt)}</span>
              </li>
              {t.status === 'approved' && (
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-500" /> Captured
                  </span>
                  <span className="font-medium text-emerald-600">{formatDate(t.createdAt)}</span>
                </li>
              )}
              {t.status === 'rejected' && (
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Calendar className="size-3.5 text-red-500" /> Failed
                  </span>
                  <span className="font-medium text-red-600">{formatDate(t.createdAt)}</span>
                </li>
              )}
              {t.status === 'otp' && (
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Calendar className="size-3.5 text-blue-500" /> OTP verification
                  </span>
                  <span className="font-medium text-blue-600">{formatDate(t.createdAt)}</span>
                </li>
              )}
            </ul>
          </section>

          <section>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Breakdown
            </p>
            <ul className="mt-2 space-y-1.5 text-xs">
              <li className="flex items-center justify-between text-slate-600">
                <span>Gross amount</span>
                <span className="font-medium text-slate-900">{formatINR(t.amount, { withPaise: true })}</span>
              </li>
              <li className="flex items-center justify-between text-slate-500">
                <span>Currency</span>
                <span className="font-medium">{t.currency}</span>
              </li>
              <Separator className="my-1.5" />
              <li className="flex items-center justify-between text-slate-900">
                <span className="font-medium">Net received</span>
                <span className="font-semibold">
                  {t.status === 'approved' ? formatINR(t.amount) : '—'}
                </span>
              </li>
            </ul>
          </section>
        </div>

        {/* Metadata */}
        <div className="border-t border-slate-200 bg-slate-50 px-6 py-3 text-[11px]">
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-slate-500">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Hash className="size-3" /> Transaction ID
              </span>
              <span className="font-mono text-slate-700">{t.id.slice(0, 16)}…</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Method</span>
              <span className="text-slate-700">Card · {CARD_BRAND_LABELS[t.cardBrand]}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 p-4">
          {onDelete && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-red-600 hover:bg-red-50 hover:text-red-700"
              onClick={() => {
                onDelete(t.id);
                onOpenChange(false);
              }}
            >
              <Trash2 className="size-4" /> Delete
            </Button>
          )}
          <Button
            size="sm"
            className="gap-1.5 bg-[#0E7CF2] text-white hover:bg-[#0B6BC9]"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default TransactionDetailModal;
