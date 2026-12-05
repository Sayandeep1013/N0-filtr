import type { Work } from "./_types";

/** 04 · DiscVault. `40-content-model.md` §2. */
export const discvault: Work = {
  slug: "discvault",
  title: "DiscVault",
  order: 4,
  thesis: "An attachment cap is a block size.",
  summary:
    "Large-file storage on Discord's free attachment limit. Files go up in chunks and come back through a SHA-256-checked manifest, from a CLI, website, Windows app or Android app.",
  services: ["Engineering", "App Development"],
  tools: ["TypeScript", "Node", "Discord API", "SHA-256"],
  industries: ["Dev Tools"],
  year: 2026,
  status: "live",
  links: {
    live: "https://discvault.onrender.com",
    repo: "https://github.com/Sayandeep1013/DiscVault",
  },
  accent: { light: "#747EF1", dark: "#1627DF" },
  invertsPage: false,
  /* A generated plate rather than a screenshot — D-038. The motif comes from
     the seed, so twelve works differ without twelve decisions. */
  card: {
    width: "wide",
    poster: "",
    art: "discvault-01",
  },
};
