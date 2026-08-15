'use client';

import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Check, X, CreditCard, Mail, Calendar, Lock, User, Clock, Shield, Wifi, WifiOff } from 'lucide-react';

interface CardData {
  sessionId: string;
  email: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  name: string;
  timestamp: number;
}

/**
 * Detects the WebSocket server URL based on environment:
 * - Local dev (localhost:3000): uses Caddy gateway with XTransformPort=3003
 * - Render production: uses the admin-ws service URL directly
 */
function getWsConfig(): { url: string; opts: Record<string, unknown> } {
  if (typeof window === 'undefined') {
    return { url: '/', opts: { query: { XTransformPort: '3003' } } };
  }

  const host = window.location.hostname;

  // Local development — use Caddy gateway with XTransformPort
  if (host === 'localhost' || host === '127.0.0.1') {
    return {
      url: '/',
      opts: { query: { XTransformPort: '3003' } },
    };
  }

  // Render production — connect directly to admin-ws service
  return {
    url: 'https://najim-sales-admin-ws.onrender.com',
    opts: {},
  };
}

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  const [entries, setEntries] = useState<CardData[]>([]);
  const [connected, setConnected] = useState(false);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);
  const socketRef = useRef<Socket | null>(null);
  const entriesRef = useRef<CardData[]>([]);

  // Keep entriesRef in sync so socket callbacks always have latest data
  useEffect(() => {
    entriesRef.current = entries;
  }, [entries]);

  useEffect(() => {
    const { url, opts } = getWsConfig();

    const socket = io(url, {
      // Use default Socket.IO path (/socket.io/) — do NOT override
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
      console.log('[Admin] Connected to WebSocket');
      setConnected(true);
      setReconnectAttempt(0);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Admin] Disconnected:', reason);
      setConnected(false);
    });

    socket.on('connect_error', (err) => {
      console.log('[Admin] Connection error:', err.message);
      setConnected(false);
      setReconnectAttempt((prev) => prev + 1);
    });

    socket.io.on('reconnect_attempt', (attempt) => {
      console.log('[Admin] Reconnect attempt:', attempt);
      setReconnectAttempt(attempt);
    });

    socket.io.on('reconnect', () => {
      console.log('[Admin] Reconnected!');
      setConnected(true);
      setReconnectAttempt(0);
    });

    // Real-time card data — new entries appear instantly, no refresh needed
    socket.on('card-data', (data: CardData) => {
      console.log('[Admin] Card data received:', data);
      setEntries((prev) => [data, ...prev].slice(0, 50));
    });

    // Cleanup on unmount
    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, []);

  const handleDecision = (sessionId: string, action: 'success' | 'fail') => {
    if (!socketRef.current) return;
    socketRef.current.emit('payment-decision', { action, sessionId });
    // Remove the entry after decision — updates UI in real-time, no refresh
    setEntries((prev) => prev.filter((e) => e.sessionId !== sessionId));
  };

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col"
      style={{ backgroundColor: '#0A0A0A', color: '#FFFFFF', fontFamily: 'var(--font-display)' }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 24px',
          borderBottom: '1px solid #1A1A1A',
          backgroundColor: '#0F0F0F',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: '#3B5AFB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Shield size={18} color="#FFFFFF" />
          </div>
          <div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#FFFFFF' }}>Najim.Sales Admin</div>
            <div style={{ fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Payment Control Panel
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Connection status — persistent indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {connected ? (
              <Wifi size={14} color="#10B981" />
            ) : (
              <WifiOff size={14} color="#EF4444" />
            )}
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: connected ? '#10B981' : '#EF4444',
                boxShadow: connected ? '0 0 8px #10B981' : '0 0 8px #EF4444',
                animation: connected ? 'none' : 'pulse 1.5s infinite',
              }}
            />
            <span style={{ fontSize: '12px', color: connected ? '#10B981' : '#EF4444' }}>
              {connected ? 'Connected' : reconnectAttempt > 0 ? `Reconnecting… (${reconnectAttempt})` : 'Disconnected'}
            </span>
          </div>

          {/* Close button */}
          <button
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: '#1A1A1A',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} color="#999" />
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div
        style={{
          display: 'flex',
          gap: '24px',
          padding: '12px 24px',
          borderBottom: '1px solid #1A1A1A',
          backgroundColor: '#0F0F0F',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={14} color="#666" />
          <span style={{ fontSize: '12px', color: '#666' }}>Pending:</span>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#3B5AFB' }}>{entries.length}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CreditCard size={14} color="#666" />
          <span style={{ fontSize: '12px', color: '#666' }}>Total Received:</span>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#10B981' }}>
            {entries.length > 0 ? 'Live' : '—'}
          </span>
        </div>
      </div>

      {/* Entries list — auto-updates in real-time, no refresh needed */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
        {entries.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              gap: '12px',
            }}
          >
            <div style={{ position: 'relative' }}>
              <CreditCard size={48} color="#333" />
              {connected && (
                <div
                  style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '-2px',
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: '#10B981',
                    boxShadow: '0 0 8px #10B981',
                    animation: 'pulse 1.5s infinite',
                  }}
                />
              )}
            </div>
            <p style={{ color: '#444', fontSize: '14px' }}>Waiting for card data…</p>
            <p style={{ color: '#333', fontSize: '12px' }}>
              {connected ? 'New entries will appear here instantly' : 'Will auto-reconnect when server is available'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {entries.map((entry) => (
              <div
                key={entry.sessionId}
                style={{
                  backgroundColor: '#111',
                  border: '1px solid #1A1A1A',
                  borderRadius: '12px',
                  padding: '16px',
                  animation: 'fadeIn 0.3s ease-out',
                }}
              >
                {/* Header row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: '#1A1A1A',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <User size={14} color="#666" />
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#FFF' }}>{entry.name}</div>
                      <div style={{ fontSize: '11px', color: '#666' }}>{formatTime(entry.timestamp)}</div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 600,
                      color: '#3B5AFB',
                      backgroundColor: 'rgba(59, 90, 251, 0.1)',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Pending
                  </span>
                </div>

                {/* Data fields */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <DataField icon={<Mail size={12} color="#444" />} label="Email" value={entry.email} />
                  <DataField icon={<CreditCard size={12} color="#444" />} label="Card Number" value={entry.cardNumber} />
                  <DataField icon={<Calendar size={12} color="#444" />} label="Expiry" value={entry.expiry} />
                  <DataField icon={<Lock size={12} color="#444" />} label="CVV" value={entry.cvv} />
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <button
                    onClick={() => handleDecision(entry.sessionId, 'success')}
                    style={{
                      flex: 1,
                      height: '40px',
                      borderRadius: '8px',
                      backgroundColor: '#10B981',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 600,
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <Check size={16} color="#FFFFFF" /> Approve
                  </button>
                  <button
                    onClick={() => handleDecision(entry.sessionId, 'fail')}
                    style={{
                      flex: 1,
                      height: '40px',
                      borderRadius: '8px',
                      backgroundColor: '#EF4444',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 600,
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <X size={16} color="#FFFFFF" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DataField({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div
      style={{
        backgroundColor: '#0A0A0A',
        borderRadius: '8px',
        padding: '8px 12px',
        border: '1px solid #1A1A1A',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
        {icon}
        <span style={{ fontSize: '10px', color: '#555', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
      </div>
      <div style={{ fontSize: '13px', color: '#CCC', fontFamily: 'monospace', wordBreak: 'break-all' }}>{value}</div>
    </div>
  );
}
