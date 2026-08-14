'use client';

import { Video, FlaskConical, Users2, FileText, Briefcase, Award } from 'lucide-react';
import Reveal from './Reveal';

const OUTCOMES = [
  {
    n: '01',
    icon: Video,
    title: 'Live instruction',
    value: '200+ hours',
    desc: 'Real-time, instructor-led classes with Q&A, live debugging, and worked examples. Every session recorded for life.',
    large: true,
  },
  {
    n: '02',
    icon: FlaskConical,
    title: 'Real practice',
    value: '50+ labs',
    desc: 'Isolated, on-demand lab environments. No shared sandboxes — every lab is yours, 24/7.',
    large: false,
  },
  {
    n: '03',
    icon: Users2,
    title: 'Mentorship',
    value: 'Private community',
    desc: 'Direct access to instructors and senior alumni. Typical response time under thirty minutes.',
    large: false,
  },
  {
    n: '04',
    icon: FileText,
    title: 'Portfolio',
    value: '8 reports',
    desc: 'Every module ends with a professional capstone report — a portfolio you can show employers.',
    large: false,
  },
  {
    n: '05',
    icon: Briefcase,
    title: 'Career support',
    value: 'Placement prep',
    desc: 'Resume reviews, mock interviews, and warm referrals to our hiring partner network.',
    large: false,
  },
  {
    n: '06',
    icon: Award,
    title: 'Certification prep',
    value: 'OSCP · CEH · PJPT',
    desc: 'Full preparation tracks for industry certifications, included at no additional cost.',
    large: false,
  },
];

export default function WhyThisCourse() {
  return (
    <section id="why" className="section-y border-t border-border">
      <div className="container-editorial">
        {/* Header */}
        <Reveal>
          <div className="max-w-3xl mb-12 md:mb-16">
            <div className="eyebrow mb-3">02 · Why this course</div>
            <h2
              className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Six outcomes that actually move your career.
            </h2>
            <p className="mt-5 text-base md:text-lg text-muted-foreground leading-relaxed">
              We stripped out the marketing fluff and optimized for what genuinely
              changes a student&apos;s trajectory.
            </p>
          </div>
        </Reveal>

        {/* Asymmetric grid — first card spans two columns */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-px bg-border border border-border rounded-lg overflow-hidden">
          {OUTCOMES.map((o, i) => (
            <Reveal
              key={o.n}
              delay={i * 40}
              className={`bg-card p-6 md:p-7 hover:bg-muted/60 transition-colors duration-200 group ${
                o.large ? 'md:col-span-3 md:row-span-2' : 'md:col-span-3'
              }`}
            >
              <div className="flex items-start justify-between mb-5">
                <span className="font-mono text-xs text-muted-foreground tracking-wider">
                  {o.n}
                </span>
                <o.icon
                  className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors duration-200"
                  strokeWidth={1.5}
                />
              </div>

              <div className="eyebrow mb-2">{o.title}</div>
              <div
                className={`font-semibold text-foreground tracking-tight ${
                  o.large ? 'text-3xl md:text-4xl' : 'text-2xl'
                }`}
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {o.value}
              </div>
              <p
                className={`mt-3 text-muted-foreground leading-relaxed ${
                  o.large ? 'text-base max-w-md' : 'text-sm'
                }`}
              >
                {o.desc}
              </p>

              {o.large && (
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { v: '6 mo', l: 'Program length' },
                      { v: 'Mon–Sat', l: 'Schedule' },
                      { v: '8 PM IST', l: 'Class time' },
                    ].map((s) => (
                      <div key={s.l}>
                        <div className="text-sm font-semibold text-foreground">{s.v}</div>
                        <div className="eyebrow text-[9px] mt-1">{s.l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
