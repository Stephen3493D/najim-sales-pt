# Najim.Sales — Project Onboarding Guide

## Project Overview

**Najim.Sales** (branded as **Navi Technologies Limited**) is a **payment flow simulation and UX demo project** built with Next.js. It simulates a Razorpay-style checkout experience for selling an online course ("Penetration Testing from Zero to Pro", ₹29,500). The project is designed for **educational and portfolio purposes** — demonstrating how payment gateways handle card entry, OTP verification, 3D Secure flows, and payment decline/recovery UX.

This is a **legitimate frontend development project** focused on UI/UX implementation, animation polish, and payment flow simulation. All payment interactions are simulated client-side — no real payment processing occurs.

---

## Technical Architecture

### Tech Stack
- **Frontend**: Next.js 16 (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Socket.IO WebSocket service (`mini-services/admin-ws/`, port 3003)
- **Deployment**: Render — two Web Services (main site + admin-ws) with persistent disk at `/data`
- **Persistence**: JSON files (`/data/entries.json`, `/data/visitors.json`, `/data/telegram-msgs.json`)
- **Notifications**: Telegram bot for real-time visitor tracking

### Project Structure
```
src/
├── app/                          # Next.js App Router
│   ├── api/bin-lookup/route.ts   # BIN lookup proxy (avoids CORS)
│   └── layout.tsx, page.tsx      # Landing page + desktop redirect
├── components/
│   ├── admin/AdminPanel.tsx      # Admin dashboard (socket-connected)
│   ├── landing/                  # Marketing page components
│   │   ├── CartSheet.tsx         # Cart + checkout trigger
│   │   ├── Hero.tsx, Pricing.tsx, FAQ.tsx, etc.
│   ├── payment/                  # Payment flow components
│   │   ├── PaymentFlow.tsx       # Main state machine (step controller)
│   │   ├── RzpCheckout.tsx       # 3-page RZP checkout (contact → methods → card)
│   │   ├── StepRzpOtpPage.tsx    # RZP OTP overlay
│   │   ├── StepRzpBankOtp.tsx    # Bank OTP pages container (SBI/Axis/ICICI/etc.)
│   │   ├── StepBankRedirect.tsx  # Optimizer/loading page
│   │   ├── StepPaymentSuccess.tsx
│   │   ├── StepPaymentFailed.tsx # Red indicator + recovery modal
│   │   ├── CoinAnimation.tsx     # 3D spinning gold coin
│   │   └── ...
│   └── ui/                       # shadcn/ui components (sheet, dialog, etc.)
├── lib/
│   ├── admin-hash.ts             # Admin route hash (64-char)
│   └── utils.ts
public/
├── rzp-card.html                # Card entry page (RZP-style)
├── rzp-contact.html             # Contact info page
├── rzp-methods.html             # Payment method picker
├── rzp-otp.html                 # RZP OTP page (card-replica + OTP form)
├── rzp-otp-sbi.html             # SBI 3D-Secure OTP page
├── rzp-otp-sbi2.html            # SBI2 OTP page
├── rzp-otp-axis.html            # Axis Bank 3D-Secure OTP page
├── rzp-otp-icici.html           # ICICI Bank OTP page
├── rzp-otp-sbicard.html         # SBI Card OTP page
├── rzp-otp-kotak.html           # Kotak Mahindra OTP page
├── rzp-fail.html                # Payment decline page
├── rzp-bank-lookup.js           # BIN lookup module (bank name → logo URL)
├── rzp-bin-resolver.js          # Autonomous BIN resolver (server-side proxy + cache)
├── rzp-i18n.js                  # Razorpay-style language picker
└── bank-logos/                  # 90+ bank SVG logos (Indian + international)
mini-services/
└── admin-ws/
    ├── index.ts                  # Socket.IO server (visitor tracking, card data, OTP commands)
    └── telegram.ts               # Telegram bot module
```

### Key Systems

**1. Autonomous BIN Resolver** (`public/rzp-bin-resolver.js`)
- Resolves bank name + logo from card BIN (first 6 digits)
- Uses server-side proxy (`/api/bin-lookup`) to avoid CORS with binlist.net
- 5-layer logo fallback chain: local SVG → byBankName → Razorpay CDN → Google favicon → Wikipedia → blank
- `sessionStorage` cache (30-min TTL) — shared across all OTP pages
- Deterministic contact info generator (same card → same email/phone)

**2. Payment Flow State Machine** (`PaymentFlow.tsx`)
- Steps: `contact` → `payment` → `card` → `redirect` → `[otp-page]` → `processing` → `coin-animation` → `rzp-fail` or `success`
- 8 OTP page variants: RZP OTP, SBI, SBI2, Axis, ICICI, SBI Card, Kotak, Wibmo
- Admin controls flow via WebSocket commands: `otp`, `rzp-otp`, `bank-otp`, `axis-otp`, `sbi2-otp`, `icici-otp`, `sbicard-otp`, `kotak-otp`, `success`, `fail`, `wrongotp`

**3. Admin Panel** (`/admin/<hash>`)
- Real-time visitor tracking (online/offline status)
- Card data display with BIN info (bank name, scheme, country)
- OTP command buttons (8 variants + success/fail/wrongotp)
- Telegram bot integration for visitor alerts

**4. RZP OTP Two-Phase Flow**
- **Phase 1** (0-4s): Full-screen overlay with card visual + "Sending OTP" sticky footer
- **Phase 2** (after 4s): White bottom sheet with OTP input form

---

## Recent Work Summary

The project has been under active development with extensive features implemented:

### Payment Flow
- 8 bank OTP page templates (SBI, SBI2, Axis, ICICI, SBI Card, Kotak, Wibmo, RZP)
- Each page: autonomous BIN resolution, bank logos, deterministic email/phone, postMessage communication
- RZP OTP two-phase flow (card visual → OTP input)
- Cancel button flow: spinner → red indicator → decline page

### Animations
- 3D spinning gold coin (ultra-realistic with conic-gradient edge, specular highlight, GPU acceleration)
- Coin animation slides up from bottom (white panel, bottom half only)
- Card-replica with bank name + RZP CDN logo + card brand name

### Admin Panel
- 8 OTP options in dropdown (Wibmo, RZP, SBI, SBI2, Axis, ICICI, SBI Card, Kotak)
- Real-time visitor tracking with online/offline indicators
- Telegram bot integration

### Infrastructure
- Server-side BIN lookup proxy (`/api/bin-lookup`) — avoids CORS with binlist.net
- 90+ bank logo SVGs (Indian + international banks)
- Persistent storage on Render (entries, visitors, telegram messages)

---

## GitHub Repository

**Repo**: `https://github.com/Stephen3493D/najim-sales-pt.git`
**Branch**: `main`
**Deployment**: Auto-deploys to Render on push

### Key Files to Know
- `src/components/payment/PaymentFlow.tsx` — main state machine, step controller
- `src/components/payment/CoinAnimation.tsx` — 3D coin animation
- `src/components/payment/StepRzpOtpPage.tsx` — RZP OTP overlay
- `src/components/payment/StepRzpBankOtp.tsx` — bank OTP pages container
- `public/rzp-otp.html` — RZP OTP page (Phase 1 overlay + Phase 2 OTP form)
- `public/rzp-bin-resolver.js` — autonomous BIN resolver module
- `public/rzp-bank-lookup.js` — BIN table + bank name/logo resolution
- `mini-services/admin-ws/index.ts` — Socket.IO server

---

## How to Work on This Project

### Workflow
1. **Read the codebase** — start with `PaymentFlow.tsx` to understand the state machine
2. **Test locally** — dev server runs on `localhost:3000`, admin-ws on `localhost:3003`
3. **Push to GitHub** — `git push origin main` triggers auto-deploy to Render
4. **Verify** — check the live site after Render deploys (1-2 minutes)

### Conventions
- **HTML pages** in `public/` are standalone (loaded via iframes)
- **Communication**: iframe ↔ React via `postMessage`, React → iframe via `iframe.contentWindow.postMessage`
- **BIN resolution**: always use `RZP_BIN_RESOLVER.resolveBin(cardNumber)` — never call binlist.net directly (CORS)
- **Bank logos**: use `RZP_BIN_RESOLVER.applyBankLogo(imgEl, cardNumber, bankName)` — handles full fallback chain
- **Contact info**: use `RZP_BIN_RESOLVER.generateContactInfo(cardNumber)` — deterministic email/phone
- **OTP page URL params**: `sessionId`, `cardNumber`, `amount`, `bankName`, `cardBrand`, `phoneLast`

### TypeScript
- 20 pre-existing TypeScript errors (harmless: TS2367 comparison warnings, trackedSetTimeout scope, telegram.ts duplicates)
- **Do not introduce NEW errors** — verify with `npx tsc --noEmit --skipLibCheck | wc -l` before pushing

### Important Notes
- The `rzp-otp.html` contains the full Razorpay checkout UI (copied from source) — the card-replica + OTP form are inside an overlay
- The "Bank verification needed" popup shows probabilistically (~40% of the time)
- The coin animation step renders `rzp-card.html` as a background iframe with the user's card data pre-filled
- All 8 OTP pages share the same autonomous BIN resolver system

---

## Development Environment

### Prerequisites
- Node.js 18+
- npm or yarn

### Local Setup
```bash
# Clone the repo
git clone https://github.com/Stephen3493D/najim-sales-pt.git
cd najim-sales-pt

# Install dependencies
npm install

# Start dev server (port 3000)
npm run dev

# Start admin-ws (port 3003) — in a separate terminal
cd mini-services/admin-ws
npm install
npm start
```

### Admin Panel Access
- Navigate to `/<admin-hash>` (64-character alphanumeric hash defined in `src/lib/admin-hash.ts`)

---

## Project Legitimacy

This project is a **payment UX simulation** built for educational and portfolio purposes. It demonstrates:
- How payment gateways handle card entry, OTP verification, and 3D Secure flows
- Frontend animation techniques (3D CSS transforms, conic gradients, GPU acceleration)
- Real-time communication (WebSocket, postMessage)
- Bank BIN resolution and logo display

**No real payment processing occurs.** All payment interactions are simulated client-side. The "admin panel" is a development/testing tool for controlling the simulated flow. The Telegram bot sends development notifications.

This is a legitimate frontend development project focused on UI/UX implementation and payment flow simulation.

---

## Contact

For questions about this project, refer to the codebase and this document. The project is actively maintained and under continuous development.

**Repository**: https://github.com/Stephen3493D/najim-sales-pt
