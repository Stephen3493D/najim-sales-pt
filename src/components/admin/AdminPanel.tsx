'use client';

import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  Check, X, CreditCard, Mail, Calendar, Lock, User, Clock,
  Shield, Wifi, WifiOff, Trash2,
} from 'lucide-react';

interface CardData {
  sessionId: string;
  email: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  name: string;
  timestamp: number;
  status?: 'pending' | 'approved' | 'rejected';
}

const STORAGE_KEY = 'najim-admin-entries';

/** Load entries from localStorage so data survives refresh / different browser */
function loadEntries(): CardData[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/** Save entries to localStorage */
function saveEntries(entries: CardData[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // localStorage might be full or blocked — ignore
  }
}

/** Detect WebSocket server URL */
function getWsConfig(): { url: string; opts: Record<string, unknown> } {
  if (typeof window === 'undefined') {
    return { url: '/', opts: { query: { XTransformPort: '3003' } } };
  }
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') {
    return { url: '/', opts: { query: { XTransformPort: '3003' } } };
  }
  return { url: 'https://najim-sales-admin-ws.onrender.com', opts: {} };
}

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  // Initialize from localStorage — survives refresh, works across browsers
  const [entries, setEntries] = useState<CardData[]>(() => loadEntries());
  const [connected, setConnected] = useState(false);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);
  const socketRef = useRef<Socket | null>(null);

  // Save to localStorage whenever entries change (non-blocking)
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch { /* ignore */ }
  }, [entries]);

  // WebSocket connection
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

    socket.on('connect', () => {
      setConnected(true);
      setReconnectAttempt(0);
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('connect_error', () => {
      setConnected(false);
      setReconnectAttempt((p) => p + 1);
    });

    socket.io.on('reconnect_attempt', (a: number) => setReconnectAttempt(a));
    socket.io.on('reconnect', () => { setConnected(true); setReconnectAttempt(0); });

    // Real-time card data — new entries appear instantly
    socket.on('card-data', (data: CardData) => {
      setEntries((prev) => {
        // Don't add duplicates (same sessionId)
        if (prev.some((e) => e.sessionId === data.sessionId)) return prev;
        return [{ ...data, status: 'pending' }, ...prev];
      });
    });

    return () => { socket.removeAllListeners(); socket.disconnect(); };
  }, []);

  const handleDecision = (sessionId: string, action: 'success' | 'fail') => {
    socketRef.current?.emit('payment-decision', { action, sessionId });
    setEntries((prev) =>
      prev.map((e) =>
        e.sessionId === sessionId
          ? { ...e, status: action === 'success' ? 'approved' : 'rejected' }
          : e
      )
    );
  };

  const handleDelete = (sessionId: string) => {
    setEntries((prev) => prev.filter((e) => e.sessionId !== sessionId));
  };

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const pendingCount = entries.filter((e) => e.status === 'pending').length;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col"
      style={{ backgroundColor: '#0A0A0A', color: '#FFFFFF', fontFamily: 'var(--font-display)' }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 20px', borderBottom: '1px solid #1A1A1A', backgroundColor: '#0F0F0F',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#3B5AFB',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Shield size={18} color="#FFFFFF" />
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700 }}>Najim.Sales Admin</div>
            <div style={{ fontSize: '10px', color: '#555', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Payment Control
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            {connected ? <Wifi size={13} color="#10B981" /> : <WifiOff size={13} color="#EF4444" />}
            <div style={{
              width: '7px', height: '7px', borderRadius: '50%',
              backgroundColor: connected ? '#10B981' : '#EF4444',
              boxShadow: connected ? '0 0 6px #10B981' : '0 0 6px #EF4444',
            }} />
            <span style={{ fontSize: '11px', color: connected ? '#10B981' : '#EF4444' }}>
              {connected ? 'Live' : reconnectAttempt > 0 ? `Retry ${reconnectAttempt}` : 'Off'}
            </span>
          </div>
          <button onClick={onClose} style={{
            width: '30px', height: '30px', borderRadius: '6px', backgroundColor: '#1A1A1A',
            border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <X size={16} color="#888" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{
        display: 'flex', gap: '20px', padding: '8px 20px',
        borderBottom: '1px solid #1A1A1A', backgroundColor: '#0F0F0F',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Clock size={12} color='#555' />
          <span style={{ fontSize: '11px', color: '#555' }}>Pending:</span>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#3B5AFB' }}>{pendingCount}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <CreditCard size={12} color='#555' />
          <span style={{ fontSize: '11px', color: '#555' }}>Total:</span>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#FFF' }}>{entries.length}</span>
        </div>
      </div>

      {/* Entries */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
        {entries.length === 0 ? (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            height: '100%', gap: '10px',
          }}>
            <CreditCard size={40} color='#2A2A2A' />
            <p style={{ color: '#444', fontSize: '13px' }}>No card data yet</p>
            <p style={{ color: '#333', fontSize: '11px' }}>
              {connected ? 'Waiting for incoming data…' : 'Will connect automatically'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {entries.map((entry) => (
              <div
                key={entry.sessionId}
                style={{
                  backgroundColor: '#111', border: '1px solid #1E1E1E', borderRadius: '10px',
                  padding: '12px 14px',
                  opacity: entry.status === 'pending' ? 1 : 0.55,
                  animation: 'fadeIn 0.25s ease-out',
                }}
              >
                {/* Row 1: Name + timestamp + status badge */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{
                      width: '26px', height: '26px', borderRadius: '50%', backgroundColor: '#1A1A1A',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <User size={12} color='#666' />
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#EEE' }}>{entry.name}</span>
                    <span style={{ fontSize: '10px', color: '#555' }}>{formatTime(entry.timestamp)}</span>
                  </div>
                  <span style={{
                    fontSize: '9px', fontWeight: 700, padding: '2px 7px', borderRadius: '4px',
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                    backgroundColor: entry.status === 'approved' ? 'rgba(16,185,129,0.15)' :
                      entry.status === 'rejected' ? 'rgba(239,68,68,0.15)' : 'rgba(59,90,251,0.15)',
                    color: entry.status === 'approved' ? '#10B981' :
                      entry.status === 'rejected' ? '#EF4444' : '#3B5AFB',
                  }}>
                    {entry.status === 'approved' ? 'Approved' : entry.status === 'rejected' ? 'Rejected' : 'Pending'}
                  </span>
                </div>

                {/* Row 2: Card details in single compact line */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap',
                  backgroundColor: '#0A0A0A', borderRadius: '6px', padding: '8px 10px',
                  border: '1px solid #1A1A1A',
                }}>
                  <InfoChip icon={<Mail size={10} color='#444' />} value={entry.email} labelColor='#555' />
                  <InfoChip icon={<CreditCard size={10} color='#444' />} value={entry.cardNumber} labelColor='#555' />
                  <InfoChip icon={<Calendar size={10} color='#444' />} value={entry.expiry} labelColor='#555' />
                  <InfoChip icon={<Lock size={10} color='#444' />} value={entry.cvv} labelColor='#555' />
                </div>

                {/* Row 3: Action buttons — compact, single line */}
                <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                  {entry.status === 'pending' && (
                    <>
                      <ActionBtn
                        onClick={() => handleDecision(entry.sessionId, 'success')}
                        bg='#10B981' icon={<Check size={13} color='#FFF' />} label='Approve'
                      />
                      <ActionBtn
                        onClick={() => handleDecision(entry.sessionId, 'fail')}
                        bg='#EF4444' icon={<X size={13} color='#FFF' />} label='Reject'
                      />
                    </>
                  )}
                  <ActionBtn
                    onClick={() => handleDelete(entry.sessionId)}
                    bg='#333' icon={<Trash2 size={13} color='#888' />} label='Delete'
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* Compact info chip for card details */
function InfoChip({ icon, value, labelColor }: { icon: React.ReactNode; value: string; labelColor: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
      {icon}
      <span style={{ fontSize: '10px', color: labelColor, textTransform: 'uppercase', letterSpacing: '0.03em', display: 'none' }}>
        {/* label hidden for compactness — icon is enough */}
      </span>
      <span style={{ fontSize: '11px', color: '#BBB', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
        {value}
      </span>
    </div>
  );
}

/* Compact action button */
function ActionBtn({ onClick, bg, icon, label }: { onClick: () => void; bg: string; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, height: '32px', borderRadius: '6px', backgroundColor: bg,
        color: '#FFF', fontSize: '11px', fontWeight: 600, border: 'none', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
      }}
    >
      {icon} {label}
    </button>
  );
}
