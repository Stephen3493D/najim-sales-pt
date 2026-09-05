'use client';

import { useMemo } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  getMethodBreakdown,
  formatINR,
  type DashboardTransaction,
} from '@/lib/dashboard-data';

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  payload?: { count?: number; color?: string };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const p = payload[0];
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-xl">
      <div className="flex items-center gap-2">
        <span className="size-2 rounded-full" style={{ background: p.payload?.color }} />
        <span className="text-xs font-medium text-slate-700">{p.name}</span>
      </div>
      <p className="mt-1 text-sm font-semibold text-slate-900">
        {formatINR(Number(p.value) * 100)}
      </p>
      <p className="text-[11px] text-slate-500">{p.payload?.count} transactions</p>
    </div>
  );
}

interface PaymentMethodChartProps {
  transactions: DashboardTransaction[];
}

export function PaymentMethodChart({ transactions }: PaymentMethodChartProps) {
  const data = useMemo(() => getMethodBreakdown(transactions), [transactions]);
  const total = data.reduce((acc, d) => acc + d.value, 0);

  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-sm font-medium text-slate-500">Payment methods</p>
          <p className="mt-1 text-xs text-slate-500">Share of approved volume</p>
        </div>
        <div className="mt-12 mb-12 flex flex-col items-center justify-center text-center text-xs text-slate-400">
          No approved payments yet
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <p className="text-sm font-medium text-slate-500">Payment methods</p>
        <p className="mt-1 text-xs text-slate-500">Share of approved volume</p>
      </div>

      <div className="relative mt-2 h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={56}
              outerRadius={84}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry, idx) => (
                <Cell key={`cell-${idx}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-[10px] uppercase tracking-wide text-slate-400">Total</p>
          <p className="text-base font-semibold text-slate-900">{formatINR(total * 100)}</p>
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-2">
        {data.map((d) => (
          <li key={d.name} className="flex items-center justify-between gap-2 text-xs">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: d.color }} />
              <span className="truncate text-slate-600">{d.name}</span>
            </span>
            <span className="font-medium text-slate-700">
              {Math.round((d.value / (total || 1)) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PaymentMethodChart;
