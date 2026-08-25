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
  Download,
  Printer,
  RefreshCw,
  Receipt,
  ExternalLink,
  Check,
} from 'lucide-react';
import { useState } from 'react';
import type { Transaction } from '@/lib/dashboard-data';
import { formatINR, formatDate, PAYMENT_MODE_LABELS } from '@/lib/dashboard-data';
import { StatusBadge } from './StatusBadge';
import { PaymentMethodBadge } from './PaymentMethodBadge';

interface Props {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function TransactionDetailModal({ transaction, open, onOpenChange }: Props) {
  const [copied, setCopied] = useState(false);
  if (!transaction) return null;
  const t = transaction;

  const copyRef = async () => {
    try {
      await navigator.clipboard?.writeText(t.reference);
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
              {t.description}
            </DialogDescription>
          </div>
          <div className="text-right">
            <button
              type="button"
              onClick={copyRef}
              className="group inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-mono text-slate-600 hover:bg-slate-100"
            >
              {t.reference}
              {copied ? (
                <Check className="size-3 text-emerald-600" />
              ) : (
                <Copy className="size-3 opacity-0 transition-opacity group-hover:opacity-100" />
              )}
            </button>
            <p className="text-[11px] text-slate-400">{formatDate(t.date)}</p>
          </div>
        </div>

        {/* Body */}
        <div className="grid gap-6 p-6 sm:grid-cols-2">
          <section>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Customer
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">{t.customerName}</p>
            <p className="text-xs text-slate-500">{t.customerEmail}</p>
          </section>

          <section>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Payment method
            </p>
            <div className="mt-1">
              <PaymentMethodBadge
                mode={t.paymentMode}
                last4={t.last4}
                upiId={t.upiId}
                bank={t.bank}
              />
            </div>
          </section>

          <section>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Timeline
            </p>
            <ul className="mt-1 space-y-1 text-xs text-slate-600">
              <li className="flex items-center justify-between">
                <span>Created</span>
                <span className="font-medium text-slate-700">{formatDate(t.date)}</span>
              </li>
              {t.status === 'successful' && (
                <li className="flex items-center justify-between">
                  <span>Captured</span>
                  <span className="font-medium text-emerald-600">{formatDate(t.date)}</span>
                </li>
              )}
              {t.status === 'refunded' && (
                <li className="flex items-center justify-between">
                  <span>Refunded</span>
                  <span className="font-medium text-violet-600">{formatDate(t.date)}</span>
                </li>
              )}
              {t.status === 'failed' && (
                <li className="flex items-center justify-between">
                  <span>Failed</span>
                  <span className="font-medium text-red-600">{formatDate(t.date)}</span>
                </li>
              )}
            </ul>
          </section>

          <section>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Breakdown
            </p>
            <ul className="mt-1 space-y-1 text-xs">
              <li className="flex items-center justify-between text-slate-600">
                <span>Gross amount</span>
                <span className="font-medium text-slate-900">{formatINR(t.amount, { withPaise: true })}</span>
              </li>
              <li className="flex items-center justify-between text-slate-600">
                <span>Processing fee</span>
                <span className="font-medium">−{formatINR(t.fee)}</span>
              </li>
              <li className="flex items-center justify-between text-slate-600">
                <span>GST on fee</span>
                <span className="font-medium">−{formatINR(t.gst)}</span>
              </li>
              {t.refundAmount ? (
                <li className="flex items-center justify-between text-violet-700">
                  <span>Refunded</span>
                  <span className="font-medium">−{formatINR(t.refundAmount)}</span>
                </li>
              ) : null}
              <Separator className="my-1.5" />
              <li className="flex items-center justify-between text-slate-900">
                <span className="font-medium">Net received</span>
                <span className="font-semibold">{formatINR(t.netAmount, { withPaise: true })}</span>
              </li>
            </ul>
          </section>
        </div>

        {/* Metadata */}
        <div className="border-t border-slate-200 bg-slate-50 px-6 py-3 text-[11px]">
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-slate-500">
            <div className="flex items-center justify-between">
              <span>Transaction ID</span>
              <span className="font-mono text-slate-700">{t.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Method</span>
              <span className="text-slate-700">{PAYMENT_MODE_LABELS[t.paymentMode]}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Currency</span>
              <span className="text-slate-700">{t.currency}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Refund ID</span>
              <span className="font-mono text-slate-700">{t.refundId ?? '—'}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 p-4">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Printer className="size-4" /> Print receipt
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download className="size-4" /> Download invoice
          </Button>
          {t.status === 'successful' && (
            <Button variant="outline" size="sm" className="gap-1.5 text-violet-600">
              <RefreshCw className="size-4" /> Refund
            </Button>
          )}
          <Button size="sm" className="gap-1.5 bg-violet-600 text-white hover:bg-violet-700">
            <Receipt className="size-4" /> View invoice
            <ExternalLink className="size-3.5" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default TransactionDetailModal;
