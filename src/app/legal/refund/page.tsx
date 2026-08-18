import type { Metadata } from 'next';
import LegalDoc, {
  legalMetadata,
  type LegalSection,
} from '@/components/legal/LegalDoc';

export const metadata: Metadata = legalMetadata({
  title: 'Refund Policy',
  description:
    'Refund Policy for the Najim.Sales Penetration Testing from Zero to Pro program — including the 7-day no-questions refund window, partial-access calculations, EMI refunds, and how refunds are processed.',
  canonicalPath: '/legal/refund',
});

const SECTIONS: LegalSection[] = [
  {
    id: 'overview',
    heading: 'Overview',
    body: [
      'We want you to make an informed decision before enrolling in the Penetration Testing from Zero to Pro program. To that end, we publish the full curriculum, instructor profile, sample class recordings, and an FAQ on the main landing page. We also offer a 7-day no-questions-asked refund window from the cohort start date so that you can attend the first sessions and decide whether the Course is right for you.',
      'This Refund Policy forms part of our Terms of Service and is binding on every learner who enrolls in the Course. By paying the course fee, you acknowledge that you have read and understood the refund rules set out below. If anything is unclear, please contact us at hello@najimsales.com before enrolling.',
    ],
  },
  {
    id: 'eligibility',
    heading: 'Refund eligibility',
    body: [
      'Refunds are governed by two distinct windows — an unconditional 7-day window and a case-by-case post-7-day window. Which window applies to you depends on how many days have elapsed since your cohort started.',
      {
        sub: 'Window 1 — 7-day no-questions refund (cohort start date + 7 days)',
        paragraphs: [
          'If you request a refund within 7 calendar days of your cohort start date, you are eligible for a full refund of the course fee paid, less only the amount that you have been charged by your bank or payment gateway for processing the original payment and the refund (typically 1-2% of the transaction value, levied by your card issuer or UPI app — we do not control these charges).',
          'For Window 1 to apply, both of the following must be true at the time of your refund request:',
        ],
        list: [
          'You have attended no more than 2 live sessions (whether or not they were recorded), AND',
          'You have accessed (defined as clicking play on or downloading) no more than 10% of the recorded curriculum content.',
        ],
      },
      {
        sub: 'Window 2 — Case-by-case post-7-day refund',
        paragraphs: [
          'If more than 7 calendar days have elapsed since your cohort start date, or if you have exceeded the access or attendance thresholds above, you are no longer entitled to an automatic refund. You may still request a refund in writing, and we will evaluate it on a case-by-case basis for documented medical or personal hardship reasons.',
          'Examples of qualifying reasons under Window 2 include: serious illness or hospitalization of the learner or an immediate family member, death of an immediate family member, mandatory relocation that prevents attendance, or involuntary loss of employment. Each request will be reviewed individually; approval is not guaranteed.',
        ],
      },
      {
        sub: 'Window 3 — After cohort completion',
        paragraphs: [
          'Refund requests submitted after the cohort has concluded (i.e., after the 6-month live session period has ended) will not be considered, regardless of the reason. The completion certificate, if earned, is considered final acceptance of the Services rendered.',
        ],
      },
    ],
  },
  {
    id: 'how-request',
    heading: 'How to request a refund',
    body: [
      'All refund requests must be submitted in writing by emailing hello@najimsales.com from the email address you used at enrollment. The email must include:',
      {
        list: [
          'Your full name as it appears on your enrollment',
          'The email address used at enrollment',
          'Your order ID (from the payment confirmation email sent by Razorpay)',
          'The cohort number and start date',
          'The reason for the refund request',
          'For Window 2 requests, supporting documentation for the hardship reason (e.g., a doctor\'s certificate, hospital discharge summary, or employment-termination letter). All documents are kept confidential and are reviewed only by the refund committee.',
        ],
      },
      'Refund requests submitted by any other channel — including WhatsApp, Telegram, Discord, social-media direct messages, or phone calls — will not be acknowledged. Only email requests create an audit trail.',
      {
        sub: 'Acknowledgement & decision timeline',
        paragraphs: [
          'We will acknowledge every refund request within 2 business days of receipt. Window 1 requests are typically approved and processed within 5 business days. Window 2 requests are reviewed by a refund committee that meets weekly; decisions are typically communicated within 10 business days of acknowledgement.',
        ],
      },
    ],
  },
  {
    id: 'calculation',
    heading: 'How refunds are calculated',
    body: [
      'The amount we refund depends on the refund window you qualify for and how much of the Course you have accessed before requesting the refund.',
      {
        sub: 'Window 1 — 7-day refund',
        paragraphs: [
          'You receive 100% of the course fee paid, less payment-gateway and bank charges (typically 1-2% of the transaction value). GST is refunded in full; no service or processing fee is deducted on our side. For example, on a ₹29,500 payment, you would typically receive between ₹28,910 and ₹29,205 back depending on your bank\'s charges.',
        ],
      },
      {
        sub: 'Window 2 — Case-by-case refund',
        paragraphs: [
          'If approved, the refund is pro-rated based on the proportion of the Course you have already consumed. Consumption is measured using the higher of the following two metrics:',
          'The number of live sessions you have attended as a proportion of the total delivered up to the refund-request date, OR',
          'The number of recorded lessons you have accessed (defined as clicked play on or downloaded) as a proportion of the total curriculum delivered up to the refund-request date.',
          'The refund amount is calculated as: Course Fee × (1 − Consumption Ratio) − Bank/Gateway charges. For example, if you request a refund on Day 60 of a 180-day cohort, and you have attended 20 of the 30 live sessions delivered so far (consumption = 20/30 = 66.7%), your refund would be approximately ₹29,500 × (1 − 0.667) = ₹9,820, less applicable bank charges.',
        ],
      },
      {
        sub: 'Capstone consumption',
        paragraphs: [
          'Each capstone engagement that has been submitted with a report counts as 5% of curriculum consumption, regardless of the report\'s quality. If you have submitted 4 capstones out of 8, you have consumed 20% of the curriculum through capstones alone. This is added to live-session and recording consumption when calculating the pro-rata refund.',
        ],
      },
      {
        sub: 'Lab consumption',
        paragraphs: [
          'Lab environment access is not separately metered for refund purposes. If you have accessed any lab, you are deemed to have consumed the labs component of the curriculum, which adds 10% to the consumption calculation for Window 2 refunds.',
        ],
      },
      {
        sub: 'Minimum refund',
        paragraphs: [
          'Window 2 refunds, when approved, are subject to a minimum refundable amount of ₹0 once consumption exceeds 90%. If your calculated refund is below ₹500, we will round it up to ₹500 to cover typical bank processing fees for the refund transaction.',
        ],
      },
    ],
  },
  {
    id: 'processing',
    heading: 'Refund processing & timeline',
    body: [
      'Approved refunds are processed back to the original payment method used at checkout. We do not issue refunds to alternate bank accounts, cards, or UPI IDs. If your original payment method is no longer active, contact us before refund approval so we can coordinate with Razorpay on the appropriate destination account.',
      {
        sub: 'Refund timeline',
        paragraphs: [
          'Refunds are initiated by us within 5 business days of approval. After initiation, the time for the refund to reflect in your account depends on your payment method and bank:',
        ],
        list: [
          'UPI: 3-5 business days after initiation',
          'Credit / debit cards: 5-7 business days after initiation',
          'Net-banking: 7-10 business days after initiation',
          'EMI refunds: 10-15 business days after initiation, plus additional time for your bank to reverse the EMI schedule (see EMI section below)',
        ],
      },
      'If you have not received your refund after the maximum timeline above, contact your bank first with the refund reference number we provide. Banks can often trace refunds using the reference number even when the amount has not yet appeared in your account.',
      {
        sub: 'Refund receipt',
        paragraphs: [
          'You will receive an automated email from Razorpay when the refund is initiated and another when the refund settles. Save these emails for your records. We are not responsible for refunds that are delayed or withheld by your bank; once we have initiated the refund and provided you with the reference number, the transaction is between you and your bank.',
        ],
      },
    ],
  },
  {
    id: 'emi',
    heading: 'EMI refunds',
    body: [
      'If you paid for the Course using an EMI option through your card-issuing bank, the refund process is more complex because the bank has already begun deducting monthly installments from your card.',
      'When we process an EMI refund, we initiate the full refund amount with Razorpay. Razorpay then communicates with your card-issuing bank to cancel the remaining EMI schedule and refund any installments already paid. The cancellation of the EMI schedule typically takes 7-10 business days after we initiate the refund.',
      'You may continue to see EMI deductions on your card statement for one or two billing cycles after we initiate the refund, because your bank\'s billing cycle has already closed for that period. These deductions will be reversed by your bank once the EMI cancellation is processed, and the reversed amounts will appear as a credit on your card statement.',
      'We do not have visibility into your individual EMI schedule or your bank\'s internal accounting. If your EMI schedule is not cancelled within 15 business days of our refund initiation, contact your card-issuing bank directly with the refund reference number we provide.',
      {
        sub: 'EMI cancellation charges',
        paragraphs: [
          'Some banks charge a one-time EMI cancellation fee (typically ₹200-₹500) or pre-closure charges (typically 3% of the original EMI amount) when an EMI is cancelled mid-tenure. These charges are levied by your bank, not by us, and are not reimbursable. We recommend checking with your bank before enrolling if you anticipate requesting a refund within the EMI tenure.',
        ],
      },
    ],
  },
  {
    id: 'exceptions',
    heading: 'Non-refundable items & exceptions',
    body: [
      'The following items are explicitly non-refundable, even within the 7-day window, when they have been consumed:',
      {
        list: [
          'Career-support services that have been rendered (e.g., resume reviews, mock interviews) — these are billed per session and consumed at the time of delivery.',
          'Certification-preparation add-ons that have been downloaded or accessed.',
          'Any merchandise or physical goods shipped as part of a bundle (e.g., printed books, branded swag) — these can be returned in original condition for a refund of the merchandise portion only, less shipping costs.',
          'Capstone engagements that have already been reviewed — the review labor is non-reversible.',
        ],
      },
      {
        sub: 'Promotional pricing & scholarships',
        paragraphs: [
          'If you received a promotional discount or scholarship, your refund is calculated on the amount you actually paid, not the full list price. Promotional discounts cannot be transferred to future cohorts or to other learners.',
        ],
      },
      {
        sub: 'Bank-charge transparency',
        paragraphs: [
          'We do not profit from bank or payment-gateway charges deducted during refunds. The exact amount deducted by your bank or UPI app is determined by them and is out of our control. If you would like to verify the charges, please request a charge breakdown from your bank using the refund reference number we provide.',
        ],
      },
    ],
  },
  {
    id: 'termination-impact',
    heading: 'If your enrollment is terminated by us',
    body: [
      'If we terminate your enrollment for cause (i.e., a material breach of the Terms of Service — including but not limited to academic dishonesty, sharing of lab solutions, harassment, or unauthorized access to lab infrastructure), no refund will be issued. The forfeiture of the course fee in such cases is liquidated damages for the harm caused to the cohort and the Academy, not a penalty.',
      'If we terminate your enrollment without cause (e.g., discontinuation of the Course or a cohort cancellation on our side), you will receive a pro-rata refund for the unused portion of the cohort. We will also offer you the option to defer your enrollment to a future cohort at no additional cost; if you choose to defer, no refund will be issued and your seat in the future cohort is guaranteed.',
      {
        sub: 'Cohort cancellation',
        paragraphs: [
          'If we cancel an entire cohort before it begins, you will receive a 100% refund of the course fee within 7 business days, with no bank-charge deductions on our side. If we cancel a cohort after it has begun, you will receive a pro-rata refund based on the proportion of live sessions remaining.',
        ],
      },
    ],
  },
  {
    id: 'chargebacks',
    heading: 'Chargebacks & payment disputes',
    body: [
      'We take payment disputes seriously and will work with you to resolve any genuine grievance through the refund process described above. Initiating a chargeback with your card-issuing bank or UPI app before contacting us is discouraged and may delay resolution.',
      'If you initiate a chargeback without first submitting a refund request to us in writing, we will respond to the chargeback with the evidence required to defend it — including your enrollment records, payment confirmation, attendance logs, and access logs. Chargebacks initiated fraudulently, or after a refund has already been processed, will be contested in full.',
      'Initiating a chargeback does not pause your obligations under these Terms. If a chargeback is resolved in our favor, you remain liable for the course fee and any costs we incur in defending the chargeback, including payment-gateway dispute fees.',
    ],
  },
  {
    id: 'contact',
    heading: 'Refund contact',
    body: [
      'All refund-related communications must be sent by email to hello@najimsales.com. Please include "Refund Request — Cohort XX" in the subject line, replacing XX with your cohort number (e.g., "Refund Request — Cohort 07"). This helps us route your request to the refund committee quickly.',
      'Our refund committee meets once a week, on Wednesdays. Requests received before 6:00 PM IST on Monday are typically reviewed in the same week\'s Wednesday meeting. Requests received after Monday 6:00 PM IST are reviewed the following Wednesday.',
      'For urgent refund-related matters — for example, if your bank has frozen your account and you need documentation to unfreeze it — mark your email as "URGENT" in the subject line and we will prioritize acknowledgement within 24 hours.',
    ],
  },
];

const CONTACT = {
  label: 'Refund questions',
  email: 'hello@najimsales.com',
  phone: '+91 80-XXXX-XXXX',
  addressLines: [
    'Najim Sales Cyber Academy — Refunds',
    'HSR Layout, Bengaluru 560102',
    'Karnataka, India',
  ],
};

export default function RefundPage() {
  return (
    <LegalDoc
      title="Refund Policy"
      subtitle="Our refund windows, calculation methods, EMI rules, and processing timelines for the Penetration Testing from Zero to Pro program. Read this before you enroll so there are no surprises later."
      description="Refund Policy for the Najim.Sales Penetration Testing from Zero to Pro program — including the 7-day no-questions refund window, partial-access calculations, EMI refunds, and how refunds are processed."
      effectiveDate="August 18, 2026"
      lastRevised="August 18, 2026"
      canonicalPath="/legal/refund"
      sections={SECTIONS}
      contact={CONTACT}
    />
  );
}
