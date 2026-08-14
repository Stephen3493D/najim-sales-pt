'use client';

import {
  Terminal,
  Network,
  Globe,
  Server,
  Wifi,
  Trophy,
  FileText,
  Bug,
  ChevronRight,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const MODULES = [
  {
    icon: Terminal,
    code: '01',
    title: 'Foundations of Ethical Hacking',
    weeks: 'Weeks 1–2',
    hours: '16 hrs',
    description:
      'Understand the hacker mindset, the legal & ethical framework, and core computing fundamentals. We set up your isolated lab with Kali Linux, VirtualBox, and vulnerable targets so you can practice safely from day one.',
    topics: [
      'CIA triad, threat models, attacker lifecycle',
      'Linux fundamentals, bash, file system, permissions',
      'Windows internals & Active Directory basics',
      'Networking essentials — TCP/IP, subnetting, ports',
      'Setting up Kali, Metasploitable, DVWA, OWASP Juice Shop',
      'Note-taking & evidence handling (CherryTree, Obsidian)',
    ],
  },
  {
    icon: Network,
    code: '02',
    title: 'Reconnaissance & OSINT',
    weeks: 'Weeks 3–4',
    hours: '14 hrs',
    description:
      'Information is the most powerful weapon. Learn to gather actionable intelligence about your target — from public records to deeply buried technical fingerprints — using industry-standard recon frameworks.',
    topics: [
      'Active vs passive reconnaissance',
      'DNS enumeration, zone transfers, subdomain bruteforce',
      'Shodan, Censys, Wigle, theHarvester, Amass',
      'Google dorking, GitHub recon, social media OSINT',
      'Port scanning — Nmap scripting engine (NSE)',
      'Service fingerprinting & banner grabbing',
    ],
  },
  {
    icon: Globe,
    code: '03',
    title: 'Web Application Pentesting',
    weeks: 'Weeks 5–9',
    hours: '40 hrs',
    description:
      'The flagship module. Master every entry in the OWASP Top 10 with realistic vulnerable apps. By the end you can perform an end-to-end web pentest and write a client-ready report.',
    topics: [
      'Burp Suite Professional — full workflow',
      'SQL Injection (union, blind, time-based) — sqlmap',
      'XSS (reflected, stored, DOM) & CSP bypasses',
      'CSRF, SSRF, XXE, IDOR, business logic flaws',
      'Authentication, session, JWT & OAuth attacks',
      'File upload, LFI/RFI, deserialization',
    ],
  },
  {
    icon: Server,
    code: '04',
    title: 'Network & Infrastructure Attacks',
    weeks: 'Weeks 10–13',
    hours: '36 hrs',
    description:
      'Move beyond the web layer into the infrastructure. Exploit services like SMB, FTP, RDP, and SNMP, pivot through networks, and chain vulnerabilities to compromise entire environments.',
    topics: [
      'Vulnerability scanning with Nessus & Nuclei',
      'Exploitation with Metasploit Framework',
      'SMB, FTP, SSH, RDP, SNMP attacks',
      'Pivoting, port forwarding, tunneling (chisel, ligolo)',
      'Buffer overflow fundamentals (stack-based)',
      'Password attacks — Hashcat, John, hydra, crackmapexec',
    ],
  },
  {
    icon: Server,
    code: '05',
    title: 'Active Directory Exploitation',
    weeks: 'Weeks 14–17',
    hours: '32 hrs',
    description:
      'AD is the heart of every enterprise. Learn the modern attack paths used by red teams to go from a single compromised user to full Domain Admin in real-world Windows environments.',
    topics: [
      'Kerberos, NTLM, LDAP — protocol deep dives',
      'BloodHound & SharpHound mapping',
      'AS-REP roasting, Kerberoasting, pass-the-hash',
      'Golden & silver tickets, DCSync, constrained delegation',
      'Lateral movement with WMI, PsExec, WinRM',
      'Defensive evasion — AMSI, AppLocker, EDR basics',
    ],
  },
  {
    icon: Wifi,
    code: '06',
    title: 'Wireless & Client-Side Attacks',
    weeks: 'Weeks 18–19',
    hours: '14 hrs',
    description:
      'Expand your attack surface to Wi-Fi and end-user devices. Learn to assess wireless networks, craft payloads, and execute social-engineering-driven client-side attacks safely.',
    topics: [
      'Wi-Fi fundamentals — WPA2/WPA3, 802.11 frame types',
      'Aircrack-ng suite — capture, deauth, crack',
      'Evil twin & captive portal attacks',
      'Phishing infrastructure — GoPhish, evilginx2',
      'Malware delivery — HTA, macro, LNK, ISO',
      'Browser & client exploitation basics',
    ],
  },
  {
    icon: Bug,
    code: '07',
    title: 'Bug Bounty Hunting Mastery',
    weeks: 'Weeks 20–21',
    hours: '14 hrs',
    description:
      'Turn your skills into income. Build a repeatable methodology, learn where the easy bugs live, and start submitting high-quality reports to HackerOne, Bugcrowd, Intigriti, and private programs.',
    topics: [
      'Selecting programs & scoping for max ROI',
      'Automation pipelines — subfinder, httpx, nuclei',
      'Recon-to-report workflow with live demos',
      'Writing reports that get triaged fast',
      'Bypassing WAFs & rate limits ethically',
      'Case studies of real $5k+ bounties',
    ],
  },
  {
    icon: Trophy,
    code: '08',
    title: 'Certification Exam Prep & Capstone',
    weeks: 'Weeks 22–24',
    hours: '34 hrs',
    description:
      'Validate your skills with industry-recognized certifications. Walk through full mock exams for OSCP, CEH, and PJPT, then complete a real-world-style capstone engagement from kickoff to report.',
    topics: [
      'OSCP — full 24-hour lab simulation & report',
      'CEH — exam question patterns & quick wins',
      'PJPT — internal AD assessment walkthrough',
      'Capstone — multi-network engagement from RFP to delivery',
      'Executive summary & technical report writing',
      'Job interview prep — resume, portfolio, mock interviews',
    ],
  },
];

export default function Curriculum() {
  return (
    <section id="curriculum" className="relative py-16 sm:py-20 lg:py-24">
      <div className="absolute inset-0 -z-10 bg-grid opacity-20" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 mb-4"
          >
            Curriculum
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
            8 modules. 200+ hours.
            <br />
            <span className="text-emerald-400">Zero to job-ready.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground">
            Every module blends live theory, instructor-led demos, hands-on labs, and
            capstone-style assessments. You ship a real pentest report at the end of each
            module — exactly how the industry works.
          </p>
        </div>

        {/* Modules */}
        <div className="space-y-4">
          {MODULES.map((mod, idx) => (
            <details
              key={mod.code}
              className="group rounded-2xl border border-border bg-card hover:border-emerald-500/40 transition-colors overflow-hidden"
              open={idx === 0}
            >
              <summary className="flex items-center gap-4 p-5 sm:p-6 cursor-pointer list-none">
                <div className="flex-shrink-0 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400/20 to-emerald-600/10 border border-emerald-500/30">
                  <mod.icon className="h-6 w-6 text-emerald-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-emerald-400 font-bold">
                      MODULE {mod.code}
                    </span>
                    <span className="text-xs text-muted-foreground">·</span>
                    <span className="text-xs text-muted-foreground">{mod.weeks}</span>
                    <span className="text-xs text-muted-foreground hidden sm:inline">·</span>
                    <span className="hidden sm:inline text-xs text-muted-foreground">{mod.hours}</span>
                  </div>
                  <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-foreground">
                    {mod.title}
                  </h3>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-open:rotate-90 flex-shrink-0" />
              </summary>
              <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0">
                <div className="sm:pl-16">
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4">
                    {mod.description}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                    {mod.topics.map((t) => (
                      <div key={t} className="flex items-start gap-2 text-sm text-foreground/90">
                        <ChevronRight className="h-4 w-4 mt-0.5 flex-shrink-0 text-emerald-400" />
                        {t}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </details>
          ))}
        </div>

        {/* Bottom callout */}
        <div className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30">
              <FileText className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-foreground">
                Every module ends with a real deliverable.
              </h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-xl">
                You&apos;ll produce 8 professional pentest reports by graduation —
                a portfolio that gets you past HR screens and into technical interviews.
              </p>
            </div>
          </div>
          <a
            href="#buy"
            className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300 whitespace-nowrap"
          >
            Start the journey
            <ChevronRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
