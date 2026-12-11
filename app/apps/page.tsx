import type { Metadata } from 'next';
import { BUSINESS } from '@/lib/content/site';
import { APPS } from '@/lib/content/apps';
import { WORKS } from '@/lib/content/works';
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
  description: `TomeVoice and the other apps made by ${BUSINESS.legalName}: what is free, what Premium is, and how payment works.`,
};

function priceLine(price: string | null) {
  return price
    ? `Price in India: ${price}, one-time, including applicable taxes. Prices in other countries are shown in local currency by Google Play before you pay.`
    : 'Price: announced at launch. Google Play always shows the price in your currency before you pay.';
}

/* Everything else the studio has built (D-067). None of it is sold: each is
   free, its source public, and its case study on this site. Listed so the page
   answers "what else does this business make?" as plainly as "what does it
   sell?" — and so a reader sees TomeVoice is one product among a body of work,
   not a storefront. */
const sold = new Set(APPS.map((app) => app.slug));
/* Santioni (`martini`) is a study of another company's website, not an app or
   a tool of ours, so it stays on /works and off the page a payment verifier
   reads as "what this business makes". */
const NOT_A_PRODUCT = new Set(['martini']);
const others = WORKS.filter((work) => !sold.has(work.slug) && !NOT_A_PRODUCT.has(work.slug));

const STATUS: Record<string, string> = {
  live: 'live',
  archived: 'archived',
  'in-progress': 'in progress',
};

const otherSection: LegalSection = {
  heading: 'Our other apps and tools',
  body: [
    `Besides ${APPS.map((app) => app.name).join(' and ')}, the studio has built these. They are not for sale: each is free and its source code is public.`,
    <LegalList
      key="others"
      items={others.map((work) => (
        <>
          <LegalLink href={`/works/${work.slug}`}>{work.title}</LegalLink> — {work.summary}{' '}
          ({work.tools.slice(0, 3).join(', ')}; {STATUS[work.status] ?? work.status})
        </>
      ))}
    />,
  ],
};

const sections: LegalSection[] = [...APPS.flatMap((app) => [
  {
    heading: `${app.name}: ${app.tagline}`,
    body: [
      ...app.description,
      <LegalParagraph key="links">
        {app.platform} ·{' '}
        <LegalLink href={app.storeUrl}>{app.storeLabel}</LegalLink> ·{' '}
        <LegalLink href={app.privacyUrl}>{app.name} privacy policy</LegalLink>
      </LegalParagraph>,
      <LegalParagraph key="more">
        <LegalLink href={app.caseStudy}>How {app.name} was built</LegalLink>
        {app.sourceUrl ? (
          <>
            {' '}· <LegalLink href={app.sourceUrl}>Source code</LegalLink>
          </>
        ) : null}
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
]), otherSection];

export default function AppsPage() {
  return (
    <LegalPage
      title="Apps"
      intro={`${BUSINESS.legalName} is the business name of ${BUSINESS.owner}, who designs, builds and publishes its apps. TomeVoice is the one we sell; the rest are free and open source.`}
      sections={sections}
    />
  );
}
