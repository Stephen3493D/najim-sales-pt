'use client';

import { Terminal, FileText, LayoutDashboard, Award, Users, Video } from 'lucide-react';
import Reveal from './Reveal';

const ASSETS = [
  {
    icon: LayoutDashboard,
    label: '01',
    title: 'Course dashboard',
    desc: 'Live class schedule, recording archive, lab credentials, and progress tracking — all in one place.',
    kind: 'dashboard',
  },
  {
    icon: Terminal,
    label: '02',
    title: 'Hands-on lab',
    desc: 'Pre-configured vulnerable targets spun up on demand. Kali Linux, Metasploitable, OWASP Juice Shop, custom AD environments.',
    kind: 'terminal',
  },
  {
    icon: FileText,
    label: '03',
    title: 'Capstone report',
    desc: 'Each module ends with a professional report — the format your future clients will pay you to produce.',
    kind: 'report',
  },
  {
    icon: Award,
    label: '04',
    title: 'Verifiable certificate',
    desc: 'A shareable completion certificate with a unique verification ID, ready for LinkedIn and job applications.',
    kind: 'certificate',
  },
  {
    icon: Video,
    label: '05',
    title: 'Live class archive',
    desc: 'HD recordings of every live session, organized by module, with chapter markers and downloadable slides.',
    kind: 'video',
  },
  {
    icon: Users,
    label: '06',
    title: 'Private community',
    desc: 'Direct access to instructors and senior alumni via Discord and WhatsApp, plus weekly doubt-clearing calls.',
    kind: 'community',
  },
];

function PreviewMock({ kind }: { kind: string }) {
  // Honest CSS/SVG conceptual mockups — clearly design previews, not fake screenshots.
  return (
    <div className="aspect-[16/10] w-full bg-background border border-border rounded-md overflow-hidden relative">
      {/* Top bar — window chrome */}
      <div className="flex items-center gap-1.5 h-7 px-3 bg-muted border-b border-border">
        <span className="w-2 h-2 rounded-full bg-destructive/40" />
        <span className="w-2 h-2 rounded-full bg-amber-500/40" />
        <span className="w-2 h-2 rounded-full bg-emerald-500/40" />
        <span className="ml-2 font-mono text-[9px] text-muted-foreground tracking-wider uppercase">
          {kind} · preview
        </span>
      </div>

      {/* Content area — schematic */}
      <div className="p-3 h-[calc(100%-1.75rem)]">
        {kind === 'dashboard' && (
          <div className="grid grid-cols-3 gap-2 h-full">
            <div className="col-span-1 space-y-1.5">
              {[0.7, 0.5, 0.6, 0.4].map((w, i) => (
                <div
                  key={i}
                  className="h-1.5 bg-muted-foreground/20 rounded"
                  style={{ width: `${w * 100}%` }}
                />
              ))}
            </div>
            <div className="col-span-2 space-y-2">
              <div className="h-3 bg-primary/20 rounded w-1/2" />
              <div className="grid grid-cols-2 gap-2">
                <div className="h-8 bg-muted rounded" />
                <div className="h-8 bg-muted rounded" />
              </div>
              <div className="h-10 bg-muted-foreground/10 rounded" />
            </div>
          </div>
        )}

        {kind === 'terminal' && (
          <div className="font-mono text-[9px] space-y-0.5 text-muted-foreground">
            <div className="text-emerald-400/80">$ nmap -sV -p- 10.10.14.21</div>
            <div className="text-muted-foreground/60">Starting Nmap scan...</div>
            <div className="text-muted-foreground/80">22/tcp  open  ssh</div>
            <div className="text-muted-foreground/80">80/tcp  open  http</div>
            <div className="text-muted-foreground/80">443/tcp open  https</div>
            <div className="text-amber-400/80">445/tcp open  microsoft-ds</div>
            <div className="text-primary/80 mt-1">$ searchsploit smb</div>
            <div className="text-muted-foreground/60">5 results found</div>
            <div className="flex items-center mt-1">
              <span className="text-emerald-400/80">$</span>
              <span className="w-1.5 h-3 bg-muted-foreground/60 ml-1 animate-pulse" />
            </div>
          </div>
        )}

        {kind === 'report' && (
          <div className="space-y-1.5">
            <div className="h-2.5 bg-foreground/30 rounded w-1/3" />
            <div className="h-px bg-border my-2" />
            <div className="h-1 bg-muted-foreground/20 rounded w-full" />
            <div className="h-1 bg-muted-foreground/20 rounded w-5/6" />
            <div className="h-1 bg-muted-foreground/20 rounded w-4/6" />
            <div className="h-1 bg-muted-foreground/20 rounded w-full mt-2" />
            <div className="h-1 bg-muted-foreground/20 rounded w-3/4" />
            <div className="grid grid-cols-3 gap-1.5 mt-2">
              <div className="h-3 bg-primary/15 rounded" />
              <div className="h-3 bg-amber-500/15 rounded" />
              <div className="h-3 bg-destructive/15 rounded" />
            </div>
          </div>
        )}

        {kind === 'certificate' && (
          <div className="h-full flex items-center justify-center">
            <div className="w-3/4 border border-border rounded p-3 text-center bg-card">
              <div className="eyebrow text-[8px] mb-1">Certificate of completion</div>
              <div className="h-1.5 bg-foreground/40 rounded w-1/2 mx-auto mb-1.5" />
              <div className="h-1 bg-muted-foreground/30 rounded w-3/4 mx-auto mb-2" />
              <div className="inline-block px-2 py-0.5 border border-primary/40 rounded text-primary text-[8px] font-mono">
                VERIFY · ID-XXXX
              </div>
            </div>
          </div>
        )}

        {kind === 'video' && (
          <div className="h-full relative">
            <div className="absolute inset-0 bg-gradient-to-br from-muted via-card to-muted rounded" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full border border-foreground/40 flex items-center justify-center">
                <div className="w-0 h-0 border-l-[6px] border-l-foreground/60 border-y-[4px] border-y-transparent ml-0.5" />
              </div>
            </div>
            {/* Progress bar */}
            <div className="absolute bottom-2 left-2 right-2 h-0.5 bg-muted-foreground/20 rounded">
              <div className="h-full w-1/3 bg-primary rounded" />
            </div>
          </div>
        )}

        {kind === 'community' && (
          <div className="space-y-1.5">
            {[
              { c: 'emerald', n: 'alumnus_07' },
              { c: 'primary', n: 'najim.sir' },
              { c: 'amber', n: 'ta_ananya' },
            ].map((u) => (
              <div key={u.n} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded-full bg-${u.c}-400/40`} />
                <div className="h-1 bg-muted-foreground/30 rounded w-16" />
                <div className="h-1 bg-muted-foreground/20 rounded flex-1" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SeeWhatYouGet() {
  return (
    <section id="product" className="section-y border-t border-border bg-card/20">
      <div className="container-editorial">
        <Reveal>
          <div className="max-w-3xl mb-12 md:mb-16">
            <div className="eyebrow mb-3">03 · See what you actually get</div>
            <h2
              className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Not a video library. An actual environment.
            </h2>
            <p className="mt-5 text-base md:text-lg text-muted-foreground leading-relaxed">
              Every element below is part of the standard enrollment. Concept previews
              shown — full interface available to enrolled students.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border rounded-lg overflow-hidden">
          {ASSETS.map((a, i) => (
            <Reveal
              key={a.label}
              delay={i * 40}
              className="bg-card p-5 md:p-6 hover:bg-muted/40 transition-colors duration-200"
            >
              <PreviewMock kind={a.kind} />

              <div className="mt-5 flex items-start gap-3">
                <a.icon
                  className="h-4 w-4 mt-0.5 flex-shrink-0 text-muted-foreground"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-mono text-[10px] text-muted-foreground tracking-wider">
                      {a.label}
                    </span>
                  </div>
                  <h3
                    className="text-base font-semibold text-foreground mb-1.5"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {a.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {a.desc}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
