'use client';

import {
  Award,
  Briefcase,
  ShieldCheck,
  Github,
  Linkedin,
  Twitter,
  Trophy,
  CheckCircle2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const STATS = [
  { icon: Briefcase, value: '10+ yrs', label: 'Industry Experience' },
  { icon: ShieldCheck, value: '500+', label: 'Engagements Delivered' },
  { icon: Trophy, value: '$1.2M+', label: 'Bug Bounty Earned' },
  { icon: Award, value: '15+', label: 'Certifications Held' },
];

const CERTS = [
  'OSCP', 'OSEP', 'CRTO', 'CRTP', 'CEH Master',
  'CISSP', 'eWPTX', 'PNPT', 'CISM', 'AWS Security Specialty',
];

export default function Instructor() {
  return (
    <section id="instructor" className="relative py-16 sm:py-20 lg:py-24 overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-matrix opacity-50" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 mb-4"
          >
            Your Instructor
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
            Learn from a working
            <span className="text-emerald-400"> red team operator</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground">
            Not a career trainer — a practitioner who still runs paid engagements, ships CVEs,
            and collects bounties. You learn what actually works in 2025, not what worked in 2018.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Photo */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm">
              {/* Glow */}
              <div className="absolute -inset-4 bg-gradient-to-br from-emerald-500/20 to-transparent blur-2xl rounded-full" />

              {/* Frame */}
              <div className="relative rounded-3xl overflow-hidden border border-emerald-500/30 shadow-2xl shadow-emerald-500/10 aspect-square">
                <img
                  src="/images/instructor.png"
                  alt="Lead Instructor — Najim Sales Cyber Academy"
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                {/* Name overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                  <div className="text-[11px] uppercase tracking-widest text-emerald-400 font-bold mb-1">
                    Lead Instructor
                  </div>
                  <div className="text-white text-xl sm:text-2xl font-bold">
                    Najimuddin (Najim)
                  </div>
                  <div className="text-white/70 text-xs sm:text-sm mt-0.5">
                    Principal Security Consultant · Founder, Najim Sales
                  </div>

                  {/* Social */}
                  <div className="mt-3 flex items-center gap-2">
                    {[
                      { icon: Linkedin, href: '#', label: 'LinkedIn' },
                      { icon: Twitter, href: '#', label: 'Twitter' },
                      { icon: Github, href: '#', label: 'GitHub' },
                    ].map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        aria-label={s.label}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm text-white hover:bg-emerald-500 hover:text-black transition-colors"
                      >
                        <s.icon className="h-4 w-4" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bio + stats */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
              <p>
                Najim has spent the last decade breaking into — and defending — systems for
                Fortune 500 banks, fintech unicorns, healthcare giants, and SaaS startups. His
                red team work has uncovered critical vulnerabilities in products used by millions
                of people every day, and his bug bounty earnings recently crossed the{' '}
                <span className="text-foreground font-semibold">$1.2M mark</span>.
              </p>
              <p>
                He&apos;s a passionate teacher at heart. Over the past 4 years he&apos;s personally
                mentored <span className="text-foreground font-semibold">2,800+ students</span>,
                with hundreds now placed at top security firms like Deloitte, EY, PwC, TCS,
                Infosys, Wipro, Paladion, and several Series-B/C startups. His teaching style is
                ruthlessly practical: every concept ships with a lab, every lab ships with a
                real-world backstory, and every report gets a personal review.
              </p>
              <p>
                When he&apos;s not teaching, you&apos;ll find him on Hack The Box, contributing to
                open-source security tooling, or publishing CVE write-ups on his blog.
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STATS.map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-border bg-card p-4 text-center"
                >
                  <s.icon className="h-5 w-5 text-emerald-400 mx-auto mb-2" />
                  <div className="text-xl sm:text-2xl font-bold text-foreground">{s.value}</div>
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground mt-1">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Certifications */}
            <div>
              <div className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Award className="h-4 w-4 text-emerald-400" />
                Certifications held
              </div>
              <div className="flex flex-wrap gap-2">
                {CERTS.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/40 px-3 py-1.5 text-xs font-medium text-foreground"
                  >
                    <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
