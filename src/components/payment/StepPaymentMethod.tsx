'use client';

import { useState } from 'react';

interface StepPaymentMethodProps {
  selected: string | null;
  onSelect: (method: string) => void;
}

/**
 * EXACT Razorpay payment modes page — DOM copied 1:1 from razorpay-clean.txt.
 * Only the merchant name changed from "Drogo" to "Najim.Sales".
 *
 * Razorpay class → inline style mapping:
 * - bg-primary → #3D7EFF (header)
 * - bg-surface → #FFFFFF
 * - bg-surface-0 → #FFFFFF
 * - bg-surface-10 → #F9FAFB (light gray)
 * - bg-surface-50 → #F9FAFB
 * - bg-surface-950/40 → rgba(2,6,23,0.4)
 * - bg-cta → #0B1437
 * - bg-cta-hover → #1E293B
 * - bg-primary-25 → #F5F7FE
 * - bg-on-surface/10 → rgba(11,20,55,0.1)
 * - bg-[#00A25117] → rgba(0,162,81,0.09)
 * - border-on-surface/10 → rgba(11,20,55,0.1)
 * - border-on-surface/5 → rgba(11,20,55,0.05)
 * - border-primary-950/5 → rgba(11,20,55,0.05)
 * - border-primary-500/15 → rgba(61,126,255,0.15)
 * - border-success-600/20 → rgba(5,150,105,0.2)
 * - text-on-surface → #0B1437
 * - text-on-surface/70 → rgba(11,20,55,0.7)
 * - text-on-surface/50 → #64748B
 * - text-on-surface/60 → rgba(11,20,55,0.6)
 * - text-on-surface/30 → rgba(11,20,55,0.3)
 * - text-on-cta → #FFFFFF
 * - text-on-primary → #FFFFFF
 * - text-primary-950/60 → rgba(11,20,55,0.6)
 * - text-primary-950 → #0B1437
 * - text-primary-600 → #3D7EFF
 * - text-success-800 → #065F46
 * - text-icon → #6B7280
 * - text-[#768EA7] → #768EA7
 * - text-opacity-70 → opacity 0.7
 * - text-opacity-60 → opacity 0.6
 * - text-opacity-5 → opacity 0.05
 * - text-opacity-10 → opacity 0.1
 * - text-anchor → #2563EB
 */
export default function StepPaymentMethod({ selected, onSelect }: StepPaymentMethodProps) {
  const [expanded, setExpanded] = useState<string>('upi');
  const [showQr, setShowQr] = useState(false);

  const toggle = (method: string) => setExpanded(expanded === method ? '' : method);

  return (
    <>
      {/* screen-container — mx-auto flex w-full grow flex-col p-5 */}
      <div
        data-testid="screen-container"
        id="payments-options-screen"
        className="mx-auto flex w-full grow flex-col"
        style={{
          padding: '20px',
          maxWidth: '440px',
        }}
      >
        {/* flex items-center justify-between */}
        <div className="flex items-center justify-between">
          {/* h3 Payment Options — mb-4 font-heading text-2xl font-semibold text-on-surface */}
          <h3
            style={{
              marginBottom: '16px',
              fontFamily: 'var(--font-display)',
              fontSize: '24px',
              fontWeight: 600,
              color: '#0B1437',
            }}
          >
            Payment Options
          </h3>

          {/* account-menu-btn — mb-3 flex */}
          <div className="mb-3 flex ml-auto">
            <button
              type="button"
              data-testid="account-menu-btn"
              className="flex cursor-pointer appearance-none items-center justify-center"
              style={{
                height: '32px',
                width: '32px',
                borderRadius: '12px',
                padding: '8px',
                backgroundColor: 'rgba(11, 20, 55, 0.1)',
                border: 'none',
              }}
              aria-label="options"
            >
              <OptionsIcon />
            </button>
          </div>
        </div>

        {/* offer-container — flex flex-col */}
        <div data-testid="offer-container" className="flex flex-col">
          {/* offer-scroller — mb-6 flex flex-col */}
          <div data-testid="offer-scroller" className="flex flex-col" style={{ marginBottom: '24px' }}>
            {/* flex justify-between font-medium */}
            <div className="flex justify-between" style={{ fontWeight: 500 }}>
              <div
                style={{
                  color: '#0B1437',
                  opacity: 0.7,
                  fontSize: '14px',
                }}
              >
                Available Offers
              </div>
            </div>

            {/* no-scrollbar -mx-5 flex cursor-pointer flex-nowrap items-start overflow-x-scroll px-5 pb-1 -mt-1 pt-4 */}
            <div
              className="flex cursor-pointer items-start overflow-x-scroll"
              style={{
                marginLeft: '-20px',
                marginRight: '-20px',
                paddingLeft: '20px',
                paddingRight: '20px',
                paddingBottom: '4px',
                marginTop: '-4px',
                paddingTop: '16px',
                flexWrap: 'nowrap',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
              }}
            >
              {/* Offer card 1 — group appearance-none mr-3 w-[calc(100%_-_8.25rem)] flex-none rounded-lg last:mr-0 */}
              <button
                type="button"
                className="group appearance-none flex-none"
                style={{
                  marginRight: '12px',
                  width: 'calc(100% - 8.25rem)',
                    borderRadius: '8px',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  textAlign: 'left',
                }}
              >
                {/* offer-card — relative box-content flex h-9 rounded-[2rem] border border-transparent text-sm font-medium */}
                <div
                  data-testid="offer-card-offer_TFXJzGXW1fNNwe"
                  className="relative box-content flex"
                  style={{
                    height: '36px',
                    borderRadius: '2rem',
                    border: '1px solid transparent',
                    fontSize: '14px',
                    fontWeight: 500,
                    backgroundColor: '#F5F7FE', /* bg-primary-25 */
                  }}
                >
                  {/* flex h-9 w-full */}
                  <div className="flex" style={{ height: '36px', width: '100%' }}>
                    {/* flex min-w-9 items-center justify-center pl-1 */}
                    <div className="flex items-center justify-center" style={{ minWidth: '36px', paddingLeft: '4px' }}>
                      {/* box-content flex size-5 items-center justify-center rounded-full border border-on-surface border-opacity-10 bg-surface-0 p-1 */}
                      <div
                        className="box-content flex items-center justify-center"
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          border: '1px solid rgba(11, 20, 55, 0.1)',
                          backgroundColor: '#FFFFFF',
                          padding: '4px',
                          boxSizing: 'content-box',
                        }}
                      >
                        <img
                          src="https://cdn.razorpay.com/bank/HSBC.gif"
                          alt="IDFB"
                          style={{
                            width: '18px',
                            height: '18px',
                            objectFit: 'contain',
                            borderRadius: '50%',
                          }}
                        />
                      </div>
                    </div>

                    {/* flex w-[calc(100%_-_2.25rem)] flex-col justify-center p-1 text-on-surface */}
                    <div
                      className="flex flex-col justify-center"
                      style={{
                        width: 'calc(100% - 2.25rem)',
                        padding: '4px',
                        color: '#0B1437',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className="truncate text-left"
                          style={{
                            fontSize: '14px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          3.5% Cashback on Min Cart Value of Rs 5000 using IDFC FIRST Bank Credit Card EMI Transactions
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </button>

              {/* View all button — grow appearance-none text-anchor */}
              <button
                data-testid="view-all-offers"
                type="button"
                className="grow appearance-none"
                style={{
                  color: '#2563EB',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  textAlign: 'left',
                }}
              >
                {/* relative box-content flex h-9 rounded-[2rem] bg-primary-25 pr-3 text-sm font-medium */}
                <div
                  className="relative box-content flex"
                  style={{
                    height: '36px',
                    borderRadius: '2rem',
                    backgroundColor: '#F5F7FE',
                    paddingRight: '12px',
                    fontSize: '14px',
                    fontWeight: 500,
                  }}
                >
                  {/* flex h-9 w-full */}
                  <div className="flex" style={{ height: '36px', width: '100%' }}>
                    {/* flex items-center justify-center pl-1 */}
                    <div className="flex items-center justify-center" style={{ paddingLeft: '4px' }}>
                      {/* box-content flex size-6 items-center justify-center rounded-full border border-on-surface border-opacity-10 bg-surface-0 */}
                      <div
                        className="box-content flex items-center justify-center"
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          border: '1px solid rgba(11, 20, 55, 0.1)',
                          backgroundColor: '#FFFFFF',
                          boxSizing: 'content-box',
                        }}
                      >
                        <img
                          src="https://cdn.razorpay.com/bank/HSBC.gif"
                          alt=""
                          style={{
                            width: '18px',
                            height: '18px',
                            objectFit: 'contain',
                            borderRadius: '50%',
                          }}
                        />
                      </div>

                      {/* -ml-[10px] box-content flex size-6 items-center justify-center rounded-full border border-on-surface border-opacity-10 bg-surface-0 text-xs font-semibold */}
                      <div
                        className="box-content flex items-center justify-center"
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          border: '1px solid rgba(11, 20, 55, 0.1)',
                          backgroundColor: '#FFFFFF',
                          marginLeft: '-10px',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#0B1437',
                          boxSizing: 'content-box',
                        }}
                      >
                        +4
                      </div>
                    </div>

                    {/* flex p-1 text-on-surface */}
                    <div className="flex" style={{ padding: '4px', color: '#0B1437' }}>
                      <div className="flex items-center justify-between">
                        <div
                          className="truncate text-left"
                          style={{
                            color: '#2563EB',
                            fontSize: '14px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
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

        {/* my-3 text-base font-medium text-on-surface/70 */}
        <div
          style={{
            marginTop: '12px',
            marginBottom: '12px',
            fontSize: '16px',
            fontWeight: 500,
            color: 'rgba(11, 20, 55, 0.7)',
          }}
        >
          All Payment Options
        </div>

        {/* overflow-hidden rounded-xl border border-on-surface/10 bg-surface */}
        <div
          className="overflow-hidden"
          style={{
            borderRadius: '12px',
            border: '1px solid rgba(11, 20, 55, 0.1)',
            backgroundColor: '#FFFFFF',
          }}
        >
          {/* === UPI (active by default) === */}
          <PaymentMethodRow
            method="upi"
            title="UPI"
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
            isFirst
          />

          {/* === Cards === */}
          <PaymentMethodRow
            method="card"
            title="Cards"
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
          <PaymentMethodRow
            method="emi"
            title="EMI"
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
          <CodRow
            isActive={selected === 'cod'}
            onSelect={() => onSelect('cod')}
          />

          {/* === Netbanking === */}
          <PaymentMethodRow
            method="netbanking"
            title="Netbanking"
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
          <PaymentMethodRow
            method="wallet"
            title="Wallet"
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
          <PaymentMethodRow
            method="paylater"
            title="Pay Later"
            isActive={selected === 'paylater'}
            isExpanded={expanded === 'paylater'}
            onSelect={() => { onSelect('paylater'); toggle('paylater'); }}
            stackedLogos={[
              'https://cdn.razorpay.com/paylater-sq/amazonpay.svg',
            ]}
          />
        </div>
      </div>

      {/* account-strip — flex flex-col items-center bg-surface p-3 px-5 */}
      <div
        id="account-strip"
        className="flex flex-col items-center"
        style={{
          backgroundColor: '#FFFFFF',
          padding: '12px 20px',
        }}
      >
        <div className="flex flex-wrap items-center justify-center" style={{ gap: '6px 6px' }}>
          {/* secured-by-razorpay — flex flex-wrap items-center justify-center pt-2 text-[#768EA7] */}
          <div
            data-testid="secured-by-razorpay"
            className="flex flex-wrap items-center"
            style={{
              color: '#768EA7',
              paddingTop: '0px',
            }}
          >
            <span style={{ margin: '0 2px', fontSize: '14px', color: '#768EA7' }}>
              Secured by
            </span>
            <span
              className="inline-flex items-center"
              style={{
                height: '16px',
                width: '80px',
                fontSize: '16px',
                fontWeight: 600,
                fontStyle: 'italic',
                color: '#768EA7',
                fontFamily: 'var(--font-display)',
                marginLeft: '4px',
              }}
            >
              Razorpay
            </span>
          </div>

          <span className="flex items-center" style={{ color: '#768EA7' }}>•</span>

          <div className="flex flex-wrap items-center" style={{ gap: '6px 6px' }}>
            <button type="button" className="flex items-center" style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}>
              <span className="whitespace-nowrap" style={{ fontSize: '14px', color: '#768EA7' }}>
                Account &amp; Terms
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ============================================================
   PaymentMethodRow — exact Razorpay DOM structure
   ============================================================ */

interface PaymentMethodRowProps {
  method: string;
  title: string;
  isActive: boolean;
  isExpanded: boolean;
  onSelect: () => void;
  stackedLogos?: string[];
  offerBadge?: string;
  expandedContent?: React.ReactNode;
  isFirst?: boolean;
}

function PaymentMethodRow({
  method,
  title,
  isActive,
  isExpanded,
  onSelect,
  stackedLogos = [],
  offerBadge,
  expandedContent,
  isFirst = false,
}: PaymentMethodRowProps) {
  return (
    <div>
      {/* label relative cursor-pointer */}
      <label className="relative cursor-pointer" style={{ display: 'block' }}>
        <input
          className="peer pointer-events-none absolute"
          style={{ zIndex: -10, opacity: 0, height: '100%', width: '100%' }}
          type="radio"
          required
          name="radio-1"
          checked={isActive}
          onChange={onSelect}
        />

        {/* text-base empty:hidden */}
        <div style={{ fontSize: '16px' }}>
          {/* relative flex min-h-12 cursor-pointer items-center gap-3 px-4 py-3 border-on-surface/10 bg-surface text-on-surface hover:bg-surface-50 */}
          <div
            className="relative flex cursor-pointer items-center"
            style={{
              minHeight: '48px',
              gap: '12px',
              padding: '12px 16px',
              borderTop: isFirst ? 'none' : '1px solid rgba(11, 20, 55, 0.1)',
              backgroundColor: isActive ? '#F9FAFB' : '#FFFFFF',
              color: '#0B1437',
            }}
            data-value={method}
            data-index="-1"
            data-testid={method}
            data-active={isActive ? '1' : '0'}
            onClick={onSelect}
          >
            {/* icon — inline-flex h-4 items-center h-[18px] w-[18px] text-icon */}
            <span
              className="inline-flex items-center"
              style={{
                height: '18px',
                width: '18px',
                color: '#6B7280',
                flexShrink: 0,
              }}
            >
              <MethodIcon method={method} />
            </span>

            {/* mr-auto flex flex-col truncate text-on-surface */}
            <div className="flex flex-col truncate" style={{ marginRight: 'auto', color: '#0B1437', minWidth: 0 }}>
              {/* flex items-center */}
              <span className="flex items-center">
                {/* mr-1 truncate font-medium */}
                <span
                  className="truncate"
                  style={{
                    marginRight: '4px',
                    fontWeight: 500,
                    fontSize: '16px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  data-testid={title}
                >
                  {title}
                </span>

                {/* instrument-stack — flex */}
                {stackedLogos.length > 0 && (
                  <div className="flex" data-testid="instrument-stack">
                    {stackedLogos.map((src, i) => (
                      <div
                        key={src}
                        className="flex items-center justify-center"
                        style={{
                          height: '22px',
                          width: '22px',
                          borderRadius: '50%',
                          border: '1px solid rgba(11, 20, 55, 0.05)',
                          backgroundColor: '#FFFFFF',
                          marginRight: i < stackedLogos.length - 1 ? '-6px' : '0',
                        }}
                      >
                        <img
                          src={src}
                          alt={src.split('/').pop() || ''}
                          style={{
                            height: '12px',
                            width: '12px',
                            objectFit: 'contain',
                          }}
                          loading="lazy"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </span>

              {/* offer badge — flex flex-col empty:hidden */}
              {offerBadge && (
                <div className="flex flex-col">
                  <div
                    data-testid="inline-offer-text"
                    style={{
                      marginTop: '2px',
                      width: 'fit-content',
                      maxWidth: '100%',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(0, 162, 81, 0.09)',
                      padding: '4px 8px',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: '#065F46',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {offerBadge}
                  </div>
                </div>
              )}
            </div>

            {/* after — flex items-center */}
            <div className="flex items-center" style={{ flexShrink: 0 }}>
              <span
                className="inline-flex items-center transition-all"
                style={{
                  height: '16px',
                  transform: isExpanded ? 'rotate(180deg)' : 'rotate(-90deg)',
                  transitionDuration: '200ms',
                  color: '#6B7280',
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

/* QR Code block — exact Razorpay DOM: upi-options > upi-qr-container */
function QrCodeBlock({ showQr, onShowQr }: { showQr: boolean; onShowQr: () => void }) {
  return (
    <div data-testid="upi-options" style={{ backgroundColor: '#F9FAFB' }}>
      <div data-testid="upi-qr-container" style={{ borderRadius: '12px', backgroundColor: '#F9FAFB' }}>
        {/* flex h-[140px] p-3 pl-4 */}
        <div className="flex" style={{ height: '140px', padding: '12px 12px 12px 16px' }}>
          {/* Left — QR code with Show QR button */}
          <span className="flex flex-col items-center self-center" style={{ minWidth: '120px', flexShrink: 0 }}>
            <button
              type="submit"
              className="relative"
              style={{
                borderRadius: '8px',
                backgroundColor: 'rgba(2, 6, 23, 0.4)',
                border: 'none',
                cursor: showQr ? 'default' : 'pointer',
                padding: 0,
              }}
              onClick={(e) => { e.preventDefault(); if (!showQr) onShowQr(); }}
            >
              {/* QR code box — opacity-50 blur-[1px] h-[7.5rem] w-[7.5rem] bg-contain */}
              <div
                style={{
                  height: '120px',
                  width: '120px',
                  opacity: showQr ? 1 : 0.5,
                  filter: showQr ? 'none' : 'blur(1px)',
                  backgroundSize: 'contain',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '4px',
                  overflow: 'hidden',
                }}
              >
                <QrCodeSvg />
              </div>

              {/* Show QR button — absolute bottom-0 left-1/2 right-0 top-0 m-auto flex h-9 h-fit w-[72px] -translate-x-1/2 items-center justify-center gap-1 rounded-xl border border-primary-500/15 bg-surface py-1 text-xs font-semibold text-on-surface-50 */}
              {!showQr && (
                <span
                  name="generateQR"
                  className="absolute flex items-center justify-center"
                  style={{
                    bottom: '0',
                    left: '0',
                    right: '0',
                    top: '0',
                    margin: 'auto',
                    height: '36px',
                    width: '72px',
                    transform: 'translateX(-50%)',
                    marginLeft: '50%',
                    gap: '4px',
                    borderRadius: '12px',
                    border: '1px solid rgba(61, 126, 255, 0.15)',
                    backgroundColor: '#FFFFFF',
                    padding: '4px 0',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#64748B',
                    position: 'absolute',
                    left: '50%',
                  }}
                >
                  Show QR
                </span>
              )}
            </button>
          </span>

          {/* Right — ml-6 flex w-full flex-col items-center justify-center */}
          <div className="flex flex-col items-center justify-center" style={{ marginLeft: '24px', width: '100%' }}>
            {/* flex h-full w-full flex-col justify-center gap-3 */}
            <div className="flex flex-col justify-center" style={{ height: '100%', width: '100%', gap: '12px' }}>
              {/* h4 text-base font-semibold text-on-surface/50 */}
              <h4
                style={{
                  fontSize: '16px',
                  fontWeight: 600,
                  color: 'rgba(11, 20, 55, 0.5)',
                }}
              >
                Scan the QR using any UPI App
              </h4>

              {/* flex gap-3 — UPI app icons */}
              <div className="flex" style={{ gap: '12px' }}>
                <span>
                  <img style={{ height: 'auto', width: '24px' }} src="https://cdn.razorpay.com/app/popclubapp.svg" alt="POP UPI icon" />
                </span>
                <span>
                  <img style={{ height: 'auto', width: '24px' }} src="https://cdn.razorpay.com/app/googlepay.svg" alt="Google Pay icon" />
                </span>
                <span>
                  <img style={{ height: 'auto', width: '24px' }} src="https://cdn.razorpay.com/app/cred_circle.png" alt="CRED icon" />
                </span>
                <span>
                  <img style={{ height: 'auto', width: '24px' }} src="https://checkout-static-next.razorpay.com/build/assets/images/phonepe.e101f376.svg" alt="PhonePe icon" />
                </span>
                <span>
                  <img style={{ height: 'auto', width: '24px' }} src="https://cdn.razorpay.com/app/amazonpay.svg" alt="Amazon icon" />
                </span>
                <span className="overflow-hidden" style={{ height: '24px', width: '24px', borderRadius: '50%' }}>
                  <img style={{ height: 'auto', width: '24px' }} src="https://cdn.razorpay.com/app/navi.png" alt="Navi icon" />
                </span>
              </div>

              {/* flex flex-wrap items-center gap-2 */}
              <div className="flex flex-wrap items-center" style={{ gap: '8px' }}>
                <div>
                  <div className="flex flex-col">
                    <div
                      data-testid="inline-offer-text"
                      style={{
                        marginTop: '2px',
                        width: 'fit-content',
                        maxWidth: '100%',
                        borderRadius: '12px',
                        backgroundColor: 'rgba(0, 162, 81, 0.09)',
                        padding: '4px 8px',
                        fontSize: '14px',
                        fontWeight: 500,
                        color: '#065F46',
                        marginTop: '0',
                        border: '1px solid rgba(5, 150, 105, 0.2)',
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
function CodRow({ isActive, onSelect }: { isActive: boolean; onSelect: () => void }) {
  return (
    <label className="relative cursor-pointer" style={{ display: 'block' }}>
      <input
        className="peer pointer-events-none absolute"
        style={{ zIndex: -10, opacity: 0, height: '100%', width: '100%' }}
        type="radio"
        required
        name="radio-1"
        checked={isActive}
        onChange={onSelect}
      />
      <div style={{ fontSize: '16px' }}>
        {/* relative flex cursor-pointer items-center gap-4 px-4 py-0 border-on-surface/10 text-on-surface border-t */}
        <div
          className="relative flex cursor-pointer items-center"
          style={{
            gap: '16px',
            padding: '0 16px',
            borderTop: '1px solid rgba(11, 20, 55, 0.1)',
            color: '#0B1437',
            backgroundColor: isActive ? '#F9FAFB' : '#FFFFFF',
          }}
          onClick={onSelect}
        >
          {/* flex min-w-0 grow flex-col */}
          <div className="flex flex-col" style={{ minWidth: 0, flexGrow: 1 }}>
            {/* flex items-center justify-between py-2 font-medium !py-3 */}
            <div className="flex items-center justify-between" style={{ padding: '12px 0', fontWeight: 500 }}>
              {/* flex items-center gap-3.5 */}
              <div className="flex items-center" style={{ gap: '14px' }}>
                {/* icon — inline-flex h-4 items-center h-4 w-4 text-primary-600 */}
                <span
                  className="inline-flex items-center"
                  style={{ height: '16px', width: '16px', color: '#3D7EFF' }}
                >
                  <CashIcon />
                </span>

                {/* flex flex-col font-medium leading-5 */}
                <div className="flex flex-col" style={{ fontWeight: 500, lineHeight: '20px' }}>
                  <span>Cash on Delivery</span>
                  <span
                    style={{
                      marginTop: '2px',
                      width: 'fit-content',
                      maxWidth: '100%',
                      fontWeight: 500,
                      color: '#065F46',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(0, 162, 81, 0.09)',
                      padding: '4px 8px',
                      fontSize: '14px',
                    }}
                  >
                    Pay ₹8,699 now, rest on delivery
                  </span>
                </div>
              </div>

              {/* chevron — size-4 transition-all rotate-[270deg] */}
              <div className="flex items-center" style={{ transform: 'rotate(270deg)', transitionDuration: '200ms' }}>
                <span className="inline-flex items-center" style={{ height: '16px', marginRight: '-4px' }}>
                  <ChevronDownIcon />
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
   Inline SVG icons — Razorpay style
   ============================================================ */

function OptionsIcon() {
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

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 9 L12 15 L18 9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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

function MethodIcon({ method }: { method: string }) {
  switch (method) {
    case 'upi':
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
    case 'card':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <path d="M2 10 H22" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'emi':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <path d="M7 9 H17 M7 13 H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'netbanking':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M3 10 L12 4 L21 10" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <rect x="5" y="10" width="14" height="10" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      );
    case 'wallet':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <path d="M3 10 H21" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="16" cy="14" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'paylater':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <path d="M12 7 V12 L16 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    default:
      return null;
  }
}

/* Stylized QR code SVG */
function QrCodeSvg() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 120 120" fill="none" aria-label="UPI QR Code">
      <rect width="120" height="120" fill="white" />
      <rect x="6" y="6" width="30" height="30" fill="#000000" />
      <rect x="12" y="12" width="18" height="18" fill="white" />
      <rect x="18" y="18" width="6" height="6" fill="#000000" />
      <rect x="84" y="6" width="30" height="30" fill="#000000" />
      <rect x="90" y="12" width="18" height="18" fill="white" />
      <rect x="96" y="18" width="6" height="6" fill="#000000" />
      <rect x="6" y="84" width="30" height="30" fill="#000000" />
      <rect x="12" y="90" width="18" height="18" fill="white" />
      <rect x="18" y="96" width="6" height="6" fill="#000000" />
      <g fill="#000000">
        <rect x="42" y="6" width="6" height="6" /><rect x="54" y="6" width="6" height="6" /><rect x="66" y="6" width="6" height="6" />
        <rect x="48" y="12" width="6" height="6" /><rect x="60" y="12" width="6" height="6" /><rect x="72" y="12" width="6" height="6" />
        <rect x="42" y="18" width="6" height="6" /><rect x="54" y="18" width="6" height="6" /><rect x="66" y="18" width="6" height="6" />
        <rect x="6" y="42" width="6" height="6" /><rect x="18" y="42" width="6" height="6" /><rect x="30" y="42" width="6" height="6" />
        <rect x="42" y="42" width="6" height="6" /><rect x="54" y="42" width="6" height="6" /><rect x="66" y="42" width="6" height="6" />
        <rect x="78" y="42" width="6" height="6" /><rect x="90" y="42" width="6" height="6" /><rect x="102" y="42" width="6" height="6" />
        <rect x="12" y="48" width="6" height="6" /><rect x="24" y="48" width="6" height="6" /><rect x="48" y="48" width="6" height="6" />
        <rect x="60" y="48" width="6" height="6" /><rect x="72" y="48" width="6" height="6" /><rect x="84" y="48" width="6" height="6" />
        <rect x="96" y="48" width="6" height="6" /><rect x="108" y="48" width="6" height="6" />
        <rect x="6" y="54" width="6" height="6" /><rect x="30" y="54" width="6" height="6" /><rect x="42" y="54" width="6" height="6" />
        <rect x="66" y="54" width="6" height="6" /><rect x="78" y="54" width="6" height="6" /><rect x="90" y="54" width="6" height="6" />
        <rect x="102" y="54" width="6" height="6" />
        <rect x="18" y="60" width="6" height="6" /><rect x="42" y="60" width="6" height="6" /><rect x="54" y="60" width="6" height="6" />
        <rect x="72" y="60" width="6" height="6" /><rect x="84" y="60" width="6" height="6" /><rect x="96" y="60" width="6" height="6" />
        <rect x="108" y="60" width="6" height="6" />
        <rect x="6" y="66" width="6" height="6" /><rect x="24" y="66" width="6" height="6" /><rect x="36" y="66" width="6" height="6" />
        <rect x="48" y="66" width="6" height="6" /><rect x="66" y="66" width="6" height="6" /><rect x="78" y="66" width="6" height="6" />
        <rect x="90" y="66" width="6" height="6" /><rect x="102" y="66" width="6" height="6" />
        <rect x="42" y="72" width="6" height="6" /><rect x="54" y="72" width="6" height="6" /><rect x="66" y="72" width="6" height="6" />
        <rect x="84" y="72" width="6" height="6" /><rect x="96" y="72" width="6" height="6" /><rect x="108" y="72" width="6" height="6" />
        <rect x="42" y="84" width="6" height="6" /><rect x="54" y="84" width="6" height="6" /><rect x="66" y="84" width="6" height="6" />
        <rect x="78" y="84" width="6" height="6" /><rect x="90" y="84" width="6" height="6" /><rect x="102" y="84" width="6" height="6" />
        <rect x="42" y="90" width="6" height="6" /><rect x="60" y="90" width="6" height="6" /><rect x="72" y="90" width="6" height="6" />
        <rect x="84" y="90" width="6" height="6" /><rect x="96" y="90" width="6" height="6" /><rect x="108" y="90" width="6" height="6" />
        <rect x="48" y="96" width="6" height="6" /><rect x="60" y="96" width="6" height="6" /><rect x="78" y="96" width="6" height="6" />
        <rect x="90" y="96" width="6" height="6" /><rect x="102" y="96" width="6" height="6" />
        <rect x="42" y="102" width="6" height="6" /><rect x="54" y="102" width="6" height="6" /><rect x="66" y="102" width="6" height="6" />
        <rect x="84" y="102" width="6" height="6" /><rect x="96" y="102" width="6" height="6" /><rect x="108" y="102" width="6" height="6" />
        <rect x="48" y="108" width="6" height="6" /><rect x="60" y="108" width="6" height="6" /><rect x="72" y="108" width="6" height="6" />
        <rect x="84" y="108" width="6" height="6" /><rect x="96" y="108" width="6" height="6" /><rect x="102" y="108" width="6" height="6" />
      </g>
      <rect x="48" y="48" width="24" height="24" fill="white" />
      <text x="60" y="66" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#3D7EFF" fontFamily="sans-serif">UPI</text>
    </svg>
  );
}
