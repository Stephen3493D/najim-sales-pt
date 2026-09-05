'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import {
  fetchTransactions,
  deleteTransaction,
  type DashboardTransaction,
} from '@/lib/dashboard-data';

interface UseDashboardDataResult {
  transactions: DashboardTransaction[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  removeTransaction: (sessionId: string) => Promise<{ ok: boolean; error?: string }>;
  lastUpdated: number | null;
}

/**
 * Fetches all dashboard transactions from admin-ws + polls every 10 seconds
 * for real-time updates. Exposes a deleteTransaction helper that removes a
 * transaction both server-side + locally.
 *
 * Used by the dashboard overview, payments, customers and analytics pages.
 */
export function useDashboardData(pollMs: number = 10000): UseDashboardDataResult {
  const [transactions, setTransactions] = useState<DashboardTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const mountedRef = useRef(true);

  const refetch = useCallback(async () => {
    const data = await fetchTransactions();
    if (!mountedRef.current) return;
    setTransactions(data);
    setLastUpdated(Date.now());
    setLoading(false);
    setError(null);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refetch();
    // Poll every pollMs for real-time updates
    const id = setInterval(refetch, pollMs);
    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, [refetch, pollMs]);

  const removeTransaction = useCallback(
    async (sessionId: string) => {
      const result = await deleteTransaction(sessionId);
      if (result.ok) {
        // Optimistically remove from local state — also gets refreshed on next poll
        setTransactions((prev) => prev.filter((t) => t.id !== sessionId));
      }
      return result;
    },
    []
  );

  return {
    transactions,
    loading,
    error,
    refetch,
    removeTransaction,
    lastUpdated,
  };
}
