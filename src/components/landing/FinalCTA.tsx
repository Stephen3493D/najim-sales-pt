'use client';

import {
  Lock,
  CheckCircle2,
  TrendingDown,
  ShieldCheck,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function FinalCTA() {
  return (
    <section className="relative py-16 sm:py-20 lg:py-24 overflow-hidden">
      {/* Background visual */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-background to-background" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-emerald-500/15 blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-grid opacity-20" />
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl border border-emerald-500/30 bg-card/60 backdrop-blur-xl p-6 sm:p-10 lg:p-12 text-center shadow-2xl shadow-emerald-500/10 glow-emerald">
          {/* Top badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-4 py-1.5 mb-5">
            <TrendingDown className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-widest">
              Cohort #07 · Limited Seats
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground leading-[1.1]">
            Start your ethical hacking journey
            <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">
              {' '}today.
            </span>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Next cohort starts Monday. Lock in the current price before the next batch increase.
            7-day money-back guarantee, no questions asked.
          </p>

          {/* Price block */}
          <div className="mt-8 inline-flex flex-col items-center">
            <div className="flex items-baseline gap-3 justify-center">
              <span className="text-5xl sm:text-6xl font-extrabold text-foreground tracking-tight">
                ₹29,500
              </span>
              <div className="flex flex-col items-start">
                <span className="text-xl text-muted-foreground line-through">₹45,999</span>
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                  Save 36%
                </span>
              </div>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              One-time · Lifetime access · No-cost EMI from ₹4,917/mo
            </div>
          </div>

          {/* CTA buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              size="lg"
              className="w-full sm:w-auto h-13 px-8 bg-emerald-500 text-black hover:bg-emerald-400 font-bold text-base shadow-xl shadow-emerald-500/30 animate-pulse-glow"
            >
              Proceed to Buy — ₹29,500
              <ArrowRight className="h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto h-13 px-6 border-border hover:bg-secondary text-base"
            >
              Talk to an Advisor
            </Button>
          </div>

          {/* Trust row */}
          <div className="mt-8 pt-6 border-t border-border">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              {[
                { icon: Lock, label: 'SSL Secure' },
                { icon: ShieldCheck, label: '7-day Refund' },
                { icon: CheckCircle2, label: 'Lifetime Access' },
                { icon: Clock, label: 'Instant Activation' },
              ].map((t) => (
                <div key={t.label} className="flex flex-col items-center gap-1.5">
                  <t.icon className="h-5 w-5 text-emerald-400" />
                  <span className="text-xs text-muted-foreground">{t.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Countdown-ish urgency strip */}
          <div className="mt-6 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
              </span>
              <span className="text-rose-400 font-semibold">27 seats left</span>
              in cohort #07 · Last cohort sold out in 9 days
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
