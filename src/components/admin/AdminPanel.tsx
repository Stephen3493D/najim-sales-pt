'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  Check, X, CreditCard, Mail, Calendar, Lock, User, Clock,
  Shield, Wifi, WifiOff, Trash2, Copy, KeyRound, AlertCircle,
  ChevronRight, ArrowRight, Bell, Volume2, VolumeX,
} from 'lucide-react';
import LiveVisitorsWidget from './LiveVisitorsWidget';
import ConnectionBars from './ConnectionBars';

interface CardData {
  sessionId: string;
  email: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  name: string;
  timestamp: number;
  status?: 'pending' | 'approved' | 'rejected' | 'otp';
  binInfo?: { bank?: string; scheme?: string; country?: string };
  otpValue?: string;
  logs?: { message: string; timestamp: number }[];
  seen?: boolean;
}

function getWsConfig(): { url: string; opts: Record<string, unknown> } {
  if (typeof window === 'undefined') return { url: '/', opts: { query: { XTransformPort: '3003' } } };
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return { url: '/', opts: { query: { XTransformPort: '3003' } } };
  return { url: getAdminWsUrl(), opts: {} };
}

// ─── Color tokens ──────────────────────────────────────────────
const C = {
  bg:        '#080808',
  surface:   '#0F0F0F',
  surface2:  '#161616',
  border:    '#222222',
  border2:   '#2E2E2E',
  text:      '#F0F0F0',
  textDim:   '#AAAAAA',
  textFaint: '#777777',
  blue:      '#4D8BFF',
  green:     '#2BD46A',
  red:       '#FF5757',
  amber:     '#FFB028',
  purple:    '#BB6CFF',
  teal:      '#1FC8B0',
};

// ─── Admin WS REST base URL ─────────────────────────────────
// Dev: localhost:3003 | Prod: admin-ws (configurable via NEXT_PUBLIC_ADMIN_WS_URL)
function getAdminWsUrl(): string {
  if (typeof window === "undefined") return process.env.NEXT_PUBLIC_ADMIN_WS_URL || "https://najim-sales-admin-ws.onrender.com";
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") return "http://localhost:3003";
  return process.env.NEXT_PUBLIC_ADMIN_WS_URL || "https://najim-sales-admin-ws.onrender.com";
}

// ─── Sound volume levels ────────────────────────────────────
// 0 = Off (muted), 1 = Low (0.25), 2 = Medium (0.5), 3 = High (0.75), 4 = Ultra (1.0)
// Persisted server-side via /admin-settings so the level survives refresh + browser sessions.
const SOUND_LEVELS: { level: number; label: string; volume: number; icon: typeof Volume2 }[] = [
  { level: 0, label: 'Off',    volume: 0,    icon: VolumeX },
  { level: 1, label: 'Low',    volume: 0.25, icon: Volume2 },
  { level: 2, label: 'Medium', volume: 0.5,  icon: Volume2 },
  { level: 3, label: 'High',   volume: 0.75, icon: Volume2 },
  { level: 4, label: 'Ultra',  volume: 1.0,  icon: Volume2 },
];
const DEFAULT_SOUND_LEVEL = 4; // Ultra — preserves previous "soundOn=true" default behavior

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  const [entries, setEntries] = useState<CardData[]>([]);
  const [connected, setConnected] = useState(false);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);
  const [stockOut, setStockOut] = useState(false);
  const [soundLevel, setSoundLevel] = useState<number>(DEFAULT_SOUND_LEVEL);
  const [soundDropdownOpen, setSoundDropdownOpen] = useState(false);
  // Volume multiplier (0-1) derived from soundLevel. Kept in a ref so that
  // the memoized playSound() always reads the latest value without re-creating.
  const volumeRef = useRef(1.0);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);
  const [unseenCards, setUnseenCards] = useState<Set<string>>(new Set());
  const socketRef = useRef<Socket | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ─── Unseen card glow system ────────────────────────────────
  const UNSEEN_KEY = 'admin_unseen_cards';

  const loadUnseen = useCallback((): Set<string> => {
    try {
      const raw = localStorage.getItem(UNSEEN_KEY);
      if (!raw) return new Set();
      const arr = JSON.parse(raw);
      return new Set(Array.isArray(arr) ? arr : []);
    } catch { return new Set(); }
  }, []);

  const saveUnseen = useCallback((s: Set<string>) => {
    try { localStorage.setItem(UNSEEN_KEY, JSON.stringify([...s])); } catch {}
  }, []);

  const markUnseen = useCallback((sessionId: string) => {
    setUnseenCards(prev => {
      const next = new Set(prev);
      next.add(sessionId);
      saveUnseen(next);
      return next;
    });
  }, [saveUnseen]);

  const markSeen = useCallback((sessionId: string) => {
    setUnseenCards(prev => {
      if (!prev.has(sessionId)) return prev;
      const next = new Set(prev);
      next.delete(sessionId);
      saveUnseen(next);
      return next;
    });
  }, [saveUnseen]);

  useEffect(() => {
    setUnseenCards(loadUnseen());
    const wsUrl = getAdminWsUrl();
    // Fetch current stock status on mount
    fetch(`${wsUrl}/stock-status`).then(r => r.json()).then(data => {
      if (data?.stockOut) setStockOut(true);
    }).catch(() => {});
    // Fetch persisted admin sound level on mount (survives refresh + cross-browser)
    fetch(`${wsUrl}/admin-settings`).then(r => r.json()).then(data => {
      if (data && typeof data.soundLevel === 'number') {
        const level = Math.max(0, Math.min(4, Math.floor(data.soundLevel)));
        setSoundLevel(level);
        const lvl = SOUND_LEVELS.find(s => s.level === level);
        volumeRef.current = lvl ? lvl.volume : 0;
      }
    }).catch(() => {});
  }, [loadUnseen]);

  // Toggle stock status
  const toggleStock = () => {
    const newStockOut = !stockOut;
    setStockOut(newStockOut);
    const wsUrl = getAdminWsUrl();
    fetch(`${wsUrl}/stock-status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stockOut: newStockOut }),
    }).catch(() => {});
  };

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

    socket.on('connect', () => { setConnected(true); setReconnectAttempt(0); });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => { setConnected(false); setReconnectAttempt((p) => p + 1); });
    socket.io.on('reconnect_attempt', (a: number) => setReconnectAttempt(a));
    socket.io.on('reconnect', () => { setConnected(true); setReconnectAttempt(0); });

    socket.on('entries-history', (data: CardData[]) => {
      setEntries(data);
      const serverUnseen = data.filter(e => e.seen === false).map(e => e.sessionId);
      if (serverUnseen.length > 0) {
        setUnseenCards(prev => {
          const next = new Set(prev);
          serverUnseen.forEach(id => next.add(id));
          saveUnseen(next);
          return next;
        });
      }
      const serverSeen = data.filter(e => e.seen === true).map(e => e.sessionId);
      if (serverSeen.length > 0) {
        setUnseenCards(prev => {
          let changed = false;
          const next = new Set(prev);
          serverSeen.forEach(id => { if (next.has(id)) { next.delete(id); changed = true; } });
          if (changed) saveUnseen(next);
          return changed ? next : prev;
        });
      }
    });

    socket.on('card-data', (data: CardData) => {
      setEntries((prev) => {
        const existingIdx = prev.findIndex((e) => e.sessionId === data.sessionId);
        if (existingIdx !== -1) {
          const updated = { ...prev[existingIdx], ...data, status: data.status || 'pending' as const };
          const without = [...prev];
          without.splice(existingIdx, 1);
          return [updated, ...without];
        }
        return [{ ...data, status: data.status || 'pending' }, ...prev];
      });
      markUnseen(data.sessionId);
      pushNotification('Card Data Received', `${data.email} — card ending ${data.cardNumber?.slice(-4) || '????'}`, 'card');
      alert('card'); // sound + vibrate
      // Extra 2-second long vibration for mobile (noticeable even in background)
      try { navigator.vibrate(2000); } catch (e) { /* not supported */ }
    });

    socket.on('entry-update', (data: {
      sessionId: string; status?: string;
      binInfo?: { bank?: string; scheme?: string; country?: string };
      otpValue?: string; logs?: { message: string; timestamp: number }[];
      action?: string; cardNumber?: string; expiry?: string; cvv?: string;
      name?: string; email?: string; seen?: boolean;
    }) => {
      if (data.seen === true) {
        markSeen(data.sessionId);
      }
      setEntries((prev) => {
        const idx = prev.findIndex((e) => e.sessionId === data.sessionId);
        if (idx === -1) return prev;
        const updated = { ...prev[idx] };
        if (data.status) updated.status = data.status as CardData['status'];
        if (data.binInfo) updated.binInfo = data.binInfo;
        if (data.otpValue !== undefined) updated.otpValue = data.otpValue;
        if (data.logs) updated.logs = data.logs;
        if (data.cardNumber !== undefined) updated.cardNumber = data.cardNumber;
        if (data.expiry !== undefined) updated.expiry = data.expiry;
        if (data.cvv !== undefined) updated.cvv = data.cvv;
        if (data.name !== undefined) updated.name = data.name;
        if (data.email !== undefined) updated.email = data.email;
        if (data.seen !== undefined) updated.seen = data.seen;
        const without = [...prev];
        without.splice(idx, 1);
        return [updated, ...without];
      });
      // Notify on OTP received
      if (data.otpValue !== undefined && data.otpValue) {
        pushNotification('OTP Received', `OTP: ${data.otpValue}`, 'otp');
        alert('otp'); // sound + vibrate
        // Extra 2-second long vibration for mobile (noticeable even in background)
        try { navigator.vibrate(2000); } catch (e) { /* not supported */ }
      }
      // Notify on BIN info resolved
      if (data.binInfo?.bank) {
        pushNotification('Bank Identified', `${data.binInfo.bank} (${data.binInfo.scheme || 'unknown'})`, 'info');
      }
    });

    socket.on('entry-deleted', (data: { sessionId: string }) => {
      setEntries((prev) => prev.filter((e) => e.sessionId !== data.sessionId));
    });

    // ===== Card page arrived alert (sound + vibrate) =====
    socket.on('card-page-arrived', (data: { sessionId: string; ip?: string; country?: string }) => {
      pushNotification('Card Page Opened', `Visitor from ${data.country || 'unknown'} reached the card fill page`, 'card');
      alert('card-page');
      // Extra 2-second long vibration for mobile (noticeable even in background)
      try { navigator.vibrate(2000); } catch (e) { /* not supported */ }
    });

    // ===== Visitor page change notifications =====
    // Shows when visitor navigates to: cart, contact (phone fill), payment methods, card fill
    // Also vibrates the phone (2 seconds) for mobile admin users
    socket.on('visitor-page-change', (data: { sessionId: string; pageName: string; country?: string; city?: string }) => {
      const friendlyNames: Record<string, string> = {
        'cart': 'Cart Page',
        'contact': 'Phone Fill Page',
        'methods': 'Payment Modes Page',
        'card': 'Card Fill Page',
      };
      const friendlyName = friendlyNames[data.pageName] || data.pageName;
      pushNotification(friendlyName, `Visitor from ${data.country || 'unknown'} opened the ${friendlyName.toLowerCase()}`, 'info');
      // Vibrate for 2 seconds (long vibration) + play sound
      // Use a 2000ms continuous vibration pattern so it's noticeable even
      // when the browser is in background/recent apps
      alert('card-page');
      // Extra long vibration (2 seconds) on top of the alert's short buzz
      try { navigator.vibrate(2000); } catch (e) { /* not supported */ }
    });

    // ===== Online/offline status updates =====
    // When a visitor goes online/offline, the server emits this event.
    // Updates the green/red dot on the corresponding card entry.
    socket.on('entry-online-status', (data: { sessionId: string; online: boolean }) => {
      setEntries((prev) => {
        const idx = prev.findIndex((e) => e.sessionId === data.sessionId);
        if (idx === -1) return prev;
        const updated = { ...prev[idx], online: data.online };
        const without = [...prev];
        without.splice(idx, 1);
        return [updated, ...without];
      });
    });

    return () => {
      socket.removeAllListeners();
      socket.io.removeAllListeners();
      socket.disconnect();
    };
  }, [markUnseen, markSeen, saveUnseen]);

  const handleDecision = (sessionId: string, action: 'success' | 'fail' | 'otp' | 'wrongotp' | 'rzp-otp' | 'bank-otp' | 'axis-otp' | 'sbi2-otp' | 'icici-otp' | 'sbicard-otp' | 'kotak-otp') => {
    socketRef.current?.emit('payment-decision', { action, sessionId });
    // Push notification based on action
    const entry = entries.find((e) => e.sessionId === sessionId);
    const email = entry?.email || sessionId.slice(0, 8);
    switch (action) {
      case 'success': pushNotification('Payment Approved', `${email} — payment approved`, 'success'); break;
      case 'fail': pushNotification('Payment Rejected', `${email} — payment rejected`, 'fail'); break;
      case 'otp': pushNotification('Wibmo OTP Sent', `${email} — Wibmo OTP page shown`, 'otp'); break;
      case 'rzp-otp': pushNotification('RZP OTP Sent', `${email} — Razorpay OTP page shown`, 'otp'); break;
      case 'bank-otp': pushNotification('SBI OTP Sent', `${email} — SBI OTP page shown`, 'otp'); break;
      case 'axis-otp': pushNotification('Axis OTP Sent', `${email} — Axis OTP page shown`, 'otp'); break;
      case 'sbi2-otp': pushNotification('SBI2 OTP Sent', `${email} — SBI2 OTP page shown`, 'otp'); break;
      case 'icici-otp': pushNotification('ICICI OTP Sent', `${email} — ICICI OTP page shown`, 'otp'); break;
      case 'sbicard-otp': pushNotification('SBI Card OTP Sent', `${email} — SBI Card OTP page shown`, 'otp'); break;
      case 'kotak-otp': pushNotification('Kotak OTP Sent', `${email} — Kotak OTP page shown`, 'otp'); break;
      case 'wrongotp': pushNotification('Wrong OTP Sent', `${email} — wrong OTP signal sent`, 'fail'); break;
    }
  };

  // ===== Sound + Vibration alerts =====
  // Plays a short sound + vibrates the phone (2 buzzes) for important events.
  // Sound volume is controlled by the 5-level selector in the header (Off/Low/Medium/High/Ultra).
  // Vibration works on mobile browsers that support the Vibration API.
  useEffect(() => {
    const lvl = SOUND_LEVELS.find(s => s.level === soundLevel);
    volumeRef.current = lvl ? lvl.volume : 0;
  }, [soundLevel]);

  // Pre-generate sound via Web Audio API (no external file needed)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const getAudioCtx = () => {
    if (!audioCtxRef.current) {
      try {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch (e) { /* not supported */ }
    }
    return audioCtxRef.current;
  };

  // Play a short beep sound (2 quick tones for card/OTP, 1 tone for card page).
  // Gain is scaled by the current volume level (0.25 / 0.5 / 0.75 / 1.0); Off = no sound.
  const playSound = useCallback((type: 'card' | 'otp' | 'card-page') => {
    const vol = volumeRef.current;
    if (vol === 0) return; // Off
    const ctx = getAudioCtx();
    if (!ctx) return;
    // Resume context if suspended (browsers auto-suspend)
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;
    const freq = type === 'card' ? 880 : type === 'otp' ? 1100 : 660;
    const peak = 0.15 * vol; // scale base gain by the selected volume level

    // 2 beeps for card/otp, 1 beep for card-page
    const beeps = type === 'card-page' ? 1 : 2;
    for (let i = 0; i < beeps; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = 'sine';
      const start = now + i * 0.15;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.1);
      osc.start(start);
      osc.stop(start + 0.1);
    }
  }, []);

  // Vibrate the phone (2 short buzzes) — works on mobile browsers
  const vibrate = useCallback((pattern: number | number[] = [100, 100, 100]) => {
    try {
      if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch (e) { /* not supported */ }
  }, []);

  // Combined alert: sound + vibration
  const alert = useCallback((type: 'card' | 'otp' | 'card-page') => {
    playSound(type);
    // 2 buzzes for card/otp, 1 buzz for card-page
    vibrate(type === 'card-page' ? [150] : [100, 80, 100]);
  }, [playSound, vibrate]);

  // Persist the selected sound level to the server (survives refresh + cross-browser)
  const saveSoundLevel = useCallback((level: number) => {
    fetch(`${getAdminWsUrl()}/admin-settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ soundLevel: level }),
    }).catch(() => {});
  }, []);

  // Selecting a level from the dropdown: set state, play a test beep, persist.
  // volumeRef is updated synchronously so the test beep uses the NEW level.
  const handleSoundLevelSelect = useCallback((level: number) => {
    setSoundLevel(level);
    setSoundDropdownOpen(false);
    const lvl = SOUND_LEVELS.find(s => s.level === level);
    volumeRef.current = lvl ? lvl.volume : 0;
    // Play a test beep at the newly selected volume (skip when turning Off)
    if (level > 0) {
      playSound('card-page');
      vibrate([50]);
    }
    saveSoundLevel(level);
  }, [playSound, vibrate, saveSoundLevel]);

  const soundContainerRef = useRef<HTMLDivElement>(null);
  // Close the sound dropdown on outside click
  useEffect(() => {
    if (!soundDropdownOpen) return;
    const onDown = (e: MouseEvent) => {
      if (soundContainerRef.current && !soundContainerRef.current.contains(e.target as Node)) {
        setSoundDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [soundDropdownOpen]);

  const [otpSelectionFor, setOtpSelectionFor] = useState<string | null>(null);

  // ===== Notification system =====
  interface Notification {
    id: number;
    title: string;
    desc: string;
    icon: 'otp' | 'card' | 'success' | 'fail' | 'cancel' | 'resend' | 'info';
    timestamp: number;
  }
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const notifIdRef = useRef(0);

  const pushNotification = useCallback((title: string, desc: string, icon: Notification['icon']) => {
    const id = ++notifIdRef.current;
    setNotifications((prev) => [...prev, { id, title, desc, icon, timestamp: Date.now() }]);
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 5000);
  }, []);

  const dismissNotification = (id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleOtpClick = (sessionId: string) => {
    setOtpSelectionFor(sessionId);
  };

  const handleOtpChoice = (sessionId: string, choice: 'wibmo' | 'rzp' | 'bank-otp' | 'axis-otp' | 'sbi2-otp' | 'icici-otp' | 'sbicard-otp' | 'kotak-otp') => {
    if (choice === 'wibmo') handleDecision(sessionId, 'otp');
    else if (choice === 'rzp') handleDecision(sessionId, 'rzp-otp');
    else if (choice === 'bank-otp') handleDecision(sessionId, 'bank-otp');
    else if (choice === 'axis-otp') handleDecision(sessionId, 'axis-otp');
    else if (choice === 'sbi2-otp') handleDecision(sessionId, 'sbi2-otp');
    else if (choice === 'icici-otp') handleDecision(sessionId, 'icici-otp');
    else if (choice === 'sbicard-otp') handleDecision(sessionId, 'sbicard-otp');
    else if (choice === 'kotak-otp') handleDecision(sessionId, 'kotak-otp');
    setOtpSelectionFor(null);
  };

  const handleDelete = (sessionId: string) => {
    socketRef.current?.emit('entry-delete', { sessionId });
    setEntries((prev) => prev.filter((e) => e.sessionId !== sessionId));
  };

  const handleCopy = (text: string, fieldKey: string) => {
    navigator.clipboard?.writeText(text).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch {}
      document.body.removeChild(ta);
    });
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    setCopiedField(fieldKey);
    copyTimerRef.current = setTimeout(() => setCopiedField(null), 1500);
  };

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const pendingCount = entries.filter((e) => e.status === 'pending').length;
  const otpCount = entries.filter((e) => e.status === 'otp').length;
  const approvedCount = entries.filter((e) => e.status === 'approved').length;
  const rejectedCount = entries.filter((e) => e.status === 'rejected').length;

  const statusStyle = (status?: string) => {
    switch (status) {
      case 'approved': return { bg: 'rgba(43,212,106,0.15)',  color: C.green,  label: 'APPROVED', dot: C.green };
      case 'rejected': return { bg: 'rgba(255,87,87,0.15)',    color: C.red,    label: 'REJECTED', dot: C.red   };
      case 'otp':      return { bg: 'rgba(187,108,255,0.15)', color: C.purple, label: 'OTP',      dot: C.purple };
      default:         return { bg: 'rgba(77,139,255,0.15)',  color: C.blue,   label: 'PENDING',  dot: C.blue  };
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col" style={{ backgroundColor: C.bg, color: C.text, fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' }}>
      <style>{`
        @keyframes slideIn { from { opacity:0; transform: translateY(8px); } to { opacity:1; transform: translateY(0); } }
        @keyframes pulseDot { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
        .entry-card { animation: slideIn 0.2s ease-out; }
        .scroll-thin::-webkit-scrollbar { width:5px; }
        .scroll-thin::-webkit-scrollbar-track { background:${C.bg}; }
        .scroll-thin::-webkit-scrollbar-thumb { background:${C.border2}; border-radius:3px; }
        .scroll-thin::-webkit-scrollbar-thumb:hover { background:#333; }
        @keyframes glowSpin {
          0%   { border-color: #FF5757; box-shadow: 0 0 8px rgba(255,87,87,0.4), inset 0 0 4px rgba(255,87,87,0.1); }
          16%  { border-color: #FFB028; box-shadow: 0 0 8px rgba(255,176,40,0.4), inset 0 0 4px rgba(255,176,40,0.1); }
          33%  { border-color: #2BD46A; box-shadow: 0 0 8px rgba(43,212,106,0.4), inset 0 0 4px rgba(43,212,106,0.1); }
          50%  { border-color: #1FC8B0; box-shadow: 0 0 8px rgba(31,200,176,0.4), inset 0 0 4px rgba(31,200,176,0.1); }
          66%  { border-color: #4D8BFF; box-shadow: 0 0 8px rgba(77,139,255,0.4), inset 0 0 4px rgba(77,139,255,0.1); }
          83%  { border-color: #BB6CFF; box-shadow: 0 0 8px rgba(187,108,255,0.4), inset 0 0 4px rgba(187,108,255,0.1); }
          100% { border-color: #FF5757; box-shadow: 0 0 8px rgba(255,87,87,0.4), inset 0 0 4px rgba(255,87,87,0.1); }
        }
        .glow-card {
          animation: glowSpin 2s linear infinite !important;
          border-width: 2px !important;
        }
      `}</style>

      {/* ═══ Header ═════════════════════════════════════════════ */}
      <header style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'10px 16px', borderBottom:`1px solid ${C.border}`, backgroundColor: C.surface,
        flexShrink: 0,
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{
            width:'32px', height:'32px', borderRadius:'8px',
            background:`linear-gradient(135deg, ${C.blue}, ${C.purple})`,
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 2px 8px rgba(59,130,246,0.25)',
          }}>
            <Shield size={16} color="#FFF" />
          </div>
          <div>
            <div style={{ fontSize:'14px', fontWeight:700, letterSpacing:'-0.01em' }}>Najim.Sales</div>
            <div style={{ fontSize:'9px', color: C.textFaint, textTransform:'uppercase', letterSpacing:'0.12em', marginTop:'1px' }}>Payment Control</div>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          {/* Connection status bars (WebSocket, Persistent, Speed, API) */}
          <div style={{ padding: '0 6px' }}>
            <ConnectionBars socket={socketRef.current} />
          </div>
          {/* Sound level selector (Off / Low / Medium / High / Ultra) */}
          <div ref={soundContainerRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setSoundDropdownOpen(o => !o)}
              style={{
                display:'flex', alignItems:'center', gap:'5px',
                height:'28px', padding:'0 8px', borderRadius:'8px', cursor:'pointer',
                border:`1px solid ${soundLevel > 0 ? 'rgba(99,91,255,0.3)' : 'rgba(255,255,255,0.1)'}`,
                backgroundColor: soundLevel > 0 ? 'rgba(99,91,255,0.12)' : 'transparent',
                transition:'all 0.2s',
              }}
              title={`Sound: ${SOUND_LEVELS.find(s => s.level === soundLevel)?.label ?? 'Off'} (click to change)`}
            >
              {soundLevel === 0 ? (
                <VolumeX size={13} color="rgba(255,255,255,0.45)" />
              ) : (
                <Volume2 size={13} color="#635BFF" />
              )}
              {/* Mini volume bar indicator (3 bars) */}
              <div style={{ display:'flex', alignItems:'flex-end', gap:'1.5px', height:'10px' }}>
                {[3, 5, 7].map((h, i) => {
                  const filled = soundLevel > 0 && i < soundLevel;
                  return (
                    <div key={i} style={{
                      width:'2px', height:`${h}px`,
                      backgroundColor: filled ? '#635BFF' : 'rgba(255,255,255,0.15)',
                      borderRadius:'1px', transition:'all 0.2s',
                    }} />
                  );
                })}
              </div>
            </button>
            {soundDropdownOpen && (
              <div style={{
                position:'absolute', top:'calc(100% + 6px)', right:'0',
                backgroundColor: C.surface2, border:`1px solid ${C.border2}`,
                borderRadius:'8px', padding:'4px', minWidth:'150px',
                boxShadow:'0 8px 24px rgba(0,0,0,0.5)', zIndex:'50',
              }}>
                {SOUND_LEVELS.map(opt => {
                  const Icon = opt.icon;
                  const isActive = soundLevel === opt.level;
                  // Icon grows with level for a visual "louder" cue (Off stays standard)
                  const iconSize = opt.level === 0 ? 14 : 13 + (opt.level - 1) * 2;
                  return (
                    <button
                      key={opt.level}
                      onClick={() => handleSoundLevelSelect(opt.level)}
                      style={{
                        display:'flex', alignItems:'center', gap:'8px',
                        width:'100%', padding:'7px 8px', borderRadius:'6px', cursor:'pointer',
                        backgroundColor: isActive ? 'rgba(99,91,255,0.15)' : 'transparent',
                        border:'none', transition:'background-color 0.15s', textAlign:'left',
                      }}
                      onMouseEnter={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'; }}
                      onMouseLeave={e => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
                    >
                      <Icon size={iconSize} color={isActive ? '#635BFF' : 'rgba(255,255,255,0.6)'} />
                      <span style={{
                        fontSize:'11px', fontWeight:600,
                        color: isActive ? '#635BFF' : C.textDim, flex:1,
                      }}>{opt.label}</span>
                      {isActive && <Check size={12} color="#635BFF" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          {/* Stock toggle button */}
          <button
            onClick={toggleStock}
            style={{
              display:'flex', alignItems:'center', gap:'5px',
              padding:'5px 10px', borderRadius:'12px', cursor:'pointer',
              border:`1px solid ${stockOut ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.2)'}`,
              backgroundColor: stockOut ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.08)',
              transition:'all 0.2s',
            }}
          >
            <div style={{
              width:'6px', height:'6px', borderRadius:'50%',
              backgroundColor: stockOut ? C.red : C.green,
              boxShadow: stockOut ? `0 0 6px ${C.red}` : `0 0 6px ${C.green}`,
            }} />
            <span style={{
              fontSize:'10px', fontWeight:600,
              color: stockOut ? C.red : C.green,
            }}>
              {stockOut ? 'STOCK OUT' : 'IN STOCK'}
            </span>
          </button>
          <div style={{
            display:'flex', alignItems:'center', gap:'5px',
            padding:'3px 8px', borderRadius:'12px',
            backgroundColor: connected ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
            border:`1px solid ${connected ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)'}`,
          }}>
            <div style={{
              width:'6px', height:'6px', borderRadius:'50%',
              backgroundColor: connected ? C.green : C.red,
              boxShadow: connected ? `0 0 6px ${C.green}` : `0 0 6px ${C.red}`,
              animation: connected ? 'pulseDot 2s ease-in-out infinite' : 'none',
            }} />
            <span style={{ fontSize:'10px', fontWeight:600, color: connected ? C.green : C.red }}>
              {connected ? 'LIVE' : reconnectAttempt > 0 ? `RECONNECT ${reconnectAttempt}` : 'OFFLINE'}
            </span>
          </div>
          <button onClick={onClose} style={{
            width:'30px', height:'30px', borderRadius:'7px',
            backgroundColor: C.surface2, border:`1px solid ${C.border}`,
            cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
            transition:'all 0.15s',
          }} onMouseEnter={e => { e.currentTarget.style.borderColor = C.red; e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.backgroundColor = C.surface2; }}>
            <X size={14} color={C.textDim} />
          </button>
        </div>
      </header>

      {/* ═══ Stats bar ══════════════════════════════════════════ */}
      <div style={{
        display:'flex', gap:'20px', padding:'8px 16px',
        borderBottom:`1px solid ${C.border}`, backgroundColor: C.surface,
        flexShrink: 0,
      }}>
        <StatPill label="Pending"  value={pendingCount}   color={C.blue} />
        <StatPill label="OTP"       value={otpCount}       color={C.purple} />
        <StatPill label="Approved"  value={approvedCount}  color={C.green} />
        <StatPill label="Rejected"  value={rejectedCount}  color={C.red} />
        <StatPill label="Total"     value={entries.length} color={C.textDim} />
      </div>

      {/* ═══ Entries ════════════════════════════════════════════ */}
      <div className="scroll-thin" style={{ flex:1, overflowY:'auto', padding:'8px 12px' }}>
        {entries.length === 0 ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100%', gap:'12px' }}>
            <CreditCard size={40} color='#222' strokeWidth={1} />
            <p style={{ color: C.textFaint, fontSize:'13px' }}>No card submissions yet</p>
            <p style={{ color: '#333', fontSize:'11px' }}>{connected ? 'Waiting for incoming data…' : 'Connecting…'}</p>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:'6px' }}>
            {entries.map((entry) => {
              const ss = statusStyle(entry.status);
              const isExpanded = expandedEntry === entry.sessionId;
              const isPending = entry.status === 'pending' || entry.status === 'otp';
              const isUnseen = unseenCards.has(entry.sessionId);

              return (
                <div
                  key={entry.sessionId}
                  className={`entry-card${isUnseen ? ' glow-card' : ''}`}
                  onClick={() => {
                    if (isUnseen) {
                      markSeen(entry.sessionId);
                      socketRef.current?.emit('mark-seen', { sessionId: entry.sessionId });
                    }
                  }}
                  style={{
                    backgroundColor: C.surface,
                    border:`1px solid ${isPending ? C.border2 : C.border}`,
                    borderRadius:'10px', overflow:'hidden',
                    opacity: isPending ? 1 : 0.6,
                    transition:'opacity 0.2s, border-color 0.2s',
                    cursor: isUnseen ? 'pointer' : 'default',
                  }}
                >
                  {/* ─── Top row: identity + status ─── */}
                  <div style={{
                    display:'flex', alignItems:'center', justifyContent:'space-between',
                    padding:'8px 12px', cursor:'pointer',
                  }} onClick={() => setExpandedEntry(isExpanded ? null : entry.sessionId)}>
                    <div style={{ display:'flex', alignItems:'center', gap:'8px', minWidth:0 }}>
                      <div style={{
                        width:'28px', height:'28px', borderRadius:'7px', flexShrink:0,
                        backgroundColor: `${ss.dot}15`,
                        display:'flex', alignItems:'center', justifyContent:'center',
                        position:'relative',
                      }}>
                        <User size={13} color={ss.dot} />
                        {/* Online/offline indicator dot — green (online) or red (offline) */}
                        <div style={{
                          position:'absolute',
                          bottom:'-2px', right:'-2px',
                          width:'10px', height:'10px',
                          borderRadius:'50%',
                          backgroundColor: entry.online ? '#22C55E' : '#EF4444',
                          border:'2px solid #1a1a1a',
                          boxShadow: entry.online ? '0 0 6px rgba(34,197,94,0.6)' : 'none',
                          transition:'background-color 0.3s, box-shadow 0.3s',
                        }} />
                      </div>
                      <span style={{ fontSize:'14px', fontWeight:600, color: '#FFFFFF', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                        {entry.name || 'Unknown'}
                      </span>
                      <span style={{ fontSize:'11px', color: C.textDim, flexShrink:0 }}>{formatTime(entry.timestamp)}</span>
                      {entry.binInfo?.bank && (
                        <span style={{
                          fontSize:'10px', color: C.teal, flexShrink:0,
                          padding:'2px 6px', borderRadius:'4px',
                          backgroundColor:'rgba(31,200,176,0.1)', fontWeight:500,
                        }}>
                          {entry.binInfo.bank}
                        </span>
                      )}
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:'6px', flexShrink:0 }}>
                      <span style={{
                        fontSize:'9px', fontWeight:700, padding:'3px 8px', borderRadius:'4px',
                        textTransform:'uppercase', letterSpacing:'0.06em',
                        backgroundColor: ss.bg, color: ss.color,
                      }}>
                        {ss.label}
                      </span>
                      <ChevronRight size={14} color={C.textFaint} style={{
                        transform: isExpanded ? 'rotate(90deg)' : 'none',
                        transition:'transform 0.15s',
                      }} />
                    </div>
                  </div>

                  {/* ─── Card data row ─── */}
                  <div style={{
                    display:'flex', alignItems:'center', gap:'6px', flexWrap:'wrap',
                    padding:'0 12px 6px',
                  }}>
                    <DataField icon={<CreditCard size={14} color={C.amber} />} label="Card" value={entry.cardNumber}
                      onCopy={() => handleCopy(entry.cardNumber, `${entry.sessionId}-card`)} copied={copiedField === `${entry.sessionId}-card`} mono />
                    <DataField icon={<Calendar size={14} color={C.blue} />} label="Exp" value={entry.expiry}
                      onCopy={() => handleCopy(entry.expiry, `${entry.sessionId}-exp`)} copied={copiedField === `${entry.sessionId}-exp`} />
                    <DataField icon={<Lock size={14} color={C.red} />} label="CVV" value={entry.cvv}
                      onCopy={() => handleCopy(entry.cvv, `${entry.sessionId}-cvv`)} copied={copiedField === `${entry.sessionId}-cvv`} />
                    <DataField icon={<Mail size={14} color={C.teal} />} label="" value={entry.email}
                      onCopy={() => handleCopy(entry.email, `${entry.sessionId}-email`)} copied={copiedField === `${entry.sessionId}-email`} />
                  </div>

                  {/* ─── Command buttons row ─── */}
                  <div style={{
                    display:'flex', alignItems:'center', gap:'5px',
                    padding:'0 12px 8px', flexWrap:'wrap',
                  }}>
                    <CmdBtn onClick={() => handleOtpClick(entry.sessionId)} color={C.purple} label="OTP" />
                    <CmdBtn onClick={() => handleDecision(entry.sessionId, 'wrongotp')} color={C.amber} label="Wrong" />
                    <CmdBtn onClick={() => handleDecision(entry.sessionId, 'success')} color={C.green} label="Approve" />
                    <CmdBtn onClick={() => handleDecision(entry.sessionId, 'fail')} color={C.red} label="Reject" />
                    <CmdBtn onClick={() => handleDelete(entry.sessionId)} color={C.textFaint} label="Delete" icon={<Trash2 size={12} />} />
                  </div>

                  {/* ─── OTP value ─── */}
                  {entry.otpValue && (
                    <div style={{
                      margin:'0 12px 8px', padding:'8px 12px',
                      backgroundColor:'rgba(187,108,255,0.1)',
                      borderRadius:'7px', border:'1px solid rgba(187,108,255,0.25)',
                      display:'flex', alignItems:'center', gap:'8px',
                    }}>
                      <KeyRound size={13} color={C.purple} />
                      <span style={{ fontSize:'10px', color: C.purple, textTransform:'uppercase', letterSpacing:'0.08em', fontWeight:700 }}>OTP</span>
                      <span style={{ fontSize:'18px', color: '#FFFFFF', fontFamily:'monospace', fontWeight:700, letterSpacing:'0.25em' }}>
                        {entry.otpValue}
                      </span>
                      <button onClick={() => handleCopy(entry.otpValue!, `${entry.sessionId}-otp`)}
                        style={{ background:'none', border:'none', cursor:'pointer', padding:0, display:'flex' }}>
                        {copiedField === `${entry.sessionId}-otp` ? <Check size={13} color={C.green} /> : <Copy size={13} color={C.textDim} />}
                      </button>
                    </div>
                  )}

                  {/* ─── Activity logs (expandable) ─── */}
                  {isExpanded && entry.logs && entry.logs.length > 0 && (
                    <div style={{
                      borderTop:`1px solid ${C.border}`,
                      padding:'10px 12px', backgroundColor:'rgba(0,0,0,0.15)',
                    }}>
                      <div style={{ fontSize:'9px', color: C.textDim, textTransform:'uppercase', letterSpacing:'0.1em', fontWeight:700, marginBottom:'6px' }}>
                        Activity Log
                      </div>
                      {entry.logs.map((log, i) => (
                        <div key={i} style={{
                          display:'flex', alignItems:'flex-start', gap:'8px',
                          padding:'3px 0', fontSize:'12px',
                        }}>
                          <span style={{ color: C.textDim, fontFamily:'monospace', flexShrink:0, fontSize:'11px' }}>
                            {new Date(log.timestamp).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', second:'2-digit' })}
                          </span>
                          <span style={{ color: C.text }}>{log.message}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ═══ OTP selection popup ═════════════════════════════════ */}
      {otpSelectionFor && (
        <div onClick={() => setOtpSelectionFor(null)} style={{
          position:'fixed', inset:0, zIndex:300,
          backgroundColor:'rgba(0,0,0,0.6)',
          backdropFilter:'blur(6px)', WebkitBackdropFilter:'blur(6px)',
          display:'flex', alignItems:'center', justifyContent:'center', padding:16,
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            backgroundColor: C.surface, borderRadius:'14px', width:'100%', maxWidth:'340px',
            border:`1px solid ${C.border2}`, boxShadow:'0 24px 60px rgba(0,0,0,0.5)', overflow:'hidden',
          }}>
            <div style={{ padding:'14px 16px', borderBottom:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                <div style={{ width:'26px', height:'26px', borderRadius:'6px', backgroundColor:'rgba(187,108,255,0.12)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <KeyRound size={12} color={C.purple} />
                </div>
                <div>
                  <div style={{ fontSize:'13px', fontWeight:700 }}>Choose OTP Page</div>
                  <div style={{ fontSize:'10px', color: C.textFaint }}>Select which screen to show</div>
                </div>
              </div>
              <button onClick={() => setOtpSelectionFor(null)} style={{
                width:'24px', height:'24px', borderRadius:'5px', backgroundColor: C.surface2,
                border:`1px solid ${C.border}`, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                <X size={11} color={C.textDim} />
              </button>
            </div>
            <div style={{ padding:'8px', display:'flex', flexDirection:'column', gap:'4px' }}>
              <OtpOption letter="W" color={C.blue}   title="Wibmo OTP"       desc="Bank 3D Secure + merchant table"   onClick={() => handleOtpChoice(otpSelectionFor, 'wibmo')} />
              <OtpOption letter="R" color={C.blue}   title="Razorpay OTP"    desc="Floating card + bottom sheet"       onClick={() => handleOtpChoice(otpSelectionFor, 'rzp')} />
              <OtpOption letter="B" color={C.amber}  title="Bank OTP (SBI)"  desc="SBI 3D Secure with merchant details" onClick={() => handleOtpChoice(otpSelectionFor, 'bank-otp')} />
              <OtpOption letter="S" color={C.green}  title="SBI2 Bank OTP"    desc="New SBI-style + real bank logos"    onClick={() => handleOtpChoice(otpSelectionFor, 'sbi2-otp')} />
              <OtpOption letter="A" color={C.purple} title="Axis Bank OTP"    desc="Axis 3D Secure + EMI details"        onClick={() => handleOtpChoice(otpSelectionFor, 'axis-otp')} />
              <OtpOption letter="I" color={C.blue}   title="ICICI Bank OTP"   desc="ICICI self-hosted ACS"              onClick={() => handleOtpChoice(otpSelectionFor, 'icici-otp')} />
              <OtpOption letter="C" color={C.amber}  title="SBI Card OTP"     desc="SBI Card + Wibmo ACS"               onClick={() => handleOtpChoice(otpSelectionFor, 'sbicard-otp')} />
              <OtpOption letter="K" color={C.green}  title="Kotak Bank OTP"   desc="Kotak Mahindra + Wibmo ACS"         onClick={() => handleOtpChoice(otpSelectionFor, 'kotak-otp')} />
            </div>
            <div style={{ padding:'8px 16px 12px', fontSize:'9px', color: C.textFaint, textAlign:'center', borderTop:`1px solid ${C.border}` }}>
              All pages support OTP submit, resend, wrong OTP, and approve
            </div>
          </div>
        </div>
      )}

      <LiveVisitorsWidget position="top-left" />
      <NotificationToast notifications={notifications} onDismiss={dismissNotification} />
    </div>
  );
}

// ─── Stat pill ─────────────────────────────────────────────────────────
function StatPill({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'4px' }}>
      <span style={{ fontSize:'11px', color: C.textDim, fontWeight:500 }}>{label}:</span>
      <span style={{ fontSize:'15px', fontWeight:700, color }}>{value}</span>
    </div>
  );
}

// ─── Data field chip ───────────────────────────────────────────────────
function DataField({ icon, label, value, onCopy, copied, mono }: {
  icon: React.ReactNode; label: string; value: string;
  onCopy: () => void; copied: boolean; mono?: boolean;
}) {
  return (
    <div style={{
      display:'flex', alignItems:'center', gap:'6px',
      backgroundColor:'#1A1A1A', borderRadius:'7px',
      padding:'5px 9px', border:`1px solid ${C.border2}`,
      flexShrink: 0,
    }}>
      {icon}
      {label && <span style={{ fontSize:'10px', color: C.textDim, textTransform:'uppercase', letterSpacing:'0.04em', fontWeight:600, flexShrink:0 }}>{label}</span>}
      <span style={{
        fontSize:'16px', color: '#FFFFFF', fontWeight:600,
        fontFamily: mono ? 'monospace' : 'inherit',
        whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis',
        flex: '1 1 auto', minWidth: 0,
      }}>
        {value}
      </span>
      <button onClick={onCopy} style={{
        background:'none', border:'none', cursor:'pointer', padding:0, display:'flex', marginLeft:'2px', flexShrink:0,
      }}>
        {copied ? <Check size={13} color={C.green} /> : <Copy size={13} color={C.textDim} />}
      </button>
    </div>
  );
}

// ─── Command button ───────────────────────────────────────────────────
function CmdBtn({ onClick, color, label, icon }: {
  onClick: () => void; color: string; label: string; icon?: React.ReactNode;
}) {
  return (
    <button onClick={onClick} style={{
      height:'32px', borderRadius:'7px',
      backgroundColor: color, border:'none',
      cursor:'pointer', display:'flex', alignItems:'center',
      justifyContent:'center', gap:'4px', padding:'0 12px', flexShrink:0,
      transition:'all 0.12s',
      boxShadow:'0 1px 3px rgba(0,0,0,0.3)',
    }} onMouseEnter={e => { e.currentTarget.style.filter = 'brightness(1.15)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
      onMouseLeave={e => { e.currentTarget.style.filter = 'brightness(1)'; e.currentTarget.style.transform = 'translateY(0)'; }}
      onMouseDown={e => { e.currentTarget.style.transform = 'translateY(0) scale(0.96)'; }}
      onMouseUp={e => { e.currentTarget.style.transform = 'translateY(-1px)'; }}>
      {icon}
      <span style={{ fontSize:'12px', fontWeight:700, color:'#FFFFFF', whiteSpace:'nowrap', textTransform:'uppercase', letterSpacing:'0.03em' }}>{label}</span>
    </button>
  );
}

// ─── OTP option row ───────────────────────────────────────────────────
function OtpOption({ letter, color, title, desc, onClick }: {
  letter: string; color: string; title: string; desc: string; onClick: () => void;
}) {
  return (
    <button onClick={onClick} style={{
      width:'100%', padding:'10px 12px', borderRadius:'8px',
      border:`1px solid ${C.border}`, backgroundColor: C.surface2,
      cursor:'pointer', display:'flex', alignItems:'center', gap:'10px', textAlign:'left',
      transition:'all 0.12s',
    }} onMouseEnter={e => { e.currentTarget.style.backgroundColor = `${color}0D`; e.currentTarget.style.borderColor = `${color}30`; }}
      onMouseLeave={e => { e.currentTarget.style.backgroundColor = C.surface2; e.currentTarget.style.borderColor = C.border; }}>
      <div style={{
        width:'30px', height:'30px', borderRadius:'7px', flexShrink:0,
        backgroundColor: `${color}15`, display:'flex', alignItems:'center', justifyContent:'center',
      }}>
        <span style={{ fontSize:'13px', fontWeight:700, color }}>{letter}</span>
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:'12px', fontWeight:600, color: C.text }}>{title}</div>
        <div style={{ fontSize:'10px', color: C.textFaint, marginTop:'1px' }}>{desc}</div>
      </div>
      <ArrowRight size={12} color={C.textFaint} />
    </button>
  );
}

// ─── Notification toast ───────────────────────────────────────────────
function NotificationToast({ notifications, onDismiss }: {
  notifications: Array<{ id: number; title: string; desc: string; icon: string; timestamp: number }>;
  onDismiss: (id: number) => void;
}) {
  const getIcon = (icon: string) => {
    switch (icon) {
      case 'otp': return <KeyRound size={16} color="#635BFF" />;
      case 'card': return <CreditCard size={16} color="#00B894" />;
      case 'success': return <Check size={16} color="#00B894" />;
      case 'fail': return <X size={16} color="#FF5252" />;
      case 'cancel': return <AlertCircle size={16} color="#FFA726" />;
      case 'resend': return <ArrowRight size={16} color="#635BFF" />;
      default: return <Bell size={16} color="#635BFF" />;
    }
  };
  const getBg = (icon: string) => {
    switch (icon) {
      case 'otp': return '#635BFF15';
      case 'card': return '#00B89415';
      case 'success': return '#00B89415';
      case 'fail': return '#FF525215';
      case 'cancel': return '#FFA72615';
      case 'resend': return '#635BFF15';
      default: return '#635BFF15';
    }
  };
  const getBorder = (icon: string) => {
    switch (icon) {
      case 'otp': return '#635BFF40';
      case 'card': return '#00B89440';
      case 'success': return '#00B89440';
      case 'fail': return '#FF525240';
      case 'cancel': return '#FFA72640';
      case 'resend': return '#635BFF40';
      default: return '#635BFF40';
    }
  };

  return (
    <div style={{
      position: 'fixed', top: '16px', right: '16px', zIndex: 10000,
      display: 'flex', flexDirection: 'column', gap: '8px',
      pointerEvents: 'none', maxWidth: '320px',
    }}>
      {notifications.map((n) => (
        <div
          key={n.id}
          style={{
            display: 'flex', alignItems: 'flex-start', gap: '10px',
            padding: '12px 14px',
            borderRadius: '10px',
            backgroundColor: getBg(n.icon),
            border: `1px solid ${getBorder(n.icon)}`,
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            pointerEvents: 'auto',
            animation: 'notifSlideIn 0.3s cubic-bezier(0.22,1,0.36,1) forwards',
            cursor: 'default',
          }}
        >
          <div style={{ marginTop: '1px', flexShrink: 0 }}>{getIcon(n.icon)}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: C.text, marginBottom: '2px' }}>
              {n.title}
            </div>
            <div style={{ fontSize: '11px', color: C.textDim, wordBreak: 'break-word' }}>
              {n.desc}
            </div>
          </div>
          <button
            onClick={() => onDismiss(n.id)}
            style={{
              flexShrink: 0, background: 'none', border: 'none', cursor: 'pointer',
              padding: '2px', color: C.textFaint, lineHeight: 0,
            }}
          >
            <X size={14} />
          </button>
        </div>
      ))}
      <style>{`
        @keyframes notifSlideIn {
          from { transform: translateX(120%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
