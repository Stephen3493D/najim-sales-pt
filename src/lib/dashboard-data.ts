/**
 * CUSTOMER DASHBOARD — REAL DATA LAYER
 * ------------------------------------------------------------------
 * Fetches REAL transaction data from the admin-ws server's
 * /dashboard-transactions endpoint. No mock data — every transaction
 * shown in the dashboard comes from /data/entries.json on the server.
 *
 * Only CUSTOMER-SAFE fields are exposed:
 *   • id (sessionId)         — never the full card number
 *   • amount (paise)         — converted to rupees for display
 *   • status                 — approved / rejected / pending / otp
 *   • method = 'card'        — payment mode
 *   • cardLast4              — last 4 digits only (masked rest)
 *   • cardBrand              — visa / mastercard / rupay / amex / unknown
 *   • customerEmail          — payer email
 *   • customerName           — payer name
 *   • createdAt (ms)         — transaction timestamp
 *   • bankName?              — issuing bank (from BIN lookup)
 *
 * NEVER exposed: CVV, expiry, full card number, IP, online status, OTP
 * value, admin logs/commands, "seen" flag, binInfo object.
 */

// ---------- Types ----------

export type TxStatus = 'approved' | 'rejected' | 'pending' | 'otp';
export type CardBrand = 'visa' | 'mastercard' | 'rupay' | 'amex' | 'discover' | 'diners' | 'jcb' | 'unknown';

export interface DashboardTransaction {
  id: string;          // sessionId
  amount: number;      // in paise — convert to rupees on display
  currency: 'INR';
  status: TxStatus;
  method: 'card';
  cardLast4: string;
  cardBrand: CardBrand;
  customerEmail: string;
  customerName: string;
  createdAt: number;   // timestamp (ms)
  bankName?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  totalSpent: number; // rupees (sum of approved transactions)
  totalPayments: number;
  successfulPayments: number;
  failedPayments: number;
  lastActive: number; // timestamp (ms)
  preferredBrand?: CardBrand;
}

// ---------- API config ----------

/**
 * Returns the base URL of the admin-ws server.
 * - In dev (localhost / 127.0.0.1): http://localhost:3003
 * - In prod (Render): https://najim-sales-admin-ws.onrender.com
 *
 * Mirrors the helper used by AdminPanel.tsx + /login page so the dashboard
 * hits the same backend as the rest of the app.
 */
export function getAdminWsUrl(): string {
  if (typeof window === 'undefined') return 'http://localhost:3003';
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return 'http://localhost:3003';
  return 'https://najim-sales-admin-ws.onrender.com';
}

// ---------- Fetch functions ----------

/**
 * Fetch all transactions (customer-safe view) from the admin-ws server.
 * Returns an empty array on error so the UI can show an empty state.
 */
export async function fetchTransactions(): Promise<DashboardTransaction[]> {
  try {
    const res = await fetch(`${getAdminWsUrl()}/dashboard-transactions`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      // Always hit the network — never cache (we poll every 10s for live updates)
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    // Coerce + validate each entry
    return data
      .map((t: any): DashboardTransaction => ({
        id: String(t.id || ''),
        amount: Number(t.amount) || 0,
        currency: 'INR',
        status: (['approved', 'rejected', 'pending', 'otp'].includes(t.status) ? t.status : 'pending') as TxStatus,
        method: 'card',
        cardLast4: String(t.cardLast4 || '••••'),
        cardBrand: (t.cardBrand || 'unknown') as CardBrand,
        customerEmail: String(t.customerEmail || ''),
        customerName: String(t.customerName || ''),
        createdAt: Number(t.createdAt) || Date.now(),
        bankName: t.bankName ? String(t.bankName) : undefined,
      }))
      .filter((t: DashboardTransaction) => t.id);
  } catch {
    return [];
  }
}

/**
 * Delete a single transaction by sessionId.
 * Returns true on success, false on failure.
 */
export async function deleteTransaction(sessionId: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(
      `${getAdminWsUrl()}/dashboard-transactions/${encodeURIComponent(sessionId)}`,
      { method: 'DELETE' }
    );
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { ok: false, error: data.error || `Failed (HTTP ${res.status})` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: 'Network error' };
  }
}

// ---------- Helpers ----------

export function formatINR(amountInPaise: number, opts: { withSymbol?: boolean; withPaise?: boolean } = {}): string {
  const { withSymbol = true, withPaise = false } = opts;
  // Convert paise → rupees
  const rupees = amountInPaise / 100;
  const formatter = new Intl.NumberFormat('en-IN', {
    style: withSymbol ? 'currency' : 'decimal',
    currency: 'INR',
    minimumFractionDigits: withPaise ? 2 : 0,
    maximumFractionDigits: withPaise ? 2 : 0,
  });
  return formatter.format(rupees);
}

export function formatDate(ts: number, opts: { withTime?: boolean } = {}): string {
  const { withTime = true } = opts;
  const d = new Date(ts);
  if (isNaN(d.getTime())) return '—';
  const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  if (!withTime) return dateStr;
  const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${dateStr}, ${timeStr}`;
}

export function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 0) return 'just now';
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo}mo ago`;
  const y = Math.floor(mo / 12);
  return `${y}y ago`;
}

// ---------- Aggregate stats ----------

export interface DashboardStats {
  totalRevenue: number;       // rupees (sum of approved amounts)
  totalRevenuePaise: number;  // paise (for formatINR)
  successfulPayments: number;
  failedPayments: number;
  pendingPayments: number;
  otpPayments: number;
  totalPayments: number;
  netAmount: number;          // rupees (= totalRevenue, no fees deducted in dashboard view)
  netAmountPaise: number;
  successRate: number;        // percentage (0-100)
  avgOrderValue: number;      // rupees
  avgOrderValuePaise: number;
  totalCustomers: number;
}

export function computeStats(transactions: DashboardTransaction[]): DashboardStats {
  let totalRevenuePaise = 0;
  let successful = 0;
  let failed = 0;
  let pending = 0;
  let otp = 0;

  for (const t of transactions) {
    if (t.status === 'approved') {
      totalRevenuePaise += t.amount;
      successful += 1;
    } else if (t.status === 'rejected') {
      failed += 1;
    } else if (t.status === 'pending') {
      pending += 1;
    } else if (t.status === 'otp') {
      otp += 1;
    }
  }

  const total = transactions.length;
  const successRate = successful + failed > 0
    ? Math.round((successful / (successful + failed)) * 1000) / 10
    : 0;
  const avgOrderValuePaise = successful > 0 ? Math.round(totalRevenuePaise / successful) : 0;
  const uniqueEmails = new Set(transactions.map((t) => t.customerEmail).filter(Boolean));

  return {
    totalRevenue: totalRevenuePaise / 100,
    totalRevenuePaise,
    successfulPayments: successful,
    failedPayments: failed,
    pendingPayments: pending,
    otpPayments: otp,
    totalPayments: total,
    netAmount: totalRevenuePaise / 100,
    netAmountPaise: totalRevenuePaise,
    successRate,
    avgOrderValue: avgOrderValuePaise / 100,
    avgOrderValuePaise,
    totalCustomers: uniqueEmails.size,
  };
}

// ---------- Chart data ----------

export interface RevenuePoint {
  date: string;
  label: string;
  revenue: number;   // rupees
  count: number;
}

export function getRevenueSeries(transactions: DashboardTransaction[], days = 30): RevenuePoint[] {
  const now = Date.now();
  const buckets = new Map<string, { revenue: number; count: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    buckets.set(key, { revenue: 0, count: 0 });
  }
  for (const t of transactions) {
    if (t.status !== 'approved') continue;
    const key = new Date(t.createdAt).toISOString().slice(0, 10);
    if (!buckets.has(key)) continue;
    const b = buckets.get(key)!;
    b.revenue += t.amount / 100; // paise → rupees
    b.count += 1;
  }
  const out: RevenuePoint[] = [];
  buckets.forEach((v, k) => {
    out.push({
      date: k,
      label: new Date(k).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: Math.round(v.revenue),
      count: v.count,
    });
  });
  return out;
}

export interface VolumePoint {
  label: string;
  approved: number;
  rejected: number;
  pending: number;
  otp: number;
}

export function getVolumeSeries(transactions: DashboardTransaction[], days = 7): VolumePoint[] {
  const now = Date.now();
  const buckets = new Map<string, VolumePoint>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    buckets.set(key, {
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      approved: 0,
      rejected: 0,
      pending: 0,
      otp: 0,
    });
  }
  for (const t of transactions) {
    const key = new Date(t.createdAt).toISOString().slice(0, 10);
    if (!buckets.has(key)) continue;
    const b = buckets.get(key)!;
    b[t.status] += 1;
  }
  return Array.from(buckets.values());
}

export interface MethodSlice {
  name: string;
  value: number;   // rupees
  count: number;
  color: string;
  brand: CardBrand;
}

export function getMethodBreakdown(transactions: DashboardTransaction[]): MethodSlice[] {
  const map = new Map<CardBrand, { value: number; count: number }>();
  const colors: Record<CardBrand, string> = {
    visa: '#1A1F71',
    mastercard: '#EB001B',
    rupay: '#0979B8',
    amex: '#2E77BC',
    discover: '#FF6600',
    diners: '#0079BE',
    jcb: '#0E4C96',
    unknown: '#64748B',
  };
  const labels: Record<CardBrand, string> = {
    visa: 'Visa',
    mastercard: 'Mastercard',
    rupay: 'RuPay',
    amex: 'Amex',
    discover: 'Discover',
    diners: 'Diners',
    jcb: 'JCB',
    unknown: 'Other',
  };
  for (const t of transactions) {
    if (t.status !== 'approved') continue;
    if (!map.has(t.cardBrand)) map.set(t.cardBrand, { value: 0, count: 0 });
    const e = map.get(t.cardBrand)!;
    e.value += t.amount / 100;
    e.count += 1;
  }
  return Array.from(map.entries()).map(([brand, v]) => ({
    name: labels[brand],
    value: Math.round(v.value),
    count: v.count,
    color: colors[brand],
    brand,
  }));
}

// ---------- Derive customers from transactions ----------

export function deriveCustomers(transactions: DashboardTransaction[]): Customer[] {
  const map = new Map<string, {
    name: string;
    email: string;
    totalSpentPaise: number;
    totalPayments: number;
    successfulPayments: number;
    failedPayments: number;
    lastActive: number;
    brandCounts: Map<CardBrand, number>;
  }>();

  for (const t of transactions) {
    const key = t.customerEmail || `(unknown-${t.id.slice(0, 8)})`;
    if (!map.has(key)) {
      map.set(key, {
        name: t.customerName || key,
        email: t.customerEmail,
        totalSpentPaise: 0,
        totalPayments: 0,
        successfulPayments: 0,
        failedPayments: 0,
        lastActive: t.createdAt,
        brandCounts: new Map(),
      });
    }
    const c = map.get(key)!;
    if (t.createdAt > c.lastActive) c.lastActive = t.createdAt;
    c.totalPayments += 1;
    if (t.status === 'approved') {
      c.successfulPayments += 1;
      c.totalSpentPaise += t.amount;
    } else if (t.status === 'rejected') {
      c.failedPayments += 1;
    }
    c.brandCounts.set(t.cardBrand, (c.brandCounts.get(t.cardBrand) || 0) + 1);
  }

  return Array.from(map.entries())
    .map(([email, c], i) => {
      // Preferred brand = most-used card brand
      let preferredBrand: CardBrand | undefined;
      let maxCount = 0;
      for (const [brand, count] of c.brandCounts.entries()) {
        if (count > maxCount) {
          maxCount = count;
          preferredBrand = brand;
        }
      }
      return {
        id: `cus_${(i + 1).toString().padStart(5, '0')}`,
        name: c.name,
        email,
        totalSpent: c.totalSpentPaise / 100,
        totalPayments: c.totalPayments,
        successfulPayments: c.successfulPayments,
        failedPayments: c.failedPayments,
        lastActive: c.lastActive,
        preferredBrand,
      };
    })
    .sort((a, b) => b.totalSpent - a.totalSpent);
}

// ---------- Filters / queries ----------

export function getTransactionsByStatus(transactions: DashboardTransaction[], status?: TxStatus): DashboardTransaction[] {
  if (!status) return transactions;
  return transactions.filter((t) => t.status === status);
}

export function getCustomerByEmail(transactions: DashboardTransaction[], email: string): Customer | undefined {
  const customers = deriveCustomers(transactions);
  return customers.find((c) => c.email === email);
}

export function getCustomerTransactions(transactions: DashboardTransaction[], email: string): DashboardTransaction[] {
  return transactions.filter((t) => t.customerEmail === email);
}

export function getTransactionById(transactions: DashboardTransaction[], id: string): DashboardTransaction | undefined {
  return transactions.find((t) => t.id === id);
}

// ---------- Misc ----------

export const CARD_BRAND_LABELS: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  rupay: 'RuPay',
  amex: 'Amex',
  discover: 'Discover',
  diners: 'Diners Club',
  jcb: 'JCB',
  unknown: 'Card',
};

export const CARD_BRAND_COLORS: Record<CardBrand, string> = {
  visa: '#1A1F71',
  mastercard: '#EB001B',
  rupay: '#0979B8',
  amex: '#2E77BC',
  discover: '#FF6600',
  diners: '#0079BE',
  jcb: '#0E4C96',
  unknown: '#64748B',
};

export const STATUS_LABELS: Record<TxStatus, string> = {
  approved: 'Approved',
  rejected: 'Rejected',
  pending: 'Pending',
  otp: 'OTP Verification',
};
