'use client';

import { useMemo } from 'react';
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { RevenueChart } from '@/components/dashboard/charts/RevenueChart';
import { PaymentMethodChart } from '@/components/dashboard/charts/PaymentMethodChart';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  TrendingUp,
  Users,
  Target,
  Activity,
  Trophy,
  Crown,
  Award,
  Medal,
} from 'lucide-react';
import {
  CUSTOMERS,
  TRANSACTIONS,
  getStats,
  formatINR,
  getMethodBreakdown,
} from '@/lib/dashboard-data';

interface TooltipPayloadItem {
  value?: number | string;
  name?: string;
}
interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

function CustomBarTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-xl">
      <p className="text-xs font-medium text-slate-700">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900">
        {formatINR(Number(payload[0]?.value) || 0)}
      </p>
    </div>
  );
}

export default function AnalyticsPage() {
  const stats = useMemo(() => getStats(), []);
  const methodData = useMemo(() => getMethodBreakdown(), []);
  const topCustomers = useMemo(
    () => [...CUSTOMERS].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 6),
    []
  );

  // Top products by revenue
  const productData = useMemo(() => {
    const map = new Map<string, { name: string; revenue: number; count: number }>();
    for (const t of TRANSACTIONS) {
      if (t.status !== 'successful' && t.status !== 'refunded') continue;
      const short = t.description.split('—')[0].trim();
      if (!map.has(short)) map.set(short, { name: short, revenue: 0, count: 0 });
      const e = map.get(short)!;
      e.revenue += t.amount - (t.refundAmount ?? 0);
      e.count += 1;
    }
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6)
      .map((p) => ({ ...p, name: p.name.length > 22 ? p.name.slice(0, 22) + '…' : p.name }));
  }, []);

  // Conversion funnel (mock ratios)
  const funnel = [
    { stage: 'Visits', value: 4820, color: '#635BFF' },
    { stage: 'Added to cart', value: 2140, color: '#7C83FF' },
    { stage: 'Started checkout', value: 1390, color: '#A78BFA' },
    { stage: 'Payment attempted', value: 920, color: '#00B894' },
    { stage: 'Paid', value: 720, color: '#10B981' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        subtitle="Business trends, performance and reports."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Success rate"
          value={`${stats.successRate}%`}
          delta={1.2}
          deltaLabel="vs last 30 days"
          icon={Target}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <StatCard
          title="Avg order value"
          value={formatINR(stats.avgOrderValue)}
          delta={3.4}
          deltaLabel="vs last 30 days"
          icon={TrendingUp}
          iconBg="bg-violet-50"
          iconColor="text-violet-600"
        />
        <StatCard
          title="Conversion rate"
          value="14.9%"
          delta={0.8}
          deltaLabel="paid / visits"
          icon={Activity}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />
        <StatCard
          title="New customers"
          value={String(stats.totalCustomers)}
          delta={6.1}
          deltaLabel="vs last 30 days"
          icon={Users}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div>
          <PaymentMethodChart />
        </div>
      </div>

      {/* Conversion funnel */}
      <Card className="rounded-xl border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-900">Conversion funnel</CardTitle>
          <p className="text-xs text-slate-500">
            From store visit to completed payment.
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {funnel.map((f, i) => {
              const pct = Math.round((f.value / funnel[0].value) * 100);
              return (
                <div key={f.stage} className="flex items-center gap-3">
                  <div className="w-32 shrink-0 text-xs font-medium text-slate-700">{f.stage}</div>
                  <div className="relative h-9 flex-1 overflow-hidden rounded-md bg-slate-100">
                    <div
                      className="flex h-full items-center justify-end rounded-md px-3 text-[11px] font-semibold text-white transition-all"
                      style={{ width: `${pct}%`, backgroundColor: f.color }}
                    >
                      {f.value.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="w-12 shrink-0 text-right text-xs font-medium text-slate-500">{pct}%</div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Top products by revenue */}
        <Card className="rounded-xl border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-slate-900">Top products by revenue</CardTitle>
            <p className="text-xs text-slate-500">Last 90 days</p>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productData} layout="vertical" margin={{ left: 8, right: 16, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: '#475569', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    width={140}
                  />
                  <Tooltip cursor={{ fill: 'rgba(99,91,255,0.06)' }} content={<CustomBarTooltip />} />
                  <Bar dataKey="revenue" radius={[0, 4, 4, 0]} barSize={18}>
                    {productData.map((_, i) => (
                      <Cell key={i} fill={['#635BFF', '#8B5CF6', '#A78BFA', '#7C3AED', '#9333EA', '#A855F7'][i % 6]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top customers */}
        <Card className="rounded-xl border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <Trophy className="size-4 text-amber-500" /> Top customers by LTV
            </CardTitle>
            <p className="text-xs text-slate-500">Highest lifetime value</p>
          </CardHeader>
          <CardContent className="space-y-1">
            {topCustomers.map((c, idx) => {
              const initials = c.name.split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase();
              const Icon = idx === 0 ? Crown : idx === 1 ? Medal : idx === 2 ? Award : null;
              return (
                <div
                  key={c.id}
                  className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-slate-50"
                >
                  <div className="w-6 text-center text-xs font-semibold text-slate-400">
                    {Icon ? <Icon className="mx-auto size-4 text-amber-500" /> : idx + 1}
                  </div>
                  <Avatar className="size-9 ring-1 ring-slate-200">
                    <AvatarFallback className="bg-gradient-to-br from-slate-100 to-slate-200 text-[11px] font-semibold text-slate-700">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{c.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{c.city}, {c.state}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">{formatINR(c.totalSpent)}</p>
                    <p className="text-[11px] text-slate-500">{c.successfulPayments} payments</p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Geo distribution (mock) */}
      <Card className="rounded-xl border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-900">Geographic distribution</CardTitle>
          <p className="text-xs text-slate-500">Revenue share by state</p>
        </CardHeader>
        <CardContent>
          {(() => {
            const map = new Map<string, { revenue: number; customers: number }>();
            for (const c of CUSTOMERS) {
              if (!map.has(c.state)) map.set(c.state, { revenue: 0, customers: 0 });
              const e = map.get(c.state)!;
              e.revenue += c.totalSpent;
              e.customers += 1;
            }
            const arr = Array.from(map.entries())
              .map(([state, v]) => ({ state, ...v }))
              .sort((a, b) => b.revenue - a.revenue)
              .slice(0, 8);
            const max = arr[0]?.revenue ?? 1;
            return (
              <div className="space-y-2.5">
                {arr.map((row) => {
                  const pct = Math.round((row.revenue / max) * 100);
                  return (
                    <div key={row.state} className="flex items-center gap-3">
                      <div className="w-28 shrink-0 text-xs font-medium text-slate-700">{row.state}</div>
                      <div className="relative h-6 flex-1 overflow-hidden rounded bg-slate-100">
                        <div
                          className="flex h-full items-center rounded bg-gradient-to-r from-violet-500 to-indigo-500 px-2 text-[10px] font-semibold text-white"
                          style={{ width: `${pct}%` }}
                        >
                          {pct > 20 && formatINR(row.revenue)}
                        </div>
                      </div>
                      <div className="w-24 shrink-0 text-right text-[11px] text-slate-500">
                        {row.customers} customers
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </CardContent>
      </Card>
    </div>
  );
}
