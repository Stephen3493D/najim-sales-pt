'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { TopBar } from '@/components/dashboard/TopBar';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { isAuthenticated } from '@/lib/dashboard-auth';
import { ShieldCheck, Loader2 } from 'lucide-react';

/**
 * Dashboard layout
 * ------------------------------------------------------------------
 * - Applies to all /dashboard/* routes
 * - Skips the auth gate + sidebar on /dashboard/login (renders children raw)
 * - Auth check happens client-side using localStorage (mock auth)
 * - Wraps everything in `.dashboard-shell` to apply the light theme override
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isLogin = pathname === '/dashboard/login';

  useEffect(() => {
    if (isLogin) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAuthChecked(true);
      return;
    }
    // Wait one tick so localStorage is available
    const ok = isAuthenticated();
    if (!ok) {
      router.replace('/dashboard/login');
      return;
    }
    setAuthChecked(true);
  }, [isLogin, router]);

  // Login page: render without shell chrome
  if (isLogin) {
    return <div className="dashboard-shell">{children}</div>;
  }

  // Show a centered loading splash while the auth check is in-flight
  if (!authChecked) {
    return (
      <div className="dashboard-shell flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20">
            <ShieldCheck className="size-6 text-white" />
          </div>
          <p className="text-sm font-medium text-slate-600">Loading your dashboard…</p>
          <Loader2 className="size-4 animate-spin text-violet-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-shell flex min-h-screen">
      {/* Sidebar — fixed on lg+, drawer on mobile */}
      <div className="hidden lg:flex lg:w-64 lg:shrink-0">
        <div className="sticky top-0 h-screen w-full">
          <Sidebar />
        </div>
      </div>

      {/* Mobile sidebar */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Sidebar onNavigate={() => setMobileNavOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onMenuClick={() => setMobileNavOpen(true)} />
        <main className="dashboard-content-scroll flex-1 overflow-y-auto bg-slate-50 px-4 py-6 lg:px-8">
          <div className="dashboard-fade-in mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
