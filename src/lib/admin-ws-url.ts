/**
 * Central admin-ws URL configuration.
 *
 * In production, set the NEXT_PUBLIC_ADMIN_WS_URL environment variable
 * on Render to point to your admin-ws service URL.
 *
 * Example: NEXT_PUBLIC_ADMIN_WS_URL=https://najim-sales-admin-ws-c5mo.onrender.com
 *
 * If not set, falls back to the hardcoded default.
 * For local development, uses http://localhost:3003.
 */

function getAdminWsUrl(): string {
  if (typeof window === 'undefined') {
    // Server-side (Node.js / Next.js server)
    return process.env.NEXT_PUBLIC_ADMIN_WS_URL || 'https://najim-sales-admin-ws-c5mo.onrender.com';
  }
  // Client-side (browser)
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') {
    return 'http://localhost:3003';
  }
  return process.env.NEXT_PUBLIC_ADMIN_WS_URL || 'https://najim-sales-admin-ws-c5mo.onrender.com';
}

export { getAdminWsUrl };
