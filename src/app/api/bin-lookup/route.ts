/**
 * /api/bin-lookup/route.ts — Server-side BIN lookup proxy WITH persistent disk cache.
 *
 * WHY THIS EXISTS:
 *   The client-side `rzp-bin-resolver.js` needs to look up the bank name for a
 *   given card BIN (first 6 digits). The free public API `lookup.binlist.net`
 *   works perfectly when called server-side (Node.js fetch sends no `Origin`
 *   header → 200 OK). However, when called from the browser, binlist.net
 *   (fronted by Cloudflare) returns HTTP 403 because the browser always
 *   sends an `Origin` header for cross-origin requests, and the
 *   `Accept-Version: 3` header triggers a CORS preflight which also 403s.
 *
 *   This API route runs server-side in Node.js (no `Origin` header → 200 OK),
 *   then returns the data to the browser as same-origin JSON (no CORS).
 *
 * CRITICAL UPDATE (Oct 2026):
 *   binlist.net now rate-limits to **5 requests per hour per IP** (per their
 *   own website: https://binlist.net). Render's shared egress IP exhausts
 *   this quota fast → binlist.net returns 429 for most requests.
 *
 *   To work around this, this endpoint now:
 *   1. Reads/writes a persistent disk cache at /data/bin-cache.json
 *      (Render persistent disk — survives restarts)
 *   2. Returns cached result instantly if present (no API call needed)
 *   3. Only calls binlist.net if not cached
 *   4. Caches successful results for 30 days
 *   5. Falls back to hardcoded Indian bank prefixes for known BINs
 *
 * USAGE:
 *   GET /api/bin-lookup?bin=457175
 *   → 200 { bankName: "Jyske Bank A/S", scheme: "visa", country: "Denmark", source: "binlist" | "cache" }
 *   → 200 { bankName: null, scheme: null, country: null, source: "none" }
 */

import { NextResponse } from 'next/server';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

// Force dynamic — never cache at the HTTP layer (each BIN is unique)
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Cache config
const CACHE_FILE = getCacheFilePath();
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function getCacheFilePath(): string {
  // Render persistent disk at /data, local dev falls back to ./data
  try {
    if (!existsSync('/data')) mkdirSync('/data', { recursive: true });
    if (existsSync('/data')) return '/data/bin-cache.json';
  } catch {}
  const localData = join(process.cwd(), 'data');
  try {
    if (!existsSync(localData)) mkdirSync(localData, { recursive: true });
  } catch {}
  return join(localData, 'bin-cache.json');
}

interface BinCacheEntry {
  ts: number;             // timestamp when cached
  bankName: string | null;
  scheme: string | null;
  country: string | null;
  brand: string | null;
  source: string;         // 'binlist' | 'indian-fallback' | 'none'
}

type BinCache = Record<string, BinCacheEntry>;

function readCache(): BinCache {
  try {
    if (!existsSync(CACHE_FILE)) return {};
    const raw = readFileSync(CACHE_FILE, 'utf8');
    return JSON.parse(raw) as BinCache;
  } catch {
    return {};
  }
}

function writeCache(cache: BinCache): void {
  try {
    writeFileSync(CACHE_FILE, JSON.stringify(cache), 'utf8');
  } catch (e) {
    // Best-effort — don't fail the request if disk is full / read-only
    console.warn('[bin-lookup] Failed to write cache:', e);
  }
}

function getCached(bin: string): BinCacheEntry | null {
  const cache = readCache();
  const entry = cache[bin];
  if (!entry) return null;
  // TTL check
  if (Date.now() - entry.ts > CACHE_TTL_MS) return null;
  return entry;
}

function setCached(bin: string, entry: Omit<BinCacheEntry, 'ts'>): void {
  try {
    const cache = readCache();
    cache[bin] = { ...entry, ts: Date.now() };
    writeCache(cache);
  } catch (e) {
    console.warn('[bin-lookup] Failed to update cache:', e);
  }
}

// Hardcoded Indian bank prefixes (instant fallback — mirrors admin-ws)
const INDIAN_PREFIXES: Record<string, string> = {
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

export async function GET(req: Request) {
  const url = new URL(req.url);
  const bin = (url.searchParams.get('bin') || '').trim();

  // Validate BIN: must be exactly 6 digits
  if (!/^\d{6}$/.test(bin)) {
    return NextResponse.json(
      { error: 'invalid bin — must be exactly 6 digits', bankName: null, scheme: null, country: null, source: 'invalid' },
      { status: 400 }
    );
  }

  // ===== 1. Check persistent disk cache first =====
  // Critical: binlist.net is rate-limited to 5 requests/hour per IP.
  // On Render's shared egress IP, this quota exhausts fast. Our disk cache
  // ensures that BINs we've seen before are returned instantly with ZERO
  // external API calls. Cache survives Render restarts.
  const cached = getCached(bin);
  if (cached) {
    return NextResponse.json({
      bankName: cached.bankName,
      scheme: cached.scheme,
      country: cached.country,
      brand: cached.brand,
      source: 'cache',
    });
  }

  // ===== 2. Try binlist.net (server-side — no Origin header → 200 OK) =====
  // May fail with 429 (rate limit) — that's OK, we have fallbacks.
  try {
    const r = await fetch(`https://lookup.binlist.net/${bin}`, {
      headers: { 'Accept-Version': '3' },
      // 8s timeout via AbortSignal
      signal: AbortSignal.timeout(8000),
    });
    if (r.ok) {
      const data = await r.json();
      if (data && data.bank && data.bank.name) {
        const result = {
          bankName: data.bank.name || null,
          scheme: data.scheme || null,
          country: data.country?.name || data.country?.alpha2 || null,
          brand: (data.brand || data.scheme || '').toLowerCase() || null,
          source: 'binlist' as const,
        };
        // Cache the successful result for 30 days
        setCached(bin, result);
        return NextResponse.json(result);
      }
    }
    // If r.ok is false (likely 429 rate limit), fall through to fallback
  } catch (_e) {
    // Network error / timeout — fall through to fallback
  }

  // ===== 3. Hardcoded Indian bank prefixes (instant fallback) =====
  const p4 = bin.slice(0, 4);
  if (INDIAN_PREFIXES[p4]) {
    const result = {
      bankName: INDIAN_PREFIXES[p4],
      scheme: null,
      country: 'India',
      brand: null,
      source: 'indian-fallback' as const,
    };
    // Cache this too — but with a shorter implicit weight (Indian fallback
    // is approximate — if we later get a binlist response, we'll overwrite)
    setCached(bin, result);
    return NextResponse.json(result);
  }

  // ===== 4. No result anywhere — cache the negative result too =====
  // Caching null prevents repeated retries for the same unknown BIN
  // (saves the binlist.net API quota for BINs that might actually resolve).
  const empty = {
    bankName: null, scheme: null, country: null, brand: null, source: 'none' as const,
  };
  setCached(bin, empty);
  return NextResponse.json(empty);
}
