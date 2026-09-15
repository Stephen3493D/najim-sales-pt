'use client';
import { getAdminWsUrl } from '@/lib/admin-ws-url';

import { useEffect, useRef } from 'react';

interface UseVisitorTrackingOptions {
  /** Stable session ID — generated once per browser tab */
  sessionId: string;
}

/**
 * useVisitorTracking — tracks visitor presence + sends heartbeats to admin-ws.
 *
 * Behavior:
 * - On mount: POST /visit with sessionId + current page path.
 *   Server geolocates the IP, parses User-Agent, returns visitor record.
 * - Every 15s: re-POST /visit (heartbeat) so the server knows we're still here.
 * - On `visibilitychange` (page hidden): re-POST /visit on return (resume).
 * - On `beforeunload`: sendBeacon /leave so the server removes us immediately.
 * - If heartbeat fails (network drop, slow wifi): retry every 5s until success.
 * - Path changes (route navigation within SPA): re-POST /visit with new path.
 *
 * Robustness:
 * - Uses sendBeacon for unload (works even when page is closing).
 * - Heartbeats are best-effort — failures don't block UI.
 * - 15s heartbeat interval < 30s server timeout, so even on slow 3G a few
 *   missed heartbeats won't trigger stale-cleanup.
 */
export function useVisitorTracking({ sessionId }: UseVisitorTrackingOptions) {
  const lastPathRef = useRef<string>('');
  const heartbeatTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stoppedRef = useRef(false);

  // Compute the admin-ws URL based on environment
  const getWsBaseUrl = (): string => {
    if (typeof window === 'undefined') return 'http://localhost:3003';
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return 'http://localhost:3003';
    return getAdminWsUrl();
  };

  const sendVisit = async (path: string) => {
    if (stoppedRef.current) return;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      await fetch(`${getWsBaseUrl()}/visit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, page: path }),
        signal: controller.signal,
        keepalive: true,
      });
      clearTimeout(timeout);
      lastPathRef.current = path;
    } catch {
      // Network failure — schedule retry in 5s (slow wifi, dropped connection)
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      retryTimerRef.current = setTimeout(() => sendVisit(path), 5000);
    }
  };

  const sendLeave = () => {
    if (stoppedRef.current) return;
    stoppedRef.current = true;
    try {
      // sendBeacon works even when page is unloading — best-effort, fire-and-forget
      const blob = new Blob([JSON.stringify({ sessionId })], { type: 'application/json' });
      navigator.sendBeacon(`${getWsBaseUrl()}/leave`, blob);
    } catch {
      // Fallback: fetch with keepalive
      try {
        fetch(`${getWsBaseUrl()}/leave`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId }),
          keepalive: true,
        }).catch(() => {});
      } catch {}
    }
  };

  useEffect(() => {
    if (!sessionId) return;

    // Initial visit on mount
    const initialPath = window.location.pathname + window.location.hash;
    sendVisit(initialPath);

    // Heartbeat every 30 seconds (server timeout is 90s, so this gives
    // plenty of buffer even with background tab throttling).
    // Was 15s — caused excessive /visit calls + Telegram edit spam.
    heartbeatTimerRef.current = setInterval(() => {
      const path = window.location.pathname + window.location.hash;
      sendVisit(path);
    }, 30000);

    // NOTE: Removed the 'visibilitychange' handler — it was causing duplicate
    // /visit calls every time the user switched tabs, which created phantom
    // Telegram messages when combined with server restarts (the server would
    // treat the returning visitor as "new" because the in-memory Map was
    // cleared on restart). The heartbeat already handles reconnection.

    // Re-send visit when path changes (single-page-app navigation)
    let lastUrl = window.location.href;
    const checkUrlChange = setInterval(() => {
      const currentUrl = window.location.href;
      if (currentUrl !== lastUrl) {
        lastUrl = currentUrl;
        const path = window.location.pathname + window.location.hash;
        if (path !== lastPathRef.current) {
          sendVisit(path);
        }
      }
    }, 2000); // was 1s — 2s is plenty for SPA navigation detection

    // Send leave when page is unloading (refresh, close tab, navigate away)
    const handleBeforeUnload = () => {
      sendLeave();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handleBeforeUnload);

    return () => {
      if (heartbeatTimerRef.current) clearInterval(heartbeatTimerRef.current);
      clearInterval(checkUrlChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handleBeforeUnload);
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      // Send leave when React unmounts the component (e.g., navigating via React Router)
      sendLeave();
    };
  }, [sessionId]);
}
