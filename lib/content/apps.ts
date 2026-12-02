/**
 * The studio's own apps — what `/apps` lists and what the business sells. D-066.
 *
 * TomeVoice is the first. Premium's price and contents are **not decided yet**
 * (2026-12-02): `premium.price` stays `null` until Sayandeep sets it, and the
 * page then says "announced at launch" instead of inventing a number. When it is
 * set, set it in the Play Console in the same breath, because the two must agree.
 */
export interface StudioApp {
  slug: string;
  name: string;
  tagline: string;
  description: string[];
  platform: string;
  storeLabel: string;
  storeUrl: string;
  privacyUrl: string;
  /** Its case study on this site, `/works/<slug>`. */
  caseStudy: string;
  /** Public source, if it is open source. */
  sourceUrl?: string;
  free: string[];
  premium: {
    name: string;
    /** e.g. '₹199'. null = not decided; the page says so. */
    price: string | null;
    summary: string;
    unlocks: string[];
  };
}

export const APPS: StudioApp[] = [
  {
    slug: 'tomevoice',
    name: 'TomeVoice',
    tagline: 'Read books aloud',
    description: [
      'TomeVoice is an Android app that reads books aloud. It opens the e-books and documents you already have — EPUB, PDF, DOCX, MOBI, FB2, TXT and more — as well as scanned pages and photos of pages, and reads them to you with natural-sounding voices that run on your phone.',
      'It highlights each word as it is read, remembers your place, and keeps your notes and reading journal on your phone. There is no account, no ads and no server of ours in between.',
    ],
    platform: 'Android',
    storeLabel: 'Get it on Google Play',
    storeUrl: 'https://play.google.com/store/apps/details?id=app.tomevoice',
    privacyUrl: 'https://sites.google.com/view/tomevoice',
    caseStudy: '/works/tomevoice',
    sourceUrl: 'https://github.com/Sayandeep1013/TomeVoice',
    free: [
      'Opening and reading books in every supported format',
      'Listening with every voice, at any speed, with the screen off',
      'Bookmarks, highlights, notes and the reading journal',
    ],
    premium: {
      name: 'TomeVoice Premium',
      price: null,
      summary:
        'An optional one-time upgrade bought inside the app through Google Play. No subscription and nothing renews: pay once and keep it on every phone signed in to the same Google account.',
      unlocks: [],
    },
  },
];
