import type { Metadata } from 'next';
import { BUSINESS, CONTACT } from '@/lib/content/site';
import {
  LegalPage,
  LegalParagraph,
  LegalLink,
  type LegalSection,
} from '@/components/legal/LegalPage';

/**
 * `/terms` — terms of use for the studio's apps and this site. D-066.
 *
 * Kept short and true: what we sell, who takes the payment, what we promise and
 * what we do not. If Premium starts doing something these words do not cover
 * (a subscription, an account, a server), this page has to change with it.
 */
export const metadata: Metadata = {
  title: 'Terms',
  description: `Terms of use for apps and services from ${BUSINESS.legalName}.`,
};

const EFFECTIVE = '2 December 2026';

const sections: LegalSection[] = [
  {
    heading: 'Who we are',
    body: [
      `These terms are between you and ${BUSINESS.legalName}, run by ${BUSINESS.owner}, ${BUSINESS.address.join(', ')} ("we", "us"). They cover this website and our apps, including TomeVoice on Google Play. By using them you agree to these terms.`,
    ],
  },
  {
    heading: 'Using our apps',
    body: [
      'Our apps are free to download and use. TomeVoice reads files you choose; you are responsible for having the right to read the books and documents you open in it. We do not supply books, apart from free public-domain titles from public catalogues.',
    ],
  },
  {
    heading: 'Paid upgrades',
    body: [
      'Some apps offer an optional one-time upgrade, such as TomeVoice Premium. It is a purchase of digital features, paid inside the app through Google Play, which processes the payment under its own terms. The price is shown before you pay. The upgrade is linked to the Google account that bought it and can be restored on any phone signed in to that account. There is no subscription and nothing renews.',
    ],
  },
  {
    heading: 'Refunds',
    body: [
      <LegalParagraph key="refund">
        See our <LegalLink href="/refund-policy">refund and cancellation policy</LegalLink>.
      </LegalParagraph>,
    ],
  },
  {
    heading: 'Privacy',
    body: [
      <LegalParagraph key="privacy">
        This site&apos;s <LegalLink href="/privacy">privacy policy</LegalLink> covers the
        website. Each app has its own, linked from its store page and from{' '}
        <LegalLink href="/apps">Apps</LegalLink>.
      </LegalParagraph>,
    ],
  },
  {
    heading: 'No warranty',
    body: [
      'We work to keep our apps reliable, but they are provided as they are, without warranties of any kind. To the extent the law allows, we are not liable for loss of data or for indirect losses from using them. Keep backups of files that matter to you.',
    ],
  },
  {
    heading: 'Changes',
    body: ['If these terms change, the new version is posted here with its date.'],
  },
  {
    heading: 'Law',
    body: [
      `These terms are governed by the laws of India. Courts in ${BUSINESS.jurisdiction} have jurisdiction.`,
    ],
  },
  {
    heading: 'Contact',
    body: [
      <LegalParagraph key="contact">
        <LegalLink href={`mailto:${CONTACT.email}`}>{CONTACT.email}</LegalLink> ·{' '}
        <LegalLink href="/contact">all contact details</LegalLink>
      </LegalParagraph>,
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      intro={`Terms of use for ${BUSINESS.legalName}'s apps and this website.`}
      sections={sections}
      updated={`Effective ${EFFECTIVE}`}
    />
  );
}
