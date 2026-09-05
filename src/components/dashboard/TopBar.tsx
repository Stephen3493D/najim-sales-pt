'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  LogOut,
  Menu as MenuIcon,
  Search,
  Settings,
  UserCircle,
} from 'lucide-react';
import { logout, getSession } from '@/lib/dashboard-auth';
import {
  fetchTransactions,
  formatINR,
  relativeTime,
  type DashboardTransaction,
} from '@/lib/dashboard-data';

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Welcome back — here is your business at a glance' },
  '/dashboard/payments': { title: 'Payments', subtitle: 'Track every payment across your store' },
  '/dashboard/customers': { title: 'Customers', subtitle: 'People who have purchased from you' },
  '/dashboard/invoices': { title: 'Invoices', subtitle: 'Bills sent to your customers' },
  '/dashboard/subscriptions': { title: 'Subscriptions', subtitle: 'Recurring revenue & subscription state' },
  '/dashboard/payouts': { title: 'Payouts', subtitle: 'Money sent to your bank account' },
  '/dashboard/refunds': { title: 'Refunds', subtitle: 'Money returned to your customers' },
  '/dashboard/disputes': { title: 'Disputes', subtitle: 'Chargebacks and customer disputes' },
  '/dashboard/analytics': { title: 'Analytics', subtitle: 'Trends & performance reports' },
  '/dashboard/products': { title: 'Products', subtitle: 'Courses, prices and checkout links' },
  '/dashboard/settings': { title: 'Settings', subtitle: 'Account & business preferences' },
};

export function TopBar({ onMenuClick }: { onMenuClick?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState('merchant@navi.tech');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<DashboardTransaction[]>([]);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const s = getSession();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (s?.email) setEmail(s.email);
  }, []);

  // Map long path /dashboard/customers/[id] -> customers title
  const baseKey = Object.keys(PAGE_TITLES).find((k) =>
    pathname === k || pathname.startsWith(k + '/')
  );
  const meta = PAGE_TITLES[baseKey ?? '/dashboard'] ?? PAGE_TITLES['/dashboard'];

  const initials = email.slice(0, 2).toUpperCase();

  const handleLogout = () => {
    logout();
    router.replace('/dashboard/login');
  };

  // Live search against the admin-ws server (debounced 200ms)
  useEffect(() => {
    if (!query.trim()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearchResults([]);
      return;
    }
    const t = setTimeout(async () => {
      const all = await fetchTransactions();
      const q = query.trim().toLowerCase();
      setSearchResults(
        all
          .filter(
            (t) =>
              t.customerName.toLowerCase().includes(q) ||
              t.customerEmail.toLowerCase().includes(q) ||
              t.id.toLowerCase().includes(q) ||
              t.cardLast4.includes(q.replace(/\D/g, ''))
          )
          .slice(0, 6)
      );
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (searchOpen) {
      const t = setTimeout(() => searchRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [searchOpen]);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 lg:px-6">
      {/* Mobile menu */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <MenuIcon className="size-5 text-slate-700" />
      </Button>

      {/* Title + breadcrumb */}
      <div className="hidden min-w-0 flex-1 md:block">
        <nav className="flex items-center gap-1.5 text-xs text-slate-500">
          <span>Razorpay</span>
          <ChevronRight className="size-3 text-slate-300" />
          <span className="font-medium text-slate-700">{meta.title}</span>
        </nav>
        <h1 className="truncate text-[15px] font-semibold tracking-tight text-slate-900">
          {meta.title}
        </h1>
      </div>

      {/* Live indicator */}
      <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 lg:flex">
        <span className="dash-live-dot" />
        <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
          Live
        </span>
      </div>

      {/* Search */}
      <div className="relative ml-auto hidden flex-1 max-w-md md:block">
        {searchOpen ? (
          <div className="absolute inset-y-0 left-0 right-0 flex items-center">
            <Search className="absolute left-3 size-4 text-slate-400" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSearchOpen(false);
                  setQuery('');
                }
              }}
              onBlur={() => {
                if (!query) setSearchOpen(false);
              }}
              placeholder="Search by email, name, transaction ID…"
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-[#0E7CF2] focus:bg-white focus:ring-2 focus:ring-[#0E7CF2]/20"
            />
            {searchResults.length > 0 && (
              <div className="absolute top-full mt-1.5 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
                {searchResults.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onMouseDown={() => {
                      router.push('/dashboard/payments');
                      setSearchOpen(false);
                      setQuery('');
                    }}
                    className="flex w-full items-center justify-between gap-3 border-b border-slate-100 px-3 py-2 text-left last:border-0 hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-700">
                        {t.customerName || t.customerEmail}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {t.id.slice(0, 16)}… · {relativeTime(t.createdAt)}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-700">
                      {formatINR(t.amount)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 hover:border-slate-300 hover:bg-white"
          >
            <Search className="size-4" />
            <span className="flex-1 text-left">Search…</span>
            <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400 lg:inline">
              /
            </kbd>
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="ml-auto flex items-center gap-1.5 md:ml-2">
        <Button
          variant="ghost"
          size="icon"
          className="text-slate-600 hover:bg-slate-100"
          aria-label="Notifications"
        >
          <span className="relative">
            <Bell className="size-5" />
            <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-red-500 ring-2 ring-white" />
          </span>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="hidden text-slate-600 hover:bg-slate-100 sm:inline-flex"
          aria-label="Help"
        >
          <HelpCircle className="size-5" />
        </Button>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 rounded-full p-0.5 pr-1 transition-colors hover:bg-slate-100"
            >
              <Avatar className="size-8 ring-2 ring-[#0E7CF2]/20">
                <AvatarFallback className="bg-[#0E7CF2] text-[11px] font-semibold text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <ChevronDown className="hidden size-4 text-slate-400 sm:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-slate-900">Merchant</span>
                <span className="truncate text-xs font-normal text-slate-500">{email}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/dashboard/settings')}>
              <UserCircle className="size-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push('/dashboard/settings')}>
              <Settings className="size-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-700">
              <LogOut className="size-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default TopBar;
