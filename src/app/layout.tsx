import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Penetration Testing from Zero to Pro | Najim Sales",
  description:
    "Master ethical hacking & penetration testing from absolute beginner to professional level. 200+ hours of live classes, hands-on labs, real-world projects, and industry-recognized certification prep. Original price ₹45,999 — now just ₹29,500.",
  keywords: [
    "Penetration Testing",
    "Ethical Hacking",
    "Cybersecurity Course",
    "Najim Sales",
    "Pentesting",
    "Bug Bounty",
    "CEH",
    "OSCP",
  ],
  authors: [{ name: "Najim Sales" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "Penetration Testing from Zero to Pro | Najim Sales",
    description:
      "Master ethical hacking & penetration testing from absolute beginner to professional level. 200+ hours of live classes, hands-on labs, real-world projects.",
    url: "https://najimsales.com",
    siteName: "Najim Sales",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Penetration Testing from Zero to Pro | Najim Sales",
    description:
      "Master ethical hacking & penetration testing from absolute beginner to professional level.",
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
