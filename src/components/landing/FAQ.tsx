'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { HelpCircle, MessageCircle, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FAQS = [
  {
    q: 'I have zero IT background. Will I be able to keep up?',
    a: "Yes — this course is explicitly designed for absolute beginners. Module 01 walks you through Linux, Windows, and networking from scratch. We assume you can use a computer, browse the web, and that's it. About 40% of our current cohort came from non-CS backgrounds (commerce, mechanical, even arts) and are thriving. We provide extra office-hours support for the first 4 weeks to make sure no one is left behind.",
  },
  {
    q: 'Do I need a powerful computer? What specs?',
    a: "A decent laptop with at least 8GB RAM (16GB recommended), 100GB free disk space, and an Intel/AMD CPU with virtualization support. You don't need a GPU. We'll help you install VirtualBox/VMware and run multiple VMs side-by-side. If you have a Mac (including M1/M2/M3), we'll set up UTM as the hypervisor. Everything works the same.",
  },
  {
    q: 'What are the live class timings?',
    a: "Live classes run Monday to Saturday, 8:00 PM to 10:00 PM IST. All sessions are recorded in HD and uploaded within 2 hours, so if you miss a class or want to rewatch a tricky concept, you're covered. Lifetime access to recordings means you can come back to them years later when prepping for an interview or certification.",
  },
  {
    q: 'Is the ₹29,500 a one-time fee or recurring?',
    a: "It is a one-time payment — no subscriptions, no hidden fees, no renewal charges. You get lifetime access to all live cohorts (current and future), all recordings, all lab environments, the private community, placement support, and every future update to the curriculum. We believe knowledge should compound, not expire.",
  },
  {
    q: 'Do you offer EMI / no-cost EMI options?',
    a: "Yes. We support no-cost EMI on all major credit cards via Razorpay, starting at ₹4,917/month for 6 months. We also accept UPI, debit cards, net banking, and major wallets. During checkout, simply choose the EMI option that suits you. If you need a custom installment plan, reach out to us before enrolling and we'll arrange it manually.",
  },
  {
    q: 'Is there a money-back guarantee?',
    a: "Absolutely. We offer a 7-day no-questions-asked money-back guarantee from your enrollment date. If the course isn't what you expected — for any reason — write to us within 7 days and we'll refund 100% of your payment within 5 business days. We want you here because you want to be here, not because you're locked in.",
  },
  {
    q: 'Will I get a certificate? Is it industry-recognized?',
    a: "Yes. Upon successful completion of all 8 module capstones and the final capstone engagement, you'll receive a verifiable, shareable Certificate of Completion from Najim Sales Cyber Academy. While we are not an authorized OSCP / CEH / PJPT training center, our curriculum fully prepares you to pass those vendor exams — and the certificate is widely recognized by recruiters in the Indian security industry.",
  },
  {
    q: 'What about placement support?',
    a: "We don't 'guarantee' placements (be suspicious of anyone who does), but our placement rate is 94% within 90 days of graduation. Our process includes: (1) resume & LinkedIn review, (2) portfolio building with 8 real pentest reports, (3) mock technical interviews with senior pentesters, (4) warm referrals to our hiring partner network (currently 30+ companies across India, Middle East, and Singapore), and (5) ongoing job alerts in our private community.",
  },
  {
    q: 'How is this different from free YouTube content?',
    a: "YouTube is amazing for breadth — you can learn any individual topic for free. But it gives you no structure, no progression, no accountability, no feedback on your work, no community, and no placement support. This course is built as a guided journey with weekly milestones, instructor-reviewed reports, peer community, and direct mentorship. We've seen students spin on YouTube for 2 years and learn less than what we cover in module 02 alone. Time is the only resource you can't earn back.",
  },
  {
    q: 'What happens after I click "Proceed to Buy"?',
    a: "You'll be taken to a Razorpay-powered secure checkout where you can choose your payment method (UPI, card, net banking, EMI). Once payment is confirmed, you'll be instantly redirected to a success page with your enrollment receipt, the cohort calendar, your lab credentials, and an invite link to the private community. If anything goes wrong with payment, our support team is reachable on WhatsApp and email and typically responds within 15 minutes.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="relative py-16 sm:py-20 lg:py-24">
      <div className="absolute inset-0 -z-10 bg-matrix opacity-50" />
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 mb-4"
          >
            <HelpCircle className="h-3 w-3 mr-1" />
            FAQ
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
            Questions, answered.
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Everything you might be wondering before enrolling.
          </p>
        </div>

        <Accordion
          type="single"
          collapsible
          defaultValue="item-0"
          className="w-full space-y-3"
        >
          {FAQS.map((faq, idx) => (
            <AccordionItem
              key={idx}
              value={`item-${idx}`}
              className="rounded-xl border border-border bg-card px-5 sm:px-6 data-[state=open]:border-emerald-500/40 transition-colors"
            >
              <AccordionTrigger className="text-left text-sm sm:text-base font-semibold text-foreground hover:no-underline py-5">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-5">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        {/* Contact callout */}
        <div className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/30 mb-4">
            <MessageCircle className="h-6 w-6 text-emerald-400" />
          </div>
          <h3 className="text-lg sm:text-xl font-semibold text-foreground">
            Still have questions?
          </h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
            Talk to a real human from our admissions team. We typically reply within 15 minutes
            during business hours.
          </p>
          <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              variant="outline"
              className="border-border hover:bg-secondary h-11 px-5"
            >
              <MessageCircle className="h-4 w-4 mr-2 text-emerald-400" />
              Chat on WhatsApp
            </Button>
            <Button
              variant="outline"
              className="border-border hover:bg-secondary h-11 px-5"
            >
              <Mail className="h-4 w-4 mr-2 text-emerald-400" />
              Email Support
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
