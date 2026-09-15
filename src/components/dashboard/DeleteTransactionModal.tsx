'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Loader2, Trash2, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { formatINR, type DashboardTransaction } from '@/lib/dashboard-data';
import { StatusBadge } from './StatusBadge';

interface DeleteTransactionModalProps {
  transaction: DashboardTransaction | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onConfirm: (sessionId: string) => Promise<{ ok: boolean; error?: string }>;
}

/**
 * Confirmation modal for deleting a transaction. Shows the transaction's
 * key fields (ID, amount, customer, status) + asks the user to confirm.
 * On confirm, calls the parent's onConfirm (which hits DELETE /dashboard-transactions/:id).
 */
export function DeleteTransactionModal({
  transaction,
  open,
  onOpenChange,
  onConfirm,
}: DeleteTransactionModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!transaction) return null;
  const t = transaction;

  const handleConfirm = async () => {
    setDeleting(true);
    setError(null);
    const result = await onConfirm(t.id);
    setDeleting(false);
    if (result.ok) {
      onOpenChange(false);
    } else {
      setError(result.error || 'Failed to delete transaction');
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <span className="flex size-8 items-center justify-center rounded-full bg-red-100">
              <Trash2 className="size-4 text-red-600" />
            </span>
            Delete transaction?
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 text-sm text-slate-600">
              <p>
                Are you sure you want to delete this transaction? This action
                cannot be undone.
              </p>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-900">
                      {t.customerName || t.customerEmail}
                    </p>
                    <p className="truncate font-mono text-[11px] text-slate-500">
                      {t.id.slice(0, 28)}{t.id.length > 28 ? '…' : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={t.status} size="sm" />
                    <span className="text-sm font-semibold text-slate-900">
                      {formatINR(t.amount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting} className="gap-1.5">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleConfirm();
            }}
            disabled={deleting}
            className="gap-1.5 bg-red-600 text-white hover:bg-red-700 focus:ring-red-200"
          >
            {deleting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Deleting…
              </>
            ) : (
              <>
                <Trash2 className="size-4" />
                Delete transaction
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeleteTransactionModal;
