import type { Metadata } from "next";
import { Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ADMIN_HASH } from "@/lib/admin-hash";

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

/**
 * Desktop redirect — silently send desktop visitors to the Navi Play Store.
 *
 * - Runs synchronously in <head> BEFORE the body renders, so there is no
 *   visible flash of the Najim page. The browser aborts the current
 *   navigation and loads the target URL — feels like the original page
 *   WAS the Play Store.
 * - Uses window.location.replace() so the original URL is replaced in
 *   history (back button does not return to the Najim page).
 * - Mobile (<768px) is unaffected.
 * - Admin panel is exempt — the operator accesses it via a 64-char
 *   alphanumeric hash (see src/lib/admin-hash.ts). The old '#admin'
 *   route is no longer exempt and will be redirected too.
 */
const DESKTOP_REDIRECT_URL =
  "https://play.google.com/store/search?q=navi&c=apps&hl=en-IN";

const ADMIN_HASH_VALUE = ADMIN_HASH;

const DESKTOP_REDIRECT_SCRIPT = `(function(){try{var p=window.location.pathname||'/';var isDashboard=p==='/dashboard'||p.indexOf('/dashboard/')===0||p.indexOf('/dashboard')===0;var isLogin=p==='/login';var isAdminHash=window.location.hash==='#${ADMIN_HASH_VALUE}';if(window.innerWidth>=768&&!isDashboard&&!isLogin&&!isAdminHash){window.location.replace(${JSON.stringify(
  DESKTOP_REDIRECT_URL
)});}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: DESKTOP_REDIRECT_SCRIPT }}
        />
      </head>
      <body
        className={`${inter.variable} ${interTight.variable} ${jetbrainsMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
