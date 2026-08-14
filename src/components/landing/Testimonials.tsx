'use client';

import { Star, Quote } from 'lucide-react';
import Reveal from './Reveal';

const TESTIMONIALS = [
  {
    quote:
      "I came in with a commerce background and zero networking knowledge. Six months later I was running my first paid engagement. The live classes and personal report reviews made the difference — every other course I'd tried left me stuck on theory.",
    name: 'A.S.',
    background: 'Commerce graduate · career switcher',
    current: 'Junior pentester · mid-size services firm',
    cohort: 'Cohort 05',
    initials: 'AS',
  },
  {
    quote:
      "The bug bounty module alone paid back the course fee within a few weeks. The automation pipeline they teach is what I still use every single day at work. The community is genuinely helpful, not like the typical Discord where nobody replies.",
    name: 'P.I.',
    background: 'Self-taught hobbyist before joining',
    current: 'Independent bug bounty hunter',
    cohort: 'Cohort 04',
    initials: 'PI',
  },
  {
    quote:
      "The capstone engagements were harder than my actual job interview assignment. By graduation I had a portfolio of real reports, and that's exactly what hiring managers wanted to see. The mock interview prep was the cherry on top.",
    name: 'R.M.',
    background: 'Tier-1 SOC analyst before enrolling',
    current: 'Application security engineer',
    cohort: 'Cohort 03',
    initials: 'RM',
  },
];

export default function Testimonials() {
  return (
    <section id="outcomes" className="section-y border-t border-border bg-card/20">
      <div className="container-editorial">
        {/* Header */}
        <Reveal>
          <div className="max-w-3xl mb-12 md:mb-16">
            <div className="eyebrow mb-3">06 · Student outcomes</div>
            <h2
              className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Three stories. No marketing fluff.
            </h2>
            <p className="mt-5 text-base md:text-lg text-muted-foreground leading-relaxed">
              These are real students from real cohorts. Names are abbreviated for
              privacy — full references available on request.
            </p>
          </div>
        </Reveal>

        {/* Stories — editorial long-form, not card grid */}
        <div className="max-w-4xl space-y-12 md:space-y-16">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.initials} delay={i * 80}>
              <article className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start">
                {/* Left — initials + cohort */}
                <div className="md:col-span-3">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full border border-border bg-muted flex items-center justify-center font-display font-semibold text-foreground">
                      {t.initials}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground">{t.name}</div>
                      <div className="eyebrow text-[10px]">{t.cohort}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className="h-3 w-3 fill-amber-500/80 text-amber-500/80"
                        strokeWidth={0}
                      />
                    ))}
                  </div>
                </div>

                {/* Right — quote */}
                <div className="md:col-span-9 md:pl-6 md:border-l border-border">
                  <Quote className="h-5 w-5 text-muted-foreground/30 mb-3" strokeWidth={1.5} />
                  <blockquote
                    className="text-lg md:text-xl text-foreground leading-relaxed font-normal"
                    style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}
                  >
                    {t.quote}
                  </blockquote>
                  <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm">
                    <span className="text-muted-foreground">
                      <span className="eyebrow mr-1.5">Before</span>
                      {t.background}
                    </span>
                    <span className="hidden sm:inline text-border">/</span>
                    <span className="text-foreground">
                      <span className="eyebrow mr-1.5">After</span>
                      {t.current}
                    </span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
