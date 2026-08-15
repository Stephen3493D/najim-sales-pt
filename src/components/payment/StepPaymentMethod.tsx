'use client';

import { useState } from 'react';

interface StepPaymentMethodProps {
  selected: string | null;
  onSelect: (method: string) => void;
}

/**
 * EXACT Razorpay payment methods page — copied 1:1 from Razorpay's
 * production checkout DOM (payment-modes-clean.txt analysis).
 *
 * Structure (top to bottom):
 * 1. "Payment Options" title (h3, font-heading text-2xl font-semibold)
 *    + account-menu-btn (h-8 w-8 rounded-xl bg-on-surface/10)
 * 2. "Available Offers" label + horizontal scroller with offer chips
 *    (rounded-[2rem] h-9 cards with bank logo + offer text)
 * 3. "All Payment Options" label
 * 4. Rounded-xl border container with radio list:
 *    - UPI (active by default) — with stacked app icons + "2 Offers" badge
 *      Expanded: QR code block + "Show QR" button + "Scan the QR" heading + UPI app icons row
 *    - Cards — with VISA/Mastercard/RuPay/Amex stacked icons
 *    - EMI — with AMEX/AUBL/BARB/FDRL bank icons + cashback offer
 *    - Cash on Delivery — with "Pay ₹8,699 now, rest on delivery" badge
 *    - Netbanking — with HDFC/ICIC/KKBK/UTIB bank icons
 *    - Wallet — with amazonpay/mobikwik/airtelmoney/olamoney icons
 *    - Pay Later — with amazonpay icon
 */
export default function StepPaymentMethod({ selected, onSelect }: StepPaymentMethodProps) {
  const [expanded, setExpanded] = useState<string>('upi'); // UPI open by default
  const [showQr, setShowQr] = useState(false);

  const toggle = (method: string) => setExpanded(expanded === method ? '' : method);

  return (
    <div
      data-testid="screen-container"
      id="payments-options-screen"
      className="mx-auto flex w-full grow flex-col p-5"
      style={{ maxWidth: '440px' }}
    >
      {/* === Title row === */}
      <div className="flex items-center justify-between">
        <h3
          className="mb-4 font-heading text-2xl font-semibold text-on-surface d:hidden"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '24px',
            fontWeight: 600,
            color: 'var(--rz-on-surface)',
          }}
        >
          Payment Options
        </h3>
        <div className="mb-3 flex d:hidden ml-auto">
          <button
            type="button"
            data-testid="account-menu-btn"
            className="flex h-8 w-8 cursor-pointer appearance-none items-center justify-center rounded-xl p-2"
            style={{ backgroundColor: 'rgba(11, 20, 55, 0.1)' }}
            aria-label="Account options"
          >
            <AccountIcon />
          </button>
        </div>
      </div>

      {/* === Available Offers section === */}
      <div data-testid="offer-container" className="flex flex-col">
        <div data-testid="offer-scroller" className="mb-6 flex flex-col">
          <div className="flex justify-between font-medium">
            <div
              className="text-on-surface text-opacity-70"
              style={{ color: 'var(--rz-on-surface)', opacity: 0.7, fontSize: '14px', fontWeight: 500 }}
            >
              Available Offers
            </div>
          </div>
          <div
            className="no-scrollbar -mx-5 flex cursor-pointer flex-nowrap items-start overflow-x-scroll px-5 pb-1 -mt-1 pt-4"
            style={{ scrollbarWidth: 'none' }}
          >
            {/* Offer card 1 — IDFC Bank cashback */}
            <button
              className="group appearance-none mr-3 flex-none rounded-lg last:mr-0"
              style={{ width: 'calc(100% - 8.25rem)' }}
              type="button"
            >
              <div
                data-testid="offer-card-offer_TFXJzGXW1fNNwe"
                className="relative box-content flex h-9 rounded-[2rem] border border-transparent text-sm font-medium"
                style={{ backgroundColor: 'var(--rz-primary-25)' }}
              >
                <div className="flex h-9 w-full">
                  <div className="flex min-w-9 items-center justify-center pl-1">
                    <div
                      className="box-content flex size-5 items-center justify-center rounded-full border bg-surface-0 p-1"
                      style={{ borderColor: 'rgba(11, 20, 55, 0.1)' }}
                    >
                      <img
                        src="https://cdn.razorpay.com/bank/HSBC.gif"
                        alt="IDFB"
                        className="object-contain rounded-full"
                        style={{ width: '18px', height: '18px' }}
                      />
                    </div>
                  </div>
                  <div
                    className="flex w-[calc(100%_-_2.25rem)] flex-col justify-center p-1"
                    style={{ color: 'var(--rz-on-surface)' }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="truncate text-left text-xs">
                        3.5% Cashback on Min Cart Value of Rs 5000 using IDFC FIRST Bank Credit Card EMI Transactions
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </button>

            {/* View all button */}
            <button
              data-testid="view-all-offers"
              className="grow appearance-none"
              style={{ color: 'var(--rz-primary-600)' }}
              type="button"
            >
              <div
                className="relative box-content flex h-9 rounded-[2rem] text-sm font-medium"
                style={{ backgroundColor: 'var(--rz-primary-25)', paddingRight: '12px' }}
              >
                <div className="flex h-9 w-full">
                  <div className="flex items-center justify-center pl-1">
                    <div
                      className="box-content flex size-6 items-center justify-center rounded-full border bg-surface-0"
                      style={{ borderColor: 'rgba(11, 20, 55, 0.1)' }}
                    >
                      <img
                        src="https://cdn.razorpay.com/bank/HSBC.gif"
                        alt=""
                        className="object-contain rounded-full"
                        style={{ width: '18px', height: '18px' }}
                      />
                    </div>
                    <div
                      className="-ml-[10px] box-content flex size-6 items-center justify-center rounded-full border bg-surface-0 text-xs font-semibold"
                      style={{ borderColor: 'rgba(11, 20, 55, 0.1)' }}
                    >
                      +4
                    </div>
                  </div>
                  <div className="flex p-1" style={{ color: 'var(--rz-on-surface)' }}>
                    <div className="flex items-center justify-between">
                      <div
                        className="truncate text-left"
                        style={{ color: 'var(--rz-primary-600)' }}
                      >
                        View all
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* === All Payment Options === */}
      <div
        className="my-3 text-base font-medium text-on-surface/70"
        style={{ color: 'var(--rz-on-surface)', opacity: 0.7, fontSize: '16px', fontWeight: 500, marginTop: '12px', marginBottom: '12px' }}
      >
        All Payment Options
      </div>

      <div className="overflow-hidden rounded-xl border bg-surface" style={{ borderColor: 'rgba(11, 20, 55, 0.1)', backgroundColor: 'var(--rz-surface)' }}>
        {/* === UPI (active by default) === */}
        <RadioItem
          method="upi"
          title="UPI"
          icon={<UpiIcon />}
          isActive={selected === 'upi'}
          isExpanded={expanded === 'upi'}
          onSelect={() => { onSelect('upi'); toggle('upi'); }}
          stackedLogos={[
            'https://cdn.razorpay.com/app/googlepay.svg',
            'https://cdn.razorpay.com/app/phonepe.svg',
            'https://cdn.razorpay.com/app/popclubapp.svg',
            'https://cdn.razorpay.com/app/paytm.svg',
          ]}
          offerBadge="2 Offers"
          expandedContent={
            <QrCodeBlock
              showQr={showQr}
              onShowQr={() => setShowQr(true)}
            />
          }
        />

        {/* === Cards === */}
        <RadioItem
          method="card"
          title="Cards"
          icon={<CardIcon />}
          isActive={selected === 'card'}
          isExpanded={expanded === 'card'}
          onSelect={() => { onSelect('card'); toggle('card'); }}
          stackedLogos={[
            'https://cdn.razorpay.com/card-networks/visa.svg',
            'https://cdn.razorpay.com/card-networks/mastercard.svg',
            'https://cdn.razorpay.com/card-networks/rupay.svg',
            'https://cdn.razorpay.com/card-networks/amex.svg',
          ]}
        />

        {/* === EMI === */}
        <RadioItem
          method="emi"
          title="EMI"
          icon={<EmiIcon />}
          isActive={selected === 'emi'}
          isExpanded={expanded === 'emi'}
          onSelect={() => { onSelect('emi'); toggle('emi'); }}
          stackedLogos={[
            'https://cdn.razorpay.com/bank/AMEX.gif',
            'https://cdn.razorpay.com/bank/AUBL.gif',
            'https://cdn.razorpay.com/bank/BARB.gif',
            'https://cdn.razorpay.com/bank/FDRL.gif',
          ]}
          offerBadge="3.5% Cashback up to Rs 3000 on Min Cart Value of Rs 5000 using IDFC FIRST Bank Credit Card EMI Transactions"
        />

        {/* === Cash on Delivery === */}
        <CodItem
          method="cod"
          isActive={selected === 'cod'}
          onSelect={() => onSelect('cod')}
        />

        {/* === Netbanking === */}
        <RadioItem
          method="netbanking"
          title="Netbanking"
          icon={<NetbankingIcon />}
          isActive={selected === 'netbanking'}
          isExpanded={expanded === 'netbanking'}
          onSelect={() => { onSelect('netbanking'); toggle('netbanking'); }}
          stackedLogos={[
            'https://cdn.razorpay.com/bank/HDFC.gif',
            'https://cdn.razorpay.com/bank/ICIC.gif',
            'https://cdn.razorpay.com/bank/KKBK.gif',
            'https://cdn.razorpay.com/bank/UTIB.gif',
          ]}
        />

        {/* === Wallet === */}
        <RadioItem
          method="wallet"
          title="Wallet"
          icon={<WalletIcon />}
          isActive={selected === 'wallet'}
          isExpanded={expanded === 'wallet'}
          onSelect={() => { onSelect('wallet'); toggle('wallet'); }}
          stackedLogos={[
            'https://cdn.razorpay.com/wallet-sq/amazonpay.png',
            'https://cdn.razorpay.com/wallet-sq/mobikwik.png',
            'https://cdn.razorpay.com/wallet-sq/airtelmoney.png',
            'https://cdn.razorpay.com/wallet-sq/olamoney.png',
          ]}
        />

        {/* === Pay Later === */}
        <RadioItem
          method="paylater"
          title="Pay Later"
          icon={<PayLaterIcon />}
          isActive={selected === 'paylater'}
          isExpanded={expanded === 'paylater'}
          onSelect={() => { onSelect('paylater'); toggle('paylater'); }}
          stackedLogos={[
            'https://cdn.razorpay.com/paylater-sq/amazonpay.svg',
          ]}
        />
      </div>
    </div>
  );
}

/* ============================================================
   Sub-components — exact Razorpay DOM structure
   ============================================================ */

interface RadioItemProps {
  method: string;
  title: string;
  icon: React.ReactNode;
  isActive: boolean;
  isExpanded: boolean;
  onSelect: () => void;
  stackedLogos?: string[];
  offerBadge?: string;
  expandedContent?: React.ReactNode;
}

function RadioItem({
  method,
  title,
  icon,
  isActive,
  isExpanded,
  onSelect,
  stackedLogos = [],
  offerBadge,
  expandedContent,
}: RadioItemProps) {
  return (
    <div>
      <label className="relative cursor-pointer">
        <input
          className="peer pointer-events-none absolute -z-10 h-full w-full opacity-0"
          type="radio"
          required
          name="radio-1"
          checked={isActive}
          onChange={onSelect}
        />
        <div className="text-base empty:hidden">
          <div
            className={`relative flex min-h-12 cursor-pointer items-center gap-3 px-4 py-3 d:gap-4 d:py-4 border-on-surface/10 bg-surface text-on-surface hover:bg-surface-50 active:bg-surface-50 ${
              method !== 'upi' ? 'border-t' : ''
            }`}
            data-value={method}
            data-index="-1"
            data-testid={method}
            data-active={isActive ? '1' : '0'}
            style={{
              borderColor: method !== 'upi' ? 'rgba(11, 20, 55, 0.1)' : undefined,
              backgroundColor: isActive ? 'var(--rz-surface-50)' : 'var(--rz-surface)',
              color: 'var(--rz-on-surface)',
              minHeight: '48px',
            }}
            onClick={onSelect}
          >
            {/* Icon */}
            <span
              className="inline-flex h-4 items-center text-icon"
              style={{ width: '18px', height: '18px' }}
            >
              {icon}
            </span>

            {/* Title + stacked logos + offer */}
            <div className="mr-auto flex flex-col truncate text-on-surface">
              <span className="flex items-center">
                <span
                  className="mr-1 truncate font-medium"
                  data-testid={title}
                  style={{ color: 'var(--rz-on-surface)', fontSize: '16px', fontWeight: 500 }}
                >
                  {title}
                </span>

                {/* Stacked app/bank logos */}
                {stackedLogos.length > 0 && (
                  <div className="flex" data-testid="instrument-stack">
                    {stackedLogos.map((src, i) => (
                      <div
                        key={src}
                        className={`flex items-center justify-center rounded-full border bg-surface-0 ${
                          i < stackedLogos.length - 1 ? '-mr-[6px]' : ''
                        }`}
                        style={{
                          borderColor: 'rgba(11, 20, 55, 0.05)',
                          height: '22px',
                          width: '22px',
                        }}
                      >
                        <img
                          src={src}
                          alt={src.split('/').pop() || ''}
                          className="object-contain"
                          style={{ height: '12px', width: '12px' }}
                          loading="lazy"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </span>

              {/* Offer badge */}
              {offerBadge && (
                <div
                  data-testid="inline-offer-text"
                  className="mt-0.5 w-fit max-w-full rounded-xl px-2 py-1 text-sm font-medium truncate"
                  style={{
                    backgroundColor: '#00A25117',
                    color: '#059669',
                    fontSize: '14px',
                  }}
                >
                  {offerBadge}
                </div>
              )}
            </div>

            {/* Chevron on right */}
            <div className="flex items-center" slot="after">
              <span
                className="inline-flex h-4 items-center transition-all"
                style={{
                  transform: isExpanded ? 'rotate(180deg)' : 'rotate(-90deg)',
                }}
              >
                <ChevronDownIcon />
              </span>
            </div>
          </div>
        </div>
      </label>

      {/* Expanded content (UPI only) */}
      {isExpanded && expandedContent}
    </div>
  );
}

/* QR Code block — exact Razorpay structure for UPI section */
function QrCodeBlock({ showQr, onShowQr }: { showQr: boolean; onShowQr: () => void }) {
  return (
    <div data-testid="upi-options" className="bg-surface-10" style={{ backgroundColor: 'var(--rz-primary-25)' }}>
      <div data-testid="upi-qr-container" className="rounded-xl bg-surface-10" style={{ backgroundColor: 'var(--rz-primary-25)' }}>
        <div className="flex h-[140px] p-3 pl-4">
          {/* Left — QR code with Show QR overlay */}
          <span className="flex min-w-[7.5rem] shrink-0 flex-col items-center self-center">
            <button
              type="submit"
              className="relative rounded-lg bg-surface-950/40"
              style={{ backgroundColor: 'rgba(11, 20, 55, 0.4)' }}
              onClick={(e) => { e.preventDefault(); if (!showQr) onShowQr(); }}
            >
              {/* QR code box (blurred until Show QR clicked) */}
              <div
                className={`bg-contain ${!showQr ? 'opacity-50 blur-[1px]' : ''}`}
                style={{ height: '7.5rem', width: '7.5rem' }}
              >
                <QrCodeSvg />
              </div>

              {/* Show QR button overlay */}
              {!showQr && (
                <span
                  name="generateQR"
                  className="absolute bottom-0 left-1/2 right-0 top-0 m-auto flex h-9 h-fit w-[72px] -translate-x-1/2 items-center justify-center gap-1 rounded-xl border bg-surface py-1 text-xs font-semibold text-on-surface-50"
                  style={{
                    borderColor: 'rgba(41, 80, 218, 0.15)',
                    backgroundColor: 'var(--rz-surface)',
                    color: 'var(--rz-on-surface-50)',
                    fontSize: '12px',
                  }}
                >
                  Show QR
                </span>
              )}
            </button>
          </span>

          {/* Right — "Scan the QR using any UPI App" + app icons */}
          <div className="ml-6 flex w-full flex-col items-center justify-center">
            <div className="flex h-full w-full flex-col justify-center gap-3">
              <h4
                className="text-base font-semibold text-on-surface/50 d:text-xs"
                style={{ color: 'var(--rz-on-surface)', opacity: 0.5, fontSize: '16px', fontWeight: 600 }}
              >
                Scan the QR using any UPI App
              </h4>

              <div className="flex gap-3">
                <span>
                  <img className="h-auto w-6" src="https://cdn.razorpay.com/app/popclubapp.svg" alt="POP UPI icon" />
                </span>
                <span>
                  <img className="h-auto w-6" src="https://cdn.razorpay.com/app/googlepay.svg" alt="Google Pay icon" />
                </span>
                <span>
                  <img className="h-auto w-6" src="https://cdn.razorpay.com/app/cred_circle.png" alt="CRED icon" />
                </span>
                <span>
                  <img className="h-auto w-6" src="https://checkout-static-next.razorpay.com/build/assets/images/phonepe.e101f376.svg" alt="PhonePe icon" />
                </span>
                <span>
                  <img className="h-auto w-6" src="https://cdn.razorpay.com/app/amazonpay.svg" alt="Amazon icon" />
                </span>
                <span className="h-6 w-6 overflow-hidden rounded-full">
                  <img className="h-auto w-6" src="https://cdn.razorpay.com/app/navi.png" alt="Navi icon" />
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="empty:hidden">
                  <div className="flex flex-col empty:hidden">
                    <div
                      data-testid="inline-offer-text"
                      className="mt-0.5 w-fit max-w-full rounded-xl px-2 py-1 text-sm font-medium border"
                      style={{
                        backgroundColor: '#00A25117',
                        color: '#059669',
                        fontSize: '14px',
                        borderColor: 'rgba(5, 150, 105, 0.2)',
                      }}
                    >
                      2 Offers
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Cash on Delivery — special layout with inline offer badge */
function CodItem({ method, isActive, onSelect }: { method: string; isActive: boolean; onSelect: () => void }) {
  return (
    <label className="relative cursor-pointer">
      <input
        className="peer pointer-events-none absolute -z-10 h-full w-full opacity-0"
        type="radio"
        required
        name="radio-1"
        checked={isActive}
        onChange={onSelect}
      />
      <div className="text-base empty:hidden">
        <div
          className={`relative flex cursor-pointer items-center gap-4 px-4 py-0 empty:hidden border-on-surface/10 text-on-surface hover:bg-surface-50 active:bg-surface-50 border-t`}
          style={{ borderColor: 'rgba(11, 20, 55, 0.1)' }}
          data-value={method}
          data-index="-1"
          data-testid={method}
          data-active={isActive ? '1' : '0'}
          onClick={onSelect}
        >
          <div className="flex min-w-0 grow flex-col">
            <div className="flex items-center justify-between py-2 font-medium">
              <div className="flex items-center gap-3.5">
                <span
                  className="inline-flex h-4 items-center d:hidden"
                  style={{ width: '16px', height: '16px', color: 'var(--rz-primary-600)' }}
                >
                  <CashIcon />
                </span>
                <div className="flex flex-col font-medium leading-5">
                  <span style={{ color: 'var(--rz-on-surface)' }}>Cash on Delivery</span>
                  <span
                    className="mt-0.5 w-fit max-w-full font-medium rounded-xl px-2 py-1 text-sm"
                    style={{ backgroundColor: '#00A25117', color: '#059669', fontSize: '14px' }}
                  >
                    Pay ₹8,699 now, rest on delivery
                  </span>
                </div>
              </div>
              <div className="flex items-center empty:hidden d:hidden">
                <span className="inline-flex h-4 items-center -mr-1">
                  <span
                    className="size-4 transition-all"
                    style={{ transform: 'rotate(270deg)' }}
                  >
                    <ChevronDownIcon />
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </label>
  );
}

/* ============================================================
   Inline SVG icons (Razorpay style — outline, neutral gray)
   ============================================================ */

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 9 L12 15 L18 9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path
        d="M4 20 c0-4 4-6 8-6 s8 2 8 6"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function UpiIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M14 4 L4 14 a4 4 0 0 0 5.66 5.66 L20 9.66"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M9 14 L11 14 L11 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M2 10 H22" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function EmiIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M7 9 H17 M7 13 H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2" y="6" width="20" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function NetbankingIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 10 L12 4 L21 10"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="5" y="10" width="14" height="10" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M3 10 H21" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="16" cy="14" r="1.5" fill="currentColor" />
    </svg>
  );
}

function PayLaterIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path
        d="M12 7 V12 L16 14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/* Stylized QR code SVG (since we can't fetch real QR) */
function QrCodeSvg() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 120 120" fill="none" aria-label="UPI QR Code">
      <rect width="120" height="120" fill="white" />
      {/* Corner markers */}
      <rect x="6" y="6" width="30" height="30" fill="#0B1437" />
      <rect x="12" y="12" width="18" height="18" fill="white" />
      <rect x="18" y="18" width="6" height="6" fill="#0B1437" />
      <rect x="84" y="6" width="30" height="30" fill="#0B1437" />
      <rect x="90" y="12" width="18" height="18" fill="white" />
      <rect x="96" y="18" width="6" height="6" fill="#0B1437" />
      <rect x="6" y="84" width="30" height="30" fill="#0B1437" />
      <rect x="12" y="90" width="18" height="18" fill="white" />
      <rect x="18" y="96" width="6" height="6" fill="#0B1437" />
      {/* Data dots */}
      <g fill="#0B1437">
        <rect x="42" y="6" width="6" height="6" />
        <rect x="54" y="6" width="6" height="6" />
        <rect x="66" y="6" width="6" height="6" />
        <rect x="48" y="12" width="6" height="6" />
        <rect x="60" y="12" width="6" height="6" />
        <rect x="72" y="12" width="6" height="6" />
        <rect x="42" y="18" width="6" height="6" />
        <rect x="54" y="18" width="6" height="6" />
        <rect x="66" y="18" width="6" height="6" />
        <rect x="6" y="42" width="6" height="6" />
        <rect x="18" y="42" width="6" height="6" />
        <rect x="30" y="42" width="6" height="6" />
        <rect x="42" y="42" width="6" height="6" />
        <rect x="54" y="42" width="6" height="6" />
        <rect x="66" y="42" width="6" height="6" />
        <rect x="78" y="42" width="6" height="6" />
        <rect x="90" y="42" width="6" height="6" />
        <rect x="102" y="42" width="6" height="6" />
        <rect x="12" y="48" width="6" height="6" />
        <rect x="24" y="48" width="6" height="6" />
        <rect x="48" y="48" width="6" height="6" />
        <rect x="60" y="48" width="6" height="6" />
        <rect x="72" y="48" width="6" height="6" />
        <rect x="84" y="48" width="6" height="6" />
        <rect x="96" y="48" width="6" height="6" />
        <rect x="108" y="48" width="6" height="6" />
        <rect x="6" y="54" width="6" height="6" />
        <rect x="30" y="54" width="6" height="6" />
        <rect x="42" y="54" width="6" height="6" />
        <rect x="66" y="54" width="6" height="6" />
        <rect x="78" y="54" width="6" height="6" />
        <rect x="90" y="54" width="6" height="6" />
        <rect x="102" y="54" width="6" height="6" />
        <rect x="18" y="60" width="6" height="6" />
        <rect x="42" y="60" width="6" height="6" />
        <rect x="54" y="60" width="6" height="6" />
        <rect x="72" y="60" width="6" height="6" />
        <rect x="84" y="60" width="6" height="6" />
        <rect x="96" y="60" width="6" height="6" />
        <rect x="108" y="60" width="6" height="6" />
        <rect x="6" y="66" width="6" height="6" />
        <rect x="24" y="66" width="6" height="6" />
        <rect x="36" y="66" width="6" height="6" />
        <rect x="48" y="66" width="6" height="6" />
        <rect x="66" y="66" width="6" height="6" />
        <rect x="78" y="66" width="6" height="6" />
        <rect x="90" y="66" width="6" height="6" />
        <rect x="102" y="66" width="6" height="6" />
        <rect x="42" y="72" width="6" height="6" />
        <rect x="54" y="72" width="6" height="6" />
        <rect x="66" y="72" width="6" height="6" />
        <rect x="84" y="72" width="6" height="6" />
        <rect x="96" y="72" width="6" height="6" />
        <rect x="108" y="72" width="6" height="6" />
        <rect x="42" y="84" width="6" height="6" />
        <rect x="54" y="84" width="6" height="6" />
        <rect x="66" y="84" width="6" height="6" />
        <rect x="78" y="84" width="6" height="6" />
        <rect x="90" y="84" width="6" height="6" />
        <rect x="102" y="84" width="6" height="6" />
        <rect x="42" y="90" width="6" height="6" />
        <rect x="60" y="90" width="6" height="6" />
        <rect x="72" y="90" width="6" height="6" />
        <rect x="84" y="90" width="6" height="6" />
        <rect x="96" y="90" width="6" height="6" />
        <rect x="108" y="90" width="6" height="6" />
        <rect x="48" y="96" width="6" height="6" />
        <rect x="60" y="96" width="6" height="6" />
        <rect x="78" y="96" width="6" height="6" />
        <rect x="90" y="96" width="6" height="6" />
        <rect x="102" y="96" width="6" height="6" />
        <rect x="42" y="102" width="6" height="6" />
        <rect x="54" y="102" width="6" height="6" />
        <rect x="66" y="102" width="6" height="6" />
        <rect x="84" y="102" width="6" height="6" />
        <rect x="96" y="102" width="6" height="6" />
        <rect x="108" y="102" width="6" height="6" />
        <rect x="48" y="108" width="6" height="6" />
        <rect x="60" y="108" width="6" height="6" />
        <rect x="72" y="108" width="6" height="6" />
        <rect x="84" y="108" width="6" height="6" />
        <rect x="96" y="108" width="6" height="6" />
        <rect x="102" y="108" width="6" height="6" />
      </g>
      {/* Center UPI logo */}
      <rect x="48" y="48" width="24" height="24" fill="white" />
      <text
        x="60"
        y="66"
        textAnchor="middle"
        fontSize="12"
        fontWeight="bold"
        fill="#2950DA"
        fontFamily="sans-serif"
      >
        UPI
      </text>
    </svg>
  );
}
