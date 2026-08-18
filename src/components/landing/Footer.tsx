'use client';

import { Mail, ArrowRight } from 'lucide-react';

const NAV = {
  Course: [
    { label: 'Curriculum', href: '#curriculum' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Reserve Your Seat', href: '#pricing' },
  ],
  Company: [
    { label: 'Instructor', href: '#instructor' },
    { label: 'Student outcomes', href: '#outcomes' },
    { label: 'Talk to an advisor', href: '#faq' },
  ],
  Resources: [
    { label: 'Free blog', href: '#' },
    { label: 'Lab tutorials', href: '#' },
    { label: 'CVE write-ups', href: '#' },
  ],
  Legal: [
    { label: 'Privacy policy', href: '#' },
    { label: 'Terms of service', href: '/legal/terms' },
    { label: 'Refund policy', href: '/legal/refund' },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card/30">
      <div className="container-editorial py-12 md:py-16">
        {/* Top — brand + nav */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <div
              className="text-xl font-semibold tracking-tight text-foreground"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Najim<span className="text-primary">.</span>Sales
            </div>
            <div className="eyebrow mt-1.5">Cyber Academy</div>
            <p className="mt-5 text-sm text-muted-foreground leading-relaxed max-w-xs">
              A practitioner-led program in ethical penetration testing. Live
              instruction, real labs, real capstone engagements.
            </p>
          </div>

          {/* Nav columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
            {Object.entries(NAV).map(([title, items]) => (
              <div key={title}>
                <div className="eyebrow mb-3.5">{title}</div>
                <ul className="space-y-2">
                  {items.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Middle — newsletter */}
        <div className="mt-10 pt-8 border-t border-border grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <h3
              className="text-base font-semibold text-foreground"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Weekly security write-ups in your inbox.
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              No spam, no fluff. Practical breakdowns of real CVEs and bugs.
            </p>
          </div>
          <form className="flex gap-2 w-full" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="you@example.com"
              className="flex-1 h-11 rounded-lg border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              Subscribe
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Mail className="h-3 w-3" strokeWidth={1.5} />
            <a href="mailto:hello@najimsales.com" className="hover:text-foreground transition-colors">
              hello@najimsales.com
            </a>
          </div>
          <div>
            © {new Date().getFullYear()} Najim Sales Cyber Academy. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
