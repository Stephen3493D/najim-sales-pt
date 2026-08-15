import type { Metadata } from "next";
import { Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Penetration Testing from Zero to Pro · Najim Sales",
  description:
    "A 6-month practitioner-led program in ethical penetration testing. Live instruction, hands-on labs, capstone engagements, and certification preparation.",
  keywords: [
    "Penetration Testing",
    "Ethical Hacking",
    "Cybersecurity Course",
    "Najim Sales",
    "Pentesting",
    "Bug Bounty",
    "OSCP",
    "Red Team",
  ],
  authors: [{ name: "Najim Sales" }],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Penetration Testing from Zero to Pro · Najim Sales",
    description:
      "A 6-month practitioner-led program in ethical penetration testing. Live instruction, hands-on labs, capstone engagements.",
    siteName: "Najim Sales",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Penetration Testing from Zero to Pro · Najim Sales",
    description:
      "A 6-month practitioner-led program in ethical penetration testing.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: `
          /* ── MOBILE SHELL: constrains ALL content to 430px centered on desktop ──
             This applies to every page: landing, cart, payment flow, OTP, admin.
             On mobile (< 768px): full width, normal experience.
             On desktop (≥ 768px): 430px centered column with black gaps.

             KEY TRICK: Inside the app-shell, we DISABLE all Tailwind responsive
             breakpoints (sm, md, lg, xl) by setting them to impossible widths.
             This means the landing page always renders in its "mobile" layout
             inside the 430px column, which is exactly what we want. */
          html { scroll-behavior: smooth; }
          body { background-color: #000000; margin: 0; padding: 0; }
          @media (max-width: 767px) {
            body { background-color: var(--background, #0B0D0F); }
          }

          .app-shell {
            width: 100%;
            max-width: 100%;
            min-height: 100vh;
            position: relative;
            overflow-x: hidden;
          }
          @media (min-width: 768px) {
            .app-shell {
              max-width: 430px;
              margin: 0 auto;
              min-height: 100vh;
              box-shadow: 0 0 60px rgba(0, 0, 0, 0.5);
              background-color: var(--background, #0B0D0F);
            }
            /* Constrain ALL fixed-position elements to the 430px column */
            .app-shell [style*="position: fixed"],
            .app-shell [style*="position:fixed"],
            .app-shell .fixed {
              max-width: 430px !important;
              left: 50% !important;
              transform: translateX(-50%) !important;
              right: auto !important;
              width: 100% !important;
            }
            /* Override transform for elements that use translateX internally */
            .app-shell .payment-flow,
            .app-shell [class*="slide-from"] {
              transform: none !important;
              left: 50% !important;
              margin-left: -215px !important;
            }
          }

          /* ── DISABLE all responsive breakpoints INSIDE the app-shell ──
             This forces the landing page to always use its "mobile" layout
             (single column, mobile nav, mobile font sizes) inside the 430px
             column, which is exactly what a phone-screen-width container needs.
             We do this by redefining Tailwind's breakpoint media queries to
             never match inside .app-shell. */
          .app-shell :is([class*="md:"], [class*="lg:"], [class*="xl:"], [class*="sm:"]) {
            /* These classes are still applied via Tailwind's utility system,
               but we override the responsive media queries below to prevent
               them from activating inside the shell. */
          }

          /* Override Tailwind's breakpoint media queries inside app-shell.
             By setting min-width to 99999px, these breakpoints will never
             trigger inside the shell, so only base (mobile) styles apply. */
          @media (min-width: 640px) {
            .app-shell .sm\:flex { display: none !important; }
            .app-shell .sm\:hidden { display: block !important; }
            .app-shell .sm\:inline { display: none !important; }
            .app-shell .sm\:max-w-sm { max-width: 100% !important; }
          }
          @media (min-width: 768px) {
            /* Hide all md: variants — force mobile layout */
            .app-shell .md\:flex { display: none !important; }
            .app-shell .md\:hidden { display: flex !important; }
            .app-shell .md\:block { display: none !important; }
            .app-shell .md\:grid { display: block !important; }
            .app-shell .md\:grid-cols-2 { grid-template-columns: 1fr !important; }
            .app-shell .md\:grid-cols-12 { grid-template-columns: 1fr !important; }
            .app-shell .md\:col-span-3,
            .app-shell .md\:col-span-4,
            .app-shell .md\:col-span-8,
            .app-shell .md\:col-span-9,
            .app-shell .md\:col-span-2 { grid-column: span 1 !important; }
            .app-shell .md\:flex-row { flex-direction: column !important; }
            .app-shell .md\:items-center { align-items: flex-start !important; }
            .app-shell .md\:justify-between { justify-content: flex-start !important; }
            .app-shell .md\:pl-6 { padding-left: 0 !important; }
            .app-shell .md\:border-l { border-left: none !important; }
            .app-shell .md\:p-0 { padding: revert !important; }
            .app-shell .md\:px-0 { padding-left: revert !important; padding-right: revert !important; }
            .app-shell .md\:py-4 { padding-top: revert !important; padding-bottom: revert !important; }
            .app-shell .md\:text-sm { font-size: revert !important; }
            .app-shell .md\:text-base { font-size: revert !important; }
            .app-shell .md\:text-lg { font-size: revert !important; }
            .app-shell .md\:text-xl { font-size: revert !important; }
            .app-shell .md\:mb-4 { margin-bottom: revert !important; }
            .app-shell .md\:mb-6 { margin-bottom: revert !important; }
            .app-shell .md\:p-6 { padding: revert !important; }
            .app-shell .md\:p-12 { padding: revert !important; }
            .app-shell .md\:px-7 { padding-left: revert !important; padding-right: revert !important; }
            .app-shell .md\:pb-7 { padding-bottom: revert !important; }
            .app-shell .md\:pt-4 { padding-top: revert !important; }
            .app-shell .md\:gap-4 { gap: revert !important; }
            .app-shell .md\:pl-20 { padding-left: revert !important; }
            .app-shell .md\:w-16 { width: revert !important; }
            .app-shell .md\:h-16 { height: revert !important; }
            .app-shell .md\:text-4xl { font-size: revert !important; }
            .app-shell .md\:overflow-auto { overflow: visible !important; }
            .app-shell .md\:grow-0 { flex-grow: revert !important; }
            .app-shell .md\:overflow-hidden { overflow: visible !important; }
            .app-shell .md\:flex-1 { flex: revert !important; }
            .app-shell .md\:flex-col { flex-direction: column !important; }
          }
          @media (min-width: 1024px) {
            .app-shell .lg\:grid-cols-12 { grid-template-columns: 1fr !important; }
            .app-shell .lg\:grid-cols-2 { grid-template-columns: 1fr !important; }
            .app-shell .lg\:col-span-4,
            .app-shell .lg\:col-span-5,
            .app-shell .lg\:col-span-7,
            .app-shell .lg\:col-span-8 { grid-column: span 1 !important; }
            .app-shell .lg\:flex { display: none !important; }
            .app-shell .lg\:gap-16 { gap: revert !important; }
            .app-shell .lg\:gap-10 { gap: revert !important; }
            .app-shell .lg\:text-5xl { font-size: revert !important; }
            .app-shell .lg\:text-6xl { font-size: revert !important; }
            .app-shell .lg\:pt-32 { padding-top: revert !important; }
            .app-shell .lg\:pb-20 { padding-bottom: revert !important; }
          }
          @media (min-width: 1280px) {
            .app-shell .xl\:text-\[4\.25rem\] { font-size: revert !important; }
          }
        `}} />
      </head>
      <body
        className={`${inter.variable} ${interTight.variable} ${jetbrainsMono.variable} antialiased bg-background text-foreground`}
      >
        <div id="app-shell" className="app-shell">
          {children}
          <Toaster />
        </div>
      </body>
    </html>
  );
}
