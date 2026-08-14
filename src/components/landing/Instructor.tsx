'use client';

import Reveal from './Reveal';
import { Linkedin, Twitter, Github } from 'lucide-react';

export default function Instructor() {
  return (
    <section id="instructor" className="section-y border-t border-border">
      <div className="container-editorial">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Portrait — left */}
          <div className="lg:col-span-5">
            <Reveal>
              <figure className="relative">
                <div className="aspect-[4/5] overflow-hidden rounded-lg border border-border bg-card">
                  <img
                    src="/images/instructor.png"
                    alt="Portrait of Najimuddin, Principal Security Consultant"
                    className="w-full h-full object-cover img-cinematic"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent" />
                </div>
                {/* Caption */}
                <figcaption className="mt-3 flex items-center justify-between">
                  <span className="eyebrow">Lead Instructor</span>
                  <div className="flex items-center gap-2">
                    {[
                      { icon: Linkedin, href: '#', label: 'LinkedIn' },
                      { icon: Twitter, href: '#', label: 'Twitter' },
                      { icon: Github, href: '#', label: 'GitHub' },
                    ].map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        aria-label={s.label}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors duration-200"
                      >
                        <s.icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </a>
                    ))}
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          </div>

          {/* Bio — right */}
          <div className="lg:col-span-7">
            <Reveal>
              <div className="eyebrow mb-3">05 · Instructor</div>
              <h2
                className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Najimuddin
              </h2>
              <p className="mt-2 text-base text-muted-foreground">
                Principal Security Consultant · Founder, Najim Sales
              </p>
            </Reveal>

            <Reveal delay={80}>
              <div className="mt-8 grid grid-cols-3 gap-6">
                {[
                  { value: '10+', label: 'Years in industry' },
                  { value: '15+', label: 'Certifications held' },
                  { value: '6', label: 'Cohorts delivered' },
                ].map((s) => (
                  <div key={s.label} className="border-l border-border pl-4">
                    <div
                      className="text-2xl md:text-3xl font-semibold text-foreground tracking-tight tabular-nums"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {s.value}
                    </div>
                    <div className="eyebrow mt-1.5">{s.label}</div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={160}>
              <div className="mt-8 space-y-4 text-base text-muted-foreground leading-relaxed">
                <p>
                  Najimuddin has spent the last decade performing authorized security
                  assessments — web, network, and Active Directory — for organizations
                  across financial services, healthcare, and SaaS. He runs this program
                  personally, with no outsourced instructors.
                </p>
                <p>
                  His teaching philosophy is simple: every concept must be paired with a
                  lab, every lab must be paired with a real-world backstory, and every
                  student report gets a personal review. The cohort size is capped to keep
                  that promise sustainable.
                </p>
                <p>
                  Outside the program, he contributes to open-source security tooling and
                  writes about vulnerability research on his blog.
                </p>
              </div>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-8 pt-6 border-t border-border">
                <div className="eyebrow mb-3">Certifications held</div>
                <div className="flex flex-wrap gap-1.5">
                  {['OSCP', 'OSEP', 'CRTO', 'CRTP', 'CEH Master', 'CISSP', 'eWPTX', 'PNPT'].map((c) => (
                    <span
                      key={c}
                      className="font-mono text-xs px-2.5 py-1 rounded-md border border-border bg-muted text-foreground/80"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
