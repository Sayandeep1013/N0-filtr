# Decisions log

Append-only. Every technical decision a future agent could reasonably question.
Newest at the bottom. Never edit or delete an entry — supersede it with a new one.

**Format**

```
## D-NNN · <short title>
**Phase:** NN · **Date:** YYYY-MM-DD · **Status:** active | superseded by D-NNN

**Context:** what forced a choice
**Decision:** what was chosen
**Alternatives:** what else was considered, and why not
**Consequence:** what this makes easier or harder later
```

Decisions made *before* the build (scope, brand, content, stack) live in
`docs/spec/00-brief-and-decisions.md`. This file is for decisions made *during* implementation.

---

## D-001 · Verification harness before components

**Phase:** 0 · **Date:** 2026-08-25 · **Status:** active

**Context:** A 13-phase build across many sessions will drift. The dominant failure mode is an
agent asserting a phase is done when details were skipped.

**Decision:** Build the full verification harness in Phase 0, before any component exists. Every
subsequent phase extends it with assertions for what it built, and commits its report as evidence.

**Alternatives:** Checklist-based self-review (cheapest, depends entirely on agent honesty);
visual diff only (misses timing); assertions only (misses composition). All rejected as
individually insufficient.

**Consequence:** Phase 0 is ~1.5 sessions instead of ~0.5. Every phase after is provable rather
than asserted, and a fresh agent can trust the build without re-reading everything.

---

## D-002 · tonik's recovered source is gitignored

**Phase:** — · **Date:** 2026-08-25 · **Status:** active

**Context:** `docs/research/source/` held tonik's de-minified animation bundle, their IX2
interaction store, and their Spline scene binary. The repo was public at the time.

**Decision:** Gitignore the three tonik-owned files. Commit our decoders, our analysis, and their
public sitemap. Every value extracted from them is written into `docs/spec/`, which is our work.

**Alternatives:** Commit everything (republishes their assets); commit nothing from research
(loses our own analysis).

**Consequence:** A fresh clone cannot re-verify a disputed spec value from the local files.
`docs/research/source/README.md` documents how to regenerate all four. The repo has since been
made private, but the separation is still correct and stays.

---

## D-003 · Font cuts: General Sans variable, IBM Plex Mono 400/500 only

**Phase:** 0 · **Date:** 2026-08-25 · **Status:** active

**Context:** `10-design-system.md` §3 lists General Sans at 300/400/500/600 and IBM Plex Mono at
300/400/500/600/700. That column describes what the families offer; nothing in the spec asks for
all nine cuts to be loaded, and `next/font/local` preloads every declared file.

**Decision:** Ship General Sans as its **variable** cut (`weight: '200 700'`, one 38KB file
covering every weight the system names) and IBM Plex Mono as **400 and 500 statics** (~15KB each).

**Alternatives:** Four General Sans statics (4 requests, more bytes, no more coverage). All five
Plex cuts (75KB and five preloads, when the three mono tokens are uppercase labels and the scale
table names no weight for them, i.e. 400). A variable Plex — does not exist on Fontsource.

**Consequence:** Three font files instead of nine. Adding a mono weight later is one line in
`app/fonts/fonts.ts` plus a woff2 — cheap, and cheaper than carrying unused cuts through twelve
phases. The display face has its full range available, which phase 2 needs for the wordmark, and
the never-bold rule is enforced by `verify:tokens`, not by withholding the weights.

---

## D-004 · The one-rAF-loop rule is checked by classification, not by counting

**Phase:** 0 · **Date:** 2026-08-25 · **Status:** active

**Context:** CLAUDE.md §7 says never add a second `requestAnimationFrame` loop. The first version
of the check simply counted self-rescheduling rAF callbacks and expected 1. It failed with 2 —
and the second one was legitimate: GSAP's ScrollTrigger runs `_rafBugFix`, a no-op keep-alive
that exists because Firefox does not repaint consistently unless something is queued
(`node_modules/gsap/ScrollTrigger.js:61`). It drives nothing.

**Decision:** Classify rather than count. Every persistent rAF loop must match one of two
allowlisted library internals (`gsap-core.js` `_tick`, ScrollTrigger's `_rafBugFix`), and the
ticker must appear exactly once. Anything else fails and prints its own stack.

**Alternatives:** Expect 2 (a magic number that stops meaning anything the moment GSAP changes,
and would silently absorb a real third loop). Drop the check (loses the rule entirely).

**Consequence:** The check now catches what the rule is actually about — a stray rAF in a
component, a video sync loop, `Matter.Runner` in phase 11 — while tolerating GSAP's internals.
If a future GSAP release adds or renames an internal loop, the allowlist in
`tools/verify/motion.config.ts` `RUNTIME.sanctionedRaf` is where to say so, deliberately.

---

## D-005 · A dev-only `/probe` route is the token surface

**Phase:** 0 · **Date:** 2026-08-25 · **Status:** active

**Context:** `02-VERIFICATION.md` writes its token assertions against selectors on the real page
(`[data-t="h1"]`, `.padding-global`). In phase 0 there is no real page, and the acceptance
criterion for T0.1 is that `/` serves a *blank* page.

**Decision:** A `/probe` route, `notFound()` in production, carrying one element per scale,
colour and layout token. Assertions default to it and each may name its own `page`.

**Alternatives:** Put probes on `/` (contradicts the blank-page acceptance and would have to be
torn out in phase 3). Inject probes at runtime from the checker (tests the injection, not the
stylesheet, and cannot catch a cascade or media-query bug).

**Consequence:** Every token is verified from phase 0 rather than from whenever a component
happens to use it, and the type scale is visible in one place for the visual check. Later phases
should point *component* assertions at real pages; `/probe` stays as the canonical scale
reference. It costs 127B in the production build and renders nothing.

---

## D-006 · ESLint set up properly, `next lint` removed

**Phase:** 0 · **Date:** 2026-08-25 · **Status:** active

**Context:** The scaffold's `npm run lint` used `next lint`, which is deprecated in Next 15.5 and
drops into an interactive prompt — under a non-interactive agent shell it hangs or half-runs.

**Decision:** eslint 9 flat config extending `next/core-web-vitals` and `next/typescript`.
`docs/**` is ignored: it contains tonik's recovered minifier output, which produced ~100 warnings
about code that is not ours and is gitignored anyway.

**Alternatives:** Delete the lint script (loses `react-hooks/exhaustive-deps` across 13 phases of
GSAP effects, which is exactly where this build will leak). Leave it broken (worse than absent).

**Consequence:** `npm run lint` is real and clean. It is not part of `npm run verify` — verify is
about spec fidelity, lint is about code health, and conflating them would make a token failure
and an unused import look like the same kind of problem.

---

## D-007 · Animated elements carry a BEM hook class as well as their module class

**Phase:** 1 · **Date:** 2026-08-25 · **Status:** active

**Context:** The stack is CSS Modules, which hash every class name — `.loader__mark` compiles to
`Loader_mark__6dBzw`. But `verify:motion` identifies a tween's target by matching a substring
against the target's className, and `02-VERIFICATION.md` seeds those assertions with the spec's
names (`target: '.loader__mark'`). Behaviour checks, the visual harness's `prepare` steps and
anything a future agent types into devtools have the same problem.

**Decision:** Anything GSAP animates, anything the harness queries, and anything a JS handler
toggles carries **two** classes: the hashed module class for styling and an unhashed BEM class
for behaviour. `cx(s.mark, 'loader__mark')`. The BEM names are the spec's names, which are
tonik's names, so the DOM reads like the teardown.

Classes toggled from JS — `is-mini` — are the hook class **only**, with the module styling it
through `.nav:global(.is-mini)`. Otherwise the toggle has to know both names.

**Alternatives:** Plain global CSS for the chrome (abandons the stack decision for a quarter of
the site). Data attributes (`[data-motion="loader-mark"]`) — cleaner in principle, but the tween
serialiser reads className, so it would mean rewriting the harness to match assertions written
before this phase. Configuring Next's `localIdentName` to keep names readable (fragile, global,
and still not stable across a production build).

**Consequence:** Two class names on perhaps thirty elements. In exchange the motion assertions
work as written, the visual harness can drive real interactions by selector, and inspecting the
running site shows the same class names as `docs/research/`. The cost is discipline: a new
animated element needs its hook class or its assertion silently matches nothing.

---

## D-008 · `verify:motion` gains a behaviour layer

**Phase:** 1 · **Date:** 2026-08-25 · **Status:** active

**Context:** `02-VERIFICATION.md` says phase 1 owes the harness "loader, navbar mini threshold,
contact panel timeline, footer sibling-dim". Only the first and third are timeline shapes. The
phase-0 checker could assert what a registered timeline *is*; it had no way to assert what the
interface *does*.

Worse, `TimelineAssertion.reverseTimeScale` — the phase-0 mechanism for the "reverses run faster"
rule — cannot work. It calls `reverse()` on the registered timeline and reads the scale back,
which passes only if the timeline is already sitting at that scale. Every component on this site
applies the scale inside its handler, so on **correct** code it reads 1 and fails.

**Decision:** A `behaviour.ts` / `behaviour.config.ts` pair, folded into the `motion` section
rather than made a fifth check. Each check drives the real interface — scrolls, hovers, clicks,
presses Escape — and reads the DOM back. Values live in the config; the interactions are code,
because each one is genuinely bespoke.

**Alternatives:** A declarative DSL for interactions (more machinery than five checks justify).
Leaving these unverified and asserting them in prose (the failure mode the whole harness exists
to prevent). Making it a fifth report section (five sections is harder to read than four, and
these *are* motion).

**Consequence:** `verify:motion` went from ~40 to 132 assertions and takes about 40s instead of
20s. It immediately found five real problems, including one that reached users: the loader ran
its full sweep before the provider reported reduced motion. Later phases should add behaviour
checks, not just timeline shapes — a timeline can be perfectly shaped and never wired to
anything.

---

## D-009 · Two `ui/` primitives and the 2D mark are built in phase 1

**Phase:** 1 · **Date:** 2026-08-25 · **Status:** active

**Context:** Phase 1's four components need three things the phase brief assigns elsewhere.
`IconCircle` (§9) has three consumers inside this phase alone — the nav CTA, the footer social
bars, the form submit. `Button` (§9) is the nav CTA. And the loader has nothing to render
without the aperture glyph, which `50-brand-and-3d.md` §1 specifies and phase 2 approves.

**Decision:** Build all three here. §9, §21.3 and `50-brand-and-3d.md` §1 were added to phase 1's
Reading Map in `01-PHASES.md`, per protocol §2.

The mark's geometry is fully specified — a ring of stroke 1/12 the diameter, six ticks at 60°,
each 1/6 of the radius, rotated 8° off-radial — so this is transcription, not design. The
**concept** remains un-approved; `50-brand-and-3d.md` §5 makes user approval a precondition and
phase 2 is that gate. Everything brand-shaped is confined to `components/brand/`, two files.

**Alternatives:** Ad-hoc markup inside Navbar and Footer, rebuilt properly in phase 3 — which
guarantees two implementations that diverge, and would have hidden the §9 fill-overlay hover
that the re-measure found. A placeholder glyph for the loader (a square, a dot): dishonest in a
different way, and it would have to be found and replaced rather than simply approved.

**Consequence:** Phase 3 inherits `Button` and `IconCircle` working, with the §21.3 diagonal
swap and the §9 fill overlay already asserted. If phase 2's gate rejects the aperture, the
replacement is `ApertureMark.tsx` and `Wordmark.tsx` and nothing else — every consumer takes
`currentColor` and sizes from its container.

---

## D-010 · The Open Aperture is the mark; the gate was cleared with a rendered sheet

**Phase:** 2 · **Date:** 2026-08-26 · **Status:** active

**Context:** `50-brand-and-3d.md` §5 makes user approval a precondition for the 3D hero, and
`01-PHASES.md` marks T2.1 **"STOP. Present to user. Do not proceed without approval."** Phase 2
is a gate, so everything after T2.1 was blocked on a decision that is Sayandeep's to make —
brand is a non-technical decision under CLAUDE.md's ground rules.

Two things made the presentation unusual. The mark already existed, because phase 1 built it
under D-009 — the loader had nothing to render without a glyph. And the *concept* still needed
approving even though the *drawing* was already in three shipped components.

**Decision:** Present the mark as a published sign-off sheet rather than as a static render, and
generate every glyph on that sheet from the same four ratios `ApertureMark.tsx` uses rather than
redrawing them. The sheet is set in the project's own tokens and in the real General Sans and
IBM Plex Mono, inlined from `app/fonts/`.

Two consequences follow from generating rather than redrawing. The approved drawing and the
shipping drawing **cannot drift apart** — there is no second source. And the I-009 tick-weight
options could be rendered as live variants of one function at both 48px and 16px, so the choice
was made by eye instead of from a description.

Setting it in the real faces is not a nicety: a wordmark whose whole specification is
`General Sans 400 / -0.02em / 0.22em word gap` cannot be approved in a substitute face, and the
0.22em gap is invisible as a decision unless you can see the two words set.

**Sayandeep's answers, 2026-08-26:**

1. **The Open Aperture, approved** over the three alternates in §1.
2. **I-009 — half the ring's weight**, taking the recommendation. Resolved; written into the
   spec, which had omitted it. No code change: the provisional value was the chosen one.
3. **I-014 — the footer service icons stay placeholder until phase 10.** Phase 2 owns the brand
   and could have taken them; he chose not to spend the phase on them.

**Alternatives:** A static PNG render of the assembly, which §5 point 2 literally asks for — but
the 3D assembly does not exist yet, and rendering the 2D mark to a bitmap to approve a vector is
a worse artefact than the vector. Asking in prose with no visual, which is how a brand gets
approved by someone who cannot see it. Building the hero first and asking afterwards, which is
the failure mode the gate exists to prevent.

**Consequence:** T2.2–T2.9 are unblocked. The 3D assembly still owes its **own** sign-off — the
phase-2 acceptance criteria require a screen recording of the hero before phase 3 starts, and
that is a second gate, not the same one. The tick weight is now a specced value, so it falls
under CLAUDE.md non-negotiable §1 like any other: it may not be silently adjusted.

---

## D-011 · `NO FiLTER`, and Creative Development replaces No-Code

**Phase:** 2 · **Date:** 2026-08-26 · **Status:** active

**Context:** Two content changes from Sayandeep, both arriving after the T2.1 gate had already
cleared and neither of them a technical call. They are recorded together because they came in
one message and both are corrections to things the build had inherited rather than chosen.

### The wordmark casing

Spec §1 set the wordmark lowercase throughout, reasoning that it matched tonik's own lowercase
`tonik` and kept the mono labels doing the shouting. Sayandeep asked for `No FiLTER`
*"…something like that"* — a direction, not a final form.

**Decision:** Render four candidates and let him choose by eye rather than pick one from the
description. `NO FiLTER`, `No FiLTER`, `No Filter` and `NO FILTER`, each set in the real
General Sans 400 with the specced `0.22em` word gap, at display size and at the 1.0625rem the
navbar actually uses. **He chose `NO FiLTER`.**

Both words in caps make the lone lowercase `i` unmistakably deliberate rather than a slip — with
only `F` capitalised in `No FiLTER`, the odd letter reads as a typo. And it earns its keep: the
`i` drops a dot into a run of caps, a small void inside the letterform that rhymes with the
aperture's empty centre. The two halves of the identity now say the same thing.

**The casing is authored as literal text in `Wordmark.tsx`; `text-transform` is `none`.** Not
`uppercase` — a transform would eat the lowercase `i`, which is the entire device. That is worth
stating because `uppercase` is the reflex for a caps wordmark and it would silently destroy this
one.

**Two values were deliberately *not* changed, then measured in the same session.**
`letter-spacing: -0.02em` and the footer's `14vw` were both verified in phase 1 against the
lowercase form. Both are specced, so under CLAUDE.md non-negotiable §1 they get measured before
they get touched. Logged as **I-018**, measured immediately rather than deferred, and **both
hold** — the footer wordmark fills 82.5% of its column at 1512 and 71.6% at 390 and overflows at
neither. It grew from ~59% and ~51%, which halves the gap I-013 complains about at no cost.

**The measurement found a real overrun somewhere else: the navbar.** §4 fixes the logo box at
`4.25rem × 1.25rem` and `flex: none` reserves that width in the nav row, so the box is measured
and the face size is not — phase 1 had set `font-size: 1rem` because that is what made the
*lowercase* wordmark fill 4.25rem exactly. Caps measured **4.59rem in a 4.25rem box, an 8%
overrun into the links group.** `4.25 / 4.59 = 0.926` → `font-size: 0.925rem`, re-measured at
99.9% of the box at both 1512 and 390. One value moved and it is the fitted one, not the
measured one. This is the lesson worth carrying: **a casing change is a metrics change**, and
every box the wordmark sits in had been fitted to the old metrics.

### Service 04

The five services were transcribed from tonik, and slot 04 was **No-Code Development** — "Launch
10× faster. Conserve capital, validate early." tonik build in Webflow. This site is Next.js with
hand-written GSAP timelines, a custom GLSL material and a Matter.js floor. Offering a no-code
service line underneath that is a claim the codebase directly contradicts, and Sayandeep caught
it.

**Decision: `creative-development` / Creative Development**, chosen over Motion & Interaction,
AI Products, and dropping to four services. "The web, doing things the web isn't supposed to do."

It is the exact inverse of the slot it replaces, it is the industry's own term for WebGL, scroll
choreography and physics, and it is **evidenced rather than asserted** — its strongest portfolio
piece is the site the claim is written on. That matters here: `40-content-model.md` §3 recorded
slot 04 as having **zero** supporting works, and `30-page-specs.md` already specified a fallback
for its empty grid. One rename fixes a positioning lie and a content gap at once.

Motion & Interaction was the runner-up and reads as a discipline inside Product Design rather
than a service beside it. AI Products would have repeated slot 04's original problem — an
unevidenced service — with a more fashionable word.

**Consequence:** The slug change touches `lib/content/site.ts`, `ServiceIcon.tsx`, and four spec
files (`20` §17, `30` §/services, `40` §3, `01-PHASES` phase 7). Done in this commit, before
phase 7 builds five pages against the old name.

The service icon was re-keyed and **redrawn**: the old glyph was stacked blocks clicking
together, a no-code metaphor that means nothing under the new name. It is a wireframe cube now.
Still placeholder art like the other four — I-014 stands, and phase 10 still owns the set.

`docs/research/02-content-inventory.md` is left untouched. It records "No-Code Development —
nothing; no Webflow/no-code work exists", which is the evidence trail that led to this decision.
Research files are snapshots of what was found; rewriting them to match a later choice would
destroy the reasoning.

---

## D-012 · The hero's material, and four places §2 could not be transcribed literally

**Phase:** 2 · **Date:** 2026-08-26 · **Status:** active

**Context:** `50-brand-and-3d.md` §2 is the only spec section on this build with **no reference
to transcribe.** tonik's hero object is a Spline binary the brief deliberately does not copy, so
§2's scene graph and its GLSL are *authored design intent*, not measurements — which is a
different kind of document from §1's ratios or §20's IX2 curves, and has to be read differently.

Four things in it do not survive literal transcription. Each was rendered, looked at against
`docs/research/screens/tonik-hero-01.png`, and logged as its own issue. This decision records the
reasoning they share.

### 1. The lights had to actually light something

§2 offers a choice: *"`MeshPhysicalMaterial` extended via `onBeforeCompile`, or a full
`ShaderMaterial`"*. Its fragment sketch is the second shape — it builds `col` from the base
colour, a fresnel term and the grain, with no light loop at all. But the scene graph specifies a
key light at 2.4, a rim light at 1.8 and a hemisphere at 0.18, with exact positions.

Taken together literally, those three lights are inert objects in the graph.

**Decision: a full `ShaderMaterial`, with the specced lights as its uniforms.** The three lights
are real objects in the scene as §2 draws them, and the material reads its directions and
intensities *off those objects* rather than duplicating the numbers — change a light and the
material follows. `MeshPhysicalMaterial` was rejected on weight: it pulls three's entire physical
shader stack into a bundle that is already the subject of I-019.

Every term §2 *does* give is verbatim: `#2a2a2a`, `pow(…, 2.8)`, `vec3(0.55) * fresnel * 0.85`,
`mix(0.88, 1.06, grain)`, `uGrainScale 18.0`, `uGrainAmount 0.35`.

**The normalisation took two attempts and the first one was wrong.** Dividing the lambert term by
`ambient + key + rim` looks obviously right and is not: the two lights sit on **opposite sides**
of the object, so no surface can ever face both, and the achievable maximum was about 0.59. The
whole object rendered as a near-black silhouette. It now divides by `ambient + key`, so a
key-facing surface lands exactly on `uBaseColor`, a rim-facing one at ~0.77, and a clamp holds the
overlap. Only the fresnel goes above the base colour — which is precisely what §2 says the base
colour is for.

### 2. The output colour space (no issue — a local implementation choice)

§2's numbers are written as values you see: `#2a2a2a` is described as *"a shade off the `#212121`
ground"*, a statement about the screen. three's default colour management would convert the base
colour into linear working space on the way in and back out on the way out — which round-trips the
base correctly but silently triples the literal `vec3(0.55)` rim term, because that one is added
in the middle.

**Decision: `renderer.outputColorSpace = LinearSRGBColorSpace`, and the base colour passed as a
raw `Vector3` rather than a `THREE.Color`.** The shader then writes display values and every
specced number means what it says. Local to this renderer rather than a global
`ColorManagement.enabled = false`, and nothing else on the site uses three.

### 3. The grain had to reach the output — **I-021**

§2's sketch computes a `roughness` from the grain and never reads it again, so the grain reaches
the pixel through one ±9% albedo term and is invisible. The first render was a smooth dark torus,
against a reference that is visibly speckled. §2's prose says the surface *"has a fine granular
roughness that catches the rim light"*, so the sketch is missing the line that connects them. The
roughness now drives the fresnel falloff and its brightness.

### 4. The blades share the ring's tilt (no issue — reading the graph correctly)

§2 hangs `rotation.x = -0.55, rotation.z = 0.30` off the **Ring** line, because that is where the
ellipse presentation is described. Applied only to the torus it leaves six bars standing upright
through a tipped hoop — which is exactly what the first render showed. Ring and blades are one
mechanism and lie in one plane.

The tilt therefore sits on an inner node of **both**, below each parallax group. The ordering
matters: parallax stays on the outer groups so its axes remain the world X and Y the recovered
IX2 curves were measured in, rather than rotating the axes those curves act on.

### Also settled here

**I-022 — the camera.** §2's `position (0, 0, 6.5)` and §2's composition target contradict each
other; the composition is the half that can be checked against a capture, so `CAMERA_Z = 7.5` and
the distance is fitted to the viewport below the desktop aspect.

**I-023 — per-frame vs per-second.** §2's idle spin and parallax damp are stated as durations and
written as per-frame increments. Both are now applied per second of elapsed time, evaluating to
exactly the specced constants at 60fps.

**Alternatives:** Transcribe §2 literally and ship it. That produces an object twice the intended
size, with no visible grain, lit by nothing, whose blades stand in a different plane from its
ring — and it would have passed a token check and a screenshot diff, because there is nothing to
diff it against. This is the phase CLAUDE.md's model policy singles out as resting entirely on
judgement, and this is what that meant in practice.

**Consequence:** Thirteen behaviour assertions now hold the result in place — the triangle budget,
both parallax sweeps, the 1.5× ratio, the counter-rotation, both suspend paths, the reduced-motion
pose, the mobile blade count and the fitted camera. Four of the five deviations are still owed
Sayandeep's eye at the phase-2 gate, which already required a hero recording.

---

## D-013 · The JS budget is 320KB, because 190 was arithmetic and not a measurement

**Phase:** 2 · **Date:** 2026-08-26 · **Status:** active

**Context:** Installing Three took `/` from 170.1KB to 302.8KB against a specced ceiling of
190KB, and `npm run verify` went red on it. The ceiling could not be met by any means short of
removing the hero.

The 190 was wrong in two separate ways, and both are visible in §5's own itemisation —
*"GSAP ~55, Three ~150 raw/~48 gz, Lenis ~4, app ~40"*:

1. It **sums to 147, not 190**, and it **omits React and Next entirely.** They measure ~92KB
   gzipped here, so half the ceiling was gone before a line of our code was counted. The
   framework was never in the budget at all.
2. It estimates Three at **48KB**. Three 0.185 with a `WebGLRenderer`, a `TorusGeometry` and an
   `ExtrudeGeometry` measures **141.3KB transferred across two chunks.** `WebGLRenderer` pulls
   the entire shader library and tree-shaking barely touches it.

**Decision: `BUDGETS.homeJsGzipKb` is 320.** Sayandeep's call, put to him with the measurements
and three options. §5 now carries the corrected itemisation and the measured breakdown instead of
the original arithmetic, so the number stops looking like a target someone chose and starts
looking like what it is.

**What was done before asking**, because a budget argument is only honest once everything unused
is gone:

- **Three is dynamically imported.** `verify:budget`'s `three absent from the eagerly-loaded
  bundle` check passes and is no longer vacuous — the first time that assertion has meant
  anything since phase 0 wrote it.
- **Flip and Observer were removed** from `lib/motion/gsap.ts`. Registering a plugin is what pulls
  it into the bundle, and both were shipping on every page for nothing: Flip has exactly one
  consumer on the whole site (the showreel, §15, "the only use of Flip") and belongs to phase 3;
  Observer has no consumer in any component spec and was in the stack table only because tonik
  loads it. **−8.6KB.**

**What was deliberately not done.** Deferring Three's import to `requestIdleCallback` would move
the download outside `verify:budget`'s measurement window and turn the check green **without
saving the visitor a single byte.** That is gaming the instrument rather than meeting the budget,
and it would have quietly destroyed the check's meaning for every later phase. It was offered as
an explicit option — with the honest note that the budget would then have to be redefined as
*JS before interactive* — and not chosen.

**Alternatives:** Leave the check red until phase 12 — which hands every intervening phase a gate
that is already failing, and a gate nobody expects to be green stops being read. Drop the 3D hero
for the baked still on every visit, saving the full 141.3KB and ending phase 2's reason to exist.
Both were put to Sayandeep; both were declined.

**Consequence:** `npm run verify` is green. **The headroom is thin — 302.8 of 320, about 17KB —
and phases 3 to 5 add real code to this route.** Plyr and Matter must never appear in the figure:
both are specced lazy, so if either turns up that is a bug in the import and not a reason to raise
the ceiling again. The warning is in `budget.config.ts` beside the number, which is where whoever
next hits it will be looking.

Note that §3 "Why not Spline" survives intact. Its numbers were wrong, its conclusion was not —
Spline is ~380KB of runtime plus a ~200KB scene, so Three is still the smaller of the two even at
141KB.

---

## D-014 · The hero object is one housed mechanism, not a ring with parts near it

**Phase:** 2 · **Date:** 2026-08-26 · **Status:** active

**Context:** The first build followed `50-brand-and-3d.md` §2 literally: a `TorusGeometry(2.0,
0.075, …)` — a wire — with six thin bars floating at its inner edge, and §2's recovered parallax
curves driving the bars independently of the ring.

Sayandeep's verdict was exact: *"make it a singular object not a circle and some lines"*, and
*"it should subtly react to mouse movement … not loosing its teeth"*. Both were right, and the
second is the interesting one.

**The teeth came off because the spec's curves are correct for tonik and wrong for us.** Their
glyph floats free inside their ring, so driving the two at different rates on a shared axis costs
them nothing. Ours is housed. The same differential slid the blades out of the bore.

**Decision: rebuild it as a machined barrel with six blades inside its bore, and move the
differential to the axis where it is mechanically true.**

- **The barrel** is an extruded annulus with real depth, not a tube. `R_OUT` stays §2's 2.0; the
  cross-section does not. The band is **7% of the radius** — the 2D mark's own ring is 16.7%, and
  taken literally in 3D that is mostly side wall and reads as a bracelet. Measured against a live
  capture of theirs, 7% is the weight that reads as a slim bright ellipse rather than a dark mass.
- **The blades** are plates with a curved outer edge tucked under the bore and a straight inner
  edge, which is what makes six of them read as a polygonal opening rather than as spokes. 32°
  each, so more than half the bore stays open — "retracted" has to look retracted. The 8°
  off-radial lean is built into the outline, because a symmetric plate rotated about the bore axis
  just moves round the circle and leans nowhere.
- **The differential** is now: the housing tips as one object, and the blades **actuate about the
  bore's own axis**. That is what a real iris does, and it sweeps them within the housing.

**Why this is stronger than what it replaced, not just different.** A rotation about the bore axis
cannot change a radius. The blades are therefore *structurally* incapable of leaving the barrel —
it is not a tuning that happens to be small. `verify:motion` asserts exactly that: the furthest any
blade vertex sits from the axis is 1.930 against a 2.0 barrel, **constant to six decimal places**
across every pointer position. See I-025.

Triangles went **down**, 13,064 to 5,232. The first object was expensive because a 200-segment
torus is expensive, not because it was detailed.

**Alternatives:** Keep §2's curves and accept the blades detaching — the literal reading, and
visibly broken. Shrink the differential until the detachment is small enough to miss — which is
the same bug with a smaller number and no invariant to protect it. Float the blades free inside
the ring as tonik's glyph is, which would make the curves transfer directly but abandons the Open
Aperture: the blades belong to the mechanism, and a floating asterisk is their mark, not ours.

**Consequence:** Four §2 statements are now deliberately not transcribed — I-024 the ellipse,
I-025 the curves, I-026 the idle axis, I-027 the missing specular — each logged with its
measurement. Fifteen behaviour assertions hold the result. The old assertions asserted the wrong
thing correctly: "the blades outrun the ring by 1.5×" was true, and it was the bug.

---

## D-015 · Phase 3's hero was built in phase 2

**Phase:** 2 · **Date:** 2026-08-26 · **Status:** active

**Context:** Phase 2's acceptance requires the 3D hero to be judged against tonik's framing. With
the homepage empty, the footer's 14vw wordmark sat near the top of the document under a
full-height canvas and stood in for a headline — 971px of it, where a real tagline is ~700. Every
judgement about whether the object cleared the copy was being made against a stand-in that will
never exist.

Sayandeep asked for the hero copy directly, with the play control, so the composition could be
seen.

**Decision:** Build `30-page-specs.md` §1's hero copy in phase 2 — headline, inline play control,
foot rail — and leave the rest of phase 3 alone.

Explicitly **not** built, and still phase 3's: the scrubbed word reveal (T3.3), the showreel Flip
choreography (T3.6), the stack wall (T3.4, T3.5). `PlaySquare` renders the control and is inert
and `aria-hidden` — a button that looks live and does nothing is worse than no button, and a
screen reader announcing "play" on a control that cannot play is worse still.

**The tagline is ours, and its length is a design constraint.** "Design and build / with nothing
lost" — the same claim the footer tagline makes without repeating its words. The first draft,
"Design and engineering", wrapped to three lines and broke the two-line composition. Both lines
live in `HERO` in `lib/content/site.ts` so changing them needs no knowledge of the markup.

**Consequence:** Phase 3 inherits a working hero and the `data-hero` anchor, which closes I-020.
Its brief should be re-read before it is claimed — roughly a third of T3.1 and T3.2 is done.

---

## D-016 · Measure their live DOM, not their screenshots

**Phase:** 2 · **Date:** 2026-08-26 · **Status:** active

**Context:** Phase 2 spent most of a session correcting the hero's layout by eye against
`docs/research/screens/tonik-hero-01.png`, one number at a time. The foot rail was 29px too high.
The copy column was 57px too far left. The play control was 0.2rem out with the wrong gap. The
label colour was wrong. Each was found, fixed, and followed by another.

Sayandeep, reasonably: *"why getting so many issues in this just getting the very first page"*.

**Every one of those values was sitting in `getComputedStyle` the whole time.**

**Decision: extract their design system from the live DOM before building anything, and keep the
extraction in the repo.** `tools/extract/tonik.mjs`, `npm run extract:tonik`, written to
`docs/research/03-tonik-extract.md`.

**A capture shows where an element is. It never shows the rule that put it there.** That is the
whole difference: correcting from a picture converges slowly *and teaches nothing reusable*,
because the next component has the same rule behind it and you rediscover it from scratch.

The proof is the finding that ended it. `.container-large` is `max-width: 80rem`, centred — 1316px
at a 16.45 root, 1520px at 19, with a `unl-width` modifier for full-bleed. Ten of their eleven
instances are capped. That single value is why their copy starts at x=98 rather than the 41px
gutter, and it explains **every** alignment miss at once. Our own spec documented that class as
the gutter width. See I-030.

The same pass also gave the type scale as rendered, the colour set, the transition vocabulary and
the section rhythm — and turned up a border we do not have (`1px solid rgba(59,59,59,.3)`, their
most-used, the hairline on light surfaces) that phase 4 would otherwise have hit blind.

**On the engine.** Sayandeep asked for a non-Chromium browser. Firefox is the extractor's default,
and it is worth being precise about what that buys: computed styles are computed styles, and
Firefox exposes nothing Chromium hides. What it gives is an *independent renderer* — a figure both
engines agree on is a property of their CSS, and one they disagree on is a property of the engine
and must not be copied. `--chromium` runs the same pass for the diff.

**On what is and is not collected.** Measurements and structure: sizes, spacing, colour, timing,
section rhythm. Facts about a layout, and the same class of thing `docs/spec/` was already built
from. Their copy, their imagery, their Spline scene and their logo are **not** collected and are
not ours to ship — CLAUDE.md's line holds, *our own brand, our own work*. This is also the cheaper
path: a layout tuned to their string lengths has to be re-tuned to ours anyway, which is exactly
what happened when "Design and engineering" wrapped to three lines.

**Alternatives:** Keep correcting from captures — demonstrably slow and it produced a session of
one-number fixes. Copy their stylesheet wholesale — collects their content with their layout,
crosses the line above, and still needs re-tuning to our copy.

**Consequence:** Every later phase should **check the extract before measuring anything**, and
extend `tools/extract/tonik.mjs` rather than opening a screenshot. Protocol §2 and every phase's
Reading Map now say so.

---

## D-017 · The wordmark is 700 — the one exception to "never bolded"

**Phase:** 2 · **Date:** 2026-08-26 · **Status:** active

**Context:** CLAUDE.md non-negotiable §3 is unambiguous: *"The display face is never bolded. All
display weights are 400. Hierarchy comes from size and colour only."* The wordmark was 400, and
its CSS cited that rule.

Sayandeep, looking at the running site: *"our no filter text logo .. make it bold"*.

**Decision: the wordmark is `font-weight: 700`, and §3 is amended to name that exception rather
than left to be silently contradicted.**

The distinction that makes this coherent rather than drift: **§3 is a rule about type, and the
wordmark is not type.** It is a logo that happens to be drawn with the type face. Every heading,
label and paragraph on the site stays at 400, and `verify:tokens` still asserts that with an
every-match on `[data-t^=h], [data-t^=p]` — the wordmark carries no `data-t`, so the check is
unaffected and still meaningful.

At 14vw a 400 weight reads as a headline that happens to say the studio's name. At 700 it reads as
a mark. That is the difference the rule was never actually about.

**Why amend CLAUDE.md rather than just make the change.** A non-negotiable that the codebase
quietly violates is worse than either honouring it or changing it: the next agent reads §3, finds
a 700 wordmark, and "fixes" it. §3 now names the exception, points at this entry, and closes with
"anything else above 400 is drift" so the rule keeps its force everywhere it still applies.

**Consequence:** The wordmark is wider at 700, which touches I-018's arithmetic again — the footer
mark now ends around x=1100 at 1512 against ~1010 at 400. It still sits inside its column with
room. Noted there rather than re-opened.

---

## D-018 · `<RevealText>` does not re-split on resize

**Phase:** 3 · **Date:** 2026-08-26 · **Status:** active

**Context:** `20-components-and-motion.md` §4 ends with an implementation note: *"Re-split on
resize via `ScrollTrigger.addEventListener('refreshInit')`."*

**Decision: we split once, after `document.fonts.ready`, and never again.**

The note is correct advice for a **lines** split and unnecessary for a **words** split, which is
what §4 actually specifies (`types: 'words'`).

A line is a measurement — where a line breaks depends on the container's width, so a resize
invalidates every line box and the split has to be redone. A word is not. `split-type` gives each
`.word` `display: inline-block` and leaves it in the normal flow with the original whitespace
intact between them, so the block re-wraps on resize exactly as it did before it was split, and
the word *count* cannot change at any width.

Re-splitting on `refreshInit` would also be actively harmful here: it destroys and recreates the
very elements the live timeline is tweening, in the middle of a ScrollTrigger refresh. The tween
would be left pointing at detached nodes.

**Consequence:** If a future component needs a `lines` or `chars` split, this decision does not
cover it — it will need the re-split, and it should rebuild the timeline as well.

---

## D-019 · The stack wall is set as type, and it has a label we invented

**Phase:** 3 · **Date:** 2026-08-26 · **Status:** active · **Sayandeep to confirm the label**

**Context:** `40-content-model.md` §6 calls for "monochrome wordmarks" of the 22 tools, replacing
tonik's client-logo wall.

**Two decisions, both mine.**

**1. The marks are type, not logos.** A "wordmark" for React, Vercel or Supabase means that
vendor's own lettering, and shipping twenty-two companies' trademarks to make a wall look busy is
a different act from naming what we build with. tonik's marks are their *clients*, which are
theirs to display; ours are tools, and we are not their customer in any way that grants a logo
licence. Set in the display face at `--t-h5`, twenty-two names fill the 80rem measure at about the
density §6 wants — "close to tonik's 28, so the wall reads at the same density."

**2. There is a label above it, and the spec does not have one.** `30-page-specs.md` §1 gives the
wall no label; tonik's has none either. Twenty-two bare product names under a headline read as
debris rather than as a statement, and every other section on this site opens with a mono label.
It says `THE STACK`.

**Consequence:** The label is content, and content is Sayandeep's. Flagged in the handoff. Changing
it is one constant — `STACK_LABEL` in `lib/content/site.ts`.

---

## D-020 · The showreel ships with a labelled placeholder reel

**Phase:** 3 · **Date:** 2026-08-26 · **Status:** temporary — T10.2 closes it

**Context:** T3.6 builds §15's Flip choreography. `01-PHASES.md` T10.2 captures the actual reel, in
phase 10. Built in that order, phase 3 would ship a transition that has never once run.

**The options, and why the third one wins.**

*Leave `SHOWREEL.src` empty and keep the button inert.* Honest, and the component's evidence would
have been the word "implemented" — which protocol §6 explicitly does not accept. §15 is the only
use of Flip on the site and its correctness is a claim about where a DOM node ends up; that is not
checkable by reading.

*Point at a file that does not exist.* A live-looking button that opens a broken player.

*Bake a real one and say what it is.* `npm run showreel:placeholder` records eight seconds of our
own hero with the pointer moving across it, using Playwright's own video recorder — there is no
ffmpeg on this machine and Playwright writes webm natively. The panel renders
`PLACEHOLDER REEL — REAL FOOTAGE LANDS WITH THE CASE STUDIES` next to the title, on screen, not in
a comment.

**What this bought.** Driving the real thing found two defects a reading pass would not have: Plyr's
stylesheet was never imported, so its SVG control icons rendered at intrinsic size — enormous black
arrows across the hero — and the reparented layer is appended last, so with no stacking order it
covered the video and the player read as a flat grey rectangle.

**The switch stays honest in both directions.** `<PlaySquare>` renders a `<span>` with `aria-hidden`
and no handler whenever `SHOWREEL.src` and `.srcWebm` are both empty, and the behaviour check
reports that state as a pass rather than a failure. Emptying the constant is all it takes to go
back.

**Consequence:** `public/media/showreel-placeholder.webm` is 2.27MB in the repo. It is
`preload="none"`, so it costs nothing until someone opens the panel and does not enter
`verify:budget`'s page-weight figure. T10.2 replaces the file and touches no code.

---

## D-021 · One word in the headline is drawn as selected

**Phase:** 4 · **Date:** 2026-08-26 · **Status:** active · **Sayandeep's**

**Context:** Sayandeep, looking at the running hero: *"you know how we select texts right — the
tagline of design and build with nothing lost, I want the word 'build' to be selected, it creates
a depth effect."*

**Decision: `build` renders with the site's own `::selection` colours — `#efefef` ground, `#212121`
text.**

It does create depth, and the reason is worth writing down rather than filing as a flourish.

**It is not a new visual language.** `10-design-system.md` §6 already inverts `::selection`
site-wide, so a visitor who drags across the rest of the headline sees their own selection match
this word exactly. The effect works *because* the page already behaves this way; the same treatment
in any other two colours would read as a highlighter pen.

**A selection sits behind the glyphs and spans the full line box** — not the glyph bounds. At
`--t-h1`'s 6rem line-height that is a tall, flat plane with type sitting on it, which is what
reads as a different depth. This is why the CSS sets no padding: a browser's selection hugs the
line box exactly, and padding would break the illusion by making the box a shape of its own.

**Implementation.** `HERO.selectedWord` is a string, and `Hero.tsx` splits whichever line contains
it. Not an index and not hard-coded markup: rewriting the headline can then never leave the
highlight on the wrong word, which is the worst kind of content bug because it looks deliberate.
If the word matches nothing, the line renders plain.

A plain `<span>`, not `<mark>`. `<mark>` means "relevant to the user's current activity" and some
screen readers announce it; this is a visual treatment of one word in a headline and should be
read as ordinary text — which is exactly what a real selection is.

---

## D-022 · The work card's hover sheet is a drawer that fades, not a curtain that appears

**Phase:** 4 · **Date:** 2026-08-26 · **Status:** active · **Sayandeep's** · **deviates from §5**

**Context:** `20-components-and-motion.md` §5 specifies the hover sheet as a full-bleed `#EFEFEF`
panel over the card's media, revealed with:

```js
onMouseEnter: gsap.set('.work__sheet', { opacity: 1 });
```

`gsap.set()` — no duration at all. Built exactly as written, which it was, a 1316×822 card goes
from `#212121` to pure white in one frame, twelve times over as you move down the page.

Sayandeep, on the running build: *"the case study cards take up a lot of space in the page. Okay,
but hovering them turns them white — basically immediately you get so much exposure, from dark
grey to pure white. Use some light colours or white in a proper way so people don't get
flashbanged. Also add a transition effect there, not just hovering and instant."*

**Decision: two changes, fixing different halves of the complaint.**

**1. It is a drawer.** Anchored to the foot of the media and sized by its own content instead of
filling the frame — 62% of a `half` card and 33% of the `full` opener, against 100% before. The
cover art stays visible above it, so the card still reads as the work with its specifications drawn
across the bottom. It also scales properly: a five-row table in an 822px-tall white rectangle
looked lost, and the same table in a drawer does not.

**2. It arrives.** 500ms in, 400ms out, matching §21.2's overlay so the two layers move together.
The overlay is already darkening the media to `.55` over the same 500ms, so the sequence a visitor
sees is *media dims, drawer rises into the dimmed area*. The eye is led rather than hit.

**The ground stays `#EFEFEF`.** The complaint was about area and abruptness, not about the colour,
and the light panel is the site's own inverted surface — the one `20-components-and-motion.md` §8's
`SpecTable` already knows how to sit on. Changing it would have cost the contrast that makes the
specifications readable and gained nothing the other two changes had not already got.

**Why this is a deviation and not a correction.** §5's `gsap.set()` is a faithful transcription of
what tonik do; nothing here says they got it wrong on *their* cards, which are smaller and carry
photographs rather than flat accent fields. It is wrong on ours. CLAUDE.md's rule against silently
changing specced values is satisfied by this entry and by the assertion below.

**Consequence:** `behaviour.config.ts` now asserts `sheetIn: 0.5`, `sheetOut: 0.4` and
`sheetMaxCoverage: 0.8`, read off the live tweens. A requirement nobody checks is one that
regresses the next time somebody reads §5 and "fixes" it back.

---

## D-023 · The placeholder reel shows the works, not the hero

**Phase:** 4 · **Date:** 2026-08-26 · **Status:** temporary — T10.2 closes it · **supersedes part of D-020**

**Context:** D-020 baked a placeholder showreel so §15's Flip choreography could actually be
exercised. It recorded the **hero**: eight seconds of the aperture turning under a moving pointer.

Sayandeep: *"the play icon in the tagline — the play icon opens up the hero section itself. Does
that seem right? No. Need to find a proper solution for that."*

**Decision: the reel records the works grid instead — eleven seconds panning down the twelve cards.**

He is right, and the objection is about content, not machinery. A showreel that plays you the page
you are standing on is circular. Pressing play should show you *the work*, and now it does — the
closest thing to a reel this build has until T10.2 captures the deploys themselves.

Two details the script had to get right, both learned by watching the first take: the recording
starts at the grid rather than at the top of the page, and the pointer is parked at `(4, 4)` before
it runs. A cursor left resting on a card dims the other eleven to `.3` for the entire recording,
which is a hover state rather than a reel.

**What did not change:** the panel still says `PLACEHOLDER REEL — REAL FOOTAGE LANDS WITH THE CASE
STUDIES` on screen, the file is still 2.3MB behind `preload="none"`, and emptying `SHOWREEL.src`
still returns `<PlaySquare>` to an inert `aria-hidden` span. T10.2 replaces the file and touches no
code.


---

## D-024 · The work card's hover panel is dark and tinted with the work's accent

**Phase:** 4 · **Date:** 2026-08-26 · **Status:** active · **Sayandeep's** · **deviates from §5**

**Context:** D-022 made the hover sheet a drawer and gave it a transition, but kept §5's `#EFEFEF`
ground on the reading that the complaint was about area and abruptness rather than colour. It was
about the colour too. Sayandeep, on that build: *"the total white, change that to a milder dim
colour."*

**Decision: the panel is `color-mix(in srgb, var(--work-accent) 14%, var(--black))` — the page's own
ground with 14% of that work's accent mixed in — with white text and a full-strength accent hairline
along its top edge.**

Chosen from three options put to him with previews; he took the dark accent-tinted one over a
neutral `#2e2e2e` and over a muted light grey.

**Three things fall out of it, and all three are improvements:**

- There is **no bright surface anywhere on the page**, at any moment. That was the actual request,
  and a dark panel satisfies it by construction rather than by tuning.
- Each panel is visibly **that card's** panel — Tessera a dark blue-grey, CanVas a dark red-brown,
  Solidus a dark green. Twelve identical white rectangles never were.
- The `SpecTable` drops back to its **ordinary palette** — grey keys, white values, `white-30`
  rules — so the `invert` variant is not needed here at all.

**14% is the whole of the tuning.** Below about 10% the accents stop being distinguishable from one
another and the panels all read as the same near-black; above about 20% the darker accents start
fighting the white text for contrast.

**Consequence:** the assertion is a **property, not a hex**: relative luminance ≤ 0.10, and still
lighter than the page ground. All twelve panels are different colours by design, so pinning one
value would pass vacuously for eleven of them and go stale the moment an accent is re-sampled.
Measured at 0.0211 against the page's 0.0152.

One harness bug came out of this and is worth remembering: `color-mix()` computes to
`color(srgb 0.194 0.143 0.121)`, with components in **0..1**, while an ordinary declaration computes
to `rgb(33, 33, 33)` in **0..255**. A luminance helper that assumes one scale reports near-zero for
the other — which would have sailed through "must be dark" for entirely the wrong reason.

---

## D-025 · The card's caption is never covered and never moves

**Phase:** 4 · **Date:** 2026-08-26 · **Status:** active · **Sayandeep's** · **deviates from §5**

**Context:** Sayandeep, on the build with the dark drawer: *"the info at the bottom of the actual
card, such as project name and the right side description — those are getting covered too. I don't
want that getting covered. Just cover the card image itself, not the info."*

**Two separate causes, and only one of them was a design choice.**

**1. A positioning bug.** The sheet is `position: absolute; bottom: 0`, and there was no relative
ancestor between it and `.card` — so `bottom` resolved against the whole card, caption included.
Fixed by introducing `.frame`, a `position: relative` wrapper that is exactly the media's box, with
the caption outside it. The panel now cannot reach the caption at any size.

**2. §5's caption rise, removed.** §5's `[src]` slides `.work__info` to `yPercent: -110` on hover.
Built faithfully, that makes the work's name and summary disappear at the moment you are reading
about them — and with the specifications now drawn over the media beside it, there is no reason to
take the name away. The caption stays put, at full opacity, while the panel is open.

**Consequence:** the card's hover timeline is now **empty and therefore gone.** §5 gives it two
children; the sibling-dim moved to the grid in I-039 and the caption rise is removed here, so there
is nothing left to register. `work-card.hover` was deleted from `motion.config.ts` rather than left
as an empty entry, which would read as a timeline somebody forgot to finish. What replaced it — the
sheet's wipe, the overlay's asymmetric fade, the reel swap — are separate tweens on separate targets
by design, and all of them are asserted in `behaviour.works.ts` by reading each live tween's own
`duration()`.

---

## D-026 · The full-width card is a 21:9 band

**Phase:** 4 · **Date:** 2026-08-26 · **Status:** active · **Sayandeep's**

**Context:** `40-content-model.md` §2 makes Tessera the one `full` card, and §5 gives every card a
16:10 media box. Across all twelve columns that is **1316 × 822** at 1512 — most of a viewport for
one card, before its caption. Sayandeep: *"the big card Tessera, that's so big, doesn't look good."*

**Decision: `full` cards use 21:9. Everything else keeps 16:10.**

The fix is the aspect ratio rather than the span. A full-width card should be the **widest** thing
on the page, not the tallest; at 21:9 it is 1316 × 564, a cinematic band that opens the section and
then gets out of the way.

The `wide` cards keep 16:10, which at eight columns is 870 × 544 — now the *deeper* of the two
shapes, so the section's rhythm still alternates between a long band and a tall block rather than
flattening into one proportion.


---

## D-027 · The works grid's sibling-dim is off

**Phase:** 5 · **Date:** 2026-08-26 · **Status:** active · **Sayandeep's** · **overrides §5**

**Context:** `20-components-and-motion.md` §5 calls dimming the other eleven cards to `.3` on hover
*"the single most striking interaction on the site"*, and §21.1 makes it one of three components
sharing a `useSiblingDim(0.3)` primitive. Phase 4 built it, hoisted it to the grid, and asserted it
at exactly 0.3 against all eleven others.

Sayandeep, on the running build: *"when I hover over one card the rest also gets dimmed — fix that
too."*

**Decision: the dim is off.**

He is right, and the cause is a change we made earlier the same day. **The dim was legible when the
hovered card turned white.** One card lit, eleven receded, and the contrast pointed at the one you
were on. D-024 made the hovered card's panel dark, so hovering anything now makes the entire grid
darker and nothing brighter — the page reads as *dimming* rather than as *focusing*. The
interaction did not stop working; the thing it was contrasting against went away.

**Consequence:** `useSiblingDim` is untouched and still used by the footer, so nothing is stranded,
and the call site in `WorksGrid` is left in place as a comment. The assertion was **inverted rather
than deleted**, behind `expectDim: false` in `behaviour.config.ts` — a removed behaviour whose
check went with it is indistinguishable from one that broke, and this is one line away from coming
back. Softening it to `0.55` instead of removing it is the obvious middle path if it is ever
revisited.

---

## D-028 · The loader draws the aperture before it sweeps

**Phase:** 5 · **Date:** 2026-08-26 · **Status:** active · **Sayandeep's** · `[new]`

**Context:** Sayandeep: *"animate the logo and loader for the initial page."* tonik's loader shows a
static logo behind a panel sweep; there is nothing to transcribe.

**Decision: on the first paint only, the mark draws itself — the ring by dash-offset, then the six
ticks staggered — and hands over to `loader.enter`.**

The animation was already in the glyph. `50-brand-and-3d.md` §1 draws the aperture with its blades
**retracted**: a ring with six short radial ticks at its inner edge. So a ring arriving first and
the ticks then pulling back to it is *an iris opening* — the one motion this mark was always going
to have, rather than a fade or a spin that could have been any logo.

**It is a separate timeline from `loader.enter`, and that is the load-bearing part.** `enter` is a
transcription of IX2 `a-23` and `verify:motion` asserts its exact shape — five children, 0.6s, both
tweens at `startTime 0`. Adding the draw to it would mean either breaking that assertion or
loosening it, and **a loosened assertion is how a transcription quietly stops being one.**

**First visit only.** On a route change the mark has already introduced itself, and 0.7s of it
again is a toll rather than a flourish. Under reduced motion it does not run at all — the loader
stays the 200ms fade §1 specifies.

**Consequence, and it was the expensive half.** The loader now covers the page for ~1.3s instead of
0.6s, and **four harness checks that had been implicitly relying on the shorter number failed at
once**: hovers intercepted by the panel, visual shots of a covered page, a ScrollTrigger baseline
of 0 read before any trigger existed, and a phantom rAF loop. Every one of them was already fragile
and none had ever failed. See I-043.

---

## D-029 · Opening an accordion row scrolls to it; closing returns you

**Phase:** 5 · **Date:** 2026-08-26 · **Status:** active · **Sayandeep's** · not in §6

**Context:** Sayandeep: *"when I click on Product Design and all, it opens up where I click — but as
the content is that big, what it should do is it should get clipped up to the top and open the
content, and you click it again it clips back down from where you left."*

Neither §6 nor tonik covers this. Their rows are shorter; ours carries a lead, two paragraphs, a
pill CTA and a three-block inverted panel, which comes to most of a viewport.

**Decision: opening a row scrolls its head to 6rem below the top; closing returns to the scroll
position the visitor had before they opened anything.**

Two details that are not obvious:

**The target is predicted, not measured after the fact.** Scrolling only once the layout has
settled means waiting out the 0.7s open, which reads as lag rather than as a response. The row's
final top is knowable at click time: it moves only if the row that is *closing* sits above it, and
by exactly that row's body height. One subtraction, and the scroll starts on the same frame as the
click.

**Switching rows keeps the original restore point.** Open A, then B, then close B, and you return
to where you entered the section — not to the middle of the row you just left.

Under reduced motion it is an instant jump rather than a 0.6s Lenis scroll: moving someone through
space over time is precisely what they asked not to have.

**Consequence:** 6rem is the offset because the navbar is `position: fixed`. If the navbar's height
ever changes, `OPEN_SCROLL_OFFSET_REM` is the one number to revisit.

---

## D-030 · The loader is an opening iris; the schematic is three shapes

**Phase:** 5 · **Date:** 2026-08-26 · **Status:** active · **Sayandeep's, via a brainstorm**

**Context:** Two `[new]` animations, both rejected on sight and both for the same underlying reason.

The loader had been built twice — a dash-offset stroke drawing the mark, then a rotating version of
the same. *"The loader for the loading page — I don't like that animation there."* The schematic was
a technical instrument: twenty-four rim ticks, four broken arcs, a crosshair and a sweeping
indicator. *"Way too convoluted — make it simple, line arts, shapes."*

Three options were put for each, with previews. He took the recommendation both times.

### The loader: the mark stops being drawn and starts working

`50-brand-and-3d.md` §1 draws the aperture **with its blades retracted** — a ring, and six short
blades sitting at its inner edge. The mark is a shutter that has already opened. So the loader is
that mechanism arriving at the pose the mark is drawn in: the blades start closed over the bore and
retract to their stations, turning as they go.

**Nothing is drawn.** The ring is present from the first frame because it is present in the mark.
That is the whole difference from the two rejected versions — "the logo appears" is something done
*to* a logo, and dash-drawing a hairline on a 5rem mark is scratchy besides. This is something the
logo *does*, and a visitor who watches it once understands what the glyph is.

Two motions, both starting at zero, in unison rather than staggered: six blades opening one after
another is a fan, six opening together is a shutter.

**The retraction is an `attr` tween on `y2`, not a transform**, and that is the one piece of craft
in it. The blades already carry two rotations from the mark's own markup (`rotate(station)` then
`rotate(8°)` about their own anchor), and a scale composed on top of those would shear them off
their radial line. Moving the endpoint keeps every blade exactly on its own axis, which is what
§1's geometry *is*.

### The schematic: thirty elements to three

A circle, a square and a triangle, nested, on one hairline weight, turning at 90 / 60 / 40 seconds a
revolution in alternating directions. The periods never come back into phase, so the figure is never
twice the same.

**The circle is a 330° arc rather than a closed ring.** A closed circle rotating is
indistinguishable from a circle standing still, so the outermost shape would have been doing nothing
at all. The gap is what makes its rotation legible, and at 330° it still reads as a circle.

**Why the figure exists at all is worth restating**, because it is not decoration. Every other
motion on the homepage is *reactive* — the word reveal, the card reveals, the parallax, the marquee,
the culture wipes, the accordion. Nothing moves until you move, so the instant you stop scrolling
the page is a photograph. That is why it read as bland with all that choreography in it. This is the
one thing on the site that does not wait to be asked.

**Consequence:** `ApertureMark` gained a `<g data-mark-blades>` wrapper so the six can be turned as
one. It carries no transform at rest, so the mark is unchanged at 16px in the navbar and 14vw in the
footer. Both timelines are asserted — `loader.mark` at 0.9s / 5 children, `schematic.draw` at 0.94s
/ 3 — and both remain **separate from `loader.enter`**, which is an IX2 transcription whose exact
shape this harness asserts.

---

## D-031 · The 404 was brought forward from phase 12

**Phase:** 5 · **Date:** 2026-08-26 · **Status:** active

**Context:** The site was deployed to Vercel for the team to review, and **four of the five links in
the navbar do not resolve yet** — `/works` and `/services/[slug]` are phase 7, `/about` is phase 8,
`/blog` is phase 9. Anyone clicking one got the bare framework 404.

**Decision: build `01-PHASES.md` T12.1's `/404` now.**

A framework 404 reads as *the site is broken*. This one reads as *that page has not been built yet*,
and those are very different messages to send someone you have asked to review your work. It lists
the pending routes and links home.

The route list is read from `NAV_LINKS` rather than written out, so a section that ships stops being
described as pending without anyone having to remember — and the copy is written to be true for a
genuine mistyped URL as much as for an unbuilt section.

T12.1's blur reveal (`blur(24px) → 0` after `.5s`) is done in **CSS, not GSAP**. This route has no
other motion, and pulling the whole animation runtime onto a page whose only job is to apologise is
a strange way to spend a JS budget that has already been raised once. `prefers-reduced-motion` is
handled by the global reset, which flattens every animation to 0.01ms.

**Consequence:** T12.1 is done. Phase 12 should re-check it against the finished site rather than
rebuild it.


---

## D-032 · The 3D object gets line-art edges

**Phase:** 5 · **Date:** 2026-08-26 · **Status:** active

**Context:** Sayandeep, on the running hero: *"in the 3d object for the wheel give proper border
edges .. line art edges"*, and then *"lets get rid of texture too for now."*

**Decision: the aperture assembly carries `EdgesGeometry` contours at one device pixel.**

`THREE.EdgesGeometry` extracts only the edges where two faces meet above a threshold angle, which is
the difference between a wireframe (every triangle, a mesh) and a contour (the silhouette and the
creases, a drawing). At one device pixel the lines read as ink rather than as geometry, which is the
register the rest of the site is in.

The texture came off at the same time and stayed off. The object is now form and line.

**Consequence:** the mark's own geometry is drawn to the same rule — see D-033.

---

## D-033 · The wordmark carries a tilted aperture, and so does the tab

**Phase:** 5 · **Date:** 2026-08-26 · **Status:** active

**Context:** Sayandeep: *"add a logo ... tilted wheel kinda"*, then twice more that the favicon was
still not visible in the tab.

**Decision: one mark, tilted to match the 3D hero, with the tilt baked into the geometry.**

The tilt is `51.1` degrees about its own axis with a `0.7247` squash, **computed** rather than
applied as a CSS or SVG `transform`. A transform squashes the *stroke* along with the shape, and at
16px that broke the ring into a "C" — the reason the first two attempts at the favicon failed.

`icon.svg` additionally takes a heavier optical cut (`BOLD_RING 1.5`, `BOLD_TICK 1.7`,
`BOLD_TICK_LENGTH 1.2`). The shape is identical and only the stroke weights differ, which is
ordinary practice for a mark that has to survive a 16px raster and a 512px tile. Tuned by rendering
at 16 / 24 / 32 / 64: at 1.9x / 2.3x the bore closes and it reads as a cog; at 1.5x / 1.7x the bore
stays at about 57% of the radius.

**Consequence:** `scripts/brand-assets.mjs` is the single source for every rendering of the mark.

---

## D-034 · Every product screenshot sits on a plate

**Phase:** 6 · **Date:** 2026-08-26 · **Status:** active

**Context:** Sayandeep, on the first build of the case study: *"i really really dont like the project
images there it breaks the immersion that we had throughout the site before the project images came
... idk what to do to keep the symmetry and immersion alive."*

**The diagnosis is not the obvious one.** The problem was never that the screenshots are colourful.
It is that they were **whole application screenshots bleeding to the container edge** — toolbars,
side rails, tiny UI text — butted straight against a page built from hairlines and 400-weight type.

Looking at tonik's own screens settled it. Their work cards are not screenshots at all: they are
single art-directed key images — a 3D render on a flat ground, a rendered landscape — one subject,
one dominant colour, a great deal of empty space (`docs/research/screens/s03-projects.png`). The one
genuine UI screenshot on their Supabase case study sits **inset on a lighter plate with heavy
padding**, floating, never touching an edge (`s20-cs-content.png`).

**Decision: `components/ui/Plate.tsx`. Every work image floats inset on a `--grey-900` plate with a
hairline and real padding, and full-bleed is retired for screenshots.**

`bleed` widens the *plate* to the viewport while the picture inside stays inset — so the bleed kept
its meaning and lost the thing that made it loud. Padding scales with the slot: `lg` 3.5rem for the
hero and the boards, `md` 2rem for slider slides, `sm` 1.25rem for grid cards, all collapsing below
992 where 3.5rem of plate would leave 280px of picture on a phone.

Four treatments were rendered on the real page before choosing —
`docs/research/screens/ours/image-treatments.png`. The plate was chosen over a desaturating grade
because a grade misrepresents the product. That last reasoning was overtaken a few minutes later by
D-035, which adopts the grade anyway on Sayandeep's explicit instruction; the plate stands
regardless, because it fixes composition rather than colour.

`<NextWork>` was recomposed at the same time. Its title used to lie across a full-bleed screenshot,
which is the same collision plus one of its own: a title over a screenshot is a title whose
legibility depends on what happens to be in that corner of someone else's interface. Copy now sits
beside the picture.

**Consequence:** `<WorkCover>`, the generated accent plate standing in for the four works with no
deploy, is not plated. It is already our own material.

---

## D-035 · The board replaces the three visual blocks, and product images are grey

**Phase:** 6 · **Date:** 2026-08-26 · **Status:** active

**Context:** Sayandeep, after the plate landed: *"for the case studies .. instead of using one image
.. use multiple images on a board type one with animations and the coloured info do it grey and
white too."*

Two decisions, taken together.

### The board

`30-page-specs.md` §2 lists `visual-full`, `visual-2up` and `visual-bleed` as three block types.
They are one instruction at three widths, and all three are now **`board`** —
`components/case/CaseBoard.tsx`, two to five images composed onto a twelve-column plate.

**The author supplies pictures, not a layout.** Twelve case studies get written by hand in phase 10,
and a block that accepts a layout produces twelve different-looking pages, so the arrangement is
chosen by **count**: each of 2, 3, 4 and 5 has one composition, authored the way `WORKS_LAYOUT` is —
explicit `grid-column` and `grid-row` on a fixed row unit. Auto-placement was tried and cannot make
the shape: a board's character is tiles that overlap each other's rows, and auto-placement will not
overlap.

Two animations, and they are different things. A **reveal** that runs once as the board enters —
each tile rises 48px and fades, staggered 90ms — and a scrubbed **parallax** at §5's own
-6 / -10 / -14 spread, which is what stops four pictures reading as one slab sliding past. One
ScrollTrigger each, never one per tile: phase 5 paid for that lesson twice with `curTrigger is
undefined`.

### Grey and white

`--media-grade: grayscale(1) contrast(1.03)`, applied to every product screenshot on the site — grid
cards, case-study boards, the hero reel, `<NextWork>`.

This makes a rule out of what was nearly true already: **the page has exactly one colour, the work's
accent**, and that is now the only colour a product image can carry — through the accent wash on
`<NextWork>`, and nowhere else.

The cost is real and was put to Sayandeep before he chose: a visitor never sees what the products
actually look like without opening the live link. A grey-until-hover variant was offered as the
recommendation and **declined in favour of permanent grey.** Recorded here so a later agent does not
quietly "fix" it back.

One exception: `<WorkCover>` is drawn *in* the accent rather than photographed, so grading it would
grey out the one colour the system permits.

**Consequence:** `visual-full`, `visual-2up` and `visual-bleed` no longer exist in `Block`. Phase 10
authors boards.


---

## D-036 · One tilt, and the accent narrows to hairlines

**Phase:** 6 · **Date:** 2026-08-27 · **Status:** active

Two corrections from the same review, both about consistency.

### The tilt

Sayandeep: *"the 3d is right tilted the logos and loaders are left tilted .. align them .. either all right or all left."*

`apertureScene.ts` and `ApertureMark.tsx` both carried the axis as **0.892 rad / 51.1 degrees**, read
off the same measurement — and for five phases they tilted in opposite directions. Nothing was
mistyped: **Three's y axis points up and SVG's points down**, so the identical angle about the
identical axis mirrors between them.

The magnitude is the measurement and the sign is the coordinate system, so **the sign is what
changed**. The 3D object keeps the number the spec measured; the mark — which is ours — turns to
meet it. `TILT_AXIS_DEGREES` is now `-51.1` in the component and in `scripts/brand-assets.mjs`, and
the brand assets were regenerated.

### The accent

D-035 graded every product screenshot to grey, which left the work card's hover sheet as the last
coloured surface on the site. Sayandeep: *"those are coloured .. initially that was intentional ..
now when everything is greyscaled .. keep it white."*

**The accent now appears only where it is a single line or a small mark.** It survives on:

- the hairline under the case-study hero (the `.7s` crossfade target)
- the pull quote's left rule
- code strings and inline code (`--accent-ink`)
- the custom cursor's disc
- the work card's top hairline
- one rule per generated plate

It is gone from the hover sheet, which is now `--grey-900`, and from `<NextWork>`'s wash, which is
now a neutral scrim with an accent hairline down the picture's inside edge.

**The loader tint moved rather than being deleted.** `10-design-system.md` §2 says the loader "tints
to `darken(accent, 10%)`"; `50-brand-and-3d.md` §4 says the **glyph** is tinted. It was built as the
panel — the first reading — and a full-screen colour fill is exactly what this decision removes. It
now tints the glyph, which is what the brand doc always said, and T6.7 survives intact.

---

## D-037 · The case-study lightbox is deleted

**Phase:** 6 · **Date:** 2026-08-27 · **Status:** active · **supersedes T6.6**

**Context:** Sayandeep, on the drawer built for T6.6: *"whenever i click on a work case study .. it
opens up .. but the content there isnt clear .. first of all why taking me to a new page and opening
a side panel for that page itself .. if u are taking me to a new page for something i clicked that
page should be for it u do not need to show me that in a sideview."*

He is right, and the incoherence was in the design rather than the implementation. An intercepted
parallel route changes the URL to `/works/tessera` **and** renders a drawer over the previous page —
so the address bar says you have arrived somewhere and the screen says you have not.

**Decision: a work card navigates. `app/@modal/`, `WorkLightbox`, the `modal` slot and the
intercepting route are all removed.**

`20-components-and-motion.md` §16 describes tonik's Ajax lightbox and its own adaptation note offers
the parallel route as *our* substitution — it is not a measured behaviour of theirs that we owe
fidelity to. The case study is a page. It has a URL, it can be shared, the back button returns you
to the grid at the card you left from, and there is one way in.

**Consequence:** `<WorkCard>`'s link lost `data-no-loader`, so the loader's exit sweep is now the
transition into a case study — which is the moment T6.7's glyph tint was designed for.
`behaviour.case.ts` keeps a check that no visible dialog appears over a case study, because a
parallel route is nearly invisible in a diff and easy to reintroduce.

---

## D-038 · Case-study imagery is generated in code

**Phase:** 6 · **Date:** 2026-08-27 · **Status:** active

**Context:** Sayandeep: *"change the tessera's case study image .. use a artsy generated image which
suits the theme .. may not be related to tessera if needed be"*, then *"like the tessera thumbnail ..
do the similar thing for the rest too."*

Three options were put to him: generated in code, offline renders of the 3D aperture, or an image
model. **He chose code.**

`components/art/Artwork.tsx` draws a plate from four motifs — `mosaic`, `iris`, `strata`, `orbit` —
every one built from something already on the page: the aperture's tilted ellipse and six blades,
`<Schematic>`'s fields of straight hairlines, the twelve-column grid, the 1px rule. Nothing here
introduces a shape the site does not already use, which is the difference between generated art and
generated wallpaper.

The motif is chosen by the seed unless the content names one. Tessera names `mosaic`, because a
*tessera* is a single tile in a mosaic and leaving that to a coin toss would waste the one joke the
naming affords.

**Two things this got wrong first, both worth keeping written down.**

It read as **noise** — an even field of speckle with no subject. The fix was to couple two values
that were independent: density falls off from a seeded centre on a curve, and brightness is a
function of that same distance. Twelve plates still differ; they differ as compositions rather than
as different noise.

And it produced a **hydration mismatch** — 177 tiles on the server, 271 in the browser — from a
single `random` closure passed as a prop to `<Mosaic>` and then `<Rule>`. A generator created during
render is mutable state in a render function, and React does not guarantee a parent and its children
re-render together. Every motif now derives its own generator from its own seed and none is ever
passed across a component boundary. See I-052.

**Consequence:** all twelve works carry `card.art`. The screenshots that remain in Tessera's board
are the ones that are *evidence* — the sprite, the document, the ASCII — rather than decoration.


---

## D-039 · `/services` exists, and the industries live on it

**Phase:** 7 · **Date:** 2026-08-27 · **Status:** active

`30-page-specs.md` lists five `/services/[slug]` pages and no index. Our navbar has said SERVICES
since phase 1, so that route had to exist or the link had to move.

**Decision: build the index.** A redirect to `/services/product-design` was the alternative and is
worse — it makes one of the five look canonical, and the back button then lands you where you
already are.

The template is ours rather than the spec's, so it is assembled from shapes the spec already
established: the case-study footer's big link rows, and the generated numerals from §7 and §17.

The five **industries** are listed on it too. `/industries/[slug]` is five real routes that nothing
linked to — reachable from the works filter in spirit and from nowhere in the markup. A section here
is the honest home for them until phase 12 revisits the navigation. See I-054.

---

## D-040 · The work card carries its own name

**Phase:** 7 · **Date:** 2026-08-27 · **Status:** active

Sayandeep: *"show the name of the projects on top of the card like tonik does."*

It matters more for us than it does for them. Their cards are key images of recognisable clients;
ours are **generated plates** (D-038), so without a name on the picture there is no way to tell one
card from another until you read the caption underneath it.

The name takes the strong position — top left, where the eye lands — and the CASE STUDY chip moves
opposite it. Both sit in one wrapper carrying `data-work-badge`, so they wipe in on the tween the
badge already had rather than needing a second one.

---

## D-041 · The phone hero gets buttons, and loses the play square

**Phase:** 7 · **Date:** 2026-08-27 · **Status:** active

Sayandeep: *"in mobile the hero section is way too long with nothing in it .. add a button of some
sort or something to fill that empty space"*, then *"the play button is also misplaced in phone
view .. the buttons need to shift down."*

**The void is structural.** On desktop the hero's height is filled by the 3D assembly and the
headline sharing a row. Below 768 the object drops behind the copy, the two stop sharing anything,
and the column the object used to occupy becomes dead space above the rail.

So it gets the thing it should always have had: **SEE THE WORK** and **LET'S TALK**, below the
headline. The desktop hero's only affordance was `<PlaySquare>`, which is a showreel control rather
than a way into the site — a phone visitor had nothing to press until they had scrolled past the
fold.

A first attempt gave the row `margin-top: auto`, and `.rail` already had one, so the two shared the
free space and dropped the buttons into the middle of the 3D object. They are anchored to the
headline instead.

**`<PlaySquare>` is hidden below 768.** It is not misplaced so much as unreadable at that size: a
36px dark rectangle with a small glyph, shorter than the line it sits in, indenting line two while
line one starts at the gutter. It reads as a rendering fault. Hiding it costs nothing today because
the reel behind it is still the placeholder recorded off our own works grid (I-033); when T10.2
supplies real footage it should return as a labelled control in the actions row rather than as a
square in the headline.

Hidden above 767 deliberately — the desktop composition is approved and has no room for a button row.


---

## D-042 · Post bodies are typed blocks, not MDX

**Phase:** 9 · **Date:** 2026-08-27 · **Status:** active

`30-page-specs.md` §`/blog/[slug]` specifies MDX with Shiki at build time.

**It gets the Shiki half and not the MDX half.** `components/case/CodeBlock.tsx` already runs Shiki
at build time for the case studies, so the spec's stated benefit — *"same visual result, correct
tokenisation, zero runtime cost"* — is delivered by the component that already did it.

MDX buys two things: authoring in markdown, and components inside prose. Neither is worth a second
content mechanism here. The same people who write the code write the posts; the site already has a
typed block union that twelve case studies use; and the union is what makes a body **checkable** — a
missing `alt`, an unknown language or a heading level out of order become type errors rather than
things a reader finds.

The rendered result is what §`/blog/[slug]` describes: `h2` at `--t-h3`, `h3` at `--t-h5`,
paragraphs at `--t-p`, a blockquote with a 1px left rule, and syntax-highlighted `<pre>`.

**Consequence:** no `@next/mdx`, no MDX loader, no second highlighting path. If a post ever needs a
live component in the middle of it, that is the moment to revisit this.

---

## D-043 · Only written posts are routes

**Phase:** 9 · **Date:** 2026-08-27 · **Status:** active

`lib/content/posts.ts` carries metadata for **twelve** articles. **Three** have bodies.

`generateStaticParams` reads the bodies rather than the metadata, so the other nine are not routes
and `/blog` lists only what exists. The alternative was twelve stubs — a blog that looks finished
and is not, on a site whose entire argument is that the work behind it is real. Nine empty articles
would be the most expensive thing on it.

The three written are the ones the homepage's blog row already featured, so nothing that linked
somewhere now links nowhere.

**Consequence:** the remaining nine are a content task, not a code task. Adding one is a file in
`content/posts/` and a line in its index.

---

## D-044 · The card name is centred, faded, and rises on hover

**Phase:** 7 · **Date:** 2026-08-27 · **Status:** active · **supersedes the top-left version in D-040**

Sayandeep, on the first placement: *"not at top left corner .. at the centre .. initially faded and u
hover it pops up."*

Centred and faded is the better answer for the reason D-040 gave in the first place: our cards are
generated plates, so at rest the name should be a **watermark** that says which work this is without
competing with the artwork, and on hover it should become the label.

It travels to **20% from the top**, not a nudge, and that is not decoration. The hover sheet wipes up
from the foot of the card and its top edge crosses the middle — a name that stayed centred would be
*behind the drawer* at exactly the moment it was meant to be legible. Rising clear of it is both the
effect asked for and the only position where the effect is visible.

Animated on `top` rather than `transform`: a percentage translate resolves against the element's own
height, and the distance needed is a fraction of the card's.


---

## D-045 · The card name is a watermark that becomes the drawer's title

**Phase:** 7 · **Date:** 2026-08-27 · **Status:** active · **supersedes D-044**

Sayandeep, on the centred-and-rising version: *"the centre texts doesn't look great with the info
box .. make the name bold tho."*

It did not, and the reason is that a floating label and an information panel were competing for the
same card. D-044 solved the collision by moving the name out of the drawer's way, which stopped them
overlapping and left two things shouting.

**Decision: one idea, two elements that swap.** At rest the name is a **watermark** on the plate —
centred, `opacity .28`, which is the state he liked. On hover that fades out as the drawer's
**title** fades in: left-aligned at the top of the sheet, on a hairline above the spec table, sharing
its gutter. It reads as the name moving into the panel rather than as two labels arguing.

The watermark is `aria-hidden`, because the title is the element that actually labels the panel and
a screen reader should not read the work's name twice.

**On "bold".** The name is **IBM Plex Mono at 500**. `CLAUDE.md` non-negotiable 3 governs the
*display* face and this is not it — but the honest limit is worth writing down anyway:
`app/fonts/fonts.ts` loads Mono at 400 and 500 only, so 500 is the heaviest weight available without
adding a font file to the bundle. It reads as bold at this size because mono faces do.

---

## D-046 · The custom cursor covers the works pages, not just case studies

**Phase:** 7 · **Date:** 2026-08-27 · **Status:** active

Sayandeep: *"the mouse effect on tessera work page .. thats a good touch .. instead of the cursor the
blue view circle follows the mouse .. its good and can be replicable to rest of the works too."*

`20-components-and-motion.md` §18 is explicit that tonik mount theirs on **case studies only**, so
this is a deliberate departure from a measured behaviour rather than an oversight.

**How it is done matters more than where.** `<CustomCursor>` moved to the root layout and is
**inert without targets** — it only appears over an element carrying `data-cursor`. So it costs
nothing on `/about` or `/blog`, and five templates that render work cards get it without each
mounting their own copy.

`data-cursor="View"` now sits on the work card's frame as well as on case-study board tiles.

**The disc takes the colour of what it is over.** It was reading `--accent`, which a case study sets
on `<html>` and the works grid does not — so it was blue on a case study and a black disc on a dark
page everywhere else, which is not the thing he liked. Each card publishes `--work-accent-ink`
alongside `--work-accent`, and the cursor prefers the light member of whichever pair is in scope:
the disc is a mid-size mark on a dark ground, and the dark accents disappear into it. Same
distinction as I-046.

---

## D-047 · No screenshots and no code specimens in the case studies

**Phase:** 6 · **Date:** 2026-08-27 · **Status:** active

Sayandeep: *"remove any real image or code reference from any work .. just links are okay and
detailed descriptions .. we have to work on proper images that suits the site."*

Every visual in a case study is now a **generated plate** (D-038), and the JSON specimen that sat in
the middle of Tessera's body is gone. Its argument moved into the prose around it, where it reads
better anyway: the interesting thing was never the syntax, it was that a row is a line and a line can
be diffed.

`card.poster` is cleared on all twelve works, so nothing in the content references a capture. **The
files stay on disk.** They are reproducible output of `scripts/capture.mjs` and they are the
negatives — re-deriving a poster from a re-encoded poster loses a generation, and this decision is
one Sayandeep may reverse once there is photography he is happy with.

**The page shape did not change.** The board and the slider are the same blocks holding the same
number of items, so real images drop straight into the same slots later. What changed is what is in
them.

**Consequence:** `Media.src` is now optional — `art` is a complete alternative to it rather than a
decoration on it. The `code` block type still exists and is used by the blog, which is where a
specimen belongs.


---

## D-048 · The custom cursor tracks the pointer

**Phase:** 7 · **Date:** 2026-08-27 · **Status:** active · **departs from §21.5**

`20-components-and-motion.md` §21.5 is emphatic: *"The move is a ±50px range, not 1:1 tracking. The
cursor element is centred and drifts within a small window as the pointer crosses the viewport — it
reads as a considered object, not a mouse follower."* It was built exactly as written.

**It is wrong here because of a decision taken after it.** §21.5 describes an object that sits
*alongside* a visible arrow — tonik never hide theirs. D-046 hid ours (I-059), and a replacement
pointer that is not at the pointer is not stylish, it is broken: it removes the only feedback telling
you where you are about to click.

Sayandeep, precisely: *"suppose its a square and i drag my mouse cursor there the view appears at the
center and i move i mouse it moves from there none of which is right .. the mouse cursor enters the
card from right .. the view circle appears right exactly the mouse cursor would have been."*

**Decision: the disc is the pointer.** §18's own earlier line survives —
`pos += (mouse - pos) * 0.15` — applied to the pointer rather than to a mapped drift window. On
entering a target it **snaps** to the pointer rather than easing in from wherever it was, which is
the specific complaint: easing from the last position is what made it slide in from the middle of the
card.

The lerp stays because it is the weight. Measured: **0px** from the pointer on entry, **0px** once
settled, **78px** behind mid-sweep.

`behaviour.case.ts` was rewritten to assert the new contract rather than the old one, and the two
readings are taken on different clocks — the snap is one frame, a-10's scale is 500ms, and reading
both at once reported a disc that was merely still growing as a failure.

---

## D-049 · Every tile in the pit carries a real name

**Phase:** 11 · **Date:** 2026-08-27 · **Status:** active

Sayandeep: *"make the boxes n all smaller and fill each one of them with proper tech names."*

`70-physics-footer.md` §10 pairs the twenty-two hero wordmarks with *"~22 unlabelled tiles and discs
as filler"* — and filler is exactly what it looked like: half a pile of blank blocks reads as a pile
that ran out of ideas.

**The vocabulary widens rather than repeating.** `STACK` stays first and unchanged, so the hero's
claim does not drift; the second twenty-two are tools genuinely present in the twelve repositories,
taken from their READMEs while the case studies were being written — Supabase, Yjs, Zustand,
Playwright, Shiki, Embla, BlockNote, Excalidraw, PL/pgSQL, Durable Objects, llama.cpp, mpv, EAS
Build, SwiftShader and the rest. Nothing invented, nothing repeated, de-duplicated against `STACK`.

**Discs are gone.** A disc cannot hold a label legibly at this size, and the point of the change is
that every tile says something. The mix is squares and pills, and the pills exist for the long names
a square cannot hold.

**Smaller**, because D-050 moved the pit over the footer and 112px blocks on a 14vw wordmark is a
wall rather than a pile. Squares are 48 / 60 / 74; pills are 112–158 × 42.

The long-label swap runs in two passes now: any name over nine characters that landed on a square
trades with the shortest name on a pill, then the pills sort longest-label-to-widest-tile. There is
no runtime measurement, so `DURABLE OBJECTS` on a 48px square would simply be unreadable.

---

## D-050 · The pit is an overlay on the footer, not a section after it

**Phase:** 11 · **Date:** 2026-08-27 · **Status:** active

Sayandeep: *"get rid of the topbar that creates a sepratation and breaks the immersion .. let the
boxes jump over the texts at the previous footers like no filter or privacy policy or soicals."*

`70-physics-footer.md` §8 gives the pit its own 60vh section below the footer, separated by a
hairline. Built that way it read as two endings — a footer, a rule, and then a toy.

**Decision: the pit is absolutely positioned across the footer.** Blocks pile on the 14vw wordmark,
the privacy link and the socials. The head bar — `DRAG US AROUND` and `RESET` — is deleted: it
existed to announce a separate section, and now the affordance is the blocks moving under the cursor.
The page loses a whole viewport of height and the ending stops being two endings.

**The layering is what makes it work, and it is one CSS fact.** The stage is `pointer-events: none`
and each **tile** is `pointer-events: auto`, so a click on empty pit space falls through to the
footer link beneath it — while a click on a block still drags the block, because an event on a tile
bubbles to the stage regardless of the stage's own hit-testing. Footer links and buttons additionally
take `z-index: 3` inside a `.footer-stage` stacking context, so they stay reachable under a block
that is drawn on top of them.

Asserted rather than assumed: with a tile overlapping `PRIVACY POLICY`, `elementFromPoint` at the
link's centre returns the link, and clicking it navigates to `/privacy`.

**Consequence:** the sweep pusher moved from a `pointermove` on the stage to one on the **window**,
converted into stage coordinates — a stage with no pointer events never sees a move over empty space,
and the sweep is mostly empty space.


---

## D-051 · The card name travels to the corner

**Phase:** 7 · **Date:** 2026-08-27 · **Status:** active · **supersedes D-045**

Sayandeep: *"the text title at the centre of the case study that will be a lot bigger .. while
hovering the text gets clipped to the top right of the card [with animation .. show that its
travelling from the centre to the top right and then the info slider comes .. let the animation
breathe .. a bit slower is fine]."*

D-045 did this as two elements swapping — a watermark fading out as a drawer title faded in. That
stopped them competing and lost the thing worth watching, which is the journey.

**One element, at `--t-h2`, that moves.** At rest it is a large faded watermark in the middle of the
plate; on hover it travels to the top-right corner over `0.85s` and shrinks to `0.3`, and the drawer
starts wiping in `0.3s` into that journey rather than after it — so the two read as one movement.
The whole sequence reverses at `REVERSE_SCALE`.

**Two things had to be measured rather than written in CSS.** The destination is a corner of the
element's own **offset parent** — the `half` cards and the one `full` card are different shapes, and
measuring the frame instead landed the title 151px short because the frame carries the plate's
padding and the media inside it does not.

And `transformOrigin` is the **top-right corner in both states**. GSAP's `xPercent` is a percentage
of the element's *untransformed* width, so with a centre origin and `scale: 0.3` the title shifted by
its full 377px natural width and then shrank about its middle. Anchoring the scale to the same corner
the translate aligns to removes the discrepancy entirely: 20px from each edge, exactly as intended.

---

## D-052 · The services accordion is slower, and eases both ways

**Phase:** 5 · **Date:** 2026-08-27 · **Status:** active · **departs from §6**

Sayandeep: *"the opening and closing can be smoother and when it opens the top header getting clipped
and while closing coming back to where it is .. that also can be smoother."*

§6 gives `.7 / .5` opening and `.6` closing, on `power3`. Two things about that made it read as abrupt
rather than fast.

**`power3.in` on the close.** A cubic ease-in barely moves for the first third and then rushes — on a
panel that is most of a viewport tall, the row appears to hang and then snap.

**Everything was fast enough to be simultaneous.** At `.7` and `.5` the height collapse, the panel
slide and the page scroll all landed within about a fifth of a second of each other, so the eye read
one jolt rather than a sequence.

Now `0.9` open, `0.65` for the panel, `0.8` close, all on `power1.inOut`. The **scroll** uses
easeInOutCubic in *both* directions — the opening one had been on Lenis's default, a fast-out curve,
so the head clipped to the top edge while the row was still growing underneath it and the two
movements fought.

These are our judgement over tonik's measured values, which is exactly the kind of change that should
be written down. `behaviour.config.ts` asserts the new numbers, so a future tidy-up back to §6 fails
as the regression it would be.

---

## D-053 · Every navigation lands at the top, including back

**Phase:** 9 · **Date:** 2026-08-27 · **Status:** active

Sayandeep: *"if i open a page and scrolls and thn go to another page .. if i come back to the page i
have scrolled before when i come back if opens there .. make it so like a new page alway opens at the
top .. coming back and going new .. always sets the position at the top of the page."*

`<ScrollReset>` had grown a per-path position map, a `popstate` listener and a scroll listener in
order to restore properly. All of it is gone: both directions go to **0**, and the component is half
the size it was.

`history.scrollRestoration = 'manual'` stays, because that part was doing real work — it stops the
browser restoring on its own schedule and fighting the value set here.

**Next restores too, and separately.** It keeps scroll positions in router state and applies them on
a pop *after* the commit, so back-navigation still landed at 1618px with the layout effect having
already set 0. There is now a second pass one frame later that puts it back. The layout effect is
still the load-bearing one — it is what guarantees triggers are built at the top (I-058, I-062) — and
the second is what makes the position stick.

---

## D-054 · The pit: deeper, fuller, more colour, and one interaction at a time

**Phase:** 11 · **Date:** 2026-08-27 · **Status:** active

Four adjustments from one review, all of them tuning rather than design.

**Depth.** D-050's overlay put the pile's floor at the footer's bottom edge, so blocks settled *on*
the wordmark. `11rem` of clearance moved them entirely below it and lost the overlap. `5.5rem` — about
one and a half blocks — is the version where the heap reaches the baseline and the letters read
through it: *"so the overlap happens and the words are also readable."*

**Count.** 56 bodies on desktop, 32 at ≤767, up from §7's 44 and 24. The ceiling is the label list
rather than the physics, because every tile carries a real name (D-049) — sixteen more were added
from the same repositories, and the pile shortens rather than growing blanks if it ever runs out.

**Colour.** §2 gives *"≈4"* white tiles and *"≈3"* accent out of 44 — about 7% and 9% — and Sayandeep
was right that it read as *"most are grey transparent."* The accents are the only place the twelve
works appear together, and at three tiles you cannot see there is a set. Accents go to **28%** and
whites to **14%**, cycled across all twelve so a run shows the range rather than the first three.

**The grabber.** *"sometimes the grabber doesnt work .. or it doesnt interact with mouse well."*

Two bugs, one symptom. The first: `MouseConstraint` reads `mouse.position`, which Matter updates only
from events **on the stage** — and D-050 made the stage `pointer-events: none`. So a drag tracked
right up until the pointer left the block it was holding, which is immediately. The window listener
that already existed for the pusher now writes `mouse.position` as well.

The second was the real one. The pusher is a 46px static body sitting exactly under the cursor, so
grabbing a block pointed both interactions at the same coordinates: the constraint pulling it toward
the cursor while the pusher shoved it away from the same spot, hard, because a static body moved with
`updateVelocity` carries real momentum. A 288×162px drag left the block **330px** from the pointer.
Whether a grab survived depended on which won the frame, which is exactly why it felt intermittent.

The pusher parks on `startdrag` and resumes on `enddrag`. One pointer, one interaction at a time.
Same drag now ends **18px** from the pointer, which is the spring's own lag.

---

## D-055 · The mobile sweep: 44px, and nothing else moves

**Phase:** 12 · **Date:** 2026-08-27 · **Status:** active

Sayandeep: *"the mobile screen adjustment for everything .. do a proper sweep there."*

Thirteen pages measured at 390×844 with touch emulation, looking for three things: horizontal
scroll, elements escaping the viewport, and controls under the 44px floor.

**No page scrolls horizontally.** Every overflow the probe reported turned out to be inside an
`overflow: hidden` parent by design — the marquee, the pit's walls, the sliced aperture SVG, Embla's
track, the ServiceNav strip, the flythrough. That is the shape a working full-bleed layout has, not
a bug, and it is worth writing down so the next sweep does not re-investigate it.

**Sixteen controls were under 44px.** The worst was the case-study hero's mini-link at **12px tall**;
the footer's `PRIVACY POLICY` was 97×12; the burger was 24×24 and the wordmark — the way home from
every page — was 96×20.

Height was added with `min-height` and with padding cancelled by a negative margin, never by growing
type or spacing. The composition at 390 is unchanged; the rows around the labels are what grew. All
of it is scoped to `≤767` on purpose: a 44px floor on desktop would loosen a deliberately tight stack
that a mouse has no trouble with.

One control is still under the floor and stays there — a `mailto:` inside a sentence on the privacy
page. Growing an inline link would break the line box around it, and prose links are not thumb
targets in the way a nav row is.

**Two things beyond tap targets.** The nav panel is hidden by translating it out of a clipping
wrapper, which hides it from the eye and from nothing else — its four links stayed in the tab order,
so a keyboard visitor on a phone tabbed through a menu they could not see. `inert` when closed below
992 fixes that without touching the slide-out animation. And the pit was burying the wordmark at 390
in a way it did not at 1440: 32 tiles across a 390px floor stack seven rows deep. **22** tiles and
`8.5rem` of clearance restore D-054's relationship — the heap reaches the baseline, the letters read
through it.

---

## D-056 · The wire rig, and the hollow mark

**Phase:** 12 · **Date:** 2026-08-27 · **Status:** active · `[new]`

Sayandeep brought two references. One was @akarsh_suhane's *"Electric Wire Stretch Effect"* — photos
of electric poles as separate floating cards, with the wires continuing out of one frame and sagging
across the gap into the next. The other was a wordmark drawn as hollow outline letters with a blue
hue lighting only the strokes near the cursor.

Both are ours, not tonik's. That makes three `[new]` things on the site now — the block pit,
`<Schematic>`, and this — so the "one addition of our own" framing in CLAUDE.md is no longer
accurate and should be read as "our additions are logged decisions".

### Where the wires went, and why there

**The culture collage.** The composition was already there: §12's six frames are scattered at three
sizes with no two sharing a top edge, and two parallax at a different rate from their neighbours —
cards at varying distances that pull apart as they pass, which is the arrangement the reference had
to build by hand. It is also the section that most needed something, being generated fields on a
dark ground until T10.4 lands photographs, and §12's own lowest-confidence layout.

**Four frames, not six.** A chain of 01 → 02 → 03 → 04, a Z across the composition, leaving 05 and
06 clean. A real street does not wire every building. An earlier version paired 02 with 04, which
sit in the same column — a vertical wire, which is a thing wires do not do.

**Two values had to be inverted rather than transcribed.** The wires are *light*: they are black in
the reference because they hang against a bright sky, and ours hang against `--black`. The first
build inherited the colour along with the idea and drew nine invisible lines. And each pole fades
out at its base, because a full-height vertical at a flat weight reads as a seam dividing the plate
rather than as an object standing in it — the reference gets away with it because its poles stand in
a photograph.

**Nothing below 992.** The plan was static wires on mobile, on the grounds that stacked frames can
still be connected. Building it proved that wrong: in one column the spans become long near-vertical
cables running down the page, cutting across the frames they are meant to link. Same gate as every
other hover and parallax on the site, and it costs the phone nothing.

### The wires are simulated, and that was a rewrite

The first build drew each wire as one cubic Bézier with sag computed from a tension term. Then:
*"i want a way where i can move the pole cards and the wires dynamically acts like real wires."*

A formula has no memory. It resolves to the correct shape every frame, which is fine while the only
input is scroll and useless the moment a visitor can grab a pole — no swing, no overshoot, no
settle. So each wire is fourteen verlet points with gravity and distance constraints, pinned at both
ends. Two hand-tuned numbers stopped existing: **sag** is gravity acting on a rope cut longer than
its gap, and **a stretched wire straightens** is not a rule anyone wrote, it is what happens when
segments cannot exceed their rest length.

One non-obvious choice: the constraint only ever *shortens*. Correcting in both directions makes it
a spring and it bounces like one, which is the clearest way to make a wire look wrong.

**Visitors can drag the cards.** Sayandeep asked for it after trying the mock on a trackpad. Mouse
and pen only — a touchscreen laptop is above 992 and would otherwise lose vertical scrolling the
moment a finger landed on a frame. The drag writes two custom properties on an inner wrapper that
CSS applies with `translate`, while §12's parallax owns the frame's `transform` through GSAP; the
two compose without either knowing about the other, which is cheaper than a GSAP write per pointer
move and cannot race.

### The hollow mark

Two stacked copies of the wordmark: a hollow one, and an identical one stroked in the accent and
masked by a radial gradient at the pointer, so only the strokes near it take colour. A `:hover` rule
cannot do this — it would light the whole word, and the reference lights two letters.

**A case study lends its own accent**, read from the inline `--accent-ink` that `<CaseStudy>` writes
on the document element, so Tessera's footer glows Tessera's blue. Everywhere else it **cycles the
twelve**, which Sayandeep chose over a single house colour. The list is `PIT_ACCENTS` rather than a
second copy of the same values — §2's note that the pit is "the only other place on the site where
those colours appear together" now has one more member.

The blocks stay on top of it, per his call: *"glow through"*. Hollow letters survive a pile better
than solid ones, because you read the letterform through the gaps rather than losing it under them.

Under `reduce` the glow **stays** and the cycling stops. A light that answers the pointer is direct
manipulation, the same class of thing as a hover, and this site keeps its hovers. A colour that
changes with nobody touching it is not.

### What it cost

**2.6KB** — `/` went from 349.1 to 351.7 of 360KB. No new dependency. A Matter.js rope was the
obvious alternative and Matter is already in the tree, but ropes there are chains of constrained
bodies, heavy and jittery, and it is lazy-loaded at the footer only.

---

## D-057 · The custom cursor is white, always

**Phase:** 12 · **Date:** 2026-08-28 · **Status:** active

Sayandeep: *"for the casestudy mouse cursor we currently show colours there — lets just use white
uniformity instead. All stays same but just white."*

The disc read `--work-accent-ink` off whatever card the pointer entered, falling back to a case
study's `--accent-ink` and then to the page's `--accent`. So it arrived blue over Tessera, pink over
ReIN Bot and green over Solidus, and changed identity twelve times crossing one grid.

**This is D-035's argument reaching the last object that had not heard it.** Every product image on
the site is graded to grey and white; the one thing still keeping score of which work you were
pointing at was the pointer. A cursor that changes colour reads as a state indicator, and it was not
indicating anything.

`--white` rather than `#fff` — `#efefef`, the same off-white as the type, because a pure white disc
on this ground is brighter than anything else on the page. The label inverts with it: it was
`--text-primary` on an accent disc and is `--text-alternate` on a white one, and the text-shadow
that used to lift it off a mid-tone accent is gone with the accent.

**This supersedes one bullet of D-036.** That decision listed "the custom cursor's disc" among the
places the accent survives. It no longer does; the accent budget it vacated went to the generated
plate's datum (D-059), so the count of accent marks on a work card is unchanged.

**Consequence:** `--work-accent-ink` briefly had no consumer and was removed from `WorkCard`, then
restored in the same session when D-059's datum needed exactly that value. `tint()` is gone.

---

## D-058 · The wire rig runs all six frames

**Phase:** 12 · **Date:** 2026-08-28 · **Status:** active · supersedes part of D-056

Sayandeep: *"we have two cards where we haven't added the pole and wire thing, those are just
standing below like nothing."*

D-056 wired four of the six frames and argued for it: *"a real street does not wire every building,
and six wired frames stops being an object in a composition and becomes a pattern over one."*

**That argument is right about a street and wrong about this composition**, for a reason only
visible on the built page. 05 and 06 are the bottom row — where the section ends, and the last thing
seen before the blog row. Restraint reads as restraint when the omission is in the *middle* of a
run; at the end of one it reads as the run having stopped. The four wired frames are staggered and
overlapping and hang together; the two bare ones sat on a clean shared baseline underneath, so the
eye read them as a different section rather than as the quiet end of this one.

The chain is now a serpentine — across, diagonal down, across, diagonal down, across. Every span
alternates between the two kinds of run, which is what stops five spans reading as a zigzag applied
to the section rather than a route through it. Measured at 1512 in the rig's 1400-wide space the
poles land at 457 → 849 → 398 → 837 → 427 → 966.

Two things fell out of doing it:

- **`arm` is a fraction of each frame's width and the frames are not the same width**, so the two
  new values are not the same number as their neighbours. Every pole's crossarm comes out at 47–52px
  at 1512; frame 05 is the widest in the set, so its smaller fraction is the same object, not a
  narrower one.
- The build guard was `frames.length < 4`, a literal that had to be remembered when the table grew.
  It is `NODES.length` now.

**Consequence:** fifteen wires on six poles, up from nine on four. `behaviour.config.ts`'s
`wireCount` and `poleCount` were updated with it — the assertion caught the change, which is the
assertion earning its place.

---

## D-059 · The generated plate becomes a specimen plate

**Phase:** 12 · **Date:** 2026-08-28 · **Status:** active

Sayandeep: *"the casestudy cards thumbnail — i need better thumbnails for those. Use this site link
[kojima-san.vercel.app] .. see what it does .. the svg styling like these .. understand the intent
and implement accordingly."*

The reference is a generative "micro-graphic" poster maker. Reading its output rather than copying
it, **the intent is that the annotation is the artwork**: a ruled frame with registration crosses at
the corners, a header rail carrying a catalogue number and a figure number, one or two small precise
instruments on a great deal of empty ground with a part name under each, and a footer rail with a
spec line and an edition. The drawing is spare on purpose.

D-038's plates were the opposite — *fields*, filling the whole 1600×1000 frame with texture. They
had no subject and nothing to read.

### The labels are facts, not fiction

The reference generates a catalogue number because it has nothing else to print there. Ours has
plenty: `FIG.04` is the work's real position in the twelve, the code is the plate's actual seed, the
spec line names the instruments actually drawn and the hash they came from, and the edition is that
position over the real total.

**`edition` is optional and omitted rather than invented.** A studio called No Filter putting a
decorative serial number on its own work would be the one joke on this site at its own expense.

### The apparatus is DOM and the instruments are SVG

Not a stylistic split — a correctness one, and the thing most likely to be "simplified" back.

These plates are drawn into boxes whose aspect ratios are **not known in the component and not the
same**: 16:10 on a half card, 21:9 on the full one, whatever a board tile's spans work out to, 4:3
on a phone. One viewBox with `preserveAspectRatio="slice"` covers the box and crops the overflow — a
field does not care, a frame does. On the 21:9 card slice crops about 170 units off the top and
bottom, which is the header rail, the footer rail and both rows of corner marks.

Passing the ratio in was considered and does not survive contact: the plate is inset from its box by
`--card-plate`, in `rem`, on a *fluid* root, so the true ratio of the drawn area moves with the
viewport and no caller can state it.

So the apparatus is laid out by the box itself, in flexbox, and cannot be cropped by construction.
It buys two more things: the micro-type is real type at `--t-label-sm-size` rather than SVG text
scaled by the box, and `vector-effect: non-scaling-stroke` makes every instrument line a true 1px
hairline — the width the rest of the site is drawn in.

**One departure from the type scale, and only one:** the rails carry positive tracking (`0.09em`)
where `--t-label-sm-track` is `-0.01rem`. Opened-out letter-spacing is the whole idiom of a
technical plate's annotation, and at 8px it is what keeps a mono string from closing into a bar. The
size, the family and the 400 weight are the system's.

### Seven instruments, and the cards get four of them

Sayandeep, on seeing it: *"don't use the circular ones where we have hover effect as in the
casestudy cards. In the about section those look good though."*

A distinction about **what else is moving**, not about the drawings. A work card is the one place a
plate is drawn *under* something — the title watermark sits over its middle and travels to a corner
on hover, and the info drawer wipes across it. All of that is straight-line motion over a
rectilinear layout, and a ring underneath it reads as a second, unrelated system. `/about` has
nothing over its plates and keeps all seven.

Cutting the three round instruments left the cards with two, which is not a set — twelve plates
drawn from `mosaic` and `strata` alone is a pattern. **`grid` and `stack` exist because of this**,
and both are made of shapes the site already uses.

The accent budget is unchanged from D-036 — one line per plate. It is the **datum**: a hairline
across part of the field with a tick at each end, in the *light* member of the accent pair, because
1px of the dark member is invisible on a `--grey-900` ground.

### Two things this broke, both caught rather than noticed

- **The custom cursor stopped lagging.** `pointerover` fires for every element the pointer crosses,
  and `closest()` resolves all of a target's descendants to the same target — so one sweep across a
  card re-ran the entry snap once per child. Invisible while the media was a single `<svg>`; with a
  plate in there it re-pinned the disc twenty times and deleted the lerp. `verify:motion` reported
  it as *"trails the pointer rather than being pinned to it — got 0px"*. The fix is one line:
  `if (el === active) return`.
- **The card's title watermark became unreadable.** Sayandeep: *"their opacity is too low so the
  background and the title get mixed."* `0.3` was chosen against flat fields; over ruled line work
  the letters and the plate are two greys at the same value. It is `0.58` now, with two shadows
  doing different jobs — a tight one that puts an edge on each letter against a hairline crossing
  it, and a wide diffuse one that drops the plate's mid-greys away from the whole word.

---

## D-060 · The copy pass: every borrowed line is replaced

**Phase:** 12 · **Date:** 2026-08-28 · **Status:** active

Sayandeep: *"the overall tagline n all for the site — we need creative taglines for main page
homepage aboutpage everything. Do not use AI slop words. Use something that feels creative and
simple at the same time."*

Ran through `/brainstorming`. Three voices were put up with the same four slots written in each;
**Voice A, "say the thing"** — plain declaratives, concrete numbers, no metaphor — was chosen, and
the scope chosen was *every heading and lead on the site* rather than only the borrowed ones.

Every slot was reviewed. **Six lines changed; the rest were left alone deliberately**, because they
were already in this voice and replacing good copy with merely different copy is the failure mode of
a full pass.

| Slot | Was | Is |
|---|---|---|
| Home, works intro | A studio that defines, designs, and builds products and other digital machinery. | We draw it, we build it, we deploy it. The same hands do all three. |
| Home, services lead | Design is the API between vision and reality. Consider us your gateway. | Six services. No handover between any of them. |
| Home, blog link | Check out our blog | Read the blog |
| `/about` hero | We are cool humans and we make a fuss | A studio small enough to answer its own email. |
| `/about` wall | no filter is people | no filter is the work |
| `/about` network | Always open to new nodes in our network | There is always room for one more. |
| `/blog` heading | We share what we know. | Notes from the build. |

The `/about` hero's lead lost its trailing email clause, which moved up into the heading; it said
both and saying both weakened each.

**One of these was not just borrowed, it was false.** Decision 2 replaced tonik's forty-five team
photographs with forty-five project artefacts — we are two to five people per project and a wall of
the same three faces is a worse lie than no wall. *"no filter is people"* had been sitting above a
wall with no people in it.

**The specs and the strings now deliberately disagree.** `30-page-specs.md` records several of these
as verbatim. It is a transcription of tonik; the brief has always said *our own brand, our own
work*. A later agent finding the divergence should not "correct" it back.

Unchanged and worth naming so nobody re-opens them: the hero's two lines (the ≤16-character measure
and the `selectedWord: 'build'` effect both depend on them), the footer tagline, `SITE.description`,
the culture heading, all five service leads, all five industry leads, and the site-wide CTA.

---

## D-061 · The loader assembles a wheel and spins it

**Phase:** 12 · **Date:** 2026-08-28 · **Status:** active · `[new]`

Sayandeep, two things in one message. The sequence: *"first the ring forms from a line and then the
rims appear and connects and then the wheel spins ... first slower then faster and faster eventually
very fast and then curtain up to the page."* And the bug: *"sometimes the loader just doesn't
animate .. i switch page .. the wheel shows up stuck, after a second the curtain pulls up."*

They turned out to be one fix.

### What was missing

| Beat asked for | What existed |
|---|---|
| the ring forms from a line | nothing — the ring was present from frame 1, deliberately (D-030) |
| the rims appear and connect | the blades retracted *inward from the bore*, which is the opposite motion |
| spins slow → very fast | the blade group turned −40° → 0 on `power3.out` — arrives fast, settles slow |
| curtain up | `loader.enter`, already correct |

### The ring is drawn again, and it was rejected twice before

Two earlier versions dash-drew the mark and were called: *"dash-drawing a hairline on a 5rem mark is
scratchy."* That note stays in the file as the record of why it failed — **the draw was the whole
animation**, so a thin stroke crawling round an ellipse was the only thing to look at, for a second.
Here it is 0.42s of a 1.30s mechanism, on the ring's own `SIZE/12` stroke rather than a hairline,
and it opens onto something. A beat can be wrong alone and right in a sequence.

### The spin is not a rotation

The mark is a **tilted** wheel drawn in projection: the ring is an ellipse and every blade's
endpoints were pushed through the tilt matrix as points (D-033). Rotating that on screen turns the
ellipse's major axis, which reads as a coin tumbling. Under 40° nobody notices — which is how the
previous version got away with it; over 630° it is the only thing you can see.

So the blade group is spun **in the wheel's own plane**, composing `tilt ∘ rotate(θ) ∘ tilt⁻¹` about
the centre. `TILT_AXIS_DEGREES` and `TILT_SQUASH` are now exported from `ApertureMark` rather than
retyped — that file owns the geometry.

### The bug was not intermittent

The mark's sequence was gated to the **first paint**. On every route change after that the panel
swept down over a static mark, sat there for however long Next took to resolve the route, and swept
up again. A parked logo for the length of a navigation — *"stuck for a second and then the curtain"*,
exactly. On a fast local route it read as a glitch; on a slow one it was a second of nothing.

**So the sequence runs on every navigation, and the wheel keeps spinning until the route lands.**
The intro hands off to a continuous spin at the exact angular velocity it ended on — `power2.in`
finishes at twice its average, so the loop's period is `SPIN / (2 × SPIN_TURNS)` and there is no
seam. What used to be dead time is now the fastest part of the animation.

That makes the curtain wait on **two** things, which is why there is a two-latch join: the route
having rendered, and the sequence having finished. Whichever arrives second raises it.

**A second dead window was found the same way and fixed in CSS.** The panel paints on the first
byte; the sequence cannot start until React has hydrated. In between — ~700ms in dev, less in
production but never zero — the mark sat there fully drawn and motionless and then jumped back to a
bare arc to begin. `.loader__mark` starts at `opacity: 0`, so the first thing anyone sees of it is
it drawing itself.

### Cold and warm are one sequence at two speeds

Sayandeep: *"if the site is already loaded then the animation n everything is much faster than when
it isn't."* A `timeScale` of `2.4` on a warm navigation, not a second set of constants — one
sequence, one set of proportions. The reasoning is worth keeping: on a first paint the loader is
covering real work and 1.3s is time the visitor was going to spend anyway; on a client-side
navigation there is often nothing left to wait for, and the same 1.3s is the site holding its own
door shut.

**`loader.enter` and `loader.exit` are untouched.** They are IX2 transcriptions with asserted
shapes; the sequence is a third timeline, as D-030 established.

---

## D-062 · App Development is the sixth service

**Phase:** 12 · **Date:** 2026-08-28 · **Status:** active

Sayandeep: *"i think we do app dev too but it never got added. Can we add a sixth for the services
and add tags of app dev too where needed?"*

He is right, and the omission has a clear cause: `40-content-model.md` §3 lists five services
because it is **a transcription of tonik's five**, and tonik do not build apps. Everything on this
site that was not in their spec had to be noticed by someone, and this one had not been.

The evidence was already on the site and unclaimed. Three of the twelve works install on a device
rather than open in a tab — DroidDoodle (native Android, Kotlin and C++, a language model running on
the handset), Solidus (Expo and React Native), DiscVault (an apk and a desktop binary alongside its
CLI and its website) — and two of the blog posts are about shipping them.

**Service 06 has no §3 entry at all**, headline included. It is the first service on this site that
is ours end to end, and the file says so.

`featuredWorkSlug` is Solidus rather than DroidDoodle: both are ours and both are mobile, but one is
live and the other is archived, and evidence you can install beats evidence you can only read about.

**Tagged on three works**, not five. ReelShell is a terminal client and NoteTakerXX is a web canvas;
tagging either would make the filter lie, and a service tag that means "roughly adjacent" is a tag
that stops meaning anything.

**Consequence:** the accordion has six rows (`behaviour.config.ts`'s `rowCount`), the footer list and
the contact form's chips pick it up from `SERVICES` automatically, the hero rail reads *12 shipped
projects · 6 services*, `ServiceIcon` has a sixth placeholder glyph (still I-014), and the services
lead written the same day under D-060 counts six rather than five. `20-components-and-motion.md`
§194 still says the contact chips are ×5 — another deliberate spec divergence, same class as D-060's.

## D-063 · A tile trail on empty ground, after githubuniverse.com

**Phase:** 12 · **Date:** 2026-10-06 · **Status:** active · `[new]`

Sayandeep: *"i want the cursor movement and after animation like this site
https://githubuniverse.com .. on my website too .. in our own taste."*

**What theirs is**, read from source (chunk `834`, `CursorTrailAnimation`, not from screenshots): a
pool of 10 fixed 20px tiles. The viewport is a 20px grid; when the pointer crosses into a new cell
over empty ground, the next tile in the pool jumps there and scales 0 → 1 in 0.1s on
`cubic-bezier(.3,.41,.04,1.01)`, holds 100 + 300·random ms, and scales back out. Each tile is one of
six saturated colours with a code glyph (`- / ) . + = > < * & (`), blank 30% of the time. It never
fires over a text leaf, an `<a>` or a `<button>`, or inside `.trailAnimationIgnore`.

**Kept as measured:** the pool, the cell, the hold window, the blank rate, the in-curve and its
duration, the text/control exclusion.

**Ours, chosen by Sayandeep from three options each:**

- **greys and one accent** — the token ramp (`--white`, `--grey-600/700/800`) with one tile in six
  on `--accent-ink`. That is the work's colour on a case study and white everywhere else, because
  off a case study the site *has* no other colour (D-035, D-057).
- **specimen-plate marks** — `+ × · / — |` and a ring, the plate vocabulary of D-059. The ring is
  drawn in CSS: Plex Mono's Latin cut has no U+25CB.
- **empty ground, site-wide** — and off over everything that already answers the pointer: the hero
  (`[data-hero]`), the work cards (`[data-cursor]`), the wire rig, the meetup list, the footer and
  its pit, and the loader curtain (`[data-trail-ignore]`).

**Ours, technical:**

- the cell is `1.25rem` (non-negotiable 4), measured off a tile by ResizeObserver;
- the out runs at 1/1.2 of the in (non-negotiable 5); theirs is symmetrical;
- the hold is `gsap.delayedCall`, on the one ticker (non-negotiable 7), not `setTimeout`;
- gated `>991px` and `(pointer: fine)` by `gsap.matchMedia`, off under reduced motion;
- **the whole cell is hit-tested, not just the pointer.** Theirs tests only the pointer, so a
  pointer a few pixels under a line of text snaps a tile up over the line — it did exactly that on
  our works grid in the first probe. Four `elementFromPoint` calls per *new cell*, not per move.

**Evidence:** headless probe at 1440×900 — 0 tiles over the hero, 0 over a work card, up to 7 on
empty ground and 0 again 0.6s after rest, 0 under `reducedMotion: 'reduce'`, 0 at 900px wide; the
case-study accent resolves to the work's (`#2595E4` on Tessera). `npm run verify` green: tokens
138/138, motion 283/283, budget 7/7.

**Files:** `components/motion/CursorTrail.{tsx,module.css}`, mounted in `app/layout.tsx`.

## D-064 · Two isometric figures: the handover on /about, a dead end on the 404

**Phase:** 12 · **Date:** 2026-10-17 · **Status:** active · `[new]`

Sayandeep: *"use anatomy skill to implement something good in the project … if that skill can be
implemented in a way that looks visually good for this site"*, then, mid-build, *"the 404 page ..
implement something there too"*. He chose the object and the place from three options each: an
**open filter housing** (recommended), **/about after the manifesto** (recommended).

**What they are.** Two bench rigs drawn with the anatomy skill's kit, one family of parts:

- **/about, Fig 01 — "The handover".** Regulator → inlet gauge → a slide-plate screen changer →
  outlet gauge → receiver. The plate carries an open bore and a four-layer screen a stroke apart.
  At rest the screen is pulled out and both gauges agree; push it in and the outlet drops by a
  fifth. The manifesto above says the handover is where software goes wrong, "so we do not have
  one" — this is the studio's name as a machine.
- **404, Fig 404 — "Dead end".** Regulator at 4.04 bar → block-and-bleed gate valve (handwheel,
  rising stem, bleed nipple) → gauge → a blind flange with a lockout tag stamped `404`. Open the
  valve and the stub fills to 4.04 bar and stays there, with no flow.

**The numbers are a model, not decoration.** `lib/figures/handover.ts`: losses as K on the dynamic
head; Idelchik's woven-screen K (f = 0.30, four layers, K = 25.4) against a full-bore gate (Crane
TP-410, K ≈ 0.17) feeding a fixed nozzle sized for 2.5 m/s in a 25 mm bore. Screen out reads
2.99 bar · 0.2 %, screen in 2.37 bar · 21 %. Part-way, the plate's web shuts the line, and the
readout says `line shut` rather than hiding it — a real discontinuous screen changer does that.
`lib/figures/deadEnd.ts`: a closed-end line carries no flow, so it sits at the set point exactly;
the fill and bleed lags are chosen to be watchable and are documented as chosen.

**How it is built.**

- `tools/figures/` builds both offline (`npm run figures`) with the kit vendored in
  `tools/figures/kit/` (unchanged from the skill, so it can be diffed). Each build ends with the
  kit's geometry audit — painter's order settled from recorded shapes, supports, sunk parts — and
  both pass. The skill's line-end check (`lines.mjs`) reads `0 floating ends` on both.
  Three audit excusals, each looked at 6–8×: the ~2 px² sliver where a run enters its tee ball
  (that is how a cast tee reads), and the clipped plate and stem copies whose markup box is
  larger than the part their clip lets through.
- Output is two modules per figure: `generated/<name>.svg.ts` (the drawing, a string) and
  `generated/<name>.live.ts` (a dozen numbers). The client never imports the drawing.
- The kit's styles are retuned to the site in `components/figures/iso.css` — tones stepped around
  `--grey-900`, lit = `--white` (D-035/D-057: the site has no colour off a case study). The card
  (`FigurePlate`) is the specimen plate's sibling (D-059): hairline, registration crosses, mono
  marginalia, rem throughout.
- Motion follows the non-negotiables: the one GSAP ticker, only while on screen and moving
  (7); hover-scrub only under `MQ.desktop` (6), tap/click/keys everywhere; reverses at
  `REVERSE_SCALE` (5); an idle tour; reduced motion lands every change at once and keeps input
  (8). Both roots are `data-trail-ignore` (D-063).

**Two things found on the way, both worth knowing before touching the 404.**

1. **The root `not-found` boundary is serialised into every page's RSC payload**, and its client
   chunk loads on every page. Server-rendered, the 404's 147 KB SVG rode along in the homepage
   HTML; `verify:budget` caught it as JS on `/` 361.6 KB. The 404's stage is now a thin shell that
   imports `deadEndMotion.ts` — drawing and motion, one chunk — on mount, into a box held at the
   drawing's aspect ratio. Anything added to `app/not-found.tsx` costs every page.
2. **`verify:budget` counts router prefetches**, so the /about page chunk counts against `/`. Both
   shells therefore import their motion lazily and take their resting aria text as props.
   Net cost on `/`: 356.0 → 357.7 KB of 360.

**Not done, and his call:** the 404's copy still says four of the five menu sections are "in
progress", which has not been true since August. The figure sits beside it unchanged.

**Evidence:** `npm run verify` exit 0 — tokens 138/138, motion 283/283, budget 7/7. Headless probes
at 1440 and 390 on the production build: readouts `screen out · outlet 2.99 bar · loss 0.2%` →
`screen in · outlet 2.37 bar · loss 21%`, `valve open · 4.04 bar · flow 0 L/min`, no console
errors, no sideways scroll; reduced motion jumps to the settled reading.

**Files:** `tools/figures/*`, `lib/figures/*`, `components/figures/*`, `app/about/page.tsx`,
`app/not-found.tsx` (+ their CSS), `package.json` (`figures`), `eslint.config.mjs` (ignores the
vendored kit).

## D-065 · The figures assemble themselves, and the water shows

**Phase:** 12 · **Date:** 2026-10-17 · **Status:** active · amends D-064 · `[new]`

Sayandeep, on seeing D-064: *"make it like its disassembled and as u scroll it gets assembled
… also when i click nothing happens except one block moving back n forth"*. Asked what a click
should show, he chose **water flowing in the pipe**.

**Scroll assembly (/about).** The figure arrives as an exploded view — seven assemblies, mostly
lifted straight up so every joint opens along the face it meets — and puts itself together as it
scrolls in (`top 85%` → `center 55%`), the gauges screwed on last. Scrolling back takes it apart.
The 404 does not scroll, so it builds itself on a timer on arrival. Both desktop-only, the same
gate as every other scroll effect (non-negotiable 6); assembled below 992px and under reduced
motion.

The explode is the anatomy skill's own machinery, audited. Every item carries its assembly and
move; the build settles painter's keys across rest, apart and every replayed frame and proves no
pass-through mid-flight; the client translates and re-sorts from `data-k` / `data-l` / `data-p`
(`components/figures/explode.ts`). Two geometry fixes it forced: the guide rails now start at the
pedestal's edge (they sat over its corner and collided once lifted by different amounts), and the
flanges bolted to the changer body travel with the body, not the pipes.

**Water.** Flow marks run along every pipe and down the receiver's sight glass, at a speed in
proportion to the model's flow — about a tenth slower with the screen in, stopped while the plate
shuts the line. Nothing flows, and the gauges read zero, until the line is whole: an open line
holds no pressure.

**Click, not hover.** The hover-scrub is gone from both figures. It re-steered the plate on the
next mouse move after a click, which is most of why "nothing happens" — the click did fire, and
was overwritten. Click, tap, Space or Enter toggles; arrows step.

**Cost:** none on `/` — the motion modules are dynamic imports (D-064). `npm run verify` exit 0:
tokens 138/138, motion 283/283, budget 7/7, JS on `/` 357.7 KB. `npm run figures`: both audits pass;
`lines.mjs` 0 floating ends on both.

## D-066 · 2026-12-02 · Legal pages for the payment gateway's KYC

**Context.** Nofilterr Agency (the studio's registered trading name, two r's) sells its own apps on
Google Play, TomeVoice first. Google's payouts in India go through BillDesk, whose KYC reads the
business website listed on the Google payments profile, which is this site. A verifier looks for:
who the business is, a registered address, what it sells and at what price, terms, a refund and
cancellation policy, and a contact page.

**Decision.** Four plain prose pages in `/privacy`'s column, sharing a new `<LegalPage />`
(`components/legal/`): `/apps`, `/terms`, `/refund-policy`, `/contact`. No motion beyond the loader,
the rule `/privacy` already follows. The footer's privacy link becomes a right-aligned row of five
(Apps · Terms · Refunds · Contact · Privacy policy). The registered details live in
`BUSINESS` (`lib/content/site.ts`), the apps in `lib/content/apps.ts`.

- The **brand stays No Filter** (wordmark untouched). Legal pages print the registered name.
  *Superseded by D-068 (2026-12-06): the brand is Nofilterr and the wordmark reads `NO FiLTERR`.*
- `CONTACT.email` is now `support@nofilterr.in` (ImprovMX forwards it to the agency Gmail). The old
  `support@nofilter.com` was on a domain nobody owned, so mail bounced. Closes I-040.
- The street address lives only on `/contact`. The footer still carries none.
- **Premium's price is not decided.** `APPS[0].premium.price` is `null`, and `/apps` says
  "announced at launch" rather than inventing a number. Set it here and in the Play Console together.
- Every `BUSINESS` value must match the Google payments profile exactly. Change both together.

Asked for by Sayandeep, 2026-12-02. Built from the TomeVoice repo session (Opus 5.5).

## D-067 · 2026-12-02 · TomeVoice leads the work; the vercel.app address redirects

**Context.** Sayandeep: the site should read as the place TomeVoice's maker lives, with TomeVoice
"integrated properly" alongside the other apps, its pictures taken from GitHub; and anyone arriving
at the old `n0-filtr.vercel.app` address should land on `nofilterr.in`.

**Decision.**

- **TomeVoice is work 01** (`content/works/tomevoice.ts`, body in `content/works/bodies/`). It takes
  the full-width opener; every other work moves down one number and Tessera becomes a wide-right
  card. `WORKS_LAYOUT` is nine rows and still alternates. `WORKS_COUNT` and the hero rail say 13.
- **Its pictures are real screenshots.** The app's README shots are portrait and every image slot
  here is landscape (16:10 boards, 21:9 card and hero), so they are composed three phones to a
  16:10 plate (`public/media/works/tomevoice-*.webp`, 1× and @2x) on a #181818 ground. The poster's
  six phones bleed off the top and bottom on purpose, because the card and hero crop to 21:9. They
  are greyed by `--media-grade` like every product image (D-035). The script that made them is not
  in the repo; rerun it from the TomeVoice screenshots if they change.
- **/apps** links TomeVoice's case study and source. It also gains "Our other apps and tools",
  generated from `WORKS`, so the page shows the whole body of work and says plainly that only
  TomeVoice is sold.
- **/about** names TomeVoice as the product the studio sells.
- **Redirect.** `next.config.ts` sends every path on host `n0-filtr.vercel.app` to the same path on
  `https://nofilterr.in` with a 308. Matched on that one host, so per-deploy preview URLs still work.
- D-067 addendum (2 Dec): the TomeVoice case study and /apps link only to Google Play — no source or GitHub download links (owner's call). `links.repo` is optional; a Play package row reads "Get it on Google Play".

## D-068 · 2026-12-06 · Nofilterr, two r's, everywhere; and the copy is rewritten

**Context.** Sayandeep: *"update the nofilterr site nofilterr.in where ever it says filter with
single r replace those with rr properly .. and rewrite the whole site properly .. as in the tags
and creative parts and descriptions"*. The studio is Nofilterr (registered as Nofilterr Agency,
D-066), on nofilterr.in, but the site called itself "No Filter" in its titles, metadata, wordmark,
plates and copy. D-066's "the brand stays No Filter" is superseded.

**The name.**

- `SITE.name` is `Nofilterr`. Every page title, the OG and Twitter tags, the manifest, the nav's
  aria-label, the wordmark's visually-hidden text and the plates' `series` read Nofilterr.
- **The wordmark is `NO FiLTERR`**, not `NOFiLTERR`. D-011's form is two caps words with a lone
  lowercase `i`, and the spec builds the mark on that: the `0.22em` gap is a measured element, and
  the `i`'s dot is the device that rhymes with the aperture. The rename asked for the spelling, not
  a new mark, so only the second R is added. The spoken and written name is the one word.
- **The R costs width, measured in the browser** (General Sans 700, at 882 and 1512): `NO FiLTERR`
  is 13.78% wider. The footer goes from `14vw` to `12.3vw`, which keeps the mark's footprint
  (1057px at 1512; at 14vw it would be 1203px in a 1178px column). The navbar keeps its `0.925rem`
  face and its wordmark slot grows from `4.25rem` to `5.3rem` (`.logo` 6rem to 7.05rem). That slot
  had been overrun since D-017: `NO FiLTER` at 700 measured 74px in 68px. CLAUDE.md §4 and spec 50
  §1 carry the new numbers.
- **Organization JSON-LD** in `app/layout.tsx`: name, legal name, URL, logo, email, and only
  `SOCIALS_CONFIRMED` in `sameAs`. No address; that stays on /contact (D-066).
- **Titles.** The layout template already adds the name, and most pages added it again, so the
  live site served "About — No Filter — No Filter". Page titles are now just the page.
- **Left alone on purpose:** CSS `filter`, `.filter()`, the /works and /blog filter controls, the
  repo name `N0-filtr`, `package.json`'s `"name": "nofilter"` (internal, changing it churns the
  lockfile), quoted words of Sayandeep's in comments, and these decision entries, which record what
  was true when they were written.
- **Not fixable in code:** `app/opengraph-image.png` bakes `NO FiLTER` and the old description into
  pixels. `scripts/brand-assets.mjs` now writes `NO FiLTERR` and the new line; run `npm run
  brand:assets` to regenerate it (needs node_modules and Playwright's browser). The alt text is
  already updated. `public/media/showreel-placeholder.webm` is a recording of the old page and may
  show the old navbar wordmark; T10.2 replaces it anyway.

**The copy.** Written with the unslop and frontend-design skills: plain words, British spelling,
no em dashes in new prose, no claims the content cannot back. Facts that had gone stale were fixed
on the way: "twelve" products is thirteen since D-067; "every case study ends in a repository" is
false for TomeVoice (Play only, D-067); "all of them running" was false for the three archived
works; the 404 said four of five menu pages were unbuilt.

| Slot | Was | Is |
|---|---|---|
| Home `<title>` | No Filter | Nofilterr — design and engineering studio |
| Meta description | A studio for work that does not need softening. | Nofilterr designs and builds apps, websites and software in Kolkata, India. Makers of TomeVoice, the Android app that reads any book aloud, offline. |
| Hero | Design and build / with nothing lost | Drawn and built / by one team (`built` selected; "by the same hands" measured 795px and ran into the ring) |
| Hero rail | 0→1 design and engineering for founders who ship | Product design and engineering from Kolkata |
| Works intro | We draw it, we build it, we deploy it. The same hands do all three. | Thirteen products, each designed, built and shipped here. The first is the one we sell. |
| Footer tagline | No filter between the idea and the thing | Nothing lost between the idea and the thing |
| /about lead | No Filter designs and builds software. … | Nofilterr designs, builds and ships software. The person who draws a screen is the person who ships it. |
| /about wall | no filter is the work | nofilterr is the work |
| Service headlines | tonik's five ("Where data meets delight", "Turning browsers into believers", "Minus the equity sacrifice", …) | Ours, each a concrete claim the page backs up |
| App Development | Three of the twelve install…; featured Solidus | Four of thirteen, named; featured TomeVoice |
| Work summaries | dash-joined spec lists | Two plain sentences each, same facts |
| CTA block | Get in touch. | Start a project. |
| Contact submit | Submit a form | Open as an email (it opens a mailto) |

Kept because they were already right: the /about hero heading, the five habits (one body
tightened), *"Six services. No handover between any of them."*, the industry pages, the service
FAQs (one question reworded to match its new headline), the case-study bodies and the blog posts.
The legal pages keep their substance; only titles and descriptions changed.

## D-069 · 2026-12-11 · TomeVoice Premium is ₹499, for life; /apps says whose business it is

**Context.** BillDesk sent the Google Play merchant application (2612018741) back on 11 Dec 2026
asking, among other things, for the products sold to be clearly defined and for the brand to be
shown to belong to the applicant. `/apps` said Premium's price was "announced at launch" and
listed nothing it unlocks.

**Decision.**

- **Price:** ₹499 in India, one-time, for life (Sayandeep, 11 Dec). `APPS[0].premium.price` is
  `'₹499'`, so `/apps` prints "Price in India: ₹499, one-time, including applicable taxes".
  The Play Console product gets the same price when it is created.
- **Contents:** the thirteen features of TomeVoice's own Premium screen (`PremiumFeature` in
  `app/lib/premium.dart`), same order, same words. Change both together.
- **Whose business:** `/apps` opens with "Nofilterr Agency is the business name of Subham
  Mistry", matching the Google payments profile (Individual, Subham Mistry) and `/terms`.

Asked for by Sayandeep, 2026-12-11. Built from the TomeVoice repo session (Opus 5.5).

## D-070 · 2026-12-16 · Findable by AI search: robots, sitemap, llms.txt, IndexNow

**Context.** On 16 Dec 2026 ChatGPT was asked "What is Nofilterr, the studio in Kolkata?" and
two "studio in Kolkata" questions (temporary chats; the pages it read were taken from its
conversation JSON). It found nothing about the studio, and said it had "no reliable public
listing". The site had no `/robots.txt`, `/sitemap.xml` or `/llms.txt` (all 404), and ChatGPT's
web search leans on Bing's index. The Kolkata questions were answered from directories
(GoodFirms, DesignRush, Sortlist) and from other studios' home pages.

**Decision.**

- `app/robots.ts`: every crawler allowed, AI crawlers included; `/probe` kept out.
- `app/sitemap.ts`: made from `WORKS`, `SERVICES_FULL`, `INDUSTRIES_FULL` and `POST_BODIES`,
  the same lists the routes come from.
- `app/llms.txt/route.ts`: the studio in plain text (llmstxt.org), also made from those lists.
  TomeVoice's line is written there by hand, because its case study says "free on Google Play"
  and the store page is not public yet. An assistant repeats what it reads.
- The site's JSON-LD is now `Organization` + `ProfessionalService`, with the city only (Kolkata,
  as the footer prints it; the street address stays on `/contact`, D-066), the services as
  offers, and `knowsAbout` from the keywords.
- `.github/workflows/indexnow.yml`: after each Vercel production deploy (GitHub
  `deployment_status`), every sitemap URL is sent to IndexNow. The key file is
  `public/1b6fe9d525431729497bf52f725243ab.txt`; IndexNow keys are public by design.

Not in code, for Sayandeep to approve one by one: Bing Webmaster Tools, and free profiles on
GoodFirms, DesignRush, Sortlist, Clutch and Google Business Profile.

Built from the TomeVoice repo session (Opus 5.5), at Sayandeep's request.
