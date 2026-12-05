import type { Work } from "./_types";

/** 02 · Tessera. `40-content-model.md` §2. */
export const tessera: Work = {
  slug: "tessera",
  title: "Tessera",
  order: 2,
  thesis: "A drawing is a document an AI can edit.",
  summary:
    "A pixel-art editor where the canvas is a JSON document. An AI agent proposes changes as pixel diffs you can review, keep or reject.",
  services: ["Product Design", "Engineering"],
  tools: ["TypeScript", "React", "Canvas", "LLM APIs"],
  industries: ["AI", "Creative Coding"],
  year: 2026,
  status: "live",
  links: {
    live: "https://tessera-brown-pi.vercel.app",
    repo: "https://github.com/Sayandeep1013/Tessera",
  },
  accent: { light: "#2595E4", dark: "#125C91" },
  invertsPage: false,
  /* A generated mosaic rather than a screenshot — D-038, and the motif is
     not an accident: a tessera *is* a single tile in a mosaic. */
  card: {
    width: "wide",
    poster: "",
    art: "mosaic/tessera-01",
  },

};
