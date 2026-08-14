'use client';

import { ArrowRight, Calendar } from 'lucide-react';
import Reveal from './Reveal';

export default function Hero({ onReserve }: { onReserve?: () => void }) {
  return (
    <section className="relative pt-28 md:pt-32 pb-12 md:pb-16 overflow-hidden">
      {/* Subtle ambient — no blobs, no glows */}
      <div className="absolute inset-0 -z-10 bg-grid opacity-60" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="container-editorial">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* LEFT — Editorial content */}
          <div className="lg:col-span-7">
            <Reveal>
              <div className="flex items-center gap-2 mb-6">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
                </span>
                <span className="eyebrow text-primary">Cohort 07 · Applications Open</span>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-semibold leading-[1.05] tracking-tight text-foreground"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Become a penetration tester who actually ships.
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mt-6 text-lg md:text-xl text-muted-foreground leading-relaxed max-w-xl">
                A six-month, practitioner-led program in ethical penetration testing.
                Live instruction, fifty-plus hands-on labs, real capstone engagements,
                and certification preparation — built for working adults who want to
                switch into security.
              </p>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={onReserve}
                  className="btn-primary-physical inline-flex items-center justify-center gap-2 h-12 px-6 text-sm font-semibold"
                >
                  Reserve Your Seat
                  <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
                </button>
                <a
                  href="#curriculum"
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 text-sm font-medium text-foreground border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  Explore Curriculum
                </a>
              </div>
            </Reveal>

            <Reveal delay={320}>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
                {[
                  { value: '200+', label: 'Live hours' },
                  { value: '50+', label: 'Hands-on labs' },
                  { value: 'Lifetime', label: 'Recording access' },
                ].map((item) => (
                  <div key={item.label} className="flex items-baseline gap-2">
                    <span className="text-lg font-semibold text-foreground tabular-nums">
                      {item.value}
                    </span>
                    <span className="eyebrow text-[10px]">{item.label}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          {/* RIGHT — Editorial image */}
          <div className="lg:col-span-5">
            <Reveal delay={200}>
              <figure className="relative">
                <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-border bg-card">
                  <img
                    src="/images/hero-lab.png"
                    alt="A professional penetration testing lab with multiple monitors showing terminal sessions and security tooling"
                    className="absolute inset-0 w-full h-full object-cover img-cinematic"
                    loading="eager"
                  />
                  {/* Subtle bottom gradient — for caption legibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />

                  {/* Caption — editorial style */}
                  <figcaption className="absolute bottom-0 left-0 right-0 p-5">
                    <div className="eyebrow mb-1.5 flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" />
                      Next cohort · 12 Jan 2026
                    </div>
                    <p className="text-sm text-foreground/90 leading-snug max-w-xs">
                      Live, instructor-led. Recorded for life.
                    </p>
                  </figcaption>
                </div>

                {/* Corner technical label */}
                <div className="absolute -top-3 -right-3 px-2.5 py-1 bg-background border border-border rounded text-[10px] font-mono text-muted-foreground hidden md:block">
                  LAB-07 · LIVE
                </div>
              </figure>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
