import type { Metadata } from 'next';
import { BUSINESS, CONTACT } from '@/lib/content/site';
import {
  LegalPage,
  LegalAddress,
  LegalParagraph,
  LegalLink,
  type LegalSection,
} from '@/components/legal/LegalPage';

/**
 * `/contact` — the business's name, registered address and mailbox. D-066.
 *
 * The footer deliberately carries no street address (site.ts, CONTACT); this
 * page is where it lives, because a payment gateway's KYC needs one on the
 * site and it must match the Google payments profile word for word.
 */
export const metadata: Metadata = {
  title: 'Contact',
  description: `How to reach ${BUSINESS.legalName}: email, hours and business address.`,
};

const sections: LegalSection[] = [
  {
    heading: 'Business',
    body: [
      <LegalAddress
        key="addr"
        lines={[BUSINESS.legalName, BUSINESS.owner, ...BUSINESS.address]}
      />,
    ],
  },
  {
    heading: 'Email',
    body: [
      <LegalParagraph key="email">
        <LegalLink href={`mailto:${CONTACT.email}`}>{CONTACT.email}</LegalLink>
      </LegalParagraph>,
      `For app support, purchases and refunds, and for new projects. We reply within ${BUSINESS.replyDays} working days.`,
    ],
  },
  {
    heading: 'Hours',
    body: [`Monday to Friday, India time (${CONTACT.gmt}).`],
  },
  {
    heading: 'Also',
    body: [
      <LegalParagraph key="also">
        <LegalLink href="/apps">Apps</LegalLink> ·{' '}
        <LegalLink href="/terms">Terms</LegalLink> ·{' '}
        <LegalLink href="/refund-policy">Refund policy</LegalLink> ·{' '}
        <LegalLink href="/privacy">Privacy</LegalLink>
      </LegalParagraph>,
    ],
  },
];

export default function ContactPage() {
  return (
    <LegalPage
      title="Contact"
      intro={`${BUSINESS.legalName} makes apps, websites and products.`}
      sections={sections}
    />
  );
}
