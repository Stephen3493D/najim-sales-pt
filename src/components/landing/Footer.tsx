'use client';

import { Shield, Lock, Mail, Phone, MapPin, Github, Linkedin, Twitter, Send } from 'lucide-react';

const LINKS = {
  Courses: [
    { label: 'Penetration Testing', href: '#' },
    { label: 'Bug Bounty Mastery', href: '#' },
    { label: 'OSCP Bootcamp', href: '#' },
    { label: 'Web App Security', href: '#' },
  ],
  Company: [
    { label: 'About Us', href: '#' },
    { label: 'Instructors', href: '#instructor' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'Hire Our Graduates', href: '#' },
  ],
  Support: [
    { label: 'FAQ', href: '#faq' },
    { label: 'Refund Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Privacy Policy', href: '#' },
  ],
  Resources: [
    { label: 'Free Blog', href: '#' },
    { label: 'Lab Tutorials', href: '#' },
    { label: 'Community Discord', href: '#' },
    { label: 'CVE Write-ups', href: '#' },
  ],
};

export default function Footer() {
  return (
    <footer className="relative mt-auto border-t border-border bg-card/40 backdrop-blur-sm">
      <div className="absolute inset-0 -z-10 bg-grid opacity-20" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 lg:gap-10">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-2">
            <a href="#" className="flex items-center gap-2 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/30">
                <Shield className="h-5 w-5 text-black" strokeWidth={2.5} />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-base font-bold tracking-tight text-foreground">
                  Najim<span className="text-emerald-400">Sales</span>
                </span>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  Cyber Academy
                </span>
              </div>
            </a>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4 max-w-xs">
              India&apos;s most practical cybersecurity training academy. From absolute
              beginners to job-ready penetration testers — fast.
            </p>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <span>support@najimsales.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <span>+91 90000 00000</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Bengaluru · Hyderabad · Remote-first</span>
              </div>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([title, items]) => (
            <div key={title}>
              <h4 className="text-xs uppercase tracking-widest text-foreground font-semibold mb-3">
                {title}
              </h4>
              <ul className="space-y-2.5">
                {items.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-emerald-400 transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="mt-10 pt-10 border-t border-border grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <h4 className="text-base font-semibold text-foreground mb-1">
              Get weekly security write-ups in your inbox.
            </h4>
            <p className="text-sm text-muted-foreground">
              No spam, no fluff. Just practical breakdowns of real CVEs and bugs.
            </p>
          </div>
          <form className="flex gap-2 w-full" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="you@example.com"
              className="flex-1 h-11 rounded-lg border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
            />
            <button
              type="submit"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-500 text-black hover:bg-emerald-400 px-5 font-semibold text-sm transition-colors"
            >
              <Send className="h-4 w-4" />
              Subscribe
            </button>
          </form>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="h-3 w-3 text-emerald-400" />
            256-bit SSL · Razorpay-secured payments
          </div>
          <div className="flex items-center gap-3">
            {[
              { icon: Linkedin, href: '#', label: 'LinkedIn' },
              { icon: Twitter, href: '#', label: 'Twitter' },
              { icon: Github, href: '#', label: 'GitHub' },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:text-emerald-400 hover:border-emerald-500/40 transition-colors"
              >
                <s.icon className="h-4 w-4" />
              </a>
            ))}
          </div>
          <div className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Najim Sales Cyber Academy. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
