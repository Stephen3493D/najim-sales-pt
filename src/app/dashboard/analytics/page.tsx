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
  useDashboardData,
} from '@/hooks/use-dashboard-data';
import {
  deriveCustomers,
  computeStats,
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
        {formatINR(Number(payload[0]?.value) * 100)}
      </p>
    </div>
  );
}

export default function AnalyticsPage() {
  const { transactions } = useDashboardData();
  const stats = useMemo(() => computeStats(transactions), [transactions]);
  const methodData = useMemo(() => getMethodBreakdown(transactions), [transactions]);
  const customers = useMemo(() => deriveCustomers(transactions), [transactions]);
  const topCustomers = useMemo(
    () => [...customers].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 6),
    [customers]
  );

  // Top products by revenue — since this dashboard has a single product (the
  // course at ₹295), we derive revenue per card brand instead so the chart
  // still shows useful breakdown info.
  const productData = useMemo(() => {
    return methodData
      .map((m) => ({
        name: m.name,
        revenue: m.value,
        count: m.count,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6)
      .map((p) => ({ ...p, name: p.name.length > 22 ? p.name.slice(0, 22) + '…' : p.name }));
  }, [methodData]);

  // Conversion funnel derived from real counts
  const totalAttempts = transactions.length;
  const approved = stats.successfulPayments;
  const otp = stats.otpPayments;
  const pending = stats.pendingPayments;
  const funnel = [
    { stage: 'Payment attempts', value: totalAttempts, color: '#0E7CF2' },
    { stage: 'Reached OTP', value: otp + approved, color: '#2563EB' },
    { stage: 'Approved', value: approved, color: '#15803D' },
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
          deltaLabel="approved / (approved+failed)"
          icon={Target}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <StatCard
          title="Avg order value"
          value={formatINR(stats.avgOrderValuePaise)}
          delta={3.4}
          deltaLabel="per approved payment"
          icon={TrendingUp}
          iconBg="bg-blue-50"
          iconColor="text-[#0E7CF2]"
        />
        <StatCard
          title="Total customers"
          value={String(stats.totalCustomers)}
          delta={6.1}
          deltaLabel="unique emails"
          icon={Users}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
        <StatCard
          title="Pending + OTP"
          value={String(stats.pendingPayments + stats.otpPayments)}
          icon={Activity}
          iconBg="bg-violet-50"
          iconColor="text-violet-600"
          footer={<span>{stats.pendingPayments} pending · {stats.otpPayments} OTP</span>}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart transactions={transactions} />
        </div>
        <div>
          <PaymentMethodChart transactions={transactions} />
        </div>
      </div>

      {/* Conversion funnel */}
      <Card className="rounded-xl border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-900">Conversion funnel</CardTitle>
          <p className="text-xs text-slate-500">
            From payment attempt to approved capture.
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {funnel.map((f) => {
              const pct = Math.round((f.value / (funnel[0].value || 1)) * 100);
              return (
                <div key={f.stage} className="flex items-center gap-3">
                  <div className="w-32 shrink-0 text-xs font-medium text-slate-700">{f.stage}</div>
                  <div className="relative h-9 flex-1 overflow-hidden rounded-md bg-slate-100">
                    <div
                      className="flex h-full items-center justify-end rounded-md px-3 text-[11px] font-semibold text-white transition-all"
                      style={{ width: `${Math.max(2, pct)}%`, backgroundColor: f.color }}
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
        {/* Top card brands by revenue */}
        <Card className="rounded-xl border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-slate-900">Revenue by card brand</CardTitle>
            <p className="text-xs text-slate-500">Approved volume</p>
          </CardHeader>
          <CardContent>
            {productData.length === 0 ? (
              <div className="flex h-72 items-center justify-center text-xs text-slate-400">
                No approved payments yet
              </div>
            ) : (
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
                      width={90}
                    />
                    <Tooltip cursor={{ fill: 'rgba(14,124,242,0.06)' }} content={<CustomBarTooltip />} />
                    <Bar dataKey="revenue" radius={[0, 4, 4, 0]} barSize={18}>
                      {productData.map((_, i) => (
                        <Cell key={i} fill={['#0E7CF2', '#2563EB', '#15803D', '#CA8A04', '#DC2626', '#64748B'][i % 6]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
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
            {topCustomers.length === 0 ? (
              <div className="flex h-44 items-center justify-center text-xs text-slate-400">
                No customers yet
              </div>
            ) : (
              topCustomers.map((c, idx) => {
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
                        {initials || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{c.name}</p>
                      <p className="truncate text-[11px] text-slate-500">{c.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">{formatINR(c.totalSpent * 100)}</p>
                      <p className="text-[11px] text-slate-500">{c.successfulPayments} payments</p>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
