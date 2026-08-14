'use client';

import {
  Network,
  Terminal,
  Server,
  Globe,
  Search,
  Wifi,
  ArrowUp,
  Bug,
  FileText,
  Award,
} from 'lucide-react';
import Reveal from './Reveal';

const SKILLS = [
  {
    code: 'NET',
    icon: Network,
    title: 'Networking',
    desc: 'TCP/IP, subnetting, protocols, packet analysis — the foundation everything else stands on.',
  },
  {
    code: 'LNX',
    icon: Terminal,
    title: 'Linux',
    desc: 'Bash, file systems, permissions, services, and the command-line fluency pentesters live in.',
  },
  {
    code: 'WIN',
    icon: Server,
    title: 'Windows & Active Directory',
    desc: 'AD attack paths, Kerberos, GPOs, lateral movement — the heart of every enterprise engagement.',
  },
  {
    code: 'WEB',
    icon: Globe,
    title: 'Web Application Security',
    desc: 'OWASP Top 10, Burp Suite workflows, modern auth flows, and the bug classes that pay bounties.',
  },
  {
    code: 'REC',
    icon: Search,
    title: 'Recon & OSINT',
    desc: 'Asset discovery, subdomain enumeration, Shodan, and the intelligence that finds the gaps.',
  },
  {
    code: 'WRL',
    icon: Wifi,
    title: 'Wireless',
    desc: '802.11 protocols, WPA2/3 attacks, evil twins, and the physical layer most courses skip.',
  },
  {
    code: 'PRV',
    icon: ArrowUp,
    title: 'Privilege Escalation',
    desc: 'Linux and Windows misconfigurations, kernel exploits, and the paths from user to root.',
  },
  {
    code: 'BBT',
    icon: Bug,
    title: 'Bug Bounty Methodology',
    desc: 'Programs, automation pipelines, report writing — turning skills into repeatable income.',
  },
  {
    code: 'RPT',
    icon: FileText,
    title: 'Report Writing',
    desc: 'Executive summaries, technical appendices, evidence handling — the deliverable clients pay for.',
  },
  {
    code: 'CRT',
    icon: Award,
    title: 'Certification Prep',
    desc: 'OSCP, CEH, PJPT exam patterns, mock labs, and the strategy that produces first-attempt passes.',
  },
];

export default function SkillMap() {
  return (
    <section id="skills" className="section-y">
      <div className="container-editorial">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Section header — left column */}
          <div className="lg:col-span-4">
            <Reveal>
              <div className="eyebrow mb-3">01 · What you master</div>
              <h2
                className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Ten domains.
                <br />
                One practitioner.
              </h2>
              <p className="mt-5 text-base text-muted-foreground leading-relaxed">
                The curriculum is organized into ten technical domains, each building
                on the last. By graduation, you can run a complete authorized
                penetration test end to end — from scoping to deliverable.
              </p>
            </Reveal>
          </div>

          {/* Skill grid — right column */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-border border border-border rounded-lg overflow-hidden">
              {SKILLS.map((skill, i) => (
                <Reveal
                  key={skill.code}
                  delay={i * 30}
                  className="bg-card p-5 md:p-6 hover:bg-muted/60 transition-colors duration-200"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-md border border-border text-muted-foreground">
                      <skill.icon className="h-4 w-4" strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="font-mono text-[10px] text-muted-foreground tracking-wider">
                          {skill.code}
                        </span>
                        <span className="font-mono text-[10px] text-border">/</span>
                        <h3
                          className="text-sm font-semibold text-foreground"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {skill.title}
                        </h3>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {skill.desc}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
