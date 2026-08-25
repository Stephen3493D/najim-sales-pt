'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  CreditCard,
  Users,
  FileText,
  Repeat,
  Banknote,
  Undo2,
  AlertTriangle,
  BarChart3,
  Package,
  Settings,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  children?: Array<{ label: string; href: string; filter?: string }>;
}

const NAV: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, exact: true },
  {
    label: 'Payments',
    href: '/dashboard/payments',
    icon: CreditCard,
    children: [
      { label: 'All payments', href: '/dashboard/payments' },
      { label: 'Successful', href: '/dashboard/payments?status=successful' },
      { label: 'Failed', href: '/dashboard/payments?status=failed' },
      { label: 'Refunds', href: '/dashboard/refunds' },
    ],
  },
  { label: 'Customers', href: '/dashboard/customers', icon: Users },
  { label: 'Invoices', href: '/dashboard/invoices', icon: FileText },
  { label: 'Subscriptions', href: '/dashboard/subscriptions', icon: Repeat },
  { label: 'Payouts', href: '/dashboard/payouts', icon: Banknote },
  { label: 'Refunds', href: '/dashboard/refunds', icon: Undo2 },
  { label: 'Disputes', href: '/dashboard/disputes', icon: AlertTriangle },
  { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Products', href: '/dashboard/products', icon: Package },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const [paymentsOpen, setPaymentsOpen] = useState(
    pathname.startsWith('/dashboard/payments') || pathname.startsWith('/dashboard/refunds')
  );

  const isActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(item.href + '/');
  };

  return (
    <aside className="dashboard-sidebar flex h-full w-full flex-col">
      {/* Brand */}
      <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20">
          <ShieldCheck className="size-4.5 text-white" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">Navi Pay</p>
          <p className="truncate text-[11px] text-slate-400">Merchant Console</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="dashboard-content-scroll flex-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Menu
        </p>
        <ul className="flex flex-col gap-0.5">
          {NAV.map((item) => {
            const active = isActive(item);
            const hasChildren = !!item.children?.length;
            const expanded = hasChildren && (active || paymentsOpen);

            return (
              <li key={item.href}>
                {hasChildren ? (
                  <button
                    type="button"
                    onClick={() => setPaymentsOpen((v) => !v)}
                    className={cn(
                      'group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      active
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                    )}
                  >
                    <item.icon className={cn('size-4.5 shrink-0', active ? 'text-violet-400' : 'text-slate-500 group-hover:text-slate-300')} />
                    <span className="flex-1 text-left">{item.label}</span>
                    {expanded ? <ChevronDown className="size-4 text-slate-500" /> : <ChevronRight className="size-4 text-slate-500" />}
                  </button>
                ) : (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      active
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                    )}
                  >
                    <item.icon className={cn('size-4.5 shrink-0', active ? 'text-violet-400' : 'text-slate-500 group-hover:text-slate-300')} />
                    <span className="flex-1">{item.label}</span>
                  </Link>
                )}

                {hasChildren && expanded && (
                  <ul className="mt-0.5 mb-1 ml-7 flex flex-col gap-0.5 border-l border-slate-800 pl-3">
                    {item.children!.map((c) => {
                      const childActive = pathname === c.href.split('?')[0] && (!c.filter || true);
                      return (
                        <li key={c.label}>
                          <Link
                            href={c.href}
                            onClick={onNavigate}
                            className={cn(
                              'block rounded-md px-2.5 py-1.5 text-[13px] transition-colors',
                              childActive
                                ? 'bg-slate-800/50 text-white'
                                : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                            )}
                          >
                            {c.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer card */}
      <div className="border-t border-slate-800 p-3">
        <div className="rounded-lg bg-gradient-to-br from-violet-600/20 to-indigo-600/10 p-3 ring-1 ring-inset ring-violet-500/20">
          <p className="text-xs font-semibold text-white">Sandbox mode</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            You are viewing simulated payment data. No live transactions are processed.
          </p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
