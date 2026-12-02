import type { Metadata } from 'next';
import { BUSINESS } from '@/lib/content/site';
import { APPS } from '@/lib/content/apps';
import {
  LegalPage,
  LegalList,
  LegalParagraph,
  LegalLink,
  type LegalSection,
} from '@/components/legal/LegalPage';

/**
 * `/apps` — what the studio sells. D-066.
 *
 * A payment gateway's first question is "what do customers pay for, and how
 * much?", so this page answers it in plain words: each app, what is free, what
 * Premium is, its price (or that the price is not set yet), and that payment
 * happens inside Google Play.
 */
export const metadata: Metadata = {
  title: 'Apps',
  description: `Apps made and sold by ${BUSINESS.legalName}.`,
};

function priceLine(price: string | null) {
  return price
    ? `Price in India: ${price}, one-time, including applicable taxes. Prices in other countries are shown in local currency by Google Play before you pay.`
    : 'Price: announced at launch. Google Play always shows the price in your currency before you pay.';
}

const sections: LegalSection[] = APPS.flatMap((app) => [
  {
    heading: `${app.name}: ${app.tagline}`,
    body: [
      ...app.description,
      <LegalParagraph key="links">
        {app.platform} ·{' '}
        <LegalLink href={app.storeUrl}>{app.storeLabel}</LegalLink> ·{' '}
        <LegalLink href={app.privacyUrl}>{app.name} privacy policy</LegalLink>
      </LegalParagraph>,
    ],
  },
  {
    heading: `What is free in ${app.name}`,
    body: [
      'The app is free to download and free to use. Free, with no time limit:',
      <LegalList key="free" items={app.free} />,
    ],
  },
  {
    heading: app.premium.name,
    body: [
      app.premium.summary,
      ...(app.premium.unlocks.length
        ? ['Premium unlocks:', <LegalList key="unlocks" items={app.premium.unlocks} />]
        : []),
      priceLine(app.premium.price),
      'Payment is taken by Google Play, inside the app. Premium is digital and is delivered instantly after payment; nothing is shipped. See the refund policy for refunds.',
    ],
  },
]);

export default function AppsPage() {
  return (
    <LegalPage
      title="Apps"
      intro={`Besides client work, ${BUSINESS.legalName} makes and sells its own apps.`}
      sections={sections}
    />
  );
}
