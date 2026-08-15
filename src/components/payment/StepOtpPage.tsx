'use client';

import { useEffect, useState, useRef } from 'react';

interface StepOtpPageProps {
  cardData: { cardNumber: string; expiry: string; cvv: string; name: string } | null;
  email: string;
  amount: number;
  onExpire: () => void;
}

interface BinInfo {
  bank?: string;
  scheme?: string;
  country?: string;
}

/**
 * Bank 3D Secure OTP Verification Page.
 *
 * Recreated from the reference HTML with dynamic data:
 * - Merchant: Najim.Sales
 * - Date: real-time current date
 * - Card number: masked from actual user input (4577 XXXXXX 9052 format)
 * - Amount: ₹29,500.00
 * - Left logo: card brand (Visa/MC/RuPay/Amex from first digit)
 * - Right logo: bank name from BIN lookup (first 6 digits)
 * - Phone: XXXXXXX + random 2 digits
 * - Timer: 2:59 countdown → expires = payment failed
 * - CONFIRM/CANCEL buttons centered
 */
export default function StepOtpPage({ cardData, amount, onExpire }: StepOtpPageProps) {
  const [timeLeft, setTimeLeft] = useState(179); // 2:59 in seconds
  const [binInfo, setBinInfo] = useState<BinInfo>({});
  const [otp, setOtp] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Card brand from first digit
  const cardDigits = cardData?.cardNumber?.replace(/\D/g, '') || '';
  const firstDigit = cardDigits[0];
  const brand = firstDigit === '4' ? 'visa' : firstDigit === '5' ? 'mastercard' : firstDigit === '6' ? 'rupay' : firstDigit === '3' ? 'amex' : 'visa';

  // Masked card number: 4577 XXXXXX 9052
  const maskedCard = cardDigits.length >= 8
    ? `${cardDigits.slice(0, 4)} XXXXXX ${cardDigits.slice(-4)}`
    : cardDigits;

  // Random last 2 digits for phone
  const phoneLastTwo = useRef(Math.floor(10 + Math.random() * 90)).current;

  // Current date formatted
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  // Amount formatted
  const amountStr = `₹${amount.toLocaleString('en-IN')}.00`;

  // BIN lookup on mount
  useEffect(() => {
    const bin = cardDigits.slice(0, 6);
    if (bin.length >= 6) {
      fetch(`https://lookup.binlist.net/${bin}`, { headers: { 'Accept-Version': '3' } })
        .then((r) => r.ok ? r.json() : {})
        .then((data) => {
          setBinInfo({
            bank: data.bank?.name || 'Unknown Bank',
            scheme: data.scheme || brand,
            country: data.country?.name || '',
          });
        })
        .catch(() => setBinInfo({ bank: 'Unknown Bank', scheme: brand }));
    }
  }, [cardDigits, brand]);

  // Timer countdown
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [onExpire]);

  // Format timer as M:SS
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timerStr = `${mins}:${secs.toString().padStart(2, '0')}`;

  // Card brand logo URL
  const brandLogos: Record<string, string> = {
    visa: 'https://cdn.razorpay.com/card-networks/visa.svg',
    mastercard: 'https://cdn.razorpay.com/card-networks/mastercard.svg',
    rupay: 'https://cdn.razorpay.com/card-networks/rupay.svg',
    amex: 'https://cdn.razorpay.com/card-networks/amex.svg',
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      style={{
        backgroundColor: '#FFFFFF',
        fontFamily: 'Arial, Helvetica, sans-serif',
        color: '#333',
      }}
    >
      <div
        style={{
          maxWidth: '450px',
          margin: '0 auto',
          minHeight: '100vh',
          padding: '0',
        }}
      >
        {/* ── Top logo bar ─────────────────────────────────────────── */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 24px',
            borderBottom: '1px solid #E5E7EB',
            backgroundColor: '#FFFFFF',
          }}
        >
          {/* Left: Card brand logo */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <img
              src={brandLogos[brand]}
              alt={brand}
              style={{ height: '24px', width: 'auto' }}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>

          {/* Right: Bank logo/name */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                backgroundColor: '#164c92',
                color: '#FFFFFF',
                padding: '4px 12px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              {binInfo.bank || 'Bank'}
            </div>
          </div>
        </div>

        {/* ── Merchant Details table ──────────────────────────────── */}
        <div style={{ padding: '20px 24px 0' }}>
          <h1
          style={{
            fontSize: '16px',
            fontWeight: 700,
            color: '#164c92',
            textAlign: 'center',
            marginBottom: '12px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
          >
            Merchant Details
          </h1>

          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px',
              marginBottom: '20px',
            }}
          >
            <tbody>
              <tr style={{ backgroundColor: '#F3F4F6' }}>
                <td style={{ padding: '8px 12px', fontWeight: 600, color: '#555' }}>Merchant Name</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600 }}>Najim.Sales</td>
              </tr>
              <tr style={{ borderTop: '1px solid #E5E7EB' }}>
                <td style={{ padding: '8px 12px', color: '#555' }}>Date</td>
                <td style={{ padding: '8px 12px', textAlign: 'right' }}>{dateStr} {timeStr}</td>
              </tr>
              <tr style={{ borderTop: '1px solid #E5E7EB' }}>
                <td style={{ padding: '8px 12px', color: '#555' }}>Card Number</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'monospace' }}>{maskedCard}</td>
              </tr>
              <tr style={{ borderTop: '1px solid #E5E7EB' }}>
                <td style={{ padding: '8px 12px', color: '#555' }}>Amount</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: '#164c92' }}>{amountStr}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* ── Authenticate Transaction ──────────────────────────────── */}
        <div style={{ padding: '0 24px' }}>
          <h2
            style={{
              fontSize: '18px',
              fontWeight: 700,
              color: '#164c92',
              textAlign: 'center',
              marginBottom: '16px',
            }}
          >
            Authenticate Transaction
          </h2>

          {/* OTP success message */}
          <div
            style={{
              backgroundColor: '#F0FDF4',
              border: '1px solid #BBF7D0',
              borderRadius: '6px',
              padding: '12px 16px',
              fontSize: '12px',
              color: '#166534',
              lineHeight: 1.6,
              marginBottom: '16px',
              textAlign: 'center',
            }}
          >
            Successfully sent the One Time Password to your Registered Mobile Number XXXXXXX{phoneLastTwo}.
            You are paying to merchant Najim.Sales the amount of {amountStr} on {dateStr}.
          </div>

          {/* OTP input */}
          <div style={{ marginBottom: '12px' }}>
            <input
              type="password"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter OTP Here"
              maxLength={6}
              style={{
                width: '100%',
                height: '44px',
                border: '1px solid #D1D5DB',
                borderRadius: '6px',
                padding: '0 16px',
                fontSize: '16px',
                textAlign: 'center',
                outline: 'none',
                letterSpacing: '0.5em',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => { e.target.style.borderColor = '#164c92'; }}
              onBlur={(e) => { e.target.style.borderColor = '#D1D5DB'; }}
            />
          </div>

          {/* Resend OTP — centered */}
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); }}
              style={{
                color: '#164c92',
                fontSize: '13px',
                textDecoration: 'underline',
                cursor: 'pointer',
              }}
            >
              Resend OTP
            </a>
          </div>

          {/* Buttons — centered, side by side */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '24px' }}>
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); }}
              style={{
                flex: '0 1 160px',
                height: '44px',
                border: '2px solid #164c92',
                backgroundColor: '#FFFFFF',
                color: '#164c92',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              CANCEL
            </button>
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); }}
              style={{
                flex: '0 1 160px',
                height: '44px',
                border: 'none',
                backgroundColor: '#164c92',
                color: '#FFFFFF',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              CONFIRM
            </button>
          </div>
        </div>

        {/* ── Timer at bottom ───────────────────────────────────────── */}
        <div
          style={{
            textAlign: 'center',
            padding: '16px 24px 24px',
            fontSize: '12px',
            color: '#666',
          }}
        >
          This page automatically time out after{' '}
          <span style={{ fontWeight: 700, color: timeLeft < 30 ? '#EF4444' : '#164c92' }}>
            {timerStr}
          </span>{' '}
          seconds
        </div>
      </div>
    </div>
  );
}
