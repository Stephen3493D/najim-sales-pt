/**
 * /api/bin-lookup/route.ts — Server-side BIN lookup proxy.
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
 *   This mirrors exactly what `mini-services/admin-ws/index.ts` already does
 *   for the admin panel — so the OTP pages now show the SAME bank names as
 *   the admin panel (instantly, for ALL worldwide cards).
 *
 * USAGE:
 *   GET /api/bin-lookup?bin=457175
 *   → 200 { bankName: "Jyske Bank A/S", scheme: "visa", country: "Denmark", source: "binlist" }
 *   → 200 { bankName: null, scheme: null, country: null, source: "none" }
 *
 * FALLBACK CHAIN (server-side, identical to admin-ws):
 *   1. binlist.net — primary, free, no auth required
 *   2. (Future: add bincheck.io, bintable.com as fallbacks)
 */

import { NextResponse } from 'next/server';

// Force dynamic — never cache (each BIN is unique)
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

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

  // Source 1: binlist.net (server-side — no Origin header → 200 OK)
  try {
    const r = await fetch(`https://lookup.binlist.net/${bin}`, {
      headers: { 'Accept-Version': '3' },
      // 8s timeout via AbortController
      signal: AbortSignal.timeout(8000),
    });
    if (r.ok) {
      const data = await r.json();
      if (data && data.bank && data.bank.name) {
        return NextResponse.json({
          bankName: data.bank.name || null,
          scheme: data.scheme || null,
          country: data.country?.name || data.country?.alpha2 || null,
          brand: (data.brand || data.scheme || '').toLowerCase() || null,
          source: 'binlist',
        });
      }
    }
  } catch (_e) {
    // Fall through to fallback
  }

  // Source 2: hardcoded Indian bank prefixes (mirrors admin-ws fallback)
  // This is a last-resort fallback for known Indian BINs.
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
    return NextResponse.json({
      bankName: indianPrefixes[p4],
      scheme: null,
      country: 'India',
      brand: null,
      source: 'indian-fallback',
    });
  }

  // No result — return empty (but 200 OK so the client can cache the negative result)
  return NextResponse.json({
    bankName: null,
    scheme: null,
    country: null,
    brand: null,
    source: 'none',
  });
}
