'use client';

import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getRevenueSeries, formatINR } from '@/lib/dashboard-data';
import { cn } from '@/lib/utils';

interface TooltipPayloadItem {
  value?: number | string;
  dataKey?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const find = (k: string) => payload.find((p) => p.dataKey === k)?.value ?? 0;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-xl">
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-900">
        {formatINR(Number(find('revenue')) || 0)}
      </p>
      <p className="text-[11px] text-slate-500">
        Refunds: {formatINR(Number(find('refunds')) || 0)}
      </p>
      <p className="text-[11px] text-emerald-600">
        Net: {formatINR(Number(find('net')) || 0)}
      </p>
    </div>
  );
}

const RANGES: Array<{ key: '7d' | '30d' | '90d'; label: string; days: number }> = [
  { key: '7d', label: '7 days', days: 7 },
  { key: '30d', label: '30 days', days: 30 },
  { key: '90d', label: '90 days', days: 90 },
];

export function RevenueChart() {
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');
  const days = RANGES.find((r) => r.key === range)!.days;
  const data = useMemo(() => getRevenueSeries(days), [days]);

  const total = data.reduce((acc, p) => acc + p.revenue, 0);
  const refundsTotal = data.reduce((acc, p) => acc + p.refunds, 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Gross volume</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            {formatINR(total)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Refunds: <span className="text-red-600">{formatINR(refundsTotal)}</span> · Net{' '}
            <span className="text-emerald-600">{formatINR(total - refundsTotal)}</span>
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRange(r.key)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                range === r.key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#635BFF" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#635BFF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="netGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00B894" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#00B894" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#64748B', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval={Math.max(0, Math.floor(data.length / 8))}
            />
            <YAxis
              tick={{ fill: '#64748B', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={64}
              tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#635BFF"
              strokeWidth={2}
              fill="url(#revGradient)"
            />
            <Area
              type="monotone"
              dataKey="net"
              stroke="#00B894"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fill="url(#netGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex items-center gap-4 text-xs">
        <span className="flex items-center gap-1.5 text-slate-600">
          <span className="size-2.5 rounded-full bg-[#635BFF]" /> Gross volume
        </span>
        <span className="flex items-center gap-1.5 text-slate-600">
          <span className="size-2.5 rounded-full bg-[#00B894]" /> Net revenue
        </span>
      </div>
    </div>
  );
}

export default RevenueChart;
