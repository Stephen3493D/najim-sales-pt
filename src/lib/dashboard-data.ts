/**
 * CUSTOMER DASHBOARD — MOCK DATA LAYER
 * ------------------------------------------------------------------
 * Completely self-contained mock data for the customer-facing payment
 * dashboard. NO data from the secret admin panel is referenced here.
 *
 * Only transaction-level (customer-visible) fields are exposed:
 *   • amount, date, status, payment mode
 *   • last 4 digits of card (NEVER full card numbers)
 *   • customer email, customer name
 *
 * The data is generated deterministically at module load so that all
 * pages see the same dataset in a single render pass.
 */

// ---------- Types ----------

export type TxStatus = 'successful' | 'failed' | 'pending' | 'refunded';
export type PaymentMode =
  | 'visa'
  | 'mastercard'
  | 'rupay'
  | 'amex'
  | 'upi'
  | 'netbanking';

export interface Transaction {
  id: string;
  /** Human-readable reference id shown in the table (e.g. pay_NX4f...) */
  reference: string;
  date: string; // ISO
  /** Customer display name */
  customerName: string;
  customerEmail: string;
  amount: number; // gross amount in paise — convert to rupees on display
  currency: 'INR';
  status: TxStatus;
  paymentMode: PaymentMode;
  /** last 4 digits only — never the full card number */
  last4?: string;
  /** UPI vpa, only present for UPI transactions */
  upiId?: string;
  /** Bank name, only for netbanking */
  bank?: string;
  /** Net amount after fees + refunds (in rupees) */
  netAmount: number;
  /** Processing fee in rupees */
  fee: number;
  /** GST on fee in rupees */
  gst: number;
  /** Refund id if refunded */
  refundId?: string;
  /** Refund amount if partially refunded */
  refundAmount?: number;
  /** Short product description that was purchased */
  description: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  totalSpent: number; // rupees
  totalPayments: number;
  successfulPayments: number;
  failedPayments: number;
  lastActive: string;
  city: string;
  state: string;
}

export interface Invoice {
  id: string;
  number: string;
  customerName: string;
  customerEmail: string;
  amount: number; // rupees
  status: 'paid' | 'open' | 'void' | 'draft';
  issuedAt: string;
  dueAt: string;
  description: string;
}

export interface Subscription {
  id: string;
  customerName: string;
  customerEmail: string;
  plan: string;
  amount: number; // rupees per cycle
  cadence: 'monthly' | 'yearly' | 'weekly';
  status: 'active' | 'trialing' | 'canceled' | 'past_due' | 'paused';
  startedAt: string;
  currentPeriodEnd: string;
}

export interface Payout {
  id: string;
  reference: string;
  amount: number; // rupees
  status: 'paid' | 'pending' | 'in_transit' | 'failed';
  method: 'imps' | 'neft' | 'rtgs' | 'upi';
  bankAccountLast4: string;
  scheduledAt: string;
  arrivedAt?: string;
}

export interface Refund {
  id: string;
  reference: string;
  paymentId: string;
  customerName: string;
  customerEmail: string;
  amount: number; // rupees
  status: 'succeeded' | 'pending' | 'failed';
  reason: 'duplicate' | 'fraudulent' | 'requested_by_customer' | 'expired';
  createdAt: string;
}

export interface Dispute {
  id: string;
  reference: string;
  paymentId: string;
  customerName: string;
  customerEmail: string;
  amount: number; // rupees
  status: 'open' | 'under_review' | 'won' | 'lost' | 'challenged';
  reason: 'fraudulent' | 'product_not_received' | 'product_unacceptable' | 'unrecognized';
  createdAt: string;
  respondBy: string;
}

// ---------- Helpers ----------

const COURSE_AMOUNTS = [
  { amount: 29500, desc: 'Penetration Testing — Zero to Pro' },
  { amount: 14999, desc: 'Bug Bounty Mastery Bootcamp' },
  { amount: 9999, desc: 'Web App Pentesting — Intermediate' },
  { amount: 7999, desc: 'Network Pentesting Fundamentals' },
  { amount: 4999, desc: 'OSCP Exam Prep Pack' },
  { amount: 2999, desc: 'Red Team Operations — Mini Course' },
  { amount: 1999, desc: 'Wireshark for Pentesters' },
  { amount: 29950, desc: 'Penetration Testing — Zero to Pro (EMI 1/3)' },
];

const CUSTOMER_NAMES = [
  'Aarav Sharma', 'Vivaan Iyer', 'Aditya Nair', 'Vihaan Mehta', 'Arjun Reddy',
  'Sai Krishnan', 'Reyansh Kumar', 'Ayaan Singh', 'Krishna Gupta', 'Ishaan Verma',
  'Ananya Desai', 'Diya Patel', 'Aadhya Joshi', 'Saanvi Rao', 'Aaradhya Menon',
  'Riya Nair', 'Kavya Reddy', 'Ishita Sharma', 'Myra Iyer', 'Anika Gupta',
  'Dhruv Khanna', 'Kabir Malhotra', 'Rohan Bhatia', 'Karan Agarwal', 'Arnav Chauhan',
  'Tanvi Kulkarni', 'Sara Pillai', 'Nisha Raghavan', 'Pooja Hegde', 'Meera Subramaniam',
  'Rahul Saxena', 'Nikhil Kapoor', 'Manish Tripathi', 'Saurabh Mishra', 'Amitabh Banerjee',
  'Priyanka Deshmukh', 'Lakshmi Venkatesh', 'Divya Iyengar', 'Sneha Bhat', 'Anjali Shetty',
];

const CITIES: Array<[string, string]> = [
  ['Bengaluru', 'Karnataka'],
  ['Mumbai', 'Maharashtra'],
  ['Pune', 'Maharashtra'],
  ['Hyderabad', 'Telangana'],
  ['Chennai', 'Tamil Nadu'],
  ['Delhi', 'Delhi'],
  ['Gurgaon', 'Haryana'],
  ['Noida', 'Uttar Pradesh'],
  ['Kolkata', 'West Bengal'],
  ['Ahmedabad', 'Gujarat'],
  ['Jaipur', 'Rajasthan'],
  ['Kochi', 'Kerala'],
  ['Indore', 'Madhya Pradesh'],
  ['Chandigarh', 'Chandigarh'],
];

const BANKS = [
  'HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra Bank',
  'IndusInd Bank', 'Yes Bank', 'IDFC First Bank', 'Federal Bank', 'RBL Bank',
];

const STATUSES: TxStatus[] = ['successful', 'failed', 'pending', 'refunded'];
const STATUS_WEIGHTS = [0.78, 0.12, 0.05, 0.05]; // successful dominates

const MODES: PaymentMode[] = ['visa', 'mastercard', 'rupay', 'amex', 'upi', 'netbanking'];
const MODE_WEIGHTS = [0.32, 0.24, 0.16, 0.06, 0.16, 0.06];

// ---------- Seeded RNG (deterministic) ----------

let _seed = 1337;
function rand(): number {
  // Mulberry32
  _seed |= 0;
  _seed = (_seed + 0x6D2B79F5) | 0;
  let t = Math.imul(_seed ^ (_seed >>> 15), 1 | _seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function pick<T>(arr: T[], weights?: number[]): T {
  if (!weights) return arr[Math.floor(rand() * arr.length)];
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < arr.length; i++) {
    r -= weights[i];
    if (r <= 0) return arr[i];
  }
  return arr[arr.length - 1];
}

function randInt(min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}

function randLast4(): string {
  return String(randInt(1000, 9999));
}

function randEmail(name: string): string {
  const handle = name.toLowerCase().replace(/[^a-z]+/g, '.');
  const domains = ['gmail.com', 'yahoo.in', 'outlook.com', 'protonmail.com', 'icloud.com', 'hotmail.com'];
  // Occasionally use a custom domain to look like a working professional
  if (rand() < 0.12) {
    const c = ['security.io', 'pentester.in', 'redteam.dev', 'cybersec.co', 'infosec.in'];
    return `${handle}@${pick(c)}`;
  }
  // Make handle unique
  const suffix = rand() < 0.4 ? String(randInt(1, 99)) : '';
  return `${handle}${suffix}@${pick(domains)}`;
}

function randPhone(): string {
  return `+91 ${randInt(70, 99)}${randInt(10, 99)} ${randInt(100, 999)} ${randInt(1000, 9999)}`;
}

function genReference(prefix: string): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let s = '';
  for (let i = 0; i < 10; i++) s += chars[Math.floor(rand() * chars.length)];
  return `${prefix}_${s}`;
}

// Fee model — 2% + ₹3 INR, GST 18% on fee
function computeFees(amount: number) {
  const fee = Math.round((amount * 0.02 + 3) * 100) / 100;
  const gst = Math.round(fee * 0.18 * 100) / 100;
  return { fee, gst };
}

// ---------- Generate transactions ----------

function genTransaction(daysAgo: number): Transaction {
  const { amount, desc } = pick(COURSE_AMOUNTS);
  const status = pick(STATUSES, STATUS_WEIGHTS);
  const mode = pick(MODES, MODE_WEIGHTS);
  const customerName = pick(CUSTOMER_NAMES);
  const customerEmail = randEmail(customerName);

  const now = new Date();
  // Set a deterministic-ish date: choose a random moment within daysAgo day window
  const date = new Date(now.getTime() - daysAgo * 86400000 - randInt(0, 86400000));
  const { fee, gst } = computeFees(amount);

  let refundAmount: number | undefined;
  let refundId: string | undefined;
  if (status === 'refunded') {
    // partial or full
    refundAmount = rand() < 0.3 ? Math.round(amount * 0.5 * 100) / 100 : amount;
    refundId = genReference('rfd');
  }

  const netAmount =
    status === 'refunded'
      ? Math.max(0, amount - (refundAmount ?? 0) - fee - gst)
      : status === 'successful'
      ? Math.round((amount - fee - gst) * 100) / 100
      : 0; // failed/pending don't settle

  const t: Transaction = {
    id: `tx_${Math.floor(rand() * 1e12).toString(36)}`,
    reference: genReference('pay'),
    date: date.toISOString(),
    customerName,
    customerEmail,
    amount,
    currency: 'INR',
    status,
    paymentMode: mode,
    description: desc,
    fee,
    gst,
    netAmount,
    refundAmount,
    refundId,
  };

  if (mode === 'upi') {
    t.upiId = randEmail(customerName).split('@')[0] + '@' + pick(['oksbi', 'okhdfcbank', 'okaxis', 'ybl', 'apl', 'paytm']);
  } else if (mode === 'netbanking') {
    t.bank = pick(BANKS);
  } else {
    t.last4 = randLast4();
  }

  return t;
}

// Generate 60 transactions over the last 90 days
export const TRANSACTIONS: Transaction[] = (() => {
  const arr: Transaction[] = [];
  // 4 per day for first 12 days, sparse after
  for (let d = 0; d < 90; d++) {
    const count = d < 12 ? randInt(1, 3) : d < 30 ? randInt(0, 2) : randInt(0, 1);
    for (let i = 0; i < count; i++) arr.push(genTransaction(d));
  }
  return arr.sort((a, b) => (a.date < b.date ? 1 : -1));
})();

// ---------- Derive customers ----------

interface CustomerAgg {
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  totalSpent: number;
  totalPayments: number;
  successfulPayments: number;
  failedPayments: number;
  lastActive: string;
  city: string;
  state: string;
}

export const CUSTOMERS: Customer[] = (() => {
  const map = new Map<string, CustomerAgg>();
  for (const t of TRANSACTIONS) {
    const key = t.customerEmail;
    if (!map.has(key)) {
      const [city, state] = pick(CITIES);
      map.set(key, {
        name: t.customerName,
        email: t.customerEmail,
        phone: randPhone(),
        createdAt: t.date,
        totalSpent: 0,
        totalPayments: 0,
        successfulPayments: 0,
        failedPayments: 0,
        lastActive: t.date,
        city,
        state,
      });
    }
    const c = map.get(key)!;
    if (t.date < c.createdAt) c.createdAt = t.date;
    if (t.date > c.lastActive) c.lastActive = t.date;
    c.totalPayments += 1;
    if (t.status === 'successful' || t.status === 'refunded') {
      c.successfulPayments += 1;
      // For refunded, count only net received (gross - refund)
      c.totalSpent += t.netAmount + (t.refundAmount ?? 0);
    } else if (t.status === 'failed') {
      c.failedPayments += 1;
    }
  }
  return Array.from(map.values())
    .map((c, i) => ({
      ...c,
      id: `cus_${(i + 1).toString().padStart(5, '0')}`,
      totalSpent: Math.round(c.totalSpent * 100) / 100,
    }))
    .sort((a, b) => b.totalSpent - a.totalSpent);
})();

// ---------- Generate invoices ----------

export const INVOICES: Invoice[] = TRANSACTIONS.filter((t) => t.status === 'successful' || t.status === 'refunded')
  .slice(0, 40)
  .map((t, i) => {
    const d = new Date(t.date);
    const due = new Date(d.getTime() + 7 * 86400000);
    return {
      id: `inv_${(i + 1).toString().padStart(5, '0')}`,
      number: `INV-${2026}-${String(i + 1).padStart(4, '0')}`,
      customerName: t.customerName,
      customerEmail: t.customerEmail,
      amount: t.amount,
      status: t.status === 'refunded' ? 'void' : 'paid',
      issuedAt: t.date,
      dueAt: due.toISOString(),
      description: t.description,
    };
  });

// ---------- Generate subscriptions ----------

const SUB_PLANS = [
  { name: 'Pentest Pro — Monthly', amount: 2999, cadence: 'monthly' as const },
  { name: 'Pentest Pro — Yearly', amount: 29999, cadence: 'yearly' as const },
  { name: 'Lab Access — Monthly', amount: 1499, cadence: 'monthly' as const },
  { name: 'Mentor Group — Weekly', amount: 799, cadence: 'weekly' as const },
  { name: 'CTF Coaching — Monthly', amount: 1999, cadence: 'monthly' as const },
];

export const SUBSCRIPTIONS: Subscription[] = (() => {
  const arr: Subscription[] = [];
  const subs: Array<Subscription['status']> = ['active', 'active', 'active', 'active', 'trialing', 'canceled', 'past_due', 'paused'];
  for (let i = 0; i < 24; i++) {
    const cust = pick(CUSTOMERS);
    const plan = pick(SUB_PLANS);
    const startedDaysAgo = randInt(20, 320);
    const startedAt = new Date(Date.now() - startedDaysAgo * 86400000);
    const periodEnd =
      plan.cadence === 'monthly'
        ? new Date(startedAt.getTime() + 30 * 86400000)
        : plan.cadence === 'yearly'
        ? new Date(startedAt.getTime() + 365 * 86400000)
        : new Date(startedAt.getTime() + 7 * 86400000);
    arr.push({
      id: `sub_${(i + 1).toString().padStart(4, '0')}`,
      customerName: cust.name,
      customerEmail: cust.email,
      plan: plan.name,
      amount: plan.amount,
      cadence: plan.cadence,
      status: pick(subs),
      startedAt: startedAt.toISOString(),
      currentPeriodEnd: periodEnd.toISOString(),
    });
  }
  return arr.sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1));
})();

// ---------- Generate payouts ----------

export const PAYOUTS: Payout[] = (() => {
  const arr: Payout[] = [];
  const methods: Payout['method'][] = ['imps', 'neft', 'rtgs', 'upi'];
  const statuses: Payout['status'][] = ['paid', 'paid', 'paid', 'pending', 'in_transit', 'failed'];
  let rollingAmount = 0;
  for (const t of TRANSACTIONS) {
    if (t.status === 'successful' || t.status === 'refunded') rollingAmount += t.netAmount;
  }
  // Split into ~10 payouts
  const totalRevenue = rollingAmount;
  const perPayout = Math.round(totalRevenue / 10);
  for (let i = 0; i < 10; i++) {
    const daysAgo = (10 - i) * 7 + randInt(-2, 2);
    const scheduled = new Date(Date.now() - daysAgo * 86400000);
    const status = i < 7 ? 'paid' : pick(statuses);
    const arrived = status === 'paid' ? new Date(scheduled.getTime() + randInt(1, 6) * 3600000) : undefined;
    arr.push({
      id: `payout_${(i + 1).toString().padStart(4, '0')}`,
      reference: genReference('pout'),
      amount: i === 9 ? Math.round(totalRevenue - perPayout * 9) : perPayout,
      status,
      method: pick(methods),
      bankAccountLast4: randLast4(),
      scheduledAt: scheduled.toISOString(),
      arrivedAt: arrived?.toISOString(),
    });
  }
  return arr.sort((a, b) => (a.scheduledAt < b.scheduledAt ? 1 : -1));
})();

// ---------- Generate refunds ----------

export const REFUNDS: Refund[] = TRANSACTIONS.filter((t) => t.status === 'refunded')
  .map((t) => {
    const reasons: Refund['reason'][] = ['duplicate', 'fraudulent', 'requested_by_customer', 'expired'];
    const statuses: Refund['status'][] = ['succeeded', 'succeeded', 'pending', 'failed'];
    return {
      id: t.refundId ?? `rfd_${t.id}`,
      reference: genReference('rfd'),
      paymentId: t.id,
      customerName: t.customerName,
      customerEmail: t.customerEmail,
      amount: t.refundAmount ?? t.amount,
      status: pick(statuses),
      reason: pick(reasons),
      createdAt: t.date,
    };
  })
  .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

// ---------- Generate disputes ----------

export const DISPUTES: Dispute[] = (() => {
  const arr: Dispute[] = [];
  const disputed = TRANSACTIONS.filter((t) => t.status === 'successful').slice(0, 6);
  const statuses: Dispute['status'][] = ['open', 'under_review', 'won', 'lost', 'challenged'];
  const reasons: Dispute['reason'][] = ['fraudulent', 'product_not_received', 'product_unacceptable', 'unrecognized'];
  for (const t of disputed) {
    const created = new Date(new Date(t.date).getTime() + randInt(2, 14) * 86400000);
    const respondBy = new Date(created.getTime() + 7 * 86400000);
    arr.push({
      id: `dp_${(arr.length + 1).toString().padStart(4, '0')}`,
      reference: genReference('dp'),
      paymentId: t.id,
      customerName: t.customerName,
      customerEmail: t.customerEmail,
      amount: t.amount,
      status: pick(statuses),
      reason: pick(reasons),
      createdAt: created.toISOString(),
      respondBy: respondBy.toISOString(),
    });
  }
  return arr.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
})();

// ---------- Helper functions ----------

export function formatINR(amount: number, opts: { withSymbol?: boolean; withPaise?: boolean } = {}): string {
  const { withSymbol = true, withPaise = false } = opts;
  const formatter = new Intl.NumberFormat('en-IN', {
    style: withSymbol ? 'currency' : 'decimal',
    currency: 'INR',
    minimumFractionDigits: withPaise ? 2 : 0,
    maximumFractionDigits: withPaise ? 2 : 0,
  });
  return formatter.format(amount);
}

export function formatDate(iso: string, opts: { withTime?: boolean } = {}): string {
  const { withTime = true } = opts;
  const d = new Date(iso);
  const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  if (!withTime) return dateStr;
  const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${dateStr}, ${timeStr}`;
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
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
  totalRevenue: number;
  availableBalance: number;
  successfulPayments: number;
  failedPayments: number;
  pendingPayments: number;
  refundedAmount: number;
  totalCustomers: number;
  netVolume: number;
  feesCollected: number;
  successRate: number;
  avgOrderValue: number;
  disputesOpen: number;
}

export function getStats(): DashboardStats {
  let totalRevenue = 0;
  let successful = 0;
  let failed = 0;
  let pending = 0;
  let refundedAmount = 0;
  let fees = 0;

  for (const t of TRANSACTIONS) {
    if (t.status === 'successful') {
      totalRevenue += t.amount;
      successful += 1;
      fees += t.fee + t.gst;
    } else if (t.status === 'failed') {
      failed += 1;
    } else if (t.status === 'pending') {
      pending += 1;
    } else if (t.status === 'refunded') {
      refundedAmount += t.refundAmount ?? t.amount;
      successful += 1; // was successful then refunded
      fees += t.fee + t.gst;
    }
  }

  const availableBalance = Math.round((totalRevenue - refundedAmount - fees) * 100) / 100;
  const successRate = successful + failed > 0 ? Math.round((successful / (successful + failed)) * 1000) / 10 : 0;
  const avgOrderValue = successful > 0 ? Math.round(totalRevenue / successful) : 0;

  return {
    totalRevenue,
    availableBalance,
    successfulPayments: successful,
    failedPayments: failed,
    pendingPayments: pending,
    refundedAmount,
    totalCustomers: CUSTOMERS.length,
    netVolume: availableBalance,
    feesCollected: Math.round(fees * 100) / 100,
    successRate,
    avgOrderValue,
    disputesOpen: DISPUTES.filter((d) => d.status === 'open' || d.status === 'under_review').length,
  };
}

// ---------- Chart data ----------

export interface RevenuePoint {
  date: string;
  label: string;
  revenue: number;
  refunds: number;
  net: number;
}

export function getRevenueSeries(days = 30): RevenuePoint[] {
  const now = new Date();
  const buckets = new Map<string, { revenue: number; refunds: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    buckets.set(key, { revenue: 0, refunds: 0 });
  }
  for (const t of TRANSACTIONS) {
    const key = t.date.slice(0, 10);
    if (!buckets.has(key)) continue;
    const b = buckets.get(key)!;
    if (t.status === 'successful') b.revenue += t.amount;
    else if (t.status === 'refunded') {
      b.revenue += t.amount;
      b.refunds += t.refundAmount ?? t.amount;
    }
  }
  const out: RevenuePoint[] = [];
  buckets.forEach((v, k) => {
    out.push({
      date: k,
      label: new Date(k).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: v.revenue,
      refunds: v.refunds,
      net: v.revenue - v.refunds,
    });
  });
  return out;
}

export interface VolumePoint {
  label: string;
  successful: number;
  failed: number;
  pending: number;
  refunded: number;
}

export function getVolumeSeries(days = 7): VolumePoint[] {
  const now = new Date();
  const buckets = new Map<string, VolumePoint>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    buckets.set(key, {
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      successful: 0,
      failed: 0,
      pending: 0,
      refunded: 0,
    });
  }
  for (const t of TRANSACTIONS) {
    const key = t.date.slice(0, 10);
    if (!buckets.has(key)) continue;
    const b = buckets.get(key)!;
    b[t.status] += 1;
  }
  return Array.from(buckets.values());
}

export interface MethodSlice {
  name: string;
  value: number;
  count: number;
  color: string;
}

export function getMethodBreakdown(): MethodSlice[] {
  const map = new Map<PaymentMode, { value: number; count: number }>();
  const colors: Record<PaymentMode, string> = {
    visa: '#635BFF',
    mastercard: '#FF9500',
    rupay: '#0979B8',
    amex: '#00B894',
    upi: '#0EA5E9',
    netbanking: '#94A3B8',
  };
  const labels: Record<PaymentMode, string> = {
    visa: 'Visa',
    mastercard: 'Mastercard',
    rupay: 'RuPay',
    amex: 'Amex',
    upi: 'UPI',
    netbanking: 'Netbanking',
  };
  for (const t of TRANSACTIONS) {
    if (t.status !== 'successful' && t.status !== 'refunded') continue;
    if (!map.has(t.paymentMode)) map.set(t.paymentMode, { value: 0, count: 0 });
    const e = map.get(t.paymentMode)!;
    e.value += t.amount - (t.refundAmount ?? 0);
    e.count += 1;
  }
  return Array.from(map.entries()).map(([mode, v]) => ({
    name: labels[mode],
    value: Math.round(v.value),
    count: v.count,
    color: colors[mode],
  }));
}

// ---------- Filters / queries ----------

export function getTransactionsByStatus(status?: TxStatus): Transaction[] {
  if (!status) return TRANSACTIONS;
  return TRANSACTIONS.filter((t) => t.status === status);
}

export function getCustomerById(id: string): Customer | undefined {
  return CUSTOMERS.find((c) => c.id === id);
}

export function getCustomerTransactions(email: string): Transaction[] {
  return TRANSACTIONS.filter((t) => t.customerEmail === email);
}

export function getTransactionById(id: string): Transaction | undefined {
  return TRANSACTIONS.find((t) => t.id === id || t.reference === id);
}

// ---------- Misc ----------

export const PAYMENT_MODE_LABELS: Record<PaymentMode, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  rupay: 'RuPay',
  amex: 'Amex',
  upi: 'UPI',
  netbanking: 'Netbanking',
};

export const PAYMENT_MODE_BRAND_COLORS: Record<PaymentMode, string> = {
  visa: '#1A1F71',
  mastercard: '#EB001B',
  rupay: '#0979B8',
  amex: '#2E77BC',
  upi: '#0EA5E9',
  netbanking: '#64748B',
};
