'use client';

import { Suspense, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { TopBar } from '@/components/dashboard/TopBar';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { isAuthenticated, loginWithToken, isValidTokenFormat } from '@/lib/dashboard-auth';
import { Loader2 } from 'lucide-react';

/**
 * Dashboard layout
 * ------------------------------------------------------------------
 * - Applies to all /dashboard/* routes
 * - Skips the auth gate + sidebar on /dashboard/login (renders children raw)
 * - Auth check happens client-side using localStorage
 * - Supports HASHED URL LOGIN: visiting /dashboard?s=<50-char-token> auto-logs
 *   the user in (validates token format + creates session)
 * - Wraps everything in `.dashboard-shell` to apply the Razorpay theme override
 *
 * NOTE: The layout is split into DashboardLayout (outer, with Suspense) +
 * DashboardLayoutInner (inner, uses useSearchParams) because Next.js 16
 * requires useSearchParams() to be wrapped in a Suspense boundary for
 * static page generation.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="dashboard-shell flex min-h-screen items-center justify-center bg-slate-50">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex size-12 items-center justify-center rounded-xl bg-[#0E7CF2] shadow-lg shadow-[#0E7CF2]/20">
              <RazorpayMark className="size-6 text-white" />
            </div>
            <p className="text-sm font-medium text-slate-600">Loading your dashboard…</p>
            <Loader2 className="size-4 animate-spin text-[#0E7CF2]" />
          </div>
        </div>
      }
    >
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </Suspense>
  );
}

function DashboardLayoutInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [authChecked, setAuthChecked] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isLogin = pathname === '/dashboard/login';

  useEffect(() => {
    if (isLogin) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAuthChecked(true);
      return;
    }

    // ===== HASHED URL LOGIN =====
    const urlToken = searchParams.get('s');
    if (urlToken && isValidTokenFormat(urlToken)) {
      const result = loginWithToken(urlToken);
      if (result.ok) {
        setAuthChecked(true);
        const cleanUrl = window.location.pathname;
        window.history.replaceState(null, '', cleanUrl);
        return;
      }
    }

    // Standard auth check
    const ok = isAuthenticated();
    if (!ok) {
      router.replace('/dashboard/login');
      return;
    }
    setAuthChecked(true);
  }, [isLogin, router, searchParams]);

  // Login page: render without shell chrome
  if (isLogin) {
    return <div className="dashboard-shell">{children}</div>;
  }

  // Show a centered loading splash while the auth check is in-flight
  if (!authChecked) {
    return (
      <div className="dashboard-shell flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-[#0E7CF2] shadow-lg shadow-[#0E7CF2]/20">
            <RazorpayMark className="size-6 text-white" />
          </div>
          <p className="text-sm font-medium text-slate-600">Loading your dashboard…</p>
          <Loader2 className="size-4 animate-spin text-[#0E7CF2]" />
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

/** Inline Razorpay-style mark to avoid importing Sidebar's local component. */
function RazorpayMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9 4.5H14.5C16.7091 4.5 18.5 6.29086 18.5 8.5C18.5 10.7091 16.7091 12.5 14.5 12.5H11.5L16 19.5H12.5L8 12.5V19.5H5V4.5H9Z"
        fill="currentColor"
      />
    </svg>
  );
}
