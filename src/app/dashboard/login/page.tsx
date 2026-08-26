'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * /dashboard/login — redirects to the new /login page.
 *
 * The old login page used hardcoded demo credentials. The new system uses
 * server-side validation against credentials created via the Telegram bot
 * (/createlogin, /resetlogin, /changepass commands).
 *
 * This redirect ensures any old bookmarks/links still work.
 */
export default function DashboardLoginPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/login');
  }, [router]);

  return (
    <div className="dashboard-shell flex min-h-screen items-center justify-center bg-slate-50">
      <p className="text-sm text-slate-500">Redirecting to login…</p>
    </div>
  );
}
