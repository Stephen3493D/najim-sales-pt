'use client';

/**
 * Convert a 2-letter ISO country code (e.g. "IN", "US") to a flag emoji.
 * Uses regional indicator symbols. Returns empty string if input is invalid.
 *
 * Example: "IN" → 🇮🇳, "US" → 🇺🇸
 */
export function countryCodeToFlag(code: string | undefined | null): string {
  if (!code || code.length !== 2) return '';
  const upper = code.toUpperCase();
  // Validate that both characters are A-Z
  if (!/^[A-Z]{2}$/.test(upper)) return '';
  // Regional indicator A = 0x1F1E6, so offset by char code of 'A'
  const A = 0x1f1e6;
  const char1 = A + (upper.charCodeAt(0) - 65);
  const char2 = A + (upper.charCodeAt(1) - 65);
  return String.fromCodePoint(char1, char2);
}

/**
 * Format a relative time ago string.
 * Example: 5000 ms ago → "5s ago", 70000 ms ago → "1m ago"
 */
export function formatAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  return `${day}d ago`;
}

/**
 * Mask an IP address for display — hide the last octet of IPv4,
 * or last block of IPv6, for basic privacy in admin panel.
 *
 * Example: "192.168.1.42" → "192.168.1.xxx", "::1" → "::1"
 */
export function maskIp(ip: string): string {
  if (!ip) return 'Unknown';
  if (ip === 'Local' || ip === '0.0.0.0') return ip;
  // IPv4
  if (ip.includes('.')) {
    const parts = ip.split('.');
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.xxx`;
    }
  }
  // IPv6 — mask last 4 hex chars
  if (ip.includes(':')) {
    if (ip.length > 4) {
      return ip.slice(0, -4) + 'xxxx';
    }
  }
  return ip;
}
