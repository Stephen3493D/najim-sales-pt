'use client';

import {
  Star,
  Clock,
  Users,
  PlayCircle,
  Award,
  CheckCircle2,
  ShieldCheck,
  Lock,
  TrendingDown,
  CalendarDays,
  Video,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function Hero() {
  return (
    <section
      id="overview"
      className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20 overflow-hidden"
    >
      {/* Decorative background */}
      <div className="absolute inset-0 -z-10 bg-grid opacity-40" />
      <div className="absolute inset-0 -z-10 bg-matrix" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-500/10 blur-[120px] rounded-full -z-10" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT — Course info */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            {/* Top badge */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <Badge
                variant="outline"
                className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 px-3 py-1"
              >
                <Zap className="h-3 w-3 mr-1" />
                Cohort #07 — Live Batch Starting Soon
              </Badge>
              <Badge
                variant="outline"
                className="bg-amber-500/10 text-amber-400 border-amber-500/30 px-3 py-1"
              >
                <TrendingDown className="h-3 w-3 mr-1" />
                36% OFF — Limited Time
              </Badge>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]">
              Penetration Testing
              <br />
              <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-emerald-500 bg-clip-text text-transparent">
                From Zero to Pro
              </span>
            </h1>

            <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
              A complete, hands-on journey into ethical hacking &amp; penetration testing.
              Go from absolute beginner to job-ready security professional with{' '}
              <span className="text-foreground font-semibold">200+ hours of live classes</span>,
              <span className="text-foreground font-semibold"> 50+ real-world labs</span>,
              dedicated bug bounty training, and full OSCP / CEH / PJPT certification preparation.
              Taught by industry-tested red team operators.
            </p>

            {/* Rating row */}
            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <span className="text-muted-foreground">
                  <span className="text-foreground font-semibold">4.9</span> · 2,847 students
                </span>
              </div>
              <div className="hidden sm:block h-4 w-px bg-border" />
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Users className="h-4 w-4 text-emerald-400" />
                2,847 enrolled
              </div>
              <div className="hidden sm:block h-4 w-px bg-border" />
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Award className="h-4 w-4 text-emerald-400" />
                Certificate of Completion
              </div>
            </div>

            {/* Quick facts grid */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: Clock, label: 'Duration', value: '6 Months' },
                { icon: Video, label: 'Live Classes', value: '200+ Hours' },
                { icon: CalendarDays, label: 'Schedule', value: 'Mon–Sat' },
                { icon: PlayCircle, label: 'Recordings', value: 'Lifetime Access' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-border bg-card/60 backdrop-blur-sm p-3"
                >
                  <item.icon className="h-4 w-4 text-emerald-400 mb-1.5" />
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    {item.label}
                  </div>
                  <div className="text-sm font-semibold text-foreground">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            {/* What you'll master */}
            <div className="mt-6 rounded-2xl border border-border bg-card/40 backdrop-blur-sm p-5">
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                What you&apos;ll master
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm text-muted-foreground">
                {[
                  'Networking, Linux & Windows internals',
                  'Recon, OSINT & threat modeling',
                  'Web app pentesting (OWASP Top 10)',
                  'Network & infrastructure attacks',
                  'Active Directory exploitation',
                  'Wi-Fi & wireless security',
                  'Privilege escalation (Linux/Win)',
                  'Bug bounty hunting methodology',
                  'Report writing & client delivery',
                  'OSCP / CEH / PJPT exam prep',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0 text-emerald-400" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            {/* Desktop CTA */}
            <div id="buy" className="hidden md:flex items-center gap-3 mt-7">
              <Button
                size="lg"
                className="bg-emerald-500 text-black hover:bg-emerald-400 font-semibold shadow-xl shadow-emerald-500/30 h-12 px-7 text-base animate-pulse-glow"
                asChild
              >
                <a href="#pricing">
                  Proceed to Buy — ₹29,500
                </a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-6 border-border hover:bg-secondary text-base"
                asChild
              >
                <a href="#curriculum">
                  View Curriculum
                </a>
              </Button>
            </div>

            {/* Trust line */}
            <div className="hidden md:flex items-center gap-2 mt-4 text-xs text-muted-foreground">
              <Lock className="h-3 w-3 text-emerald-400" />
              256-bit SSL secure checkout · 7-day money-back guarantee · Instant access
            </div>
          </div>

          {/* RIGHT — Poster + pricing card */}
          <div className="lg:col-span-5 order-1 lg:order-2">
            <div className="relative">
              {/* Poster */}
              <div className="relative rounded-2xl overflow-hidden border border-border shadow-2xl shadow-black/60 aspect-[4/3] lg:aspect-[4/5] bg-card">
                <img
                  src="/images/course-poster.png"
                  alt="Penetration Testing From Zero to Pro course poster"
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="eager"
                />
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                {/* Top corner badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-2">
                  <Badge className="bg-emerald-500 text-black hover:bg-emerald-400 shadow-lg">
                    <Zap className="h-3 w-3 mr-1" />
                    Live Cohort #07
                  </Badge>
                  <Badge className="bg-amber-500 text-black hover:bg-amber-400 shadow-lg">
                    <TrendingDown className="h-3 w-3 mr-1" />
                    36% OFF
                  </Badge>
                </div>

                {/* Bottom info */}
                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                  <div className="text-[11px] uppercase tracking-widest text-emerald-400 font-bold mb-1">
                    Najim Sales · Cyber Academy
                  </div>
                  <div className="text-white font-bold text-lg sm:text-xl leading-tight">
                    Penetration Testing
                    <br />
                    From Zero to Pro
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-white/80">
                    <Clock className="h-3 w-3" />
                    6 months · 200+ live hrs · 50+ labs
                  </div>
                </div>
              </div>

              {/* Pricing card */}
              <div
                id="pricing"
                className="mt-4 rounded-2xl border border-emerald-500/30 bg-card p-5 sm:p-6 shadow-xl shadow-emerald-500/10 glow-emerald"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                    Limited Time Price
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400 bg-rose-500/10 px-2 py-1 rounded-md">
                    <TrendingDown className="h-3 w-3" />
                    Save ₹16,499
                  </span>
                </div>

                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">
                    ₹29,500
                  </span>
                  <span className="text-xl text-muted-foreground line-through">
                    ₹45,999
                  </span>
                  <span className="text-sm font-semibold text-emerald-400">
                    /one-time
                  </span>
                </div>

                <div className="mt-2 text-xs text-muted-foreground">
                  Inclusive of all taxes · EMI from{' '}
                  <span className="text-foreground font-semibold">₹4,917/mo</span> · No-cost
                  EMI available
                </div>

                {/* CTA */}
                <Button
                  className="w-full mt-4 h-12 bg-emerald-500 text-black hover:bg-emerald-400 font-bold text-base shadow-lg shadow-emerald-500/30"
                >
                  Proceed to Buy
                </Button>

                <Button
                  variant="outline"
                  className="w-full mt-2 h-10 border-border hover:bg-secondary text-sm"
                >
                  <Star className="h-4 w-4 mr-2 text-amber-400" />
                  Like this Course
                </Button>

                <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <Lock className="h-3 w-3 text-emerald-400" />
                  Secure Razorpay-powered checkout
                </div>

                {/* Includes */}
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="text-xs font-semibold text-foreground mb-2">
                    This price includes:
                  </div>
                  <ul className="space-y-1.5 text-xs text-muted-foreground">
                    {[
                      '200+ hours of live interactive classes',
                      '50+ hands-on lab environments',
                      'Dedicated bug bounty mentorship',
                      'Lifetime access to recordings & updates',
                      'Industry-recognized completion certificate',
                      'Private community + placement support',
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-emerald-400" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Small trust cards below */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { icon: ShieldCheck, label: '100% Secure' },
                  { icon: Award, label: 'Certified' },
                  { icon: Users, label: '2,847+ Learners' },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-lg border border-border bg-card/60 p-2.5 flex flex-col items-center text-center gap-1"
                  >
                    <c.icon className="h-4 w-4 text-emerald-400" />
                    <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium">
                      {c.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
