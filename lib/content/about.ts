/**
 * `/about`. `30-page-specs.md` §`/about`, `40-content-model.md`.
 *
 * Everything here is written to be **checkable** — the claims on this page are
 * the ones a visitor can go and verify in a repository, which is the only kind
 * worth making on a studio site nobody has heard of yet.
 *
 * Three of the headings were the spec's verbatim until D-060 and are now ours.
 * The spec is a transcription of tonik; the brief has always said our own
 * brand, our own work, and a heading that says "we are cool humans" is a claim
 * about a company that is not this one.
 *
 * ── What is deliberately not here ────────────────────────────────────────
 *
 * Faces, and the number of them. `00-brief-and-decisions.md` decision 2 replaced
 * tonik's forty-five team photographs with forty-five project artefacts, because
 * we are two to five people per project and a wall of the same three faces is a
 * worse lie than no wall at all.
 */

export const ABOUT = {
  /** The page's meta description. D-068. */
  meta: 'Nofilterr is a small design and engineering studio in Kolkata, India. The people who draw each screen also build and ship it, including our own Android app, TomeVoice.',
  hero: {
    /* Was §`/about`'s verbatim "We are cool humans and we make a fuss". D-060.

       The replacement is the smallest checkable fact about the studio that
       also explains everything else on the page — and it is the one claim a
       visitor tests the moment they use the contact form. */
    heading: 'A studio small enough to answer its own email.',
    /* The email clause moved up into the heading, so the lead stops at the
       handover. It said both, and saying both weakened each. */
    lead: 'Nofilterr designs, builds and ships software. The person who draws a screen is the person who ships it.',
    body: [
      'Most studios hand a design to a developer and call the gap between them a process. We took the gap out. Everything else here follows from that: the work we take on, how we price it, and why our case studies end in a running app, a live site or code you can read, never a client logo.',
      'Thirteen products so far, all of them our own. Most are live, a few are archived, and several are still wrong in ways their case studies admit before you have to ask.',
      /* D-067. The one the business is built on, named where a visitor asks
         "who are these people" — with a link to check it. */
      'The one we sell is TomeVoice, an Android app that reads any book aloud with voices that run on the phone. We designed it, we built it, and we still ship every update ourselves. It is on Google Play, and its case study opens the work on this site.',
    ],
  },

  vision: {
    label: 'Why one team',
    /* The manifesto, run through <RevealText> — which is why it is one string
       rather than paragraphs: the scrub reads across the whole block. */
    manifesto:
      'Most software goes wrong between deciding something and shipping it. The design is rarely the problem, and neither is the code. The handover is. So we do not have one. The same small team carries an idea from the first argument about it to the version running in production, and everything on this site is the evidence for whether that works.',
  },

  meetup: {
    label: 'How we work',
    heading: 'Five habits we keep, and why',
    items: [
      {
        title: 'We build the risky part first',
        body: 'The thing nobody is sure about goes in week one, not week six. If a project is going to fail on a technical unknown, we would both rather find out while it is still cheap.',
      },
      {
        title: 'You get a link, not a document',
        body: 'Reviews happen on something running, on your own device. A video of an interaction is a review of the video.',
      },
      {
        title: 'We tell you when you are wrong',
        body: 'And we expect the same. A studio that agrees with everything is a studio you are paying to type.',
      },
      {
        title: 'Everything is measured',
        body: 'Bundle size, frame budget, contrast, reduced motion. Nobody can check "it feels fast", so we check the numbers instead.',
      },
      {
        title: 'We finish',
        body: 'Including the empty states, the error copy, the favicon and the thing nobody will notice unless it is missing. Most of the difference between good and unfinished lives there.',
      },
    ],
  },

  people: {
    /* Was §4's verbatim "no filter is people", which is tonik's line about
       tonik's forty-five staff photographs.

       **Ours had stopped being true.** Decision 2 replaced those photographs
       with forty-five project artefacts, precisely because we are two to five
       people per project and a wall of the same three faces is a worse lie
       than no wall at all — so the heading sat above a wall with no people in
       it. Same cadence, accurate subject. D-060. */
    heading: 'nofilterr is the work',
    lead: 'Forty-five artefacts from thirteen products: screens, documents, diagrams and dead ends. This is the work as it looks from the inside.',
  },

  open: {
    /* Was §5's verbatim "Always open to new nodes in our network". A network
       with nodes in it is an org chart; the section is about collaborators.
       D-060. */
    heading: 'There is always room for one more.',
    body: 'Collaborators, contractors, and people with a problem that does not fit anywhere else. If you have read this far you probably know whether we would get on.',
  },
} as const;

/**
 * The forty-five artefacts, as seeds for `<Artwork>`.
 *
 * Generated rather than photographed (D-038), and forty-five of them because
 * that is what §14's `stagger: { grid: [4, 9] }` is built around — thirty-six
 * cells plus the ninth row, which is the shape their animation was tuned on.
 */
export const ARTEFACT_SEEDS: string[] = Array.from(
  { length: 45 },
  (_, i) => `artefact-${String(i + 1).padStart(2, '0')}`,
);

/** The flythrough's twelve. §13 is explicit about the count. */
export const FLYTHROUGH_SEEDS: string[] = Array.from(
  { length: 12 },
  (_, i) => `flythrough-${String(i + 1).padStart(2, '0')}`,
);
