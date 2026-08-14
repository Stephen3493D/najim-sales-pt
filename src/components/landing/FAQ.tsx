'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import Reveal from './Reveal';
import { MessageCircle, Mail } from 'lucide-react';

const FAQS = [
  {
    q: 'I have zero IT background. Can I keep up?',
    a: 'Yes — Module 01 is built for absolute beginners and walks you through Linux, Windows, and networking from first principles. About 40% of the current cohort came from non-CS backgrounds (commerce, mechanical, even arts). We provide extra office-hours support for the first four weeks to make sure no one is left behind.',
  },
  {
    q: 'What computer do I need?',
    a: 'A laptop with at least 8GB RAM (16GB recommended), 100GB free disk space, and an Intel or AMD CPU with virtualization support. You do not need a GPU. Mac (including M1/M2/M3/M4) works — we use UTM as the hypervisor on Apple Silicon. Everything else is identical across platforms.',
  },
  {
    q: 'What are the live class timings?',
    a: 'Live classes run Monday to Saturday, 8:00 PM to 10:00 PM IST. Every session is recorded in HD and uploaded within two hours. If you miss a class or want to rewatch a tricky concept, the recording is there forever — including all future cohort recordings.',
  },
  {
    q: 'Is ₹29,500 a one-time fee or recurring?',
    a: 'One-time. No subscriptions, no hidden fees, no renewal charges. You get lifetime access to all current materials, every future cohort, all lab environments, the private community, placement support, and every future curriculum update. We believe knowledge should compound, not expire.',
  },
  {
    q: 'Do you offer EMI / no-cost EMI?',
    a: 'Yes. We support no-cost EMI on all major credit cards via our payment gateway, starting at ₹4,917/month for six months. We also accept UPI, debit cards, net banking, and major wallets. If you need a custom installment plan, write to us before enrolling and we will arrange it manually.',
  },
  {
    q: 'Is there a refund policy?',
    a: 'Yes — a 7-day no-questions-asked money-back guarantee from your enrollment date. If the course is not what you expected for any reason, write to us within seven days and we will refund 100% of your payment within five business days. We want you here because you want to be here, not because you are locked in.',
  },
  {
    q: 'Will I get a certificate?',
    a: 'Yes. Upon completing all eight module capstones and the final capstone engagement, you receive a verifiable, shareable Certificate of Completion from Najim Sales Cyber Academy. The certificate carries a unique verification ID. It is not an OSCP/CEH/PJPT vendor certificate — but the curriculum fully prepares you to take those exams independently.',
  },
  {
    q: 'What about placement support?',
    a: 'We do not "guarantee" placements (be skeptical of anyone who does), but we do provide structured support: resume and LinkedIn review, portfolio building with your capstone reports, mock technical interviews with senior pentesters, warm referrals to our hiring partner network, and ongoing job alerts in the private community.',
  },
  {
    q: 'How is this different from free YouTube content?',
    a: 'YouTube is great for breadth — you can learn any single topic for free. But it gives you no structure, no progression, no accountability, no feedback on your work, no community, and no placement support. This program is a guided journey with weekly milestones, instructor-reviewed reports, peer community, and direct mentorship. Most students who tried self-study first spent two years on YouTube and learned less than what we cover in Module 02.',
  },
  {
    q: 'What happens after I click Reserve Your Seat?',
    a: 'You will be taken to a secure checkout where you can choose your payment method (UPI, card, net banking, EMI). Once payment is confirmed, you will be instantly redirected to a success page with your enrollment receipt, the cohort calendar, your lab credentials, and an invite link to the private community. If anything goes wrong with payment, our support team is reachable on WhatsApp and email and typically responds within 15 minutes.',
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="section-y border-t border-border">
      <div className="container-editorial">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Left — header + contact */}
          <div className="lg:col-span-4">
            <Reveal>
              <div className="sticky top-28">
                <div className="eyebrow mb-3">07 · FAQ</div>
                <h2
                  className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground leading-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Questions, answered.
                </h2>
                <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                  Everything you might be wondering before enrolling. If your question
                  is not here, talk to us directly.
                </p>

                <div className="mt-6 pt-6 border-t border-border space-y-2">
                  <a
                    href="#"
                    className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                    Chat on WhatsApp
                  </a>
                  <a
                    href="#"
                    className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors"
                  >
                    <Mail className="h-4 w-4" strokeWidth={1.5} />
                    Email support
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right — accordion */}
          <div className="lg:col-span-8">
            <Reveal>
              <Accordion
                type="single"
                collapsible
                defaultValue="item-0"
                className="w-full"
              >
                {FAQS.map((faq, idx) => (
                  <AccordionItem
                    key={idx}
                    value={`item-${idx}`}
                    className="border-b border-border"
                  >
                    <AccordionTrigger className="text-left text-base md:text-lg font-medium text-foreground hover:no-underline py-5 md:py-6">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm md:text-base text-muted-foreground leading-relaxed pb-6">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
