import type { Metadata } from 'next';
import { BUSINESS, CONTACT } from '@/lib/content/site';
import {
  LegalPage,
  LegalList,
  LegalParagraph,
  LegalLink,
  type LegalSection,
} from '@/components/legal/LegalPage';

/**
 * `/refund-policy` — refunds and cancellations for in-app purchases. D-066.
 *
 * Every paid thing we sell is a one-time purchase made through Google Play, so
 * the first 48 hours are Google's own refund window and after that it is ours.
 * If a subscription is ever added, the cancellation section must change.
 */
export const metadata: Metadata = {
  title: 'Refund policy',
  description: `Refunds and cancellations for purchases from ${BUSINESS.legalName}.`,
};

const EFFECTIVE = '2 December 2026';

const sections: LegalSection[] = [
  {
    heading: 'What this covers',
    body: [
      'Purchases made inside our apps, such as TomeVoice Premium. They are one-time purchases of digital features, paid through Google Play and delivered instantly; nothing is shipped.',
    ],
  },
  {
    heading: 'Refunds',
    body: [
      <LegalList
        key="refunds"
        items={[
          <>
            Within 48 hours of buying: ask Google Play for a refund
            yourself, from Order history in your Google account or through{' '}
            <LegalLink href="https://support.google.com/googleplay/answer/2479637">
              Google Play&apos;s refund page
            </LegalLink>
            .
          </>,
          <>
            After 48 hours: write to{' '}
            <LegalLink href={`mailto:${CONTACT.email}`}>{CONTACT.email}</LegalLink> with your
            Google Play order number (it starts with GPA.). If the upgrade does not work as
            described and we cannot fix it, we refund the full amount.
          </>,
          `We reply within ${BUSINESS.replyDays} working days. An approved refund goes back to the original payment method through Google Play, usually within 5 to 7 working days.`,
          'When a purchase is refunded, the upgrade is removed from that Google account.',
        ]}
      />,
    ],
  },
  {
    heading: 'Cancellation',
    body: [
      'Our upgrades are one-time purchases, not subscriptions, so there is nothing to cancel and nothing renews. You are never charged again for the same upgrade.',
    ],
  },
  {
    heading: 'Questions',
    body: [
      <LegalParagraph key="q">
        <LegalLink href="/contact">Contact us</LegalLink>, or read the{' '}
        <LegalLink href="/terms">terms</LegalLink>.
      </LegalParagraph>,
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund policy"
      intro="Refunds and cancellations for purchases in our apps."
      sections={sections}
      updated={`Effective ${EFFECTIVE}`}
    />
  );
}
