import type { Work } from "./_types";

/**
 * 01 · TomeVoice. D-067.
 *
 * The studio's own product and the one it sells — `lib/content/apps.ts` and
 * `/apps` carry the commercial side (what is free, what Premium is, who takes
 * the payment). This is the case study: what it is and how it was built.
 *
 * It leads the grid because it is the work the business stands on, not because
 * it is the newest. Unlike the twelve before it, its pictures are real
 * screenshots: the app's own README shots, composed onto 16:10 plates by hand
 * (a phone screen is portrait and every image slot on this site is landscape),
 * then greyed by `--media-grade` like every other product image (D-035).
 */
export const tomevoice: Work = {
  slug: "tomevoice",
  title: "TomeVoice",
  order: 1,
  thesis: "A phone can read any book aloud by itself.",
  summary:
    "An Android app that reads any book aloud, offline: EPUB, PDF, scanned pages, web novels. Natural voices that run on the phone, no account, free on Google Play.",
  services: ["Product Design", "Engineering", "App Development"],
  tools: ["Flutter", "Dart", "Kotlin", "sherpa-onnx", "Tesseract"],
  industries: ["Mobile", "AI"],
  year: 2026,
  status: "live",
  /* Google Play only, by the owner's call: the page sells the app, so it
     points at the store and not at the source or the GitHub downloads. */
  links: {
    package: "https://play.google.com/store/apps/details?id=app.tomevoice",
  },
  /* The app's own accent — the orange of its Play button and its Forest theme —
     sampled from the screenshots and darkened for the page. */
  accent: { light: "#E8784F", dark: "#9C4526" },
  invertsPage: false,
  card: { width: "full", poster: "/media/works/tomevoice.webp" },
};
