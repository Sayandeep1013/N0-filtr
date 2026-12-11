/**
 * The studio's own apps — what `/apps` lists and what the business sells. D-066.
 *
 * TomeVoice is the first. Premium is ₹499 in India, one-time, for life
 * (Sayandeep, 2026-12-11, D-069), and its contents are the thirteen features of
 * the app's own Premium screen (`PremiumFeature` in TomeVoice's
 * app/lib/premium.dart), in the same order and words. Set the same price in the
 * Play Console when the product is made, because the two must agree.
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
    tagline: 'any book, read aloud',
    description: [
      'TomeVoice is an Android app that reads books aloud. It opens the e-books and documents you already have — EPUB, PDF, DOCX, MOBI, FB2, TXT and more — as well as scanned pages and photos of pages, and reads them to you with natural-sounding voices that run on your phone.',
      'It highlights each word as it is read, remembers your place, and keeps your notes and reading journal on your phone. There is no account, no ads and no server of ours in between.',
    ],
    platform: 'Android',
    storeLabel: 'Get it on Google Play',
    storeUrl: 'https://play.google.com/store/apps/details?id=app.tomevoice',
    privacyUrl: 'https://sites.google.com/view/tomevoice',
    caseStudy: '/works/tomevoice',
    free: [
      'Opening and reading books in every supported format',
      'Listening with every voice, at any speed, with the screen off',
      'Bookmarks, highlights, notes and the reading journal',
    ],
    premium: {
      name: 'TomeVoice Premium',
      price: '₹499',
      summary:
        'An optional one-time upgrade bought inside the app through Google Play. No subscription and nothing renews: pay once and keep it for life, on every phone signed in to the same Google account.',
      unlocks: [
        'Designer themes: eight more colour themes, from Library to Maple',
        'Scenes: a place drawn behind every screen, liquid glass among them',
        'Colours of your own: pick the page, the accent and the text yourself',
        'Liquid glass buttons: glass controls in any theme',
        "An icon in your theme: the app's icon takes the theme's colours",
        'More page tones: Vellum and Lamplight, beside the five',
        'A font of your own: any .ttf or .otf on your phone, on the page',
        'A voice for each character: who speaks is read in a voice you give them',
        'Whole books as audio: saved in one go; one chapter at a time stays free',
        'Scans read to the last page: the first 30 pages of each stay free',
        'Automatic backups: daily or weekly, to a folder you pick',
        'Sync: places and quotes on your own server, or with KOReader',
        'Every stat: all you have read, and each book on its own',
      ],
    },
  },
];
