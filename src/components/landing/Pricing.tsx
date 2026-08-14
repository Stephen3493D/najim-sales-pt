'use client';

import { ArrowRight, Check, Lock, RotateCcw, Infinity as InfinityIcon } from 'lucide-react';
import Reveal from './Reveal';

const INCLUDED = [
  '200+ hours of live, instructor-led classes',
  '50+ hands-on lab environments',
  '8 capstone engagements with personal report review',
  'Lifetime access to recordings and curriculum updates',
  'Private mentor community + weekly doubt-clearing calls',
  'Certification preparation — OSCP, CEH, PJPT',
  'Verifiable completion certificate',
  'Career support — resume review, mock interviews, referrals',
];

const TRUST = [
  { icon: Lock, label: 'Secure payment' },
  { icon: RotateCcw, label: '7-day refund' },
  { icon: InfinityIcon, label: 'Lifetime access' },
];

export default function Pricing({ onReserve }: { onReserve?: () => void }) {
  return (
    <section id="pricing" className="section-y border-t border-border">
      <div className="container-editorial">
        <div className="max-w-3xl mx-auto">
          <Reveal>
            {/* Header */}
            <div className="text-center mb-10 md:mb-12">
              <div className="eyebrow text-primary mb-3">Cohort 07 · Enrollment open</div>
              <h2
                className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Start your training.
              </h2>
              <p className="mt-4 text-base text-muted-foreground">
                One-time payment. Lifetime access. No subscriptions.
              </p>
            </div>
          </Reveal>

          {/* Price block — single dominant card */}
          <Reveal delay={80}>
            <div className="rounded-xl border border-border bg-card p-8 md:p-12">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-8 border-b border-border">
                <div>
                  <div className="eyebrow mb-2">Limited-time cohort price</div>
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <span
                      className="text-5xl md:text-6xl font-semibold tracking-tight text-foreground tabular-nums"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      ₹29,500
                    </span>
                    <span className="text-xl text-muted-foreground line-through tabular-nums">
                      ₹45,999
                    </span>
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    One-time · Inclusive of taxes · EMI from ₹4,917/mo
                  </div>
                </div>

                {/* Save badge */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-semibold">
                  Save ₹16,499 · 36% off
                </div>
              </div>

              {/* Includes */}
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 py-8">
                {INCLUDED.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                    <Check
                      className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary"
                      strokeWidth={2.5}
                    />
                    {item}
                  </li>
                ))}
              </ul>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-border">
                <button
                  onClick={onReserve}
                  className="btn-primary-physical flex-1 inline-flex items-center justify-center gap-2 h-12 text-sm font-semibold"
                >
                  Reserve Your Seat — ₹29,500
                  <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
                </button>
                <a
                  href="#faq"
                  className="flex-1 inline-flex items-center justify-center gap-2 h-12 text-sm font-medium text-foreground border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  Talk to an Advisor
                </a>
              </div>

              {/* Trust row */}
              <div className="mt-6 pt-6 border-t border-border grid grid-cols-3 gap-4">
                {TRUST.map((t) => (
                  <div key={t.label} className="flex flex-col items-center text-center gap-1.5">
                    <t.icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                    <span className="text-xs text-muted-foreground">{t.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Note below */}
          <Reveal delay={160}>
            <p className="mt-6 text-center text-xs text-muted-foreground max-w-xl mx-auto">
              Cohort size is capped to keep report reviews sustainable. Once seats fill,
              the next intake is Cohort 08 — currently scheduled for Q2 2026.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
