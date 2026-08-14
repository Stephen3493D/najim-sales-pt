'use client';

import Reveal from './Reveal';

const TRUST_ITEMS = [
  { value: '6 months', label: 'Structured program' },
  { value: '200+', label: 'Live instruction hours' },
  { value: '50+', label: 'Hands-on lab environments' },
  { value: 'Lifetime', label: 'Recording & update access' },
  { value: '8', label: 'Capstone engagements' },
];

export default function TrustStrip() {
  return (
    <section className="border-y border-border bg-card/30">
      <div className="container-editorial">
        <div className="grid grid-cols-2 md:grid-cols-5 divide-x divide-border">
          {TRUST_ITEMS.map((item, i) => (
            <Reveal
              key={item.label}
              delay={i * 60}
              className="px-4 py-6 md:py-7 text-center md:text-left"
            >
              <div className="text-base md:text-lg font-semibold text-foreground tabular-nums tracking-tight">
                {item.value}
              </div>
              <div className="eyebrow mt-1.5">{item.label}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
