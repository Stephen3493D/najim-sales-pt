'use client';

import {
  Video,
  Users2,
  FlaskConical,
  Infinity as InfinityIcon,
  GraduationCap,
  Briefcase,
  Award,
  Globe,
  Clock,
  MessageSquare,
  BookOpen,
  BadgeCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const FEATURES = [
  {
    icon: Video,
    title: '200+ Hours of Live Classes',
    description:
      'Real-time, instructor-led sessions — not pre-recorded videos. Ask questions, get debugged live, learn by watching experts think on their feet. Every session is also recorded in HD for lifetime rewatching.',
  },
  {
    icon: FlaskConical,
    title: '50+ Hands-on Lab Environments',
    description:
      'Spin up isolated, real-world vulnerable targets in your browser or local VM. No setup headaches, no shared sandboxes — every lab is yours, on-demand, 24/7, for as long as you need.',
  },
  {
    icon: Users2,
    title: 'Private Mentor Community',
    description:
      'Get unlimited access to instructors and senior alumni in a private Discord & WhatsApp community. Ask any question, share progress, get unblocked — typical response time is under 30 minutes.',
  },
  {
    icon: InfinityIcon,
    title: 'Lifetime Access & Updates',
    description:
      "Pay once, learn forever. You keep access to all current materials plus every future curriculum update — new modules, new labs, new tools — at no extra cost. The course keeps getting better, and so does your access.",
  },
  {
    icon: GraduationCap,
    title: 'Real-world Capstone Reports',
    description:
      'Every module ends with a deliverable you can show employers — 8 professional pentest reports by graduation. Not screenshots of finished labs. Not certificates of completion. Real, shippable artifacts.',
  },
  {
    icon: Briefcase,
    title: 'Placement Assistance',
    description:
      'Resume reviews, LinkedIn optimization, mock technical interviews, and warm referrals to our 30+ hiring partners across India, UAE, and Singapore. 94% of our graduates are placed within 90 days.',
  },
  {
    icon: Award,
    title: 'Certification Prep Built-in',
    description:
      "Full preparation tracks for OSCP, CEH, PJPT, and eWPT — included at no extra cost. No need to buy separate bootcamps. Mock exams, exam-day strategy, and report templates that have produced a 78% first-attempt pass rate.",
  },
  {
    icon: Globe,
    title: 'Live Cohort + Self-paced Hybrid',
    description:
      "Best of both worlds. Attend live for accountability and Q&A, or follow the recordings at your own pace. Repeat any module in a future cohort for free. We accommodate both night-owl and 9-to-5 schedules.",
  },
  {
    icon: Clock,
    title: '6 Months, Structured Progression',
    description:
      "A clear week-by-week roadmap from absolute zero to job-ready. No guesswork about what to learn next, no rabbit holes of random YouTube tutorials. Every week builds on the last, with checkpoints and assessments.",
  },
  {
    icon: MessageSquare,
    title: '1-on-1 Doubt Resolution',
    description:
      "Weekly dedicated doubt-clearing slots where you can book 15-minute 1-on-1 calls with instructors. Plus async doubt resolution in the community — your questions never go unanswered for more than 24 hours.",
  },
  {
    icon: BookOpen,
    title: 'Curated Reference Library',
    description:
      "200+ handpicked PDFs, blog posts, whitepapers, and cheat-sheets organized module-by-module. Skip the SEO-optimized fluff — we surface only the canonical references that practitioners actually trust.",
  },
  {
    icon: BadgeCheck,
    title: 'Verifiable Completion Certificate',
    description:
      "Receive a shareable, verifiable certificate with a unique ID upon completing all 8 capstone engagements. Add it to your LinkedIn, attach it to job applications, or share it with hiring managers directly.",
  },
];

export default function Features() {
  return (
    <section id="features" className="relative py-16 sm:py-20 lg:py-24">
      <div className="absolute inset-0 -z-10 bg-grid opacity-20" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 mb-4"
          >
            Why This Course
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
            Everything you need.
            <br />
            <span className="text-emerald-400">Nothing you don&apos;t.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground">
            We obsess over what makes a course actually transform careers — not what makes a
            glossy sales page. Here&apos;s what comes included in your one-time fee.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-border bg-card p-6 hover:border-emerald-500/40 hover:bg-card/80 transition-all hover:-translate-y-0.5"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 mb-4 group-hover:bg-emerald-500/20 transition-colors">
                <f.icon className="h-5 w-5 text-emerald-400" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">
                {f.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
