'use client';

import { useEffect, useMemo } from 'react';
import { Download, Check, Calendar, Clock, Video, BookOpen, Award, User } from 'lucide-react';

interface StepPaymentConfirmationProps {
  amount: number;
  email: string;
  paymentId: string;
  paymentMethod: string;
  cardData: { cardNumber: string; expiry: string; cvv: string; name: string } | null;
  onDone: () => void;
}

export default function StepPaymentConfirmation({
  amount,
  email,
  paymentId,
  paymentMethod,
  cardData,
  onDone,
}: StepPaymentConfirmationProps) {
  const timestamp = useMemo(() => {
    return new Date().toLocaleString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true,
    });
  }, []);

  // Approved payment: send the customer back to the DiskPro landing page.
  useEffect(() => {
    const t = setTimeout(onDone, 6000);
    return () => clearTimeout(t);
  }, [onDone]);

  const maskedCard = cardData?.cardNumber
    ? cardData.cardNumber.replace(/\D/g, '').slice(0, 4) + ' XXXXXX ' + cardData.cardNumber.replace(/\D/g, '').slice(-4)
    : 'N/A';

  const handleDownloadReceipt = () => {
    const receipt = `
Navi Technologies Limited Cyber Academy
Payment Receipt
========================

Plan: DiskPro Membership
Cohort: 07
Duration: 6 Months (200+ live hours)
Start Date: As per cohort schedule
Format: Live online classes + recorded sessions
Includes: 50+ labs, capstone engagements, certification prep

Payment Details:
  Amount: INR ${amount.toLocaleString('en-IN')}.00
  Payment ID: ${paymentId}
  Payment Method: ${paymentMethod === 'card' ? 'Card' : 'UPI'}
  Card: ${maskedCard}
  Date: ${timestamp}
  Email: ${email}
  Student Name: ${cardData?.name || 'N/A'}

Status: PAID ✓

========================
Navi Technologies Limited Cyber Academy
https://najim-sales-pt.onrender.com
Secured by Razorpay
`;
    const blob = new Blob([receipt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${paymentId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      style={{ backgroundColor: '#0B0D0F', fontFamily: 'Inter, -apple-system, sans-serif' }}
    >
      <div style={{ maxWidth: '420px', margin: '0 auto', minHeight: '100vh', padding: '20px 16px 40px' }}>
        {/* Success banner */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '12px 16px', borderRadius: '12px',
          backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)',
          marginBottom: '20px',
        }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '50%',
            backgroundColor: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Check size={18} color='#FFFFFF' strokeWidth={3} />
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#10B981' }}>Payment Successful</div>
            <div style={{ fontSize: '12px', color: '#6B7280' }}>{timestamp}</div>
          </div>
        </div>

        {/* Course details card */}
        <div style={{
          backgroundColor: '#111418', borderRadius: '12px', padding: '20px',
          border: '1px solid #1F242A', marginBottom: '16px',
        }}>
          <h2 style={{
            fontSize: '18px', fontWeight: 700, color: '#FFFFFF', marginBottom: '16px',
          }}>
            Course Details
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <DetailRow icon={<BookOpen size={16} color='#5B8CFF' />} label='Plan' value='DiskPro Membership' />
            <DetailRow icon={<Calendar size={16} color='#5B8CFF' />} label='Duration' value='6 Months · 200+ live hours' />
            <DetailRow icon={<Video size={16} color='#5B8CFF' />} label='Format' value='Live online + recorded sessions' />
            <DetailRow icon={<Clock size={16} color='#5B8CFF' />} label='Start Date' value='As per Cohort 07 schedule' />
            <DetailRow icon={<Award size={16} color='#5B8CFF' />} label='Includes' value='50+ labs, capstones, cert prep' />
          </div>
        </div>

        {/* Payment summary card */}
        <div style={{
          backgroundColor: '#111418', borderRadius: '12px', padding: '20px',
          border: '1px solid #1F242A', marginBottom: '16px',
        }}>
          <h2 style={{
            fontSize: '18px', fontWeight: 700, color: '#FFFFFF', marginBottom: '16px',
          }}>
            Payment Summary
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <SummaryRow label='Amount' value={`INR ${amount.toLocaleString('en-IN')}.00`} />
            <SummaryRow label='Payment ID' value={paymentId} mono />
            <SummaryRow label='Method' value={paymentMethod === 'card' ? 'Card' : 'UPI'} />
            <SummaryRow label='Card' value={maskedCard} mono />
            <SummaryRow label='Date' value={timestamp} />
            <SummaryRow label='Name' value={cardData?.name || 'N/A'} />
            <SummaryRow label='Email' value={email} />
          </div>
        </div>

        {/* Download receipt button */}
        <button
          onClick={handleDownloadReceipt}
          style={{
            width: '100%', height: '52px', borderRadius: '12px',
            backgroundColor: '#5B8CFF', color: '#0B0D0F',
            fontSize: '16px', fontWeight: 700, border: 'none',
            cursor: 'pointer', display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: '8px', marginBottom: '12px',
          }}
        >
          <Download size={20} color='#0B0D0F' />
          Download Receipt
        </button>

        {/* Done button */}
        <button
          onClick={onDone}
          style={{
            width: '100%', height: '48px', borderRadius: '12px',
            backgroundColor: 'transparent', color: '#6B7280',
            fontSize: '15px', fontWeight: 600, border: '1px solid #1F242A',
            cursor: 'pointer',
          }}
        >
          Back to Home
        </button>

        {/* Brand footer */}
        <div style={{
          textAlign: 'center', marginTop: '24px',
        }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF' }}>
            Disk<span style={{ color: '#5B8CFF' }}>Pro</span>
          </div>
          <div style={{ fontSize: '10px', color: '#444', marginTop: '4px' }}>
            Secured by Razorpay
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
      <div style={{ flexShrink: 0, marginTop: '2px' }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '11px', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.03em', marginBottom: '2px' }}>{label}</div>
        <div style={{ fontSize: '14px', color: '#FFFFFF', fontWeight: 500 }}>{value}</div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
      <span style={{ fontSize: '13px', color: '#6B7280', flexShrink: 0 }}>{label}</span>
      <span style={{
        fontSize: '13px', color: '#FFFFFF', fontWeight: 500,
        textAlign: 'right', fontFamily: mono ? 'monospace' : 'inherit',
        wordBreak: 'break-all',
      }}>
        {value}
      </span>
    </div>
  );
}
