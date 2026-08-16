'use client';

import { useState } from 'react';

interface BankLogoProps {
  /** Bank name from BIN lookup, e.g. "HDFC Bank", "ICICI Bank", "State Bank of India" */
  bankName?: string;
  /** Optional BIN scheme brand for fallback styling */
  scheme?: string;
  /** Height of the logo in pixels (default 28) */
  height?: number;
}

/* ============================================================
   Bank name → standard bank code mapping
   (Razorpay bank codes — same codes used by Razorpay's
   production checkout at https://cdn.razorpay.com/bank/)
   ============================================================ */
const bankNameToCode: Record<string, string> = {
  'hdfc bank': 'HDFC',
  'hdfc': 'HDFC',
  'icici bank': 'ICIC',
  'icici': 'ICIC',
  'state bank of india': 'SBIN',
  'sbi': 'SBIN',
  'state bank': 'SBIN',
  'axis bank': 'UTIB',
  'axis': 'UTIB',
  'kotak mahindra bank': 'KKBK',
  'kotak bank': 'KKBK',
  'kotak': 'KKBK',
  'indusind bank': 'INDB',
  'indusind': 'INDB',
  'yes bank': 'YESB',
  'yes': 'YESB',
  'bank of baroda': 'BARB',
  'bob': 'BARB',
  'baroda': 'BARB',
  'idbi bank': 'IBKL',
  'idbi': 'IBKL',
  'federal bank': 'FDRL',
  'federal': 'FDRL',
  'punjab national bank': 'PUNB',
  'pnb': 'PUNB',
  'canara bank': 'CNRB',
  'canara': 'CNRB',
  'standard chartered': 'SCBL',
  'standard chartered bank': 'SCBL',
  'stan chart': 'SCBL',
  'citibank': 'CITI',
  'citi bank': 'CITI',
  'citi': 'CITI',
  'citibank na': 'CITI',
  'hsbc': 'HSBC',
  'hsbc bank': 'HSBC',
  'hsbc india': 'HSBC',
  'american express': 'AMEX',
  'amex': 'AMEX',
  'american express bank': 'AMEX',
  'rbl bank': 'RATN',
  'rbl': 'RATN',
  'rbs': 'RATN',
  'au small finance bank': 'AUBL',
  'au bank': 'AUBL',
  'au small finance': 'AUBL',
  'bandhan bank': 'BDBL',
  'bandhan': 'BDBL',
  'idfc first bank': 'IDFB',
  'idfc bank': 'IDFB',
  'idfc first': 'IDFB',
  'dcb bank': 'DCBL',
  'development credit bank': 'DCBL',
  'city union bank': 'CIUB',
  'catholic syrian bank': 'CSBK',
  'csb bank': 'CSBK',
  'dhanlaxmi bank': 'DLXB',
  'karnataka bank': 'KARB',
  'karur vysya bank': 'KVGB',
  'lakshmi vilas bank': 'LAVB',
  'south indian bank': 'SIBL',
  'tamilnad mercantile bank': 'TMBL',
  'jammu and kashmir bank': 'JAKS',
  'j&k bank': 'JAKS',
};

/* ============================================================
   Bank website favicons — used as last-resort image source
   if Razorpay CDN doesn't have the logo
   ============================================================ */
const bankCodeToFavicon: Record<string, string> = {
  HDFC: 'https://www.hdfcbank.com/favicon.ico',
  ICIC: 'https://www.icicibank.com/favicon.ico',
  SBIN: 'https://www.onlinesbi.com/favicon.ico',
  UTIB: 'https://www.axisbank.com/favicon.ico',
  KKBK: 'https://www.kotak.com/favicon.ico',
  INDB: 'https://www.indusind.com/favicon.ico',
  YESB: 'https://www.yesbank.in/favicon.ico',
  BARB: 'https://www.bankofbaroda.in/favicon.ico',
  IBKL: 'https://www.idbibank.in/favicon.ico',
  FDRL: 'https://www.federalbank.co.in/favicon.ico',
  PUNB: 'https://www.pnbindia.in/favicon.ico',
  CNRB: 'https://www.canarabank.com/favicon.ico',
  SCBL: 'https://www.sc.com/in/favicon.ico',
  CITI: 'https://www.online.citibank.co.in/favicon.ico',
  HSBC: 'https://www.hsbc.co.in/favicon.ico',
  RATN: 'https://www.rblbank.com/favicon.ico',
  AUBL: 'https://www.aubank.in/favicon.ico',
  BDBL: 'https://www.bandhanbank.com/favicon.ico',
  IDFB: 'https://www.idfcfirstbank.com/favicon.ico',
};

/* ============================================================
   Module-level cache — prevents re-fetching the same bank logo
   on re-render across the OTP page lifecycle.
   Key = bank code, Value = working URL or null (all failed).
   ============================================================ */
const bankLogoCache = new Map<string, string | null>();

/* ============================================================
   Resolve a bank name to a Razorpay bank code (uppercase).
   Returns null if no match.
   ============================================================ */
function resolveBankCode(bankName: string): string | null {
  const normalized = bankName.trim().toLowerCase();
  if (!normalized) return null;
  // Exact match first
  if (bankNameToCode[normalized]) return bankNameToCode[normalized];
  // Partial match — first key that's included in the bank name
  for (const key of Object.keys(bankNameToCode)) {
    if (normalized.includes(key)) return bankNameToCode[key];
  }
  return null;
}

/* ============================================================
   Build the ordered list of candidate logo URLs for a bank code.
   Each URL is tried in order via <img onError> fallback.
   ============================================================ */
function buildCandidateUrls(code: string): string[] {
  const urls: string[] = [
    // Primary: Razorpay CDN GIF (most reliable for Indian banks)
    `https://cdn.razorpay.com/bank/${code}.gif`,
    // Secondary: Razorpay CDN PNG
    `https://cdn.razorpay.com/bank/${code}.png`,
    // Tertiary: Razorpay CDN SVG
    `https://cdn.razorpay.com/bank/${code}.svg`,
  ];
  // Quaternary: bank website favicon (if known)
  if (bankCodeToFavicon[code]) {
    urls.push(bankCodeToFavicon[code]);
  }
  // Quinary: Google favicon service as universal favicon resolver
  urls.push(`https://www.google.com/s2/favicons?domain=${code.toLowerCase()}.com&sz=64`);
  return urls;
}

/**
 * BankLogo — displays the actual bank logo image for the OTP page header.
 *
 * Robust multi-source fallback chain:
 *   1. Razorpay CDN GIF    (https://cdn.razorpay.com/bank/<CODE>.gif)
 *   2. Razorpay CDN PNG    (https://cdn.razorpay.com/bank/<CODE>.png)
 *   3. Razorpay CDN SVG    (https://cdn.razorpay.com/bank/<CODE>.svg)
 *   4. Bank website favicon (e.g. https://www.hdfcbank.com/favicon.ico)
 *   5. Google favicon service (universal resolver)
 *   6. Text chip fallback   (current behavior — styled bank name)
 *
 * Uses module-level cache so the same bank's logo isn't re-fetched.
 * Uses <img onError> to progressively advance to the next source.
 */
export default function BankLogo({
  bankName,
  scheme,
  height = 28,
}: BankLogoProps) {
  const [currentUrlIdx, setCurrentUrlIdx] = useState(0);
  const [failed, setFailed] = useState(false);
  // Track the bank code we last rendered for — if it changes, reset state
  // during render (React 18+ supports this pattern, avoids useEffect).
  const [prevCode, setPrevCode] = useState<string | null>(null);

  const code = bankName ? resolveBankCode(bankName) : null;

  // Reset state when bank code changes (render-phase state update — React 18+)
  if (prevCode !== code) {
    setPrevCode(code);
    setCurrentUrlIdx(0);
    setFailed(false);
  }

  // If no bank name yet → render empty placeholder (same width as text chip)
  if (!bankName || !code) {
    // If we have the bank name but no code mapping, show styled text chip
    if (bankName) {
      return <TextChip bankName={bankName} height={height} />;
    }
    return <div style={{ width: '80px' }} />;
  }

  // All image sources failed → fall back to styled text chip
  if (failed) {
    return <TextChip bankName={bankName} height={height} />;
  }

  // Check module cache — if we know which URL works, use it directly
  const cached = bankLogoCache.get(code);
  if (cached === null) {
    // Cache says all sources failed → text chip
    return <TextChip bankName={bankName} height={height} />;
  }

  const candidateUrls = buildCandidateUrls(code);
  // If cache has a working URL, use it; otherwise use current index
  const urlToUse = cached || candidateUrls[currentUrlIdx];

  if (!urlToUse) {
    return <TextChip bankName={bankName} height={height} />;
  }

  const handleImgError = () => {
    const nextIdx = currentUrlIdx + 1;
    if (nextIdx >= candidateUrls.length) {
      // All sources exhausted — cache failure and fall back to text
      bankLogoCache.set(code, null);
      setFailed(true);
    } else {
      // Try next source
      setCurrentUrlIdx(nextIdx);
    }
  };

  const handleImgLoad = () => {
    // Cache the working URL so future renders skip the fallback chain
    if (code && !bankLogoCache.has(code)) {
      bankLogoCache.set(code, urlToUse);
    }
  };

  return (
    <div
      style={{
        height: `${height}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: '4px',
        padding: '2px 8px',
        border: '1px solid #E5E7EB',
        minWidth: `${height * 1.5}px`,
      }}
    >
      <img
        src={urlToUse}
        alt={bankName}
        onError={handleImgError}
        onLoad={handleImgLoad}
        style={{
          maxHeight: `${height - 6}px`,
          maxWidth: `${height * 2}px`,
          width: 'auto',
          height: 'auto',
          objectFit: 'contain',
          display: 'block',
        }}
        loading="eager"
      />
    </div>
  );
}

/* ============================================================
   TextChip — final fallback when all image sources fail.
   Renders the bank name as a styled colored chip
   (matches the current OTP page behavior).
   ============================================================ */
function TextChip({ bankName, height }: { bankName: string; height: number }) {
  return (
    <div
      style={{
        backgroundColor: '#164c92',
        color: '#FFFFFF',
        padding: `5px 14px`,
        borderRadius: '4px',
        fontSize: `${Math.max(11, Math.floor(height * 0.43))}px`,
        fontWeight: 600,
        height: `${height}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        whiteSpace: 'nowrap',
        maxWidth: '140px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {bankName}
    </div>
  );
}
