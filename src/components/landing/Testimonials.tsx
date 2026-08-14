'use client';

import { Star, Quote } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const TESTIMONIALS = [
  {
    name: 'Aarav Sharma',
    role: 'Security Analyst · Deloitte',
    initials: 'AS',
    color: 'from-emerald-400 to-emerald-600',
    rating: 5,
    text: "I came in knowing literally nothing about networking. Six months later I cleared OSCP on my first attempt and got hired at Deloitte. The live classes are gold — Najim sir debugs your lab errors in real time. Worth every rupee.",
  },
  {
    name: 'Priya Iyer',
    role: 'Bug Bounty Hunter · Top 200 HackerOne',
    initials: 'PI',
    color: 'from-purple-400 to-purple-600',
    rating: 5,
    text: "The bug bounty module alone paid for the entire course within 3 weeks of me starting. The recon automation pipeline they teach is something I still use every single day. I've made ₹4L+ in bounties since graduating.",
  },
  {
    name: 'Rohan Mehta',
    role: 'Pentest Intern → FTE · TCS',
    initials: 'RM',
    color: 'from-blue-400 to-blue-600',
    rating: 5,
    text: "Coming from a non-CS background, I was scared this would be over my head. The pace is brutal but fair — every concept is layered properly. The capstone engagement was harder than my actual job interview assignment.",
  },
  {
    name: 'Sneha Reddy',
    role: 'Cybersecurity Consultant · PwC',
    initials: 'SR',
    color: 'from-amber-400 to-amber-600',
    rating: 5,
    text: "What sets this apart is the report writing. Every module ends with a real deliverable. By graduation I had a portfolio of 8 professional reports that landed me my PwC offer. No other course in India does this.",
  },
  {
    name: 'Karan Verma',
    role: 'SOC Analyst → AppSec · Wipro',
    initials: 'KV',
    color: 'from-rose-400 to-rose-600',
    rating: 5,
    text: "I was a tier-1 SOC analyst making ₹25k/month. Took this course, switched to AppSec at Wipro at 3x the salary. The web pentesting module is genuinely better than the official Burp Suite training.",
  },
  {
    name: 'Fatima Khan',
    role: 'Junior Pentester · Series-B SaaS',
    initials: 'FK',
    color: 'from-cyan-400 to-cyan-600',
    rating: 5,
    text: "As a woman entering infosec, I was worried about being isolated. The private community is incredibly supportive and Najim sir personally reviewed my resume. Got placed at a Series-B startup before cohort even ended.",
  },
];

export default function Testimonials() {
  return (
    <section id="reviews" className="relative py-16 sm:py-20 lg:py-24">
      <div className="absolute inset-0 -z-10 bg-grid opacity-20" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 mb-4"
          >
            Student Outcomes
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
            Real students. Real jobs.
            <br />
            <span className="text-emerald-400">Real outcomes.</span>
          </h2>
          <div className="mt-5 inline-flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-3">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <div className="h-6 w-px bg-border" />
            <div className="text-left">
              <div className="text-lg font-bold text-foreground leading-none">4.9 / 5.0</div>
              <div className="text-xs text-muted-foreground mt-1">2,847 verified reviews</div>
            </div>
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <article
              key={t.name}
              className="relative rounded-2xl border border-border bg-card p-6 hover:border-emerald-500/40 transition-colors flex flex-col"
            >
              <Quote className="absolute top-4 right-4 h-8 w-8 text-emerald-500/15" />

              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>

              <p className="text-sm text-foreground/90 leading-relaxed flex-1">
                &ldquo;{t.text}&rdquo;
              </p>

              <div className="mt-5 pt-4 border-t border-border flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${t.color} text-black font-bold text-sm`}
                >
                  {t.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-foreground truncate">{t.name}</div>
                  <div className="text-xs text-muted-foreground truncate">{t.role}</div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Stats banner */}
        <div className="mt-12 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-card to-card p-6 sm:p-8 glow-emerald">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { value: '94%', label: 'Placement rate within 90 days' },
              { value: '₹8.2L', label: 'Average CTC after graduation' },
              { value: '2,847', label: 'Students taught so far' },
              { value: '4.9/5', label: 'Average student rating' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400">
                  {s.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-2">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
