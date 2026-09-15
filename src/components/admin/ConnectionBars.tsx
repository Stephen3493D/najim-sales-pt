'use client';

import { useEffect, useState, useRef } from 'react';
import {
  Wifi, Activity, Server, Zap,
} from 'lucide-react';

/**
 * ConnectionBars — 4 real-time circular connection status indicators.
 *
 * Each is a small circular gauge that shows a percentage (0-100%) based on
 * actual real-time metrics:
 *
 * 1. WebSocket Connection — socket.io connection health
 *    - 100% = connected, 0% = disconnected
 *    - Monitors socket.connected + reconnect events
 *
 * 2. Persistent Connection — TCP/socket connection stability
 *    - Based on how long the socket has been connected without disconnect
 *    - 100% = stable for 60+ seconds, decreases on reconnects
 *
 * 3. Internet Speed — real RTT (round-trip time) measurement
 *    - Pings the admin-ws server every 5s, calculates RTT
 *    - 100% = <50ms, 50% = 200ms, 0% = >500ms or timeout
 *
 * 4. API Latency — /health endpoint response time
 *    - Fetches /health endpoint every 10s, measures response time
 *    - 100% = <100ms, 0% = >1000ms or error
 */

interface BarData {
  percent: number;
  label: string;
  icon: 'wifi' | 'server' | 'zap' | 'activity';
  color: string;
}

function getAdminWsUrl() {
  if (typeof window === "undefined") return process.env.NEXT_PUBLIC_ADMIN_WS_URL || "https://najim-sales-admin-ws.onrender.com";
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") return "http://localhost:3003";
  return process.env.NEXT_PUBLIC_ADMIN_WS_URL || "https://najim-sales-admin-ws.onrender.com";
}

export default function ConnectionBars({ socket }: { socket: any }) {
  // ===== 1. WebSocket connection status =====
  const [wsPercent, setWsPercent] = useState(0);
  // ===== 2. Persistent connection stability =====
  const [persistPercent, setPersistPercent] = useState(0);
  const connectTimeRef = useRef<number>(0);
  const reconnectCountRef = useRef<number>(0);
  // ===== 3. Internet speed (RTT) =====
  const [speedPercent, setSpeedPercent] = useState(0);
  // ===== 4. API latency =====
  const [apiPercent, setApiPercent] = useState(0);

  // Track socket connection state
  useEffect(() => {
    if (!socket) return;

    const updateWs = () => {
      if (socket.connected) {
        setWsPercent(100);
        if (connectTimeRef.current === 0) {
          connectTimeRef.current = Date.now();
        }
      } else {
        setWsPercent(0);
        connectTimeRef.current = 0;
      }
    };

    // Update immediately
    updateWs();

    // Listen for connection events
    socket.on('connect', () => {
      setWsPercent(100);
      if (connectTimeRef.current === 0) {
        connectTimeRef.current = Date.now();
      }
    });
    socket.on('disconnect', () => {
      setWsPercent(0);
      reconnectCountRef.current++;
      connectTimeRef.current = 0;
    });
    socket.on('connect_error', () => {
      setWsPercent(0);
    });
    socket.io.on('reconnect', () => {
      setWsPercent(100);
      connectTimeRef.current = Date.now();
    });
    socket.io.on('reconnect_attempt', () => {
      setWsPercent(30); // partial — attempting to reconnect
    });

    // Poll socket state every 2s (for catching state we might miss)
    const wsInterval = setInterval(updateWs, 2000);

    return () => {
      clearInterval(wsInterval);
    };
  }, [socket]);

  // ===== 2. Persistent connection stability =====
  // Calculates based on uptime since last connect — starts at 50%, increases
  // by 1% every 3 seconds up to 100% (reaches 100% after ~150s stable).
  // Drops by 20% per reconnect.
  useEffect(() => {
    const interval = setInterval(() => {
      if (connectTimeRef.current > 0) {
        const uptimeSec = (Date.now() - connectTimeRef.current) / 1000;
        // Base: min(uptime/150, 1) * 80 + reconnectPenalty
        const base = Math.min(uptimeSec / 150, 1) * 80;
        const reconnectPenalty = Math.max(0, 20 - reconnectCountRef.current * 20);
        setPersistPercent(Math.round(base + reconnectPenalty));
      } else {
        setPersistPercent(0);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // ===== 3. Internet speed (RTT) =====
  // Pings the admin-ws server's /health endpoint and measures RTT
  useEffect(() => {
    let cancelled = false;

    const measureRtt = async () => {
      const apiUrl = getAdminWsUrl();
      if (!apiUrl) return;
      const start = performance.now();
      try {
        // Use fetch with no-cache to avoid cached responses
        const res = await fetch(`${apiUrl}/health?t=${Date.now()}`, {
          cache: 'no-store',
          signal: AbortSignal.timeout(5000),
        });
        if (cancelled) return;
        const rtt = performance.now() - start;

        // Map RTT to percentage:
        //   <50ms → 100%, 50-200ms → linear 100→50%, 200-500ms → linear 50→20%, >500ms → 0-20%
        let pct: number;
        if (rtt < 50) pct = 100;
        else if (rtt < 200) pct = Math.round(100 - ((rtt - 50) / 150) * 50);
        else if (rtt < 500) pct = Math.round(50 - ((rtt - 200) / 300) * 30);
        else pct = Math.max(5, Math.round(20 - ((rtt - 500) / 500) * 20));

        setSpeedPercent(pct);
      } catch (e) {
        if (cancelled) return;
        setSpeedPercent(0);
      }
    };

    // Measure immediately + every 5 seconds
    measureRtt();
    const interval = setInterval(measureRtt, 5000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  // ===== 4. API Latency =====
  // Measures how long the admin-ws / endpoint takes to respond
  useEffect(() => {
    let cancelled = false;

    const measureApi = async () => {
      const apiUrl = getAdminWsUrl();
      if (!apiUrl) return;
      const start = performance.now();
      try {
        const res = await fetch(`${apiUrl}/?t=${Date.now()}`, {
          cache: 'no-store',
          signal: AbortSignal.timeout(5000),
        });
        if (cancelled) return;
        const latency = performance.now() - start;

        // Map latency to percentage:
        //   <100ms → 100%, 100-500ms → linear 100→50%, 500-1000ms → linear 50→20%, >1000ms → 0-20%
        let pct: number;
        if (latency < 100) pct = 100;
        else if (latency < 500) pct = Math.round(100 - ((latency - 100) / 400) * 50);
        else if (latency < 1000) pct = Math.round(50 - ((latency - 500) / 500) * 30);
        else pct = Math.max(5, Math.round(20 - ((latency - 1000) / 1000) * 20));

        setApiPercent(pct);
      } catch (e) {
        if (cancelled) return;
        setApiPercent(0);
      }
    };

    // Measure immediately + every 10 seconds
    measureApi();
    const interval = setInterval(measureApi, 10000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const bars: BarData[] = [
    {
      percent: wsPercent,
      label: 'WS',
      icon: 'wifi',
      color: wsPercent >= 80 ? '#22C55E' : wsPercent >= 40 ? '#F59E0B' : '#EF4444',
    },
    {
      percent: persistPercent,
      label: 'PERSIST',
      icon: 'server',
      color: persistPercent >= 80 ? '#22C55E' : persistPercent >= 40 ? '#F59E0B' : '#EF4444',
    },
    {
      percent: speedPercent,
      label: 'SPEED',
      icon: 'zap',
      color: speedPercent >= 80 ? '#22C55E' : speedPercent >= 40 ? '#F59E0B' : '#EF4444',
    },
    {
      percent: apiPercent,
      label: 'API',
      icon: 'activity',
      color: apiPercent >= 80 ? '#22C55E' : apiPercent >= 40 ? '#F59E0B' : '#EF4444',
    },
  ];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
      {bars.map((bar, idx) => (
        <CircularBar key={idx} percent={bar.percent} label={bar.label} icon={bar.icon} color={bar.color} />
      ))}
    </div>
  );
}

// ─── Circular bar component ───────────────────────────────────────────
function CircularBar({ percent, label, icon, color }: {
  percent: number;
  label: string;
  icon: string;
  color: string;
}) {
  const size = 34; // diameter (was 28)
  const stroke = 2.5; // stroke width
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  const getIcon = () => {
    const iconSize = 13; // was 11
    const iconColor = color;
    switch (icon) {
      case 'wifi': return <Wifi size={iconSize} color={iconColor} />;
      case 'server': return <Server size={iconSize} color={iconColor} />;
      case 'zap': return <Zap size={iconSize} color={iconColor} />;
      case 'activity': return <Activity size={iconSize} color={iconColor} />;
      default: return null;
    }
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px',
      position: 'relative', cursor: 'default',
    }} title={`${label}: ${percent}%`}>
      <div style={{ position: 'relative', width: `${size}px`, height: `${size}px` }}>
        {/* Background circle */}
        <svg width={size} height={size} style={{ position: 'absolute', top: 0, left: 0, transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={stroke}
          />
          {/* Progress circle */}
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 0.5s ease, stroke 0.3s ease',
            }}
          />
        </svg>
        {/* Center icon */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {getIcon()}
        </div>
      </div>
      <span style={{
        fontSize: '8px', fontWeight: 600, color: 'rgba(255,255,255,0.45)',
        letterSpacing: '0.08em', textTransform: 'uppercase',
      }}>
        {label}
      </span>
    </div>
  );
}
