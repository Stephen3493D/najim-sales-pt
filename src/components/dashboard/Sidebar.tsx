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
} from 'lucide-react';
import { useState } from 'react';

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  children?: Array<{ label: string; href: string }>;
}

const NAV: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, exact: true },
  {
    label: 'Payments',
    href: '/dashboard/payments',
    icon: CreditCard,
    children: [
      { label: 'All payments', href: '/dashboard/payments' },
      { label: 'Approved', href: '/dashboard/payments?status=approved' },
      { label: 'Pending', href: '/dashboard/payments?status=pending' },
      { label: 'Failed', href: '/dashboard/payments?status=rejected' },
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
      {/* Brand — Razorpay wordmark */}
      <div className="flex h-16 items-center gap-2.5 border-b border-slate-800/80 px-5">
        <RazorpayLogo />
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold tracking-tight text-white">Razorpay</p>
          <p className="truncate text-[10.5px] font-medium uppercase tracking-wider text-slate-500">
            Merchant Dashboard
          </p>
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
                    className={cn('dash-nav-item w-full', active && 'active')}
                  >
                    <item.icon className="size-4.5 shrink-0" />
                    <span className="flex-1 text-left">{item.label}</span>
                    {expanded ? (
                      <ChevronDown className="size-4 text-slate-500" />
                    ) : (
                      <ChevronRight className="size-4 text-slate-500" />
                    )}
                  </button>
                ) : (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={cn('dash-nav-item', active && 'active')}
                  >
                    <item.icon className="size-4.5 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                  </Link>
                )}

                {hasChildren && expanded && (
                  <ul className="mt-0.5 mb-1 ml-7 flex flex-col gap-0.5 border-l border-slate-800 pl-3">
                    {item.children!.map((c) => {
                      const childHrefBase = c.href.split('?')[0];
                      const childActive = pathname === childHrefBase;
                      return (
                        <li key={c.label}>
                          <Link
                            href={c.href}
                            onClick={onNavigate}
                            className={cn(
                              'block rounded-md px-2.5 py-1.5 text-[13px] transition-colors',
                              childActive
                                ? 'font-medium text-white'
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
        <div className="rounded-lg bg-slate-800/40 p-3 ring-1 ring-inset ring-slate-700/50">
          <p className="text-xs font-semibold text-white">Live mode</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Showing real-time payment data from your account.
          </p>
        </div>
      </div>
    </aside>
  );
}

/** Razorpay-style logo mark — a stylized "R" in a blue rounded square. */
function RazorpayLogo() {
  return (
    <div className="flex size-8 items-center justify-center rounded-lg bg-[#0E7CF2] shadow-sm">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M9 4.5H14.5C16.7091 4.5 18.5 6.29086 18.5 8.5C18.5 10.7091 16.7091 12.5 14.5 12.5H11.5L16 19.5H12.5L8 12.5V19.5H5V4.5H9Z"
          fill="white"
        />
      </svg>
    </div>
  );
}

export default Sidebar;
