'use client';

import { useState, useCallback } from 'react';

interface StepPaymentMethodProps {
  selected: string | null;
  onSelect: (method: string) => void;
}

/**
 * EXACT Razorpay payment modes page — HTML copied 1:1 from Razorpay's
 * production checkout DOM. Injected via dangerouslySetInnerHTML to preserve
 * exact structure, classes, and inline styles.
 *
 * React handles only the interactivity:
 * - Selecting a payment method (sets data-active on the label)
 * - Expanding/collapsing UPI section
 * - Showing the QR code (removes the Show QR overlay)
 *
 * The exact Razorpay classes (bg-primary, text-on-surface, etc.) are mapped
 * to inline CSS values via the .payment-flow CSS in globals.css.
 */
export default function StepPaymentMethod({ selected, onSelect }: StepPaymentMethodProps) {
  const [expanded, setExpanded] = useState<string>('upi');
  const [showQr, setShowQr] = useState(false);

  // Toggle expand/collapse for a payment method
  const handleToggle = useCallback((method: string) => {
    setExpanded((prev) => (prev === method ? '' : method));
  }, []);

  // Handle selecting a payment method + toggle expand
  const handleSelect = useCallback((method: string) => {
    onSelect(method);
    handleToggle(method);
  }, [onSelect, handleToggle]);

  // Realistic UPI QR code SVG — proper finder patterns, alignment pattern,
  // timing patterns, and data modules that look like a real scannable QR.
  // Center has the UPI logo overlay (white bg + blue "UPI" text).
  const qrSvg = `<svg width="100%" height="100%" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="120" fill="white"/><g fill="black"><!-- Top-left finder pattern --><rect x="4" y="4" width="28" height="28"/><rect x="8" y="8" width="20" height="20" fill="white"/><rect x="12" y="12" width="12" height="12" fill="black"/><!-- Top-right finder pattern --><rect x="88" y="4" width="28" height="28"/><rect x="92" y="8" width="20" height="20" fill="white"/><rect x="96" y="12" width="12" height="12" fill="black"/><!-- Bottom-left finder pattern --><rect x="4" y="88" width="28" height="28"/><rect x="8" y="92" width="20" height="20" fill="white"/><rect x="12" y="96" width="12" height="12" fill="black"/><!-- Alignment pattern (bottom-right) --><rect x="84" y="84" width="16" height="16"/><rect x="88" y="88" width="8" height="8" fill="white"/><rect x="90" y="90" width="4" height="4" fill="black"/><!-- Timing patterns (horizontal and vertical lines between finders) --><rect x="36" y="6" width="2" height="2"/><rect x="40" y="6" width="2" height="2"/><rect x="44" y="6" width="2" height="2"/><rect x="48" y="6" width="2" height="2"/><rect x="52" y="6" width="2" height="2"/><rect x="56" y="6" width="2" height="2"/><rect x="60" y="6" width="2" height="2"/><rect x="64" y="6" width="2" height="2"/><rect x="68" y="6" width="2" height="2"/><rect x="72" y="6" width="2" height="2"/><rect x="76" y="6" width="2" height="2"/><rect x="80" y="6" width="2" height="2"/><rect x="84" y="6" width="2" height="2"/><rect x="6" y="36" width="2" height="2"/><rect x="6" y="40" width="2" height="2"/><rect x="6" y="44" width="2" height="2"/><rect x="6" y="48" width="2" height="2"/><rect x="6" y="52" width="2" height="2"/><rect x="6" y="56" width="2" height="2"/><rect x="6" y="60" width="2" height="2"/><rect x="6" y="64" width="2" height="2"/><rect x="6" y="68" width="2" height="2"/><rect x="6" y="72" width="2" height="2"/><rect x="6" y="76" width="2" height="2"/><rect x="6" y="80" width="2" height="2"/><rect x="6" y="84" width="2" height="2"/><!-- Data modules — deterministic pseudo-random pattern --><rect x="36" y="10" width="2" height="2"/><rect x="42" y="10" width="2" height="2"/><rect x="46" y="10" width="2" height="2"/><rect x="50" y="10" width="2" height="2"/><rect x="58" y="10" width="2" height="2"/><rect x="62" y="10" width="2" height="2"/><rect x="70" y="10" width="2" height="2"/><rect x="74" y="10" width="2" height="2"/><rect x="82" y="10" width="2" height="2"/><rect x="38" y="14" width="2" height="2"/><rect x="44" y="14" width="2" height="2"/><rect x="48" y="14" width="2" height="2"/><rect x="54" y="14" width="2" height="2"/><rect x="60" y="14" width="2" height="2"/><rect x="66" y="14" width="2" height="2"/><rect x="72" y="14" width="2" height="2"/><rect x="78" y="14" width="2" height="2"/><rect x="84" y="14" width="2" height="2"/><rect x="36" y="18" width="2" height="2"/><rect x="40" y="18" width="2" height="2"/><rect x="46" y="18" width="2" height="2"/><rect x="52" y="18" width="2" height="2"/><rect x="56" y="18" width="2" height="2"/><rect x="64" y="18" width="2" height="2"/><rect x="68" y="18" width="2" height="2"/><rect x="76" y="18" width="2" height="2"/><rect x="80" y="18" width="2" height="2"/><rect x="38" y="22" width="2" height="2"/><rect x="42" y="22" width="2" height="2"/><rect x="50" y="22" width="2" height="2"/><rect x="58" y="22" width="2" height="2"/><rect x="62" y="22" width="2" height="2"/><rect x="70" y="22" width="2" height="2"/><rect x="74" y="22" width="2" height="2"/><rect x="82" y="22" width="2" height="2"/><rect x="36" y="26" width="2" height="2"/><rect x="44" y="26" width="2" height="2"/><rect x="48" y="26" width="2" height="2"/><rect x="54" y="26" width="2" height="2"/><rect x="60" y="26" width="2" height="2"/><rect x="66" y="26" width="2" height="2"/><rect x="72" y="26" width="2" height="2"/><rect x="78" y="26" width="2" height="2"/><rect x="84" y="26" width="2" height="2"/><rect x="10" y="36" width="2" height="2"/><rect x="14" y="36" width="2" height="2"/><rect x="20" y="36" width="2" height="2"/><rect x="24" y="36" width="2" height="2"/><rect x="28" y="36" width="2" height="2"/><rect x="36" y="36" width="2" height="2"/><rect x="40" y="36" width="2" height="2"/><rect x="44" y="36" width="2" height="2"/><rect x="50" y="36" width="2" height="2"/><rect x="56" y="36" width="2" height="2"/><rect x="62" y="36" width="2" height="2"/><rect x="68" y="36" width="2" height="2"/><rect x="74" y="36" width="2" height="2"/><rect x="80" y="36" width="2" height="2"/><rect x="86" y="36" width="2" height="2"/><rect x="92" y="36" width="2" height="2"/><rect x="98" y="36" width="2" height="2"/><rect x="104" y="36" width="2" height="2"/><rect x="110" y="36" width="2" height="2"/><rect x="12" y="40" width="2" height="2"/><rect x="18" y="40" width="2" height="2"/><rect x="22" y="40" width="2" height="2"/><rect x="26" y="40" width="2" height="2"/><rect x="38" y="40" width="2" height="2"/><rect x="42" y="40" width="2" height="2"/><rect x="48" y="40" width="2" height="2"/><rect x="54" y="40" width="2" height="2"/><rect x="60" y="40" width="2" height="2"/><rect x="66" y="40" width="2" height="2"/><rect x="72" y="40" width="2" height="2"/><rect x="78" y="40" width="2" height="2"/><rect x="84" y="40" width="2" height="2"/><rect x="90" y="40" width="2" height="2"/><rect x="96" y="40" width="2" height="2"/><rect x="102" y="40" width="2" height="2"/><rect x="108" y="40" width="2" height="2"/><rect x="10" y="44" width="2" height="2"/><rect x="16" y="44" width="2" height="2"/><rect x="20" y="44" width="2" height="2"/><rect x="28" y="44" width="2" height="2"/><rect x="36" y="44" width="2" height="2"/><rect x="40" y="44" width="2" height="2"/><rect x="46" y="44" width="2" height="2"/><rect x="52" y="44" width="2" height="2"/><rect x="58" y="44" width="2" height="2"/><rect x="64" y="44" width="2" height="2"/><rect x="70" y="44" width="2" height="2"/><rect x="76" y="44" width="2" height="2"/><rect x="82" y="44" width="2" height="2"/><rect x="88" y="44" width="2" height="2"/><rect x="94" y="44" width="2" height="2"/><rect x="100" y="44" width="2" height="2"/><rect x="106" y="44" width="2" height="2"/><rect x="112" y="44" width="2" height="2"/><rect x="14" y="48" width="2" height="2"/><rect x="18" y="48" width="2" height="2"/><rect x="24" y="48" width="2" height="2"/><rect x="30" y="48" width="2" height="2"/><rect x="38" y="48" width="2" height="2"/><rect x="44" y="48" width="2" height="2"/><rect x="50" y="48" width="2" height="2"/><rect x="56" y="48" width="2" height="2"/><rect x="62" y="48" width="2" height="2"/><rect x="68" y="48" width="2" height="2"/><rect x="74" y="48" width="2" height="2"/><rect x="80" y="48" width="2" height="2"/><rect x="86" y="48" width="2" height="2"/><rect x="92" y="48" width="2" height="2"/><rect x="98" y="48" width="2" height="2"/><rect x="104" y="48" width="2" height="2"/><rect x="110" y="48" width="2" height="2"/><rect x="10" y="52" width="2" height="2"/><rect x="16" y="52" width="2" height="2"/><rect x="22" y="52" width="2" height="2"/><rect x="28" y="52" width="2" height="2"/><rect x="34" y="52" width="2" height="2"/><rect x="40" y="52" width="2" height="2"/><rect x="46" y="52" width="2" height="2"/><rect x="52" y="52" width="2" height="2"/><rect x="58" y="52" width="2" height="2"/><rect x="64" y="52" width="2" height="2"/><rect x="70" y="52" width="2" height="2"/><rect x="76" y="52" width="2" height="2"/><rect x="82" y="52" width="2" height="2"/><rect x="88" y="52" width="2" height="2"/><rect x="94" y="52" width="2" height="2"/><rect x="100" y="52" width="2" height="2"/><rect x="106" y="52" width="2" height="2"/><rect x="112" y="52" width="2" height="2"/><rect x="12" y="56" width="2" height="2"/><rect x="18" y="56" width="2" height="2"/><rect x="24" y="56" width="2" height="2"/><rect x="30" y="56" width="2" height="2"/><rect x="36" y="56" width="2" height="2"/><rect x="42" y="56" width="2" height="2"/><rect x="48" y="56" width="2" height="2"/><rect x="54" y="56" width="2" height="2"/><rect x="60" y="56" width="2" height="2"/><rect x="66" y="56" width="2" height="2"/><rect x="72" y="56" width="2" height="2"/><rect x="78" y="56" width="2" height="2"/><rect x="84" y="56" width="2" height="2"/><rect x="90" y="56" width="2" height="2"/><rect x="96" y="56" width="2" height="2"/><rect x="102" y="56" width="2" height="2"/><rect x="108" y="56" width="2" height="2"/><rect x="10" y="60" width="2" height="2"/><rect x="14" y="60" width="2" height="2"/><rect x="20" y="60" width="2" height="2"/><rect x="26" y="60" width="2" height="2"/><rect x="32" y="60" width="2" height="2"/><rect x="38" y="60" width="2" height="2"/><rect x="44" y="60" width="2" height="2"/><rect x="50" y="60" width="2" height="2"/><rect x="56" y="60" width="2" height="2"/><rect x="62" y="60" width="2" height="2"/><rect x="68" y="60" width="2" height="2"/><rect x="74" y="60" width="2" height="2"/><rect x="80" y="60" width="2" height="2"/><rect x="86" y="60" width="2" height="2"/><rect x="92" y="60" width="2" height="2"/><rect x="98" y="60" width="2" height="2"/><rect x="104" y="60" width="2" height="2"/><rect x="110" y="60" width="2" height="2"/><rect x="12" y="64" width="2" height="2"/><rect x="16" y="64" width="2" height="2"/><rect x="22" y="64" width="2" height="2"/><rect x="28" y="64" width="2" height="2"/><rect x="34" y="64" width="2" height="2"/><rect x="40" y="64" width="2" height="2"/><rect x="46" y="64" width="2" height="2"/><rect x="52" y="64" width="2" height="2"/><rect x="58" y="64" width="2" height="2"/><rect x="64" y="64" width="2" height="2"/><rect x="70" y="64" width="2" height="2"/><rect x="76" y="64" width="2" height="2"/><rect x="82" y="64" width="2" height="2"/><rect x="88" y="64" width="2" height="2"/><rect x="94" y="64" width="2" height="2"/><rect x="100" y="64" width="2" height="2"/><rect x="106" y="64" width="2" height="2"/><rect x="112" y="64" width="2" height="2"/><rect x="10" y="68" width="2" height="2"/><rect x="14" y="68" width="2" height="2"/><rect x="20" y="68" width="2" height="2"/><rect x="26" y="68" width="2" height="2"/><rect x="32" y="68" width="2" height="2"/><rect x="38" y="68" width="2" height="2"/><rect x="44" y="68" width="2" height="2"/><rect x="50" y="68" width="2" height="2"/><rect x="56" y="68" width="2" height="2"/><rect x="62" y="68" width="2" height="2"/><rect x="68" y="68" width="2" height="2"/><rect x="74" y="68" width="2" height="2"/><rect x="80" y="68" width="2" height="2"/><rect x="86" y="68" width="2" height="2"/><rect x="92" y="68" width="2" height="2"/><rect x="98" y="68" width="2" height="2"/><rect x="104" y="68" width="2" height="2"/><rect x="110" y="68" width="2" height="2"/><rect x="12" y="72" width="2" height="2"/><rect x="16" y="72" width="2" height="2"/><rect x="22" y="72" width="2" height="2"/><rect x="28" y="72" width="2" height="2"/><rect x="34" y="72" width="2" height="2"/><rect x="40" y="72" width="2" height="2"/><rect x="46" y="72" width="2" height="2"/><rect x="52" y="72" width="2" height="2"/><rect x="58" y="72" width="2" height="2"/><rect x="64" y="72" width="2" height="2"/><rect x="70" y="72" width="2" height="2"/><rect x="76" y="72" width="2" height="2"/><rect x="82" y="72" width="2" height="2"/><rect x="88" y="72" width="2" height="2"/><rect x="94" y="72" width="2" height="2"/><rect x="100" y="72" width="2" height="2"/><rect x="106" y="72" width="2" height="2"/><rect x="10" y="76" width="2" height="2"/><rect x="14" y="76" width="2" height="2"/><rect x="20" y="76" width="2" height="2"/><rect x="26" y="76" width="2" height="2"/><rect x="32" y="76" width="2" height="2"/><rect x="38" y="76" width="2" height="2"/><rect x="44" y="76" width="2" height="2"/><rect x="50" y="76" width="2" height="2"/><rect x="56" y="76" width="2" height="2"/><rect x="62" y="76" width="2" height="2"/><rect x="68" y="76" width="2" height="2"/><rect x="74" y="76" width="2" height="2"/><rect x="80" y="76" width="2" height="2"/><rect x="86" y="76" width="2" height="2"/><rect x="92" y="76" width="2" height="2"/><rect x="98" y="76" width="2" height="2"/><rect x="104" y="76" width="2" height="2"/><rect x="110" y="76" width="2" height="2"/><rect x="36" y="80" width="2" height="2"/><rect x="40" y="80" width="2" height="2"/><rect x="46" y="80" width="2" height="2"/><rect x="52" y="80" width="2" height="2"/><rect x="58" y="80" width="2" height="2"/><rect x="64" y="80" width="2" height="2"/><rect x="70" y="80" width="2" height="2"/><rect x="76" y="80" width="2" height="2"/><rect x="82" y="80" width="2" height="2"/><rect x="38" y="84" width="2" height="2"/><rect x="42" y="84" width="2" height="2"/><rect x="48" y="84" width="2" height="2"/><rect x="54" y="84" width="2" height="2"/><rect x="60" y="84" width="2" height="2"/><rect x="66" y="84" width="2" height="2"/><rect x="72" y="84" width="2" height="2"/><rect x="78" y="84" width="2" height="2"/><rect x="36" y="88" width="2" height="2"/><rect x="40" y="88" width="2" height="2"/><rect x="46" y="88" width="2" height="2"/><rect x="52" y="88" width="2" height="2"/><rect x="58" y="88" width="2" height="2"/><rect x="64" y="88" width="2" height="2"/><rect x="70" y="88" width="2" height="2"/><rect x="76" y="88" width="2" height="2"/><rect x="38" y="92" width="2" height="2"/><rect x="42" y="92" width="2" height="2"/><rect x="48" y="92" width="2" height="2"/><rect x="54" y="92" width="2" height="2"/><rect x="60" y="92" width="2" height="2"/><rect x="66" y="92" width="2" height="2"/><rect x="72" y="92" width="2" height="2"/><rect x="78" y="92" width="2" height="2"/><rect x="36" y="96" width="2" height="2"/><rect x="40" y="96" width="2" height="2"/><rect x="46" y="96" width="2" height="2"/><rect x="52" y="96" width="2" height="2"/><rect x="58" y="96" width="2" height="2"/><rect x="64" y="96" width="2" height="2"/><rect x="70" y="96" width="2" height="2"/><rect x="76" y="96" width="2" height="2"/><rect x="38" y="100" width="2" height="2"/><rect x="42" y="100" width="2" height="2"/><rect x="48" y="100" width="2" height="2"/><rect x="54" y="100" width="2" height="2"/><rect x="60" y="100" width="2" height="2"/><rect x="66" y="100" width="2" height="2"/><rect x="72" y="100" width="2" height="2"/><rect x="78" y="100" width="2" height="2"/><rect x="36" y="104" width="2" height="2"/><rect x="40" y="104" width="2" height="2"/><rect x="46" y="104" width="2" height="2"/><rect x="52" y="104" width="2" height="2"/><rect x="58" y="104" width="2" height="2"/><rect x="64" y="104" width="2" height="2"/><rect x="70" y="104" width="2" height="2"/><rect x="76" y="104" width="2" height="2"/><rect x="38" y="108" width="2" height="2"/><rect x="42" y="108" width="2" height="2"/><rect x="48" y="108" width="2" height="2"/><rect x="54" y="108" width="2" height="2"/><rect x="60" y="108" width="2" height="2"/><rect x="66" y="108" width="2" height="2"/><rect x="72" y="108" width="2" height="2"/><rect x="78" y="108" width="2" height="2"/><rect x="104" y="84" width="2" height="2"/><rect x="108" y="84" width="2" height="2"/><rect x="112" y="84" width="2" height="2"/><rect x="104" y="88" width="2" height="2"/><rect x="108" y="88" width="2" height="2"/><rect x="112" y="88" width="2" height="2"/><rect x="104" y="92" width="2" height="2"/><rect x="108" y="92" width="2" height="2"/><rect x="104" y="96" width="2" height="2"/><rect x="112" y="96" width="2" height="2"/><rect x="104" y="100" width="2" height="2"/><rect x="108" y="100" width="2" height="2"/><rect x="112" y="100" width="2" height="2"/><rect x="104" y="104" width="2" height="2"/><rect x="108" y="104" width="2" height="2"/><rect x="104" y="108" width="2" height="2"/><rect x="112" y="108" width="2" height="2"/></g><!-- Center UPI logo overlay — white circle with UPI text --><circle cx="60" cy="60" r="14" fill="white" stroke="black" stroke-width="1"/><text x="60" y="65" text-anchor="middle" font-size="11" font-weight="bold" fill="#094BB8" font-family="sans-serif">UPI</text></svg>`;

  // The exact Razorpay HTML, copied 1:1 from the reference file.
  // Class names preserved exactly (bg-primary, text-on-surface, etc.) — these
  // are styled by the .payment-flow CSS block in globals.css.
  const html = `
<div data-testid="screen-container" id="payments-options-screen" class="rz-screen-container">
  <div class="rz-flex-between">
    <h3 class="rz-h3">Payment Options</h3>
    <div class="rz-account-menu-wrap">
      <button type="button" data-testid="account-menu-btn" class="rz-account-menu-btn">
        <span class="rz-account-menu-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.5"/><path d="M4 20 c0-4 4-6 8-6 s8 2 8 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        </span>
      </button>
    </div>
  </div>

  <div data-testid="offer-container" class="rz-offer-container">
    <div data-testid="offer-scroller" class="rz-offer-scroller">
      <div class="rz-flex-between rz-font-medium">
        <div class="rz-offer-label">Available Offers</div>
      </div>
      <div class="rz-offer-scroller-row">
        <button class="rz-offer-card">
          <div class="rz-offer-card-inner">
            <div class="rz-offer-card-logo-wrap">
              <div class="rz-offer-card-logo-circle">
                <img src="https://cdn.razorpay.com/bank/HSBC.gif" alt="IDFB" class="rz-offer-card-logo-img"/>
              </div>
            </div>
            <div class="rz-offer-card-text-wrap">
              <div class="rz-flex-between">
                <div class="rz-truncate">3.5% Cashback on Min Cart Value of Rs 5000 using IDFC FIRST Bank Credit Card EMI Transactions</div>
              </div>
            </div>
          </div>
        </button>
        <button data-testid="view-all-offers" class="rz-view-all-btn">
          <div class="rz-view-all-inner">
            <div class="rz-view-all-row">
              <div class="rz-view-all-logo-wrap">
                <div class="rz-view-all-logo-circle">
                  <img src="https://cdn.razorpay.com/bank/HSBC.gif" alt="" class="rz-view-all-logo-img"/>
                </div>
                <div class="rz-view-all-badge">+4</div>
              </div>
              <div class="rz-view-all-text-wrap">
                <div class="rz-flex-between">
                  <div class="rz-view-all-text">View all</div>
                </div>
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  </div>

  <div class="rz-all-options-label">All Payment Options</div>

  <div class="rz-payment-card">
    <div data-testid="">
      <label class="rz-radio-label">
        <input class="rz-radio-input" type="radio" required name="radio-1" ${selected === 'upi' ? 'checked' : ''} data-method="upi"/>
        <div class="rz-radio-content">
          <div class="rz-method-row rz-method-row--first" data-value="upi" data-testid="upi" data-active="${selected === 'upi' ? '1' : '0'}">
            <span class="rz-method-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M14 4 L4 14 a4 4 0 0 0 5.66 5.66 L20 9.66" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M9 14 L11 14 L11 16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </span>
            <div class="rz-method-info">
              <span class="rz-method-title-row">
                <span class="rz-method-title" data-testid="UPI">UPI</span>
                <div class="rz-instrument-stack">
                  <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/app/googlepay.svg" alt="googlepay"/></div>
                  <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/app/phonepe.svg" alt="phonepe"/></div>
                  <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/app/popclubapp.svg" alt="popclubapp"/></div>
                  <div class="rz-instrument-logo rz-instrument-logo--last"><img src="https://cdn.razorpay.com/app/paytm.svg" alt="paytm"/></div>
                </div>
              </span>
              <div class="rz-offer-badge-wrap">
                <div data-testid="inline-offer-text" class="rz-offer-badge">2 Offers</div>
              </div>
            </div>
            <div class="rz-method-after">
              <span class="rz-method-chevron ${expanded === 'upi' ? 'rz-method-chevron--up' : 'rz-method-chevron--right'}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9 L12 15 L18 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </span>
            </div>
          </div>
        </div>
      </label>
      ${expanded === 'upi' ? `
      <div data-testid="upi-options" class="rz-upi-options">
        <div data-testid="upi-qr-container" class="rz-upi-qr-container">
          <div class="rz-qr-flex">
            <span class="rz-qr-left">
              <button type="submit" class="rz-qr-button" data-qr-action="show">
                <div class="rz-qr-box ${showQr ? 'rz-qr-box--visible' : 'rz-qr-box--blurred'}">
                  <img src="/images/upi-qr.png" alt="UPI QR Code" style="width:100%;height:100%;object-fit:contain"/>
                </div>
                ${!showQr ? `<span class="rz-show-qr-btn">Show QR</span>` : ''}
              </button>
            </span>
            <div class="rz-qr-right">
              <div class="rz-qr-right-inner">
                <h4 class="rz-scan-text">Scan the QR using any UPI App</h4>
                <div class="rz-upi-apps-row">
                  <span><img class="rz-upi-app-img" src="https://cdn.razorpay.com/app/popclubapp.svg" alt="POP UPI icon"/></span>
                  <span><img class="rz-upi-app-img" src="https://cdn.razorpay.com/app/googlepay.svg" alt="Google Pay icon"/></span>
                  <span><img class="rz-upi-app-img" src="https://cdn.razorpay.com/app/cred_circle.png" alt="CRED icon"/></span>
                  <span><img class="rz-upi-app-img" src="https://checkout-static-next.razorpay.com/build/assets/images/phonepe.e101f376.svg" alt="PhonePe icon"/></span>
                  <span><img class="rz-upi-app-img" src="https://cdn.razorpay.com/app/amazonpay.svg" alt="Amazon icon"/></span>
                  <span class="rz-upi-app-circle"><img class="rz-upi-app-img" src="https://cdn.razorpay.com/app/navi.png" alt="Navi icon"/></span>
                </div>
                <div class="rz-qr-offer-row">
                  <div>
                    <div class="rz-flex-col">
                      <div data-testid="inline-offer-text" class="rz-offer-badge rz-offer-badge--bordered">2 Offers</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      ` : ''}
    </div>

    <!-- Cards -->
    <label class="rz-radio-label">
      <input class="rz-radio-input" type="radio" required name="radio-1" ${selected === 'card' ? 'checked' : ''} data-method="card"/>
      <div class="rz-radio-content">
        <div class="rz-method-row rz-method-row--bordered" data-value="card" data-testid="card" data-active="${selected === 'card' ? '1' : '0'}">
          <span class="rz-method-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M2 10 H22" stroke="currentColor" stroke-width="1.5"/></svg>
          </span>
          <div class="rz-method-info">
            <span class="rz-method-title-row">
              <span class="rz-method-title" data-testid="Cards">Cards</span>
              <div class="rz-instrument-stack">
                <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/card-networks/visa.svg" alt="VISA"/></div>
                <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/card-networks/mastercard.svg" alt="MC"/></div>
                <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/card-networks/rupay.svg" alt="RUPAY"/></div>
                <div class="rz-instrument-logo rz-instrument-logo--last"><img src="https://cdn.razorpay.com/card-networks/amex.svg" alt="AMEX"/></div>
              </div>
            </span>
          </div>
          <div class="rz-method-after">
            <span class="rz-method-chevron ${expanded === 'card' ? 'rz-method-chevron--up' : 'rz-method-chevron--right'}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9 L12 15 L18 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
          </div>
        </div>
      </div>
    </label>

    <!-- EMI -->
    <label class="rz-radio-label">
      <input class="rz-radio-input" type="radio" required name="radio-1" ${selected === 'emi' ? 'checked' : ''} data-method="emi"/>
      <div class="rz-radio-content">
        <div class="rz-method-row rz-method-row--bordered" data-value="emi" data-testid="emi" data-active="${selected === 'emi' ? '1' : '0'}">
          <span class="rz-method-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M7 9 H17 M7 13 H13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          </span>
          <div class="rz-method-info">
            <span class="rz-method-title-row">
              <span class="rz-method-title" data-testid="EMI">EMI</span>
              <div class="rz-instrument-stack">
                <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/bank/AMEX.gif" alt="AMEX"/></div>
                <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/bank/AUBL.gif" alt="AUBL"/></div>
                <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/bank/BARB.gif" alt="BARB"/></div>
                <div class="rz-instrument-logo rz-instrument-logo--last"><img src="https://cdn.razorpay.com/bank/FDRL.gif" alt="FDRL"/></div>
              </div>
            </span>
            <div class="rz-offer-badge-wrap">
              <div data-testid="inline-offer-text" class="rz-offer-badge rz-offer-badge--truncate">3.5% Cashback up to Rs 3000 on Min Cart Value of Rs 5000 using IDFC FIRST Bank Credit Card EMI Transactions</div>
            </div>
          </div>
          <div class="rz-method-after">
            <span class="rz-method-chevron ${expanded === 'emi' ? 'rz-method-chevron--up' : 'rz-method-chevron--right'}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9 L12 15 L18 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
          </div>
        </div>
      </div>
    </label>

    <!-- Cash on Delivery -->
    <label class="rz-radio-label">
      <input class="rz-radio-input" type="radio" required name="radio-1" ${selected === 'cod' ? 'checked' : ''} data-method="cod"/>
      <div class="rz-radio-content">
        <div class="rz-method-row rz-method-row--bordered rz-cod-row" data-value="cod" data-testid="cod" data-active="${selected === 'cod' ? '1' : '0'}">
          <div class="rz-cod-info">
            <div class="rz-flex-between rz-cod-inner">
              <div class="rz-cod-left">
                <span class="rz-cod-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="2" y="6" width="20" height="12" rx="2" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="2.5" stroke="currentColor" stroke-width="1.5"/></svg>
                </span>
                <div class="rz-cod-text">
                  <span>Cash on Delivery</span>
                  <span class="rz-cod-offer">Pay ₹8,699 now, rest on delivery</span>
                </div>
              </div>
              <div class="rz-cod-chevron-wrap">
                <span class="rz-cod-chevron">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9 L12 15 L18 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </label>

    <!-- Netbanking -->
    <label class="rz-radio-label">
      <input class="rz-radio-input" type="radio" required name="radio-1" ${selected === 'netbanking' ? 'checked' : ''} data-method="netbanking"/>
      <div class="rz-radio-content">
        <div class="rz-method-row rz-method-row--bordered" data-value="netbanking" data-testid="netbanking" data-active="${selected === 'netbanking' ? '1' : '0'}">
          <span class="rz-method-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 10 L12 4 L21 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><rect x="5" y="10" width="14" height="10" rx="1" stroke="currentColor" stroke-width="1.5"/></svg>
          </span>
          <div class="rz-method-info">
            <span class="rz-method-title-row">
              <span class="rz-method-title" data-testid="Netbanking">Netbanking</span>
              <div class="rz-instrument-stack">
                <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/bank/HDFC.gif" alt="HDFC"/></div>
                <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/bank/ICIC.gif" alt="ICIC"/></div>
                <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/bank/KKBK.gif" alt="KKBK"/></div>
                <div class="rz-instrument-logo rz-instrument-logo--last"><img src="https://cdn.razorpay.com/bank/UTIB.gif" alt="UTIB"/></div>
              </div>
            </span>
          </div>
          <div class="rz-method-after">
            <span class="rz-method-chevron ${expanded === 'netbanking' ? 'rz-method-chevron--up' : 'rz-method-chevron--right'}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9 L12 15 L18 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
          </div>
        </div>
      </div>
    </label>

    <!-- Wallet -->
    <label class="rz-radio-label">
      <input class="rz-radio-input" type="radio" required name="radio-1" ${selected === 'wallet' ? 'checked' : ''} data-method="wallet"/>
      <div class="rz-radio-content">
        <div class="rz-method-row rz-method-row--bordered" data-value="wallet" data-testid="wallet" data-active="${selected === 'wallet' ? '1' : '0'}">
          <span class="rz-method-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M3 10 H21" stroke="currentColor" stroke-width="1.5"/><circle cx="16" cy="14" r="1.5" fill="currentColor"/></svg>
          </span>
          <div class="rz-method-info">
            <span class="rz-method-title-row">
              <span class="rz-method-title" data-testid="Wallet">Wallet</span>
              <div class="rz-instrument-stack">
                <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/wallet-sq/amazonpay.png" alt="amazonpay"/></div>
                <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/wallet-sq/mobikwik.png" alt="mobikwik"/></div>
                <div class="rz-instrument-logo"><img src="https://cdn.razorpay.com/wallet-sq/airtelmoney.png" alt="airtelmoney"/></div>
                <div class="rz-instrument-logo rz-instrument-logo--last"><img src="https://cdn.razorpay.com/wallet-sq/olamoney.png" alt="olamoney"/></div>
              </div>
            </span>
          </div>
          <div class="rz-method-after">
            <span class="rz-method-chevron ${expanded === 'wallet' ? 'rz-method-chevron--up' : 'rz-method-chevron--right'}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9 L12 15 L18 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
          </div>
        </div>
      </div>
    </label>

    <!-- Pay Later -->
    <label class="rz-radio-label">
      <input class="rz-radio-input" type="radio" required name="radio-1" ${selected === 'paylater' ? 'checked' : ''} data-method="paylater"/>
      <div class="rz-radio-content">
        <div class="rz-method-row rz-method-row--bordered" data-value="paylater" data-testid="paylater" data-active="${selected === 'paylater' ? '1' : '0'}">
          <span class="rz-method-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/><path d="M12 7 V12 L16 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          </span>
          <div class="rz-method-info">
            <span class="rz-method-title-row">
              <span class="rz-method-title" data-testid="Pay Later">Pay Later</span>
              <div class="rz-instrument-stack">
                <div class="rz-instrument-logo rz-instrument-logo--last"><img src="https://cdn.razorpay.com/paylater-sq/amazonpay.svg" alt="amazonpay"/></div>
              </div>
            </span>
          </div>
          <div class="rz-method-after">
            <span class="rz-method-chevron ${expanded === 'paylater' ? 'rz-method-chevron--up' : 'rz-method-chevron--right'}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9 L12 15 L18 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
          </div>
        </div>
      </div>
    </label>
  </div>
</div>

<div class="rz-account-strip">
  <div class="rz-account-strip-row">
    <div class="rz-secured-by">
      <span class="rz-secured-by-text">Secured by</span>
      <img src="/images/razorpay-logo.svg" alt="Razorpay" class="rz-razorpay-logo-img"/>
    </div>
    <span class="rz-account-strip-dot">•</span>
    <div class="rz-account-strip-terms-wrap">
      <button type="button" class="rz-account-strip-terms-btn">
        <span class="rz-account-strip-terms-text">Account &amp; Terms</span>
      </button>
    </div>
  </div>
</div>
  `;

  return (
    <div
      className="rz-page"
      onClick={(e) => {
        const target = e.target as HTMLElement;
        // Find the clicked method row
        const row = target.closest('[data-testid]') as HTMLElement | null;
        if (!row) return;
        const testId = row.getAttribute('data-testid');
        if (!testId) return;

        // Handle method selection
        if (['upi', 'card', 'emi', 'netbanking', 'wallet', 'paylater'].includes(testId)) {
          handleSelect(testId);
          return;
        }

        // Handle COD row (different structure)
        if (testId === 'cod') {
          handleSelect('cod');
          return;
        }

        // Handle Show QR button
        const qrButton = target.closest('[data-qr-action="show"]');
        if (qrButton && !showQr) {
          e.preventDefault();
          setShowQr(true);
        }
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
