# Mobile Payment Flow Analysis — `mobile ui payment page flow.pdf`

## Summary

The PDF contains **14 mobile UI screenshots** (mockups of a Razorpay-hosted checkout flow), labeled as a "page-by-page flow" from landing → cart → contact → address → payment selection → card entry → bank redirect → 3DS challenge → payment status (fail/success). The reference merchant is **Drogo** (an Indian e-commerce site selling a ₹26,990 standing desk). The payment provider is **Razorpay**.

This is a **reference design**, not our current product. We will use it as the design language blueprint for the next iteration of `najim-sales-pt`.

---

## The 8 logical steps the user walks through

The PDF organizes the screenshots into 8 user-visible "pages":

| PDF Page | Label in PDF | Logical Step |
|----------|---|---|
| 1, 2 | "1st page" | **Contact details** — enter mobile number |
| 3, 4, 5 | "2nd page" | **Address** — pincode, city, state, name, address lines |
| 6, 7, 8 | "3rd page" | **Payment method selection** — UPI, Cards, EMI, COD, Netbanking, Wallet, Pay Later |
| 9 | "4th page (card details filling)" | **Card entry** — number, MM/YY, CVV, name, RBI save checkbox |
| 10 | "5th page (opens after 4th)" | **Bank redirect loading** — Razorpay interstitial while routing to bank |
| 11 | "6th payment verification page" | **3DS authentication challenge** — issuer (Navy Federal / Visa) verifying the cardholder |
| 12 | "7th payment failed status page" | **Payment Failed** — full-screen red error |
| 13 | "8th (shows after 7th page loads)" | **Payment failed recovery modal** — Razorpay retry modal with alternative payment methods |
| 14, 15 | "payment success page" | **Payment Successful** — full-screen green confirmation with receipt card |

---

## Detailed Page-by-Page Spec

### PAGE 1 & 2 — Contact Details (mobile number entry)

**Purpose:** Capture the user's mobile number before anything else.

**Layout (top to bottom):**
1. Mobile status bar (time, LTE, battery)
2. Browser URL bar showing `drogo.in/products/drc`
3. **Royal-blue header (~120px tall)** containing:
   - Back arrow (white chevron, top-left)
   - Merchant avatar: rounded square with letter `D` (light blue bg, dark blue text)
   - Merchant name "Drogo" (white bold sans-serif, ~20px)
   - Isometric 3D illustration (right): shopping bags + boxes + India Gate landmark
4. **Horizontal stepper**: `Contact` `>` `Address` `>` `Payment` — current step "Contact" wrapped in a dark navy pill background, others are plain white text
5. Order summary card (collapsible, white bg, rounded 12px): product name, price (₹26,990), qty, with sub-rows for "GST Number → Add" and "Order instructions → Add"
6. Coupons card (mint/cyan tint `#ECFEFF`, green icon): "Coupons and offers · 7 offers available"
7. **Form section** (white card, rounded top corners ~20px, overlapping the blue header):
   - Title: "Contact details" (bold, ~20px)
   - Subtext: "Enter mobile number to continue" (gray)
   - Language toggle icon (top-right of section)
   - **Phone input**: country code selector (`+91`) + mobile number text field
   - Checkbox: "Send me offers and order updates"
8. Razorpay trust line: "Secured by Razorpay · Account & Terms"
9. **Primary CTA**: full-width black button `#111827`, white text "Continue"
10. Legal footer: "By proceeding, I agree to Razorpay's Privacy Notice · Edit Preferences"

**Colors:**
- Header bg: royal blue `#2563EB`
- Card bg: white `#FFFFFF`
- Primary text: near black `#111827`
- Secondary text: medium gray `#6B7280`
- Button: near black `#111827`, white text
- Coupon accent: mint/cyan `#ECFEFF`, emerald green `#10B981`

---

### PAGE 3, 4, 5 — Address Entry

**Purpose:** Collect shipping address (pincode, city, state, name, email, address lines, landmark).

**Layout (top to bottom):**
1-4. Same blue header + stepper as Page 1 — but "Address" pill is now active
5. "Using as +91 99460 55476" pill — shows logged-in phone number for context
6. Shipping method selector (rounded card, light gray bg):
   - Radio button (selected) + "Standard"
   - Right side: green pill badge "FREE"
7. **Form fields** (white background, gray borders, rounded 8px):
   - Pincode: `400022` + inline green checkmark "Delivery available" (right-aligned inside field)
   - City/State split: city ("Mumbai") | state ("Maharashtra…" truncated, with dropdown chevron)
   - Name: "test test"
   - Email: "test@test.com"
   - Address Line 1 (active focus state — thick black 2-3px border): "test building" with blinking cursor + light-blue selection handle
   - Address Line 2: "test st"
   - Link: "+ Add landmark (optional)" (blue)
8. Checkbox row: "Save my address as" + info icon `i`
9. Expandable: "⌄ More options"
10. Razorpay trust line
11. **Sticky bottom bar (fixed)**:
    - Left: "INR 26,990" (bold, ~18px) / "View Details ⌄" (small gray, with up-chevron)
    - Right: "Continue" button (dark navy `#111827`, rounded ~8-12px, ~50px tall)

**Key interaction:** Sticky bottom bar persists while form scrolls. Active input has visually distinct thick border.

---

### PAGE 6, 7, 8 — Payment Method Selection

**Purpose:** Show all payment options (UPI apps, Cards, EMI, COD, Netbanking, Wallet, Pay Later) in an organized list.

**Layout (top to bottom):**
1-4. Same blue header + stepper — "Payment" pill is active
5. Page title: "Payment Options" (bold ~22px) with user profile icon (top-right)
6. **Available Offers section**:
   - Section header: "Available Offers" (gray, uppercase eyebrow style)
   - Offer chip: bank logo + "3.5% Cashback on Min…"
   - Link: "+4 View all"
7. **Recommended section** (top 3 UPI apps as list items):
   - Google Pay (multicolor G logo) + text + chevron `>`
   - PhonePe (purple circle) + text + chevron `>`
   - CRED UPI (black shield) + text + chevron `>`
8. **All Payment Options** section:
   - **UPI** (expanded accordion, up-chevron `^`):
     - Row: blue UPI logo + "UPI" + horizontal strip of small app icons + "2 Offers" green badge
     - **2×3 grid of UPI apps**: Google Pay, BHIM (with "Upto ₹50 ca…" offer), PhonePe, PayTM, CRED UPI, "Apps & U…" (more)
   - **Cards**: card icon + "Cards" + VISA/Mastercard/RuPay/Amex logos + chevron `>`
   - **EMI**: calendar icon + "EMI" + HDFC/Axis/ICICI/Flipkart logos + green text "5% Cashback up to Rs 1000 on Min…" + `>`
   - **Cash on Delivery**: banknote icon + "Cash on Delivery" + green subtext "Pay INR 8,097 now, rest on delivery" + `>`
9. Razorpay trust line
10. **Sticky bottom bar** (same as address page): "INR 26,990 / View Details" + "Continue"

**Colors:**
- Card bg: white
- Offer green text: `#059669`, bg `#D1FAE5`
- CTA button: `#0F172A` (almost black navy)

---

### PAGE 9 — Card Details Entry

**Purpose:** Capture new credit/debit card details.

**Layout:**
1-4. Same blue header + stepper — "Payment" active
5. **Card form** (white card with rounded top, gray-bordered input container):
   - Title: "Card" (bold, with user icon top-right)
   - Subtitle: "Add a new card" (gray)
   - **Bordered input group** (single visual container with internal dividers):
     - "Card Number" (full width, top)
     - "MM / YY" (left half) | "CVV" (right half, with divider between)
     - "Enter name on card" (full width, bottom)
   - Checkbox: "Save this card as per RBI guidelines"
6. Razorpay trust line
7. **Sticky bottom bar**: same "INR 26,990 / View Details" + "Continue"

**Note:** Inputs use very faint gray bg `#F9FAFB`, light gray border `#E5E7EB`. Field labels are placeholders inside inputs.

---

### PAGE 10 — Bank Redirect Loading (Interstitial)

**Purpose:** Show a Razorpay-branded loading screen while the user is redirected to their bank's 3DS authentication page.

**Layout:**
- Full royal-blue background `#2962FF`
- Centered white card (85-90% width):
  - Header row (space-between):
    - Left: "Drogo" (merchant name)
    - Right: small label "PAYING" + amount "INR 26,990"
  - Thin horizontal progress bar (blue, animated)
  - Centered message:
    - Heading: "Loading bank page…" (bold)
    - Subtext: "Please wait while we redirect you to your bank page." (gray)
  - Footer strip (light gray `#F5F5F5`):
    - Centered: "Secured by" + **Razorpay OPTIMIZER** logo (blue Razorpay wordmark + black uppercase "OPTIMIZER" in italic)
- No interactive elements — passive waiting state
- Browser URL shows `about:blank` (interstitial before bank URL loads)

---

### PAGE 11 — 3DS Authentication Challenge (Issuer Page)

**Purpose:** Card issuer (Navy Federal Credit Union / Visa) verifies cardholder identity.

**Layout:**
- Browser URL: `rdinalcommerce.com` (cardinalcommerce.com — Mastercard's 3DS platform)
- White background
- **Header row** (split 45/55):
  - Left: "NAVY FEDERAL" wordmark + "Credit Union" subline + small globe icon
  - Right: VISA logo (italic serif, brand blue `#1A1F71`)
- **Body** (centered, ~24-32px horizontal padding):
  - Heading: "Purchase authentication" (bold, ~18-20px)
  - Body text: "We're sorry, it looks like there is an issue with your transaction. Please contact Navy Federal Credit Union customer support at 1-844-640-1861." (regular, ~16px, line-height 1.4-1.5)
- **Actions** (centered, generous top margin):
  - Primary button: "Close" — solid black `#121212`, white text, ~120×48px
  - Secondary link: "Exit" — underlined, bottom-right

**Note:** This is the issuer's own page, not Razorpay's. We will not build this — it's served by the card-issuing bank.

---

### PAGE 12 — Payment Failed (Full-screen Error)

**Purpose:** Razorpay's terminal failure state.

**Layout:**
- Browser URL: `api.razorpay.com/pg_…`
- White background
- **Centered content**:
  - Large solid red circle (~120px diameter) `#FF5B5B` containing a white exclamation mark `!`
  - Below: bold red uppercase text "PAYMENT FAILED"
- Standard mobile browser/system UI chrome only
- No retry button visible in the screenshot (typically added dynamically in production)

**Colors:**
- Background: white
- Error red: `#FF5B5B` (Razorpay's error red)
- Text: same red, bold, uppercase

---

### PAGE 13 — Payment Failed Recovery Modal

**Purpose:** Razorpay's retry modal offering alternative payment methods after a failure.

**Layout:**
- Background: dimmed merchant page (Drogo checkout visible behind)
- **Modal card** (centered, rounded top corners 16-20px):
  - **Header strip** (light lavender `#E8EAFF` curve at top):
    - Centered illustration: shopping bag with coins + red error `X` icon
    - Top-right: close `X` button
  - **Body**:
    - Headline (centered, bold): "Payment could not be completed"
    - Description (centered, gray): "Your payment didn't go through due to a temporary issue. Any debited amount will be refunded in 4-5 business days."
    - Retry label (left-aligned, bold): "Retry payment of INR 26,990 with"
    - **Primary retry button** (full width, light bg `#F5F7FA`, left-border accent color):
      - Google Pay icon + "Pay with Google Pay UPI"
    - **Alternative methods list** (divided rows):
      - UPI - Google Pay (icon + chevron)
      - UPI - PhonePe (icon + chevron)
      - Cash on Delivery (icon + green subtext badge "Pay INR 8,097 now, rest on delivery")
      - "Show All Options" link (expandable)
  - **Footer** (centered): "Secured by Razorpay" logo

**Colors:**
- Modal bg: white
- Header curve: lavender `#E8EAFF`
- Primary retry button bg: very light blue/gray `#F5F7FA`
- Error icon: red `#FF0000`
- Razorpay logo blue: `#2D5BFF`

---

### PAGE 14 — Payment Successful (Final Confirmation)

**Purpose:** Terminal success state — auto-redirects to merchant after 3 seconds.

**Layout:**
- **Full-screen vibrant green background** `#00B356` (Razorpay's brand green)
- **Top section** (centered, ~10-15% from top):
  - Small light text: "You will be redirected in 3 seconds" (off-white `#E0E0E0`)
  - Large bold text below: "Payment Successful" (pure white `#FFFFFF`)
- **Middle section** (~45% down):
  - Large circular success icon:
    - Outer ring: lime/yellow-green `#D1FAE5`
    - Inner circle: bright green `#22C55E`
    - White checkmark inside
- **Bottom section** (white card anchored near bottom):
  - Row 1: "Insure Leads" (left) | "₹ 199" (right, extra bold)
  - Row 2: "Oct 6, 2024 at 8:14 PM" (gray)
  - Divider line
  - Row 3: "UPI | pay_P5mzsynC1M6mWP" (monospace) + blue copy icon
  - Row 4: info icon + "Visit razorpay.com/support for queries"
- **Footer** (below card): "Secured by Razorpay" (white)

**Colors:**
- Background: vibrant green `#00B356`
- Card: white
- Card text primary: near black `#1F2937`
- Card text secondary: medium gray `#6B7280`
- Copy icon: Razorpay blue `#2F54EB`
- Success check: bright green `#22C55E` on lime ring `#D1FAE5`

---

## Design System Extraction (for our implementation)

### Color palette
| Role | Hex | Usage |
|---|---|---|
| Background (dark sections) | `#0B0D0F` | Our existing palette — keep |
| Card surface | `#FFFFFF` or `#111418` | Payment modal cards |
| Primary brand blue | `#2563EB` | Razorpay-style accents |
| Vibrant success green | `#00B356` | Success page background |
| Bright check green | `#22C55E` | Success icon inner |
| Lime ring | `#D1FAE5` | Success icon outer ring |
| Error red | `#FF5B5B` | Failed state |
| Primary CTA | `#111827` | "Continue" / "Pay" buttons |
| CTA text | `#FFFFFF` | Button text |
| Primary text | `#111827` or `#1F2937` | Headings |
| Secondary text | `#6B7280` | Labels, hints |
| Border | `#E5E7EB` | Input borders, dividers |
| Input bg | `#F9FAFB` | Subtle input background |
| Lavender accent | `#E8EAFF` | Failure modal header curve |
| Mint/cyan | `#ECFEFF` | Coupons / offer tint |
| Offer green | `#10B981` / `#059669` | Cashback badges |

### Typography
- Headers: bold sans-serif (~20-22px) — Inter / Geist
- Body: regular sans-serif (~16px)
- Eyebrows / labels: uppercase, tracked, ~10-12px, monospace for technical IDs
- Prices: bold tabular nums (~18-20px)
- Payment IDs: monospace

### Layout patterns
1. **Blue header (~120px tall)**: back arrow + merchant avatar + name + illustration + 3-step horizontal stepper
2. **Stepper pill**: dark navy pill behind active step name, plain text for inactive steps, chevrons `>` between
3. **White card overlapping blue header** with rounded top corners (~16-20px radius)
4. **Sticky bottom bar** (price left, "Continue" button right) — persists across all form pages
5. **Form fields**: rounded 8px, light gray border, focus state with thick black border
6. **List items**: icon left, label center, badges/chevron right, thin dividers between

### Interaction states
- **Loading**: thin animated progress bar + "Loading bank page…" message on royal-blue background
- **Failure (terminal)**: full-screen white + red circle icon + "PAYMENT FAILED" uppercase text
- **Failure (recovery)**: modal with retry button + alternative methods list + close X
- **Success**: full-screen green + checkmark icon + receipt card + 3-second auto-redirect

### Trust signals
- "Secured by Razorpay" logo lockup at bottom of every page
- "Account & Terms" link
- "By proceeding, I agree to Razorpay's Privacy Notice · Edit Preferences" footer

---

## What We Will Build Next (Based On This PDF)

We will translate this **Razorpay-style design language** into our own multi-step payment flow for the `najim-sales-pt` course. Mapping:

| Razorpay PDF Step | Our Implementation |
|---|---|
| Cart (already built) | Our `CartSheet.tsx` — keep as entry point |
| Contact details (Page 1-2) | New `/checkout/contact` page — phone capture |
| Address (Page 3-5) | Optional for digital course — may skip or simplify (we ship via email) |
| Payment method selection (Page 6-8) | New `/checkout/payment` — UPI / Card / Netbanking tabs |
| Card entry (Page 9) | Card form (Razorpay Fields integration) |
| Bank redirect (Page 10) | Razorpay's interstitial — they handle, we just show our own branded version |
| 3DS challenge (Page 11) | Handled entirely by Razorpay + issuer — we don't build |
| Payment failed (Page 12) | Our `/checkout/failed` — red full-screen with retry button |
| Payment failed recovery (Page 13) | Razorpay's retry modal — they handle, we display |
| Payment success (Page 14) | Our `/checkout/success` — green full-screen with receipt + redirect |

### Architecture decisions for our build
1. **Use Razorpay Standard Checkout** (not their hosted page) so we control branding
2. **Mobile-first**: every checkout page designed at 390px viewport first, then scaled up
3. **Sticky bottom bar pattern** on every form page (price + Continue)
4. **Blue header pattern** with back arrow + brand + stepper
5. **Server-side payment verification** via Razorpay webhook (signature check)
6. **Three terminal states**: success (green), failed (red), pending (yellow) — each on its own route

This document is the single source of truth for the payment flow design. Next iteration will build the `/checkout/contact` page first.
