'use client';

import { useState } from 'react';
import { Plus, Minus, ChevronRight } from 'lucide-react';
import Reveal from './Reveal';

const MODULES = [
  {
    code: '01',
    title: 'Foundations of Ethical Hacking',
    weeks: 'Weeks 01–02',
    hours: '16 hrs',
    objective:
      'Build the mental model and the lab environment required for everything that follows.',
    concepts: [
      'CIA triad, threat models, attacker lifecycle',
      'Linux fundamentals, bash, file system, permissions',
      'Windows internals & Active Directory basics',
      'Networking essentials — TCP/IP, subnetting, ports',
    ],
    tools: ['Kali Linux', 'VirtualBox', 'CherryTree', 'Obsidian'],
    practical: 'Set up an isolated multi-VM lab and run your first nmap scan against a known-vulnerable target.',
    outcome: 'Comfortable on the command line and able to spin up a fresh lab in under 10 minutes.',
    deliverable: 'Lab setup screenshot + first scan report',
  },
  {
    code: '02',
    title: 'Reconnaissance & OSINT',
    weeks: 'Weeks 03–04',
    hours: '14 hrs',
    objective:
      'Learn to gather actionable intelligence about a target — the foundation of every engagement.',
    concepts: [
      'Active vs passive reconnaissance',
      'DNS enumeration, zone transfers, subdomain bruteforce',
      'Shodan, Censys, Wigle, theHarvester, Amass',
      'Google dorking, GitHub recon, social media OSINT',
    ],
    tools: ['Nmap', 'Amass', 'Subfinder', 'Shodan', 'theHarvester'],
    practical: 'Map the full external attack surface of a designated target organization.',
    outcome: 'A repeatable recon pipeline you can deploy against any new engagement.',
    deliverable: 'Reconnaissance workbook with findings',
  },
  {
    code: '03',
    title: 'Web Application Security',
    weeks: 'Weeks 05–09',
    hours: '40 hrs',
    objective:
      'Master the OWASP Top 10 and the modern bug classes that pay bounties.',
    concepts: [
      'Burp Suite Professional workflow',
      'SQL Injection, XSS, CSRF, SSRF, XXE, IDOR',
      'Authentication, session, JWT & OAuth attacks',
      'File upload, LFI/RFI, deserialization',
    ],
    tools: ['Burp Suite Pro', 'sqlmap', 'ffuf', ' nuclei', 'ZAP'],
    practical: 'Run an end-to-end web pentest against OWASP Juice Shop and a custom app.',
    outcome: 'Capable of identifying and exploiting every OWASP Top 10 vulnerability.',
    deliverable: 'Full web application pentest report',
  },
  {
    code: '04',
    title: 'Network & Infrastructure Attacks',
    weeks: 'Weeks 10–13',
    hours: '36 hrs',
    objective:
      'Move beyond the web layer into the services that run modern enterprises.',
    concepts: [
      'Vulnerability scanning with Nessus & Nuclei',
      'Exploitation with Metasploit Framework',
      'SMB, FTP, SSH, RDP, SNMP attacks',
      'Pivoting, port forwarding, tunneling',
    ],
    tools: ['Metasploit', 'Nessus', 'Nuclei', 'chisel', 'ligolo-ng'],
    practical: 'Compromise a multi-host network, pivot through services, reach an isolated segment.',
    outcome: 'Comfortable performing infrastructure assessments on real enterprise networks.',
    deliverable: 'Internal network pentest report',
  },
  {
    code: '05',
    title: 'Active Directory Exploitation',
    weeks: 'Weeks 14–17',
    hours: '32 hrs',
    objective:
      'Learn the modern AD attack paths used by red teams in real engagements.',
    concepts: [
      'Kerberos, NTLM, LDAP protocol deep dives',
      'BloodHound & SharpHound mapping',
      'AS-REP roasting, Kerberoasting, pass-the-hash',
      'Golden & silver tickets, DCSync, delegation abuse',
    ],
    tools: ['BloodHound', 'SharpHound', 'impacket', 'Rubeus', 'Mimikatz'],
    practical: 'Go from a single compromised user to Domain Admin in a realistic lab forest.',
    outcome: 'Able to perform full AD assessments and explain the underlying mechanics.',
    deliverable: 'Active Directory engagement report',
  },
  {
    code: '06',
    title: 'Wireless & Client-Side Attacks',
    weeks: 'Weeks 18–19',
    hours: '14 hrs',
    objective:
      'Expand the attack surface to Wi-Fi networks and end-user devices.',
    concepts: [
      'Wi-Fi fundamentals — WPA2/WPA3, 802.11 frames',
      'Aircrack-ng suite workflow',
      'Evil twin & captive portal attacks',
      'Phishing infrastructure & payload delivery',
    ],
    tools: ['aircrack-ng', 'GoPhish', 'evilginx2', 'PowerShell'],
    practical: 'Set up a lab Wi-Fi network, capture handshakes, and crack weak credentials.',
    outcome: 'Capable of performing authorized wireless and social engineering assessments.',
    deliverable: 'Wireless assessment report',
  },
  {
    code: '07',
    title: 'Bug Bounty Methodology',
    weeks: 'Weeks 20–21',
    hours: '14 hrs',
    objective:
      'Turn your skills into repeatable income through structured bug bounty hunting.',
    concepts: [
      'Selecting programs & scoping for max ROI',
      'Automation pipelines — subfinder, httpx, nuclei',
      'Recon-to-report workflow with live demos',
      'Writing reports that get triaged fast',
    ],
    tools: ['subfinder', 'httpx', 'nuclei', 'Burp Suite', 'HackerOne API'],
    practical: 'Build and run an automation pipeline against a public bug bounty program.',
    outcome: 'A repeatable workflow for finding and submitting valid bugs.',
    deliverable: 'Sample bug bounty submission',
  },
  {
    code: '08',
    title: 'Capstone & Certification Prep',
    weeks: 'Weeks 22–24',
    hours: '34 hrs',
    objective:
      'Validate everything with mock certification exams and a full capstone engagement.',
    concepts: [
      'OSCP — full 24-hour lab simulation & report',
      'CEH exam question patterns',
      'PJPT — internal AD assessment walkthrough',
      'Executive summary & technical report writing',
    ],
    tools: ['TryHackMe', 'Hack The Box', 'PWK Labs', 'CherryTree'],
    practical: 'Complete a multi-network engagement from kickoff to executive debrief.',
    outcome: 'Portfolio-ready, certification-ready, and interview-confident.',
    deliverable: 'Final capstone report + presentation',
  },
];

export default function Curriculum() {
  const [active, setActive] = useState<number | null>(0);

  return (
    <section id="curriculum" className="section-y border-t border-border">
      <div className="container-editorial">
        {/* Header */}
        <Reveal>
          <div className="max-w-3xl mb-12 md:mb-16">
            <div className="eyebrow mb-3">04 · Curriculum</div>
            <h2
              className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              A deliberate journey, end to end.
            </h2>
            <p className="mt-5 text-base md:text-lg text-muted-foreground leading-relaxed">
              Eight modules over twenty-four weeks. Each builds on the last. Each ends
              with a deliverable. Click any module to see what&apos;s inside.
            </p>
          </div>
        </Reveal>

        {/* Vertical timeline */}
        <div className="relative max-w-4xl">
          {/* Vertical connector line */}
          <div className="absolute left-[1.125rem] md:left-8 top-2 bottom-2 w-px bg-border" aria-hidden />

          <div className="space-y-2">
            {MODULES.map((m, i) => {
              const isActive = active === i;
              return (
                <Reveal key={m.code} delay={i * 30}>
                  <div
                    className={`relative pl-12 md:pl-20 transition-colors duration-300 ${
                      isActive ? '' : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    {/* Number node on the timeline */}
                    <button
                      onClick={() => setActive(isActive ? null : i)}
                      className="absolute left-0 top-0 w-9 h-9 md:w-16 md:h-16 rounded-full bg-card border-2 flex items-center justify-center font-mono text-xs md:text-base font-semibold transition-all duration-300 z-10"
                      style={{
                        borderColor: isActive ? 'var(--primary)' : 'var(--border)',
                        color: isActive ? 'var(--primary)' : 'var(--muted-foreground)',
                        backgroundColor: isActive
                          ? 'color-mix(in oklab, var(--primary) 12%, var(--card))'
                          : 'var(--card)',
                      }}
                      aria-expanded={isActive}
                    >
                      {m.code}
                    </button>

                    {/* Module card */}
                    <div
                      className="rounded-lg border bg-card overflow-hidden transition-colors duration-300"
                      style={{
                        borderColor: isActive ? 'var(--primary)' : 'var(--border)',
                      }}
                    >
                      {/* Header row — always visible */}
                      <button
                        onClick={() => setActive(isActive ? null : i)}
                        className="w-full text-left px-5 md:px-7 py-5 md:py-6 flex items-start justify-between gap-4"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-3 mb-1">
                            <span className="eyebrow text-primary">{m.weeks}</span>
                            <span className="eyebrow">· {m.hours}</span>
                          </div>
                          <h3
                            className="text-lg md:text-xl font-semibold text-foreground tracking-tight"
                            style={{ fontFamily: 'var(--font-display)' }}
                          >
                            {m.title}
                          </h3>
                        </div>
                        <div
                          className="flex-shrink-0 w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300"
                          style={{
                            borderColor: isActive ? 'var(--primary)' : 'var(--border)',
                            transform: isActive ? 'rotate(180deg)' : 'rotate(0)',
                          }}
                        >
                          {isActive ? (
                            <Minus className="h-4 w-4 text-primary" strokeWidth={2} />
                          ) : (
                            <Plus className="h-4 w-4 text-muted-foreground" strokeWidth={2} />
                          )}
                        </div>
                      </button>

                      {/* Expanded content */}
                      {isActive && (
                        <div className="px-5 md:px-7 pb-6 md:pb-7 pt-0">
                          <div className="border-t border-border pt-5 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                            {/* Objective */}
                            <div className="md:col-span-2">
                              <div className="eyebrow mb-2">Objective</div>
                              <p className="text-sm text-foreground leading-relaxed">
                                {m.objective}
                              </p>
                            </div>

                            {/* Concepts */}
                            <div>
                              <div className="eyebrow mb-2.5">Core concepts</div>
                              <ul className="space-y-1.5">
                                {m.concepts.map((c) => (
                                  <li key={c} className="flex items-start gap-2 text-sm text-muted-foreground">
                                    <ChevronRight
                                      className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-primary"
                                      strokeWidth={2}
                                    />
                                    {c}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Tools */}
                            <div>
                              <div className="eyebrow mb-2.5">Tools</div>
                              <div className="flex flex-wrap gap-1.5">
                                {m.tools.map((t) => (
                                  <span
                                    key={t}
                                    className="font-mono text-[11px] px-2 py-1 rounded border border-border bg-muted text-foreground/80"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Practical work */}
                            <div>
                              <div className="eyebrow mb-2">Practical work</div>
                              <p className="text-sm text-muted-foreground leading-relaxed">
                                {m.practical}
                              </p>
                            </div>

                            {/* Expected outcome */}
                            <div>
                              <div className="eyebrow mb-2">Expected outcome</div>
                              <p className="text-sm text-muted-foreground leading-relaxed">
                                {m.outcome}
                              </p>
                            </div>

                            {/* Deliverable */}
                            <div className="md:col-span-2 pt-4 mt-2 border-t border-border">
                              <div className="flex items-center gap-2">
                                <div className="eyebrow text-primary">Deliverable</div>
                                <span className="text-sm text-foreground font-medium">
                                  {m.deliverable}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
