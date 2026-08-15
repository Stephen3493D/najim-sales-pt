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
      <body
        className={`${inter.variable} ${interTight.variable} ${jetbrainsMono.variable} antialiased bg-background text-foreground`}
      >
        {/* Mobile-width container — on desktop, constrains content to a phone-like
            column in the center with gaps on left and right. On actual mobile, it's
            full-width (100%). This ensures EVERY page (landing, payment flow, OTP,
            admin panel) always renders in a consistent mobile UI width. */}
        <div id="app-shell" className="app-shell">
          {children}
          <Toaster />
        </div>
        <style dangerouslySetInnerHTML={{ __html: `
          .app-shell {
            width: 100%;
            max-width: 100%;
            min-height: 100vh;
            position: relative;
            overflow-x: hidden;
          }
          /* On desktop (≥768px), constrain to a phone-width column centered */
          @media (min-width: 768px) {
            .app-shell {
              max-width: 430px;
              margin: 0 auto;
              min-height: 100vh;
              box-shadow: 0 0 40px rgba(0, 0, 0, 0.3);
              background-color: var(--background, #0B0D0F);
            }
            body {
              background-color: #000000;
            }
          }
        `}} />
      </body>
    </html>
  );
}
