import type { Metadata } from 'next';
import LegalDoc, {
  legalMetadata,
  type LegalSection,
} from '@/components/legal/LegalDoc';

export const metadata: Metadata = legalMetadata({
  title: 'Terms of Service',
  description:
    'Terms of Service for Najim.Sales Cyber Academy — covering enrollment, payment, access, conduct, intellectual property, and limitations of liability for the Penetration Testing from Zero to Pro program.',
  canonicalPath: '/legal/terms',
});

const SECTIONS: LegalSection[] = [
  {
    id: 'agreement',
    heading: 'Agreement to these terms',
    body: [
      'These Terms of Service ("Terms") form a legally binding agreement between you ("you", "your", or "Learner") and Najim Sales Cyber Academy ("Najim.Sales", "we", "us", or "the Academy") governing your enrollment in and use of the Penetration Testing from Zero to Pro program (the "Course"), including all live sessions, recorded content, lab environments, capstone engagements, community access, certification preparation materials, and any related services we provide (collectively, the "Services").',
      'By enrolling in the Course, paying the course fee, attending any live session, accessing any recorded lesson, or otherwise using the Services, you acknowledge that you have read, understood, and agreed to be bound by these Terms in their entirety. If you do not agree to any part of these Terms, you must not enroll, attend, or use any part of the Services.',
      'These Terms apply to all learners in Cohort 07 and every subsequent cohort unless explicitly superseded by a newer version, in which case the newer version will govern from its effective date. Earlier cohorts remain governed by the Terms in effect at the time of their enrollment; provided, however, that any renewed, repeated, or upgraded enrollment after the effective date of these Terms is governed by the current version.',
    ],
  },
  {
    id: 'eligibility',
    heading: 'Eligibility & enrollment',
    body: [
      'You may enroll in the Course only if you are at least 18 years of age and have the legal capacity to enter into binding contracts under the laws of India. If you are enrolling on behalf of an organization, you represent and warrant that you have the authority to bind that organization to these Terms.',
      {
        sub: 'Prerequisites',
        paragraphs: [
          'The Course is an intermediate-to-advanced program in ethical penetration testing. While there are no formal academic prerequisites, learners are expected to have a working familiarity with Linux command-line basics, computer networking fundamentals, and at least one programming or scripting language (Python preferred). Learners without this baseline may enroll but should expect to invest additional self-study hours during the first four weeks.',
        ],
      },
      {
        sub: 'Lawful-use commitment',
        paragraphs: [
          'Because the Course teaches offensive security techniques, you must agree, as a condition of enrollment, that you will only practise techniques taught in the Course against systems you own, systems for which you have written authorization from the asset owner, or dedicated lab environments we provide. Unauthorized access to computer systems is a criminal offence under the Information Technology Act, 2000 (India) and equivalent laws in other jurisdictions. We do not condone, encourage, or provide legal cover for any unauthorized access, and we will cooperate fully with law-enforcement requests that meet applicable legal thresholds.',
        ],
      },
      {
        sub: 'Cohort seat limits',
        paragraphs: [
          'Each cohort is capped to keep capstone report reviews sustainable. Cohort 07 has a maximum seat count which is displayed on the enrollment page at the time of purchase. Once a cohort is full, enrollment closes for that cohort and the next available cohort is Cohort 08, currently scheduled for Q2 2026. We do not maintain waitlists for closed cohorts; prospective learners are encouraged to enroll when seats are available.',
        ],
      },
    ],
  },
  {
    id: 'fees-payment',
    heading: 'Course fees, payment & invoicing',
    body: [
      'The course fee for Cohort 07 is ₹29,500 (Indian Rupees), inclusive of all applicable taxes including GST at the prevailing rate. The displayed original price of ₹45,999 reflects the standard non-discounted fee for future cohorts; the discounted cohort price is offered for a limited time and may be withdrawn without notice.',
      {
        sub: 'What the fee includes',
        list: [
          '200+ hours of live, instructor-led classes delivered over 6 months',
          '50+ hands-on lab environments accessible for the duration of the cohort',
          '8 capstone engagements with personal report review by the instructor',
          'Lifetime access to session recordings and curriculum updates',
          'Private mentor community access and weekly doubt-clearing calls',
          'Certification preparation materials for OSCP, CEH, and PJPT tracks',
          'A verifiable completion certificate issued upon meeting the criteria in Section 7',
          'Career support: resume review, mock interviews, and selective referrals',
        ],
      },
      {
        sub: 'Payment methods',
        paragraphs: [
          'Payments are processed through Razorpay, our payment gateway partner. We accept major credit and debit cards, UPI, popular Indian wallets, and net-banking from major Indian banks. EMI options may be available through your card-issuing bank; EMI eligibility and tenure are determined by your bank and not by the Academy.',
        ],
      },
      {
        sub: 'Invoicing & GST',
        paragraphs: [
          'A tax invoice is generated automatically upon successful payment and emailed to the address provided at checkout. The invoice includes the GST registration number of Najim Sales Cyber Academy, the GSTIN of the learner (if provided at checkout), the place of supply, and the GST amount broken down into CGST and SGST or IGST as applicable. Learners who need to claim input tax credit should add their GSTIN before completing checkout; GSTINs cannot be added retroactively after invoice generation.',
          'For learners outside India, the fee is charged in INR and may be converted by your card issuer at the prevailing exchange rate. Any foreign-exchange fees, cross-border charges, or duties imposed by your jurisdiction are your responsibility and are not included in the displayed fee.',
        ],
      },
      {
        sub: 'Seat transfer',
        paragraphs: [
          'Enrollment is personal and non-transferable. You may not sell, gift, or otherwise transfer your seat to another person. If you are unable to continue the cohort for documented medical or personal reasons, contact us in writing; we may, at our sole discretion, allow you to defer your enrollment to a future cohort instead of invoking the refund process outlined in the Refund Policy.',
        ],
      },
    ],
  },
  {
    id: 'access',
    heading: 'Access to the course',
    body: [
      'Upon successful payment, you will receive an enrollment confirmation email with your cohort start date, calendar invites for live sessions, and login credentials for the learning portal. Live sessions are conducted on Zoom and are recorded; recordings are published to the portal within 24 hours of each session.',
      {
        sub: 'Access duration',
        paragraphs: [
          'Live cohort access runs for the 6-month duration of Cohort 07. Lifetime access applies only to the recorded content, curriculum updates, and the private mentor community. Lab environments are accessible for the duration of the cohort plus a 30-day grace period after cohort completion, after which lab access is withdrawn.',
        ],
      },
      {
        sub: 'Account security',
        paragraphs: [
          'You are responsible for maintaining the confidentiality of your login credentials and for all activity that occurs under your account. You must not share your credentials with any other person. We monitor portal logins for concurrent-session abuse; accounts showing signs of credential sharing may be suspended pending verification, and repeated violations will result in permanent revocation of access without refund.',
          'If you suspect unauthorized access to your account, you must notify us immediately at hello@najimsales.com so we can reset your credentials and audit recent activity.',
        ],
      },
      {
        sub: 'Acceptable use of labs',
        paragraphs: [
          'Lab environments are provided for your learning and may not be used to attack any system outside the lab network. You must not attempt to extract, exfiltrate, or publish lab configurations, flag values, walkthroughs, or solutions while a cohort is active. Sharing solutions publicly harms the learning experience for other learners and is a material breach of these Terms.',
          'Lab environments are shared infrastructure. You must not attempt to disrupt other learners\' lab instances, escalate privileges outside the scope of an assigned exercise, or run denial-of-service tools against lab infrastructure. Violations may result in immediate lab suspension and, in serious cases, removal from the cohort without refund.',
        ],
      },
    ],
  },
  {
    id: 'conduct',
    heading: 'Learner conduct & community standards',
    body: [
      'The Course includes access to a private mentor community, weekly doubt-clearing calls, and group capstone reviews. Participation in these spaces is a privilege, not a right, and is conditioned on adherence to the community standards in this Section.',
      {
        sub: 'Community standards',
        list: [
          'Treat instructors, mentors, staff, and fellow learners with respect. Harassment, discrimination, or abusive behaviour of any kind will not be tolerated.',
          'Do not share confidential capstone reports, solution walkthroughs, or any other learner\'s personal data in community channels or outside them.',
          'Do not post content that is illegal, defamatory, infringing, or that violates the dignity of any individual or group.',
          'Do not impersonate any other person or falsely represent your affiliation with any organization.',
          'Do not use community channels to solicit business, recruit for jobs that charge applicants, or promote unrelated commercial products without prior written permission.',
        ],
      },
      {
        sub: 'Enforcement',
        paragraphs: [
          'Violations of community standards may result in warnings, temporary suspension from community channels, removal from capstone reviews, or permanent revocation of access to the Course without refund, in our sole discretion. For serious violations — including but not limited to harassment, hate speech, doxing, or sharing of unauthorized solutions — we reserve the right to revoke access immediately and permanently.',
        ],
      },
    ],
  },
  {
    id: 'ip',
    heading: 'Intellectual property',
    body: [
      'All Course content — including live session recordings, slide decks, lab exercises, capstone briefs, written materials, code samples, and curriculum designs — is owned by Najim Sales Cyber Academy and is protected under Indian copyright law and applicable international treaties.',
      {
        sub: 'License granted to you',
        paragraphs: [
          'Upon enrollment, we grant you a personal, non-exclusive, non-transferable, revocable license to access and view the Course content for your own learning purposes during the access period described in Section 4. This license does not include the right to reproduce, redistribute, broadcast, perform, publish, adapt, or commercially exploit any Course content in any form.',
          'You may take personal handwritten or typed notes for your own study. You may not share, upload, stream, or distribute Course content on any platform, including YouTube, Telegram, Discord, GitHub, blogs, or any other public or private channel, whether or not for monetary gain.',
        ],
      },
      {
        sub: 'Learner-owned work',
        paragraphs: [
          'Capstone reports, code, and any original work you produce as part of the Course remain your intellectual property. By submitting capstone work for review, you grant the Academy a non-exclusive, royalty-free license to use your submission internally for review and feedback purposes only. We will not publish or share your capstone work externally without your prior written consent.',
        ],
      },
      {
        sub: 'Trademarks',
        paragraphs: [
          'The names "Najim.Sales", "Najim Sales Cyber Academy", the Najim.Sales logo, and any other marks associated with the Academy are our trademarks. You must not use these marks without prior written permission. Third-party trademarks referenced in the Course — including OSCP, CEH, and PJPT — remain the property of their respective owners and are referenced here for descriptive purposes only.',
        ],
      },
    ],
  },
  {
    id: 'certification',
    heading: 'Certification & completion',
    body: [
      'Learners who meet the criteria below will receive a verifiable completion certificate at the end of the cohort. The certificate is digital, signed by the lead instructor, and includes a unique verification identifier that can be independently validated by prospective employers.',
      {
        sub: 'Completion criteria',
        list: [
          'Attend at least 70% of live sessions across the 6-month cohort. Recorded sessions do not count toward the attendance threshold.',
          'Submit at least 6 of the 8 capstone engagements with reports that meet the minimum review criteria.',
          'Achieve a passing grade on the final capstone engagement, which is reviewed by the instructor.',
          'Be in good standing with respect to community standards, payment obligations, and these Terms.',
        ],
      },
      {
        sub: 'Industry certifications',
        paragraphs: [
          'The Course includes preparation materials for the OSCP, CEH, and PJPT industry certifications. We do not, however, administer these certifications ourselves. Scheduling, paying for, and passing these certifications is your responsibility. We make no guarantee that you will pass any industry certification; success depends on individual preparation and aptitude.',
        ],
      },
      {
        sub: 'Verification',
        paragraphs: [
          'Completion certificates can be verified by employers using the URL printed on the certificate. We retain verification records indefinitely; if a certificate is found to have been issued in error or obtained through academic dishonesty, we reserve the right to revoke it and update the verification record accordingly.',
        ],
      },
    ],
  },
  {
    id: 'refunds',
    heading: 'Refunds & cancellations',
    body: [
      'Our refund policy is described in full in the Refund Policy, available at /legal/refund. A summary of the key points is provided below for convenience; in the event of any conflict between this summary and the Refund Policy, the Refund Policy controls.',
      {
        sub: 'Summary',
        list: [
          '7-day no-questions-asked refund window from the cohort start date, provided you have not attended more than 2 live sessions and have not accessed more than 10% of the recorded curriculum.',
          'After the 7-day window, refunds are evaluated case-by-case for documented medical or hardship reasons.',
          'Refunds are processed to the original payment method within 7-10 business days of approval.',
          'GST paid at checkout is refunded along with the principal amount; no processing fees are deducted within the 7-day window.',
        ],
      },
      'For the full text including what counts as "session attendance", how refunds are calculated when partial content has been accessed, and how bank charges are handled, please refer to the Refund Policy.',
    ],
  },
  {
    id: 'data',
    heading: 'Data & privacy',
    body: [
      'We collect personal information when you enroll, including your name, email address, phone number, payment information (processed by Razorpay and not stored on our servers), and device information for the limited purpose of operating the Course and protecting against fraud. Visitor analytics data — including IP address, approximate location, browser, and device — is collected in real time and used to monitor for fraudulent activity and to improve the platform.',
      'Full details of what we collect, how we use it, how long we retain it, and how you can exercise your rights under applicable data protection laws are set out in our Privacy Policy. By enrolling, you consent to the data practices described in the Privacy Policy.',
      'For learners in the European Economic Area, the United Kingdom, or any jurisdiction with statutory data-subject rights, we act as the data controller for your personal data. You may exercise your rights — including access, rectification, erasure, and objection — by writing to hello@najimsales.com.',
    ],
  },
  {
    id: 'disclaimers',
    heading: 'Disclaimers',
    body: [
      'The Course is provided on an "as is" and "as available" basis. We make no representation or warranty of any kind, express or implied, regarding the operation of the platform, the accuracy of the content, the suitability of the Course for any particular purpose, or the outcomes that you may achieve as a result of completing the Course.',
      'Statements regarding career outcomes, salary uplift, or employment prospects that appear anywhere on our website or in our marketing materials represent past learner outcomes and are not guarantees of future results. Individual outcomes depend on factors including prior experience, effort invested, market conditions, geographic location, and interview performance — none of which we control.',
      'We do not guarantee that the techniques taught in the Course will be effective in any specific engagement, that any certification will be passed, or that any job offer will be received. The Course is educational; professional application of the techniques is your responsibility.',
      'Lab environments are provided on a best-effort basis. We may experience downtime, configuration drift, or security incidents affecting lab infrastructure. We will use commercially reasonable efforts to restore service but make no warranty of uninterrupted availability.',
    ],
  },
  {
    id: 'liability',
    heading: 'Limitation of liability',
    body: [
      'To the maximum extent permitted by applicable law, in no event shall Najim Sales Cyber Academy, its instructors, mentors, employees, contractors, or affiliates be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses, resulting from:',
      {
        list: [
          'your access to, use of, or inability to access or use the Course, the platform, or any lab environment;',
          'any conduct or content of any third party on the platform, including other learners;',
          'any unauthorized access to or alteration of your data;',
          'your use of techniques taught in the Course against any system for which you do not have explicit authorization;',
          'any interruption or cessation of transmission to or from the platform;',
          'any bugs, viruses, or other malicious code transmitted to or from the platform;',
          'any loss arising from your reliance on any content presented as part of the Course.',
        ],
      },
      'In no event shall our total aggregate liability for any claim arising out of or related to these Terms or the Services exceed the amount you paid to us for the Course in the twelve (12) months preceding the event giving rise to the claim. This limitation applies even if we have been advised of the possibility of such damages.',
      'Some jurisdictions do not allow the exclusion or limitation of certain categories of damages. If any such exclusion or limitation is unenforceable in your jurisdiction, it will apply to the maximum extent permitted by law.',
    ],
  },
  {
    id: 'indemnity',
    heading: 'Indemnification',
    body: [
      'You agree to indemnify, defend, and hold harmless Najim Sales Cyber Academy, its instructors, mentors, employees, contractors, and affiliates from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorneys\' fees) arising out of or in any way connected with:',
      {
        list: [
          'your access to or use of the Course in violation of these Terms;',
          'your violation of any applicable law, including the Information Technology Act, 2000 or any equivalent computer-misuse statute;',
          'your misuse of techniques taught in the Course against systems you do not own or are not authorized to test;',
          'your infringement of any third-party intellectual property or privacy right;',
          'any content you submit, post, or transmit on or through the platform or community channels.',
        ],
      },
      'We reserve the right, at our own expense, to assume the exclusive defense and control of any matter otherwise subject to indemnification by you, in which case you will cooperate with us in asserting any available defenses. You may not settle any matter without our prior written consent.',
    ],
  },
  {
    id: 'termination',
    heading: 'Termination & suspension',
    body: [
      'We may suspend or terminate your access to the Course, the platform, and the community at any time, with or without cause, and with or without notice, including without limitation if we believe you have violated these Terms, abused the platform, or engaged in conduct that harms other learners or the Academy.',
      {
        sub: 'Effect of termination',
        paragraphs: [
          'Upon termination for cause (i.e., a material breach of these Terms by you), you forfeit any remaining access to the Course, lab environments, community channels, and any future capstone reviews, and no refund will be issued. Upon termination without cause, we will provide a pro-rata refund of the course fee for the unused portion of the cohort, calculated based on the number of live sessions remaining.',
        ],
      },
      {
        sub: 'Survival',
        paragraphs: [
          'The following Sections survive any termination: intellectual property (Section 6), disclaimers (Section 10), limitation of liability (Section 11), indemnification (Section 12), and governing law & disputes (Section 14). All accrued rights and obligations as of the date of termination also survive.',
        ],
      },
    ],
  },
  {
    id: 'law',
    heading: 'Governing law & dispute resolution',
    body: [
      'These Terms and any dispute arising out of or in connection with them shall be governed by and construed in accordance with the laws of the Republic of India, without regard to its conflict-of-laws principles. The courts of Bengaluru, Karnataka, India shall have exclusive jurisdiction over any dispute, claim, or proceeding arising out of or relating to these Terms or the Services.',
      {
        sub: 'Mandatory pre-litigation notice',
        paragraphs: [
          'Before initiating any litigation, the parties agree to provide written notice of the dispute to the other party and to attempt good-faith resolution for a period of 30 days from receipt of the notice. Notice to the Academy must be sent by email to hello@najimsales.com with the subject line "Dispute Notice".',
        ],
      },
      {
        sub: 'Arbitration',
        paragraphs: [
          'If the dispute is not resolved through the pre-litigation notice period, either party may submit the dispute to binding arbitration administered in accordance with the Arbitration and Conciliation Act, 1996 of India. The arbitration shall be conducted by a sole arbitrator appointed by mutual agreement of the parties, or failing such agreement within 15 days, by the Bengaluru Centre of the Indian Council of Arbitration. The seat and venue of arbitration shall be Bengaluru, India. The language of the arbitration shall be English. The arbitral award shall be final and binding on both parties.',
        ],
      },
      {
        sub: 'Class-action waiver',
        paragraphs: [
          'You and the Academy agree that each may bring claims against the other only in an individual capacity and not as a plaintiff or class member in any purported class, consolidated, or representative action. The parties expressly waive any right to bring a class action.',
        ],
      },
    ],
  },
  {
    id: 'changes',
    heading: 'Changes to these terms',
    body: [
      'We may update these Terms from time to time. When we do, we will revise the "Last revised" date at the top of this page and, for material changes, notify all currently enrolled learners by email at least 14 days before the new Terms take effect.',
      'A "material change" includes any change to: course fees, refund windows, intellectual property ownership, data practices, limitation of liability, or governing law. Minor clarifications, formatting changes, and additions of new course features do not require 14 days notice.',
      'Continued use of the platform or attendance in any live session after the effective date of updated Terms constitutes your acceptance of the updated Terms. If you do not agree to the updated Terms, your sole remedy is to discontinue use of the Services and request a refund in accordance with the Refund Policy, if you are within the refund window.',
    ],
  },
  {
    id: 'misc',
    heading: 'Miscellaneous',
    body: [
      {
        sub: 'Entire agreement',
        paragraphs: [
          'These Terms, together with the Refund Policy and the Privacy Policy, constitute the entire agreement between you and the Academy with respect to the Course and supersede all prior or contemporaneous understandings, whether written or oral.',
        ],
      },
      {
        sub: 'Severability',
        paragraphs: [
          'If any provision of these Terms is held to be invalid, illegal, or unenforceable by a court or arbitral tribunal of competent jurisdiction, that provision shall be modified to the minimum extent necessary to make it enforceable, or if it cannot be modified, it shall be severed from these Terms. The remaining provisions shall continue in full force and effect.',
        ],
      },
      {
        sub: 'No waiver',
        paragraphs: [
          'Our failure to enforce any right or provision of these Terms in any instance shall not be deemed a waiver of that right or provision in any other instance. No waiver shall be effective unless in writing and signed by an authorized representative of the Academy.',
        ],
      },
      {
        sub: 'Assignment',
        paragraphs: [
          'You may not assign, delegate, or otherwise transfer these Terms or any of your rights or obligations hereunder without our prior written consent. We may assign these Terms, in whole or in part, without restriction, including in connection with a merger, acquisition, reorganization, or sale of all or substantially all of our assets. Any attempted assignment in violation of this Section is void.',
        ],
      },
      {
        sub: 'Notices',
        paragraphs: [
          'Notices to the Academy must be sent by email to hello@najimsales.com. Notices to you will be sent to the email address you provided at enrollment. You are responsible for keeping your email address current. We are not responsible for any lost notices sent to an outdated email address.',
        ],
      },
      {
        sub: 'Electronic communications',
        paragraphs: [
          'You consent to receive communications from us electronically, including by email and through the platform. You agree that all agreements, notices, disclosures, and other communications that we provide to you electronically satisfy any legal requirement that such communications be in writing.',
        ],
      },
      {
        sub: 'Headings & construction',
        paragraphs: [
          'Section headings in these Terms are for convenience only and do not affect interpretation. The words "include", "includes", and "including" in these Terms are not limiting and mean "include without limitation", "includes without limitation", and "including without limitation" respectively.',
        ],
      },
    ],
  },
];

const CONTACT = {
  label: 'Questions about these Terms?',
  email: 'hello@najimsales.com',
  phone: '+91 80-XXXX-XXXX',
  addressLines: [
    'Najim Sales Cyber Academy',
    'HSR Layout, Bengaluru 560102',
    'Karnataka, India',
  ],
};

export default function TermsPage() {
  return (
    <LegalDoc
      title="Terms of Service"
      subtitle="The terms under which you enroll in and use the Penetration Testing from Zero to Pro program — including fees, access, conduct, intellectual property, liability, and dispute resolution."
      description="Terms of Service for Najim.Sales Cyber Academy — covering enrollment, payment, access, conduct, intellectual property, and limitations of liability for the Penetration Testing from Zero to Pro program."
      effectiveDate="August 18, 2026"
      lastRevised="August 18, 2026"
      canonicalPath="/legal/terms"
      sections={SECTIONS}
      contact={CONTACT}
      showRefundCallout
    />
  );
}
