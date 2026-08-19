import type { Metadata } from "next";
import { Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import DesktopBlocker from "@/components/landing/DesktopBlocker";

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
        {children}
        <Toaster />
        {/* Desktop blocker — fixed full-screen overlay shown only on
            viewports >= 768px (CSS-controlled). Auto-hides for the
            #admin route so the operator can manage orders from desktop. */}
        <DesktopBlocker />
      </body>
    </html>
  );
}
