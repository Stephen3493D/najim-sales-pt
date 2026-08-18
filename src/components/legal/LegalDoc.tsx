import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, FileText, ScrollText, Shield, Mail } from 'lucide-react';

export interface LegalSection {
  id: string;
  heading: string;
  /** Each item is a paragraph (string) or a sub-heading + paragraphs block */
  body: Array<
    | string
    | { sub?: string; paragraphs?: string[]; list?: string[] }
  >;
}

export interface LegalDocProps {
  /** Document title shown in hero */
  title: string;
  /** Short subtitle under the title */
  subtitle: string;
  /** Effective date string, e.g. "August 18, 2026" */
  effectiveDate: string;
  /** Last revised date string */
  lastRevised: string;
  /** Canonical url path, e.g. "/legal/terms" — used in metadata + JSON-LD */
  canonicalPath: string;
  /** Short description for SEO */
  description: string;
  /** Section list */
  sections: LegalSection[];
  /** Optional contact block at the end of the document */
  contact?: {
    label?: string;
    email?: string;
    phone?: string;
    addressLines?: string[];
  };
  /** Whether to render a "Refund Policy" related callout at the bottom of the TOC */
  showRefundCallout?: boolean;
}

/**
 * Shared layout for /legal/terms and /legal/refund.
 * Renders: hero (title + meta) → sticky TOC sidebar (desktop) → content → contact.
 */
export default function LegalDoc({
  title,
  subtitle,
  effectiveDate,
  lastRevised,
  canonicalPath,
  sections,
  contact,
  showRefundCallout,
}: LegalDocProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    url: `https://najimsales.com${canonicalPath}`,
    dateModified: lastRevised,
    inLanguage: 'en-IN',
    isPartOf: {
      '@type': 'WebSite',
      name: 'Najim.Sales Cyber Academy',
      url: 'https://najimsales.com',
    },
  };

  return (
    <main className="relative min-h-screen bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Sticky top bar — minimal */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="container-editorial flex h-14 items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            Back to site
          </Link>
          <Link
            href="/"
            className="font-display text-sm font-semibold tracking-tight text-foreground"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Najim<span className="text-primary">.</span>Sales
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-card/40 to-background">
        <div className="container-editorial py-14 md:py-20">
          <div className="max-w-3xl">
            <div className="eyebrow text-primary mb-4">
              {canonicalPath.includes('refund') ? 'Refund Policy' : 'Terms of Service'}
            </div>
            <h1
              className="text-3xl md:text-5xl font-semibold tracking-tight text-foreground leading-[1.1]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h1>
            <p className="mt-5 text-base md:text-lg text-muted-foreground leading-relaxed max-w-2xl">
              {subtitle}
            </p>

            {/* Meta row */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-3 w-3" strokeWidth={1.5} />
                Effective from{' '}
                <span className="font-medium text-foreground">{effectiveDate}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ScrollText className="h-3 w-3" strokeWidth={1.5} />
                Last revised{' '}
                <span className="font-medium text-foreground">{lastRevised}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Shield className="h-3 w-3" strokeWidth={1.5} />
                Applies to all enrollments in Cohort 07 and later
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Body — TOC + content */}
      <section className="container-editorial py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Sticky TOC — desktop only */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24">
              <div className="eyebrow mb-3">On this page</div>
              <nav>
                <ol className="space-y-2.5">
                  {sections.map((s, i) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        className="group flex items-baseline gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <span className="text-[11px] font-mono text-muted-foreground/70 group-hover:text-primary">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span>{s.heading}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              {showRefundCallout && (
                <div className="mt-8 rounded-lg border border-border bg-card p-4">
                  <div className="eyebrow mb-2 text-primary">Related</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Need information about money-back guarantees, refund
                    windows, or partial refunds?
                  </p>
                  <Link
                    href="/legal/refund"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:text-primary transition-colors"
                  >
                    Read the Refund Policy
                    <ArrowLeft className="h-3 w-3 rotate-180" strokeWidth={2} />
                  </Link>
                </div>
              )}
            </div>
          </aside>

          {/* Content */}
          <article className="lg:col-span-9 max-w-3xl">
            {/* Mobile TOC — collapsible-style simple list */}
            <details className="lg:hidden mb-8 rounded-lg border border-border bg-card p-4">
              <summary className="cursor-pointer text-sm font-semibold text-foreground select-none">
                On this page
              </summary>
              <ol className="mt-3 space-y-2">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="flex items-baseline gap-2 text-sm text-muted-foreground hover:text-foreground"
                    >
                      <span className="text-[11px] font-mono text-muted-foreground/70">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{s.heading}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </details>

            {/* Sections */}
            <div className="space-y-12">
              {sections.map((s, i) => (
                <section key={s.id} id={s.id} className="scroll-mt-24">
                  <div className="flex items-baseline gap-3 mb-5">
                    <span
                      className="text-sm font-mono font-medium text-primary tabular-nums"
                      aria-hidden
                    >
                      §{String(i + 1).padStart(2, '0')}
                    </span>
                    <h2
                      className="text-xl md:text-2xl font-semibold tracking-tight text-foreground"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {s.heading}
                    </h2>
                  </div>
                  <div className="space-y-4 pl-0 md:pl-8">
                    {s.body.map((block, idx) => {
                      if (typeof block === 'string') {
                        return (
                          <p
                            key={idx}
                            className="text-sm md:text-[15px] text-muted-foreground leading-[1.7]"
                          >
                            {block}
                          </p>
                        );
                      }
                      return (
                        <div key={idx} className="space-y-3">
                          {block.sub && (
                            <h3
                              className="text-sm md:text-base font-semibold text-foreground"
                              style={{ fontFamily: 'var(--font-display)' }}
                            >
                              {block.sub}
                            </h3>
                          )}
                          {block.paragraphs?.map((p, j) => (
                            <p
                              key={j}
                              className="text-sm md:text-[15px] text-muted-foreground leading-[1.7]"
                            >
                              {p}
                            </p>
                          ))}
                          {block.list && (
                            <ul className="space-y-2 pl-5">
                              {block.list.map((li, k) => (
                                <li
                                  key={k}
                                  className="text-sm md:text-[15px] text-muted-foreground leading-[1.7] list-disc"
                                >
                                  {li}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>

            {/* Contact block */}
            {contact && (
              <section
                id="contact"
                className="mt-16 rounded-xl border border-border bg-card p-6 md:p-8"
              >
                <div className="eyebrow mb-3 text-primary">Questions</div>
                <h3
                  className="text-lg md:text-xl font-semibold text-foreground"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {contact.label || 'Contact us'}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  For any questions about this document or your enrollment,
                  reach our team and we will respond within 1 business day.
                </p>
                <div className="mt-5 space-y-2 text-sm">
                  {contact.email && (
                    <a
                      href={`mailto:${contact.email}`}
                      className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
                    >
                      <Mail className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                      {contact.email}
                    </a>
                  )}
                  {contact.phone && (
                    <a
                      href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                      className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
                    >
                      <span className="font-mono text-xs text-muted-foreground w-4">
                        ☎
                      </span>
                      {contact.phone}
                    </a>
                  )}
                  {contact.addressLines && contact.addressLines.length > 0 && (
                    <address className="not-italic flex items-start gap-2 text-muted-foreground leading-relaxed">
                      <span className="font-mono text-xs text-muted-foreground w-4 mt-1">
                        ⌖
                      </span>
                      <span>
                        {contact.addressLines.map((line, i) => (
                          <span key={i} className="block">
                            {line}
                          </span>
                        ))}
                      </span>
                    </address>
                  )}
                </div>
              </section>
            )}

            {/* Effective-date footnote */}
            <div className="mt-12 pt-6 border-t border-border text-xs text-muted-foreground">
              This document is versioned. Material changes will be announced by
              email to all enrolled learners at least 14 days before they take
              effect. Continued use of the platform or attendance in any live
              session after the effective date constitutes acceptance of the
              updated terms.
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}

/**
 * Metadata factory — call from each page's generateMetadata().
 */
export function legalMetadata(props: {
  title: string;
  description: string;
  canonicalPath: string;
}): Metadata {
  return {
    title: `${props.title} · Najim.Sales`,
    description: props.description,
    alternates: {
      canonical: props.canonicalPath,
    },
    openGraph: {
      title: `${props.title} · Najim.Sales`,
      description: props.description,
      siteName: 'Najim.Sales Cyber Academy',
      type: 'article',
    },
    robots: { index: true, follow: true },
  };
}
