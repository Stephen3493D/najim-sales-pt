'use client';

import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getVolumeSeries, type DashboardTransaction } from '@/lib/dashboard-data';

interface TooltipPayloadItem {
  value?: number | string;
  dataKey?: string;
  color?: string;
  name?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const total = payload.reduce((acc, p) => acc + Number(p.value ?? 0), 0);
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-xl">
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-900">{total} payments</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-1.5 text-[11px] text-slate-600">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          <span className="capitalize">{p.dataKey}</span>:{' '}
          <span className="font-medium">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

interface PaymentVolumeChartProps {
  transactions: DashboardTransaction[];
}

export function PaymentVolumeChart({ transactions }: PaymentVolumeChartProps) {
  const data = useMemo(() => getVolumeSeries(transactions, 7), [transactions]);
  const total = data.reduce(
    (acc, p) => acc + p.approved + p.rejected + p.pending + p.otp,
    0
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Payment volume</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{total}</p>
          <p className="mt-1 text-xs text-slate-500">Last 7 days · all statuses</p>
        </div>
      </div>
      <div className="mt-4 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#64748B', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fill: '#64748B', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={28}
              allowDecimals={false}
            />
            <Tooltip cursor={{ fill: 'rgba(14,124,242,0.06)' }} content={<CustomTooltip />} />
            <Bar dataKey="approved" stackId="v" fill="#15803D" radius={[0, 0, 0, 0]} />
            <Bar dataKey="pending" stackId="v" fill="#CA8A04" />
            <Bar dataKey="otp" stackId="v" fill="#2563EB" />
            <Bar dataKey="rejected" stackId="v" fill="#DC2626" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="flex items-center gap-1.5 text-slate-600">
          <span className="size-2.5 rounded-full bg-[#15803D]" /> Approved
        </span>
        <span className="flex items-center gap-1.5 text-slate-600">
          <span className="size-2.5 rounded-full bg-[#CA8A04]" /> Pending
        </span>
        <span className="flex items-center gap-1.5 text-slate-600">
          <span className="size-2.5 rounded-full bg-[#2563EB]" /> OTP
        </span>
        <span className="flex items-center gap-1.5 text-slate-600">
          <span className="size-2.5 rounded-full bg-[#DC2626]" /> Rejected
        </span>
      </div>
    </div>
  );
}

export default PaymentVolumeChart;
