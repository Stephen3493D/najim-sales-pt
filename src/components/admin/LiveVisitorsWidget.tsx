'use client';

import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Eye, X, Globe, Smartphone, Wifi, Clock, MapPin, Server, RotateCw } from 'lucide-react';
import { getAdminWsUrl } from "@/lib/admin-ws-url";
import { countryCodeToFlag, formatAgo, maskIp } from '@/lib/visitor-utils';

interface Visitor {
  sessionId: string;
  ip: string;
  country: string;
  countryCode: string;
  isp: string;
  device: string;
  browser: string;
  os: string;
  page: string;
  firstSeen: number;
  lastSeen: number;
  isReturning: boolean;
}

interface LiveVisitorsWidgetProps {
  /** Visible at top-left of admin panel */
  position?: 'top-left';
}

function getWsConfig(): { url: string; opts: Record<string, unknown> } {
  if (typeof window === 'undefined') return { url: '/', opts: { query: { XTransformPort: '3003' } } };
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return { url: '/', opts: { query: { XTransformPort: '3003' } } };
  return { url: getAdminWsUrl(), opts: {} };
}

/**
 * LiveVisitorsWidget — real-time visitor count badge + expandable modal.
 *
 * Behavior:
 * - Small circle badge at top-left showing the current live visitor count
 * - Pulsing green dot when there are visitors (silently gray if zero)
 * - Click to open a modal showing each visitor's details:
 *   IP (masked), country flag + name, ISP, device/browser/OS, current page,
 *   first seen, last heartbeat, "Returning" badge if applicable.
 * - Updates in real-time via WebSocket events:
 *   - visitor-join (new visitor)
 *   - visitor-update (heartbeat/page change)
 *   - visitor-leave (disconnect)
 * - Works across all internet speeds (heartbeats every 15s, server timeout 30s)
 */
export default function LiveVisitorsWidget({ position = 'top-left' }: LiveVisitorsWidgetProps) {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [open, setOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const { url, opts } = getWsConfig();
    const socket = io(url, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      ...opts,
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    // On connect, server sends all current live visitors
    socket.on('visitors-history', (data: Visitor[]) => {
      setVisitors(data);
    });

    // New visitor joined
    socket.on('visitor-join', (visitor: Visitor) => {
      setVisitors((prev) => {
        if (prev.some((v) => v.sessionId === visitor.sessionId)) return prev;
        return [visitor, ...prev];
      });
    });

    // Visitor heartbeat / data update
    socket.on('visitor-update', (visitor: Visitor) => {
      setVisitors((prev) => prev.map((v) => v.sessionId === visitor.sessionId ? visitor : v));
    });

    // Visitor left
    socket.on('visitor-leave', ({ sessionId }: { sessionId: string }) => {
      setVisitors((prev) => prev.filter((v) => v.sessionId !== sessionId));
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, []);

  // Re-render every 5s so "Xs ago" relative time updates
  const [, forceRender] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => forceRender((n) => n + 1), 5000);
    return () => clearInterval(interval);
  }, []);

  const count = visitors.length;

  return (
    <>
      {/* ===== Top-left badge ===== */}
      <button
        onClick={() => setOpen(true)}
        aria-label={`${count} live visitor${count !== 1 ? 's' : ''}`}
        style={{
          position: 'fixed',
          top: 56,
          left: 12,
          zIndex: 200,
          width: 44,
          height: 44,
          borderRadius: '50%',
          backgroundColor: count > 0 ? '#3B5AFB' : '#1A1A1A',
          border: count > 0 ? '2px solid #10B981' : '2px solid #2A2A2A',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0,
          boxShadow: count > 0 ? '0 0 12px rgba(16,185,129,0.4)' : 'none',
          transition: 'all 0.2s ease',
          padding: 0,
        }}
        title={count > 0 ? `${count} live visitor${count !== 1 ? 's' : ''} — click to see details` : 'No live visitors'}
      >
        {/* Eye icon */}
        <Eye size={14} color={count > 0 ? '#FFF' : '#555'} />
        {/* Count badge (overlapping top-right) */}
        {count > 0 && (
          <span
            style={{
              position: 'absolute',
              top: -6,
              right: -6,
              minWidth: 20,
              height: 20,
              padding: '0 5px',
              borderRadius: 10,
              backgroundColor: '#10B981',
              color: '#FFF',
              fontSize: 10,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #0A0A0A',
              fontFamily: 'system-ui, sans-serif',
            }}
          >
            {count}
          </span>
        )}
        {/* Pulsing green dot when visitors are present */}
        {count > 0 && (
          <span
            style={{
              position: 'absolute',
              bottom: -2,
              right: -2,
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#10B981',
              border: '1.5px solid #0A0A0A',
              animation: 'pulse-green 1.5s ease-in-out infinite',
            }}
          />
        )}
      </button>

      {/* Inline style for pulse animation */}
      <style>{`
        @keyframes pulse-green {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.3); opacity: 0.7; }
        }
      `}</style>

      {/* ===== Modal showing all visitors ===== */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 300,
            backgroundColor: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#0F0F0F',
              borderRadius: 12,
              width: '100%',
              maxWidth: 480,
              maxHeight: '85vh',
              display: 'flex',
              flexDirection: 'column',
              border: '1px solid #1F1F1F',
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              overflow: 'hidden',
            }}
          >
            {/* Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              borderBottom: '1px solid #1F1F1F',
              backgroundColor: '#0A0A0A',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 30, height: 30, borderRadius: 7,
                  backgroundColor: 'rgba(59, 90, 251, 0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Eye size={14} color='#3B5AFB' />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#FFF' }}>
                    Live Visitors
                  </div>
                  <div style={{ fontSize: 10, color: '#666', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{
                      width: 6, height: 6, borderRadius: '50%',
                      backgroundColor: connected ? '#10B981' : '#EF4444',
                      display: 'inline-block',
                    }} />
                    {connected ? 'Live' : 'Reconnecting'} · {count} active
                  </div>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                style={{
                  width: 28, height: 28, borderRadius: 6,
                  backgroundColor: '#1A1A1A', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
                aria-label="Close"
              >
                <X size={14} color='#888' />
              </button>
            </div>

            {/* Body — list of visitors */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px 8px 16px' }}>
              {count === 0 ? (
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', height: '100%', padding: 40, gap: 12,
                }}>
                  <Eye size={36} color='#2A2A2A' />
                  <p style={{ color: '#444', fontSize: 13, textAlign: 'center' }}>
                    No live visitors right now
                  </p>
                  <p style={{ color: '#333', fontSize: 11, textAlign: 'center' }}>
                    Visitor tracking is active. When someone opens your site,
                    they will appear here instantly.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {visitors
                    .slice()
                    .sort((a, b) => b.lastSeen - a.lastSeen)
                    .map((visitor) => (
                      <VisitorCard key={visitor.sessionId} visitor={visitor} />
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ============================================================
   VisitorCard — shows one visitor's details
   ============================================================ */
function VisitorCard({ visitor }: { visitor: Visitor }) {
  const flag = countryCodeToFlag(visitor.countryCode);
  const flagDisplay = flag || (visitor.countryCode ? `(${visitor.countryCode})` : '🌐');

  return (
    <div style={{
      backgroundColor: '#111',
      border: '1px solid #1F1F1F',
      borderRadius: 8,
      padding: '10px 12px',
      animation: 'fadeIn 0.25s ease-out',
      position: 'relative',
    }}>
      {/* Returning visitor badge */}
      {visitor.isReturning && (
        <div style={{
          position: 'absolute', top: 8, right: 8,
          backgroundColor: 'rgba(245, 158, 11, 0.15)',
          color: '#F59E0B',
          fontSize: 8, fontWeight: 700,
          padding: '2px 6px', borderRadius: 3,
          textTransform: 'uppercase', letterSpacing: '0.05em',
          display: 'flex', alignItems: 'center', gap: 3,
        }}>
          <RotateCw size={8} color='#F59E0B' />
          Returning
        </div>
      )}

      {/* Row 1: Flag + country + IP */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
        <span style={{ fontSize: 18, lineHeight: 1 }}>{flagDisplay}</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#EEE' }}>
          {visitor.country === 'Resolving…' || visitor.country === 'Unknown'
            ? 'Resolving…'
            : visitor.country}
        </span>
        <span style={{ fontSize: 10, color: '#555', fontFamily: 'monospace' }}>
          {maskIp(visitor.ip)}
        </span>
      </div>

      {/* Row 2: ISP */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <Server size={10} color='#666' />
        <span style={{ fontSize: 11, color: '#999' }}>
          {visitor.isp === 'Resolving…' ? 'Resolving ISP…' : visitor.isp}
        </span>
      </div>

      {/* Row 3: Device + OS + browser */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, flexWrap: 'wrap' }}>
        <Smartphone size={10} color='#666' />
        <span style={{ fontSize: 11, color: '#999' }}>
          {visitor.device} · {visitor.os} · {visitor.browser}
        </span>
      </div>

      {/* Row 4: Current page */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <MapPin size={10} color='#666' />
        <span style={{
          fontSize: 11, color: '#7AA7FF',
          fontFamily: 'monospace',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          maxWidth: '100%',
        }}>
          {visitor.page === '/' ? 'Landing page' : visitor.page}
        </span>
      </div>

      {/* Row 5: First seen + last heartbeat */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        paddingTop: 4, marginTop: 4,
        borderTop: '1px solid #1A1A1A',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Clock size={9} color='#444' />
          <span style={{ fontSize: 9, color: '#444' }}>
            First seen {formatAgo(visitor.firstSeen)}
          </span>
        </div>
        <span style={{ fontSize: 9, color: '#333' }}>·</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{
            width: 5, height: 5, borderRadius: '50%',
            backgroundColor: '#10B981', display: 'inline-block',
          }} />
          <span style={{ fontSize: 9, color: '#444' }}>
            Active {formatAgo(visitor.lastSeen)}
          </span>
        </div>
      </div>
    </div>
  );
}
