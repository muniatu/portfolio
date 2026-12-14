# GIF Talk Slideshow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Spanish slideshow at `/talks/prototipar-con-ia/<slide>` inside the portfolio, with the live Nespresso prototype in one slide and a live dashboard of the audience's taps in the next.

**Architecture:** One React component per slide, listed in an order file. A client frame in the route's layout stays mounted between slides and owns navigation, beats and the rehearsal switch. The prototype's existing telemetry gains a session so talk numbers are stored apart from the portfolio's.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind v4, GSAP (in-slide motion), Framer Motion (slide entrance only), React Three Fiber (lazy, `ssr: false`), Upstash Redis over REST, `qrcode`.

**Spec:** `docs/superpowers/specs/2026-12-14-gif-talk-slideshow-design.md`

## Global Constraints

- All slide copy is Spanish. The frame wrapper carries `lang="es"`.
- R3F is always loaded with `next/dynamic` and `ssr: false`. GSAP for motion inside a slide; Framer Motion only for the slide entrance.
- Server components by default; `"use client"` only where needed.
- Sessions are exactly `gif` and `ensayo`. No session means today's behavior, byte for byte: hash `nespresso:events`, dedupe prefix `nespresso-evt:`.
- The case study page `/projects/nespresso-color-filter` must look and behave as it does today.
- Talk pages are `noindex` and not linked from `Nav`.
- Next 16: route `params` is a Promise. `next lint` no longer exists and the repo has no ESLint config, so `npm run lint` is not a check. The checks are `npm test`, `npx tsc --noEmit`, `npm run build`, and the browser.
- Do not commit unless Adrià asks. No commit trailers.
- Draft copy states only what Adrià said in the brief or what the portfolio already says. No invented facts, names or numbers.

## Review Focus

1. **A key press after clicking inside the prototype.** Arrows and Page Up/Down must still move the deck. Checked in Task 4.
2. **Opening a mid-deck slide URL directly, or refreshing on it.** It renders at beat 0 with working keys and correct progress. Checked in Task 2.
3. **The stats request failing mid-talk.** The dashboard keeps the last good numbers and recovers on the next poll. Checked in Task 4.
4. **A WebGL scene that throws, or a browser without WebGL.** The slide's text still shows and navigation still works. Checked in Task 3.
5. **A held key or a double-clicking clicker.** `event.repeat` is ignored and two fast presses advance exactly two steps. Checked in Task 2.

---

## File Structure

```
src/lib/proto/session.ts                    session allowlist, hash key, dedupe prefix, active-session reader
src/lib/proto/session.test.mjs
src/lib/proto/events.ts                     (modify) prototype_opened, session-aware trackEvent
src/lib/proto/kv.ts                         (modify) in-memory store in development
src/lib/proto/stats.ts                      (modify) session argument, prototypeOpened
src/app/api/proto-events/route.ts           (modify) POST accepts session; GET returns stats
src/components/projects/nespresso/PrototypeShell.tsx   (modify) fires prototype_opened
src/components/projects/nespresso/PhoneFrame.tsx       bare phone + iframe
src/components/projects/nespresso/PhoneEmbed.tsx       (modify) uses PhoneFrame
next.config.ts                              (modify) /gif and /gif-ensayo redirects
src/components/ui/ChromeOrNaked.tsx         (modify) /talks/ is naked
src/app/template.tsx                        (modify) no fade-and-slide under /talks/

src/components/talk/nav.ts                  pure step logic
src/components/talk/nav.test.mjs
src/components/talk/DeckContext.tsx         context, useDeck, useBeats
src/components/talk/DeckFrame.tsx           keys, chrome, prefetch, slide entrance
src/components/talk/layouts.tsx             TitleSlide, SectionSlide, StatementSlide, MediaSlide, SplitSlide
src/components/talk/Beat.tsx
src/components/talk/Placeholder.tsx
src/components/talk/Scene.tsx               lazyScene + error boundary
src/components/talk/QR.tsx
src/components/talk/LiveDashboard.tsx

src/talks/prototipar-con-ia/deck.ts         ordered slide metadata
src/talks/prototipar-con-ia/slides/index.ts slug → component
src/talks/prototipar-con-ia/slides/*.tsx    one per slide
src/talks/prototipar-con-ia/scenes/*.tsx    R3F scenes (lazy chunks)

src/app/talks/prototipar-con-ia/layout.tsx
src/app/talks/prototipar-con-ia/page.tsx            overview
src/app/talks/prototipar-con-ia/[slide]/page.tsx
src/app/talks/prototipar-con-ia/[slide]/error.tsx
```

One deviation from the spec: the stats read lives at `GET /api/proto-events?s=<session>` rather than a separate `/api/proto-stats`. In development the counters are held in memory, and two route files are not guaranteed to share module state; one file is.

---

### Task 1: Sessions in the prototype telemetry

**Files:**
- Create: `src/lib/proto/session.ts`, `src/lib/proto/session.test.mjs`
- Modify: `package.json`, `src/lib/proto/events.ts`, `src/lib/proto/kv.ts`, `src/lib/proto/stats.ts`, `src/app/api/proto-events/route.ts`, `src/components/projects/nespresso/PrototypeShell.tsx`, `next.config.ts`

**Interfaces:**
- Produces:
  - `PROTO_SESSIONS = ["gif", "ensayo"] as const`, `type ProtoSession`
  - `parseSession(value: unknown): ProtoSession | null` (exact match only)
  - `eventsHashFor(session: ProtoSession | null): string`
  - `dedupePrefixFor(session: ProtoSession | null): string`
  - `readActiveSession(): ProtoSession | null` (browser only: `?s=` wins and is saved to sessionStorage key `nespresso-session`; otherwise the saved value)
  - `getProtoStats(session?: ProtoSession | null): Promise<ProtoStats>` with `totals.prototypeOpened: number`
  - `GET /api/proto-events?s=<session>` → `ProtoStats` JSON
  - `ProtoEvent` gains `"prototype_opened"`

`session.ts` must have no value imports, so Node can load it directly in the test.

- [ ] **Step 1: Add the test script.** In `package.json`: `"test": "node --experimental-strip-types --test \"src/**/*.test.mjs\""`.

- [ ] **Step 2: Write the failing tests** in `src/lib/proto/session.test.mjs`:

```js
import test from "node:test";
import assert from "node:assert/strict";
import { parseSession, eventsHashFor, dedupePrefixFor } from "./session.ts";

test("parseSession accepts only the two sessions", () => {
  assert.equal(parseSession("gif"), "gif");
  assert.equal(parseSession("ensayo"), "ensayo");
  for (const bad of ["GIF", "gif ", "", "foo", "gif:x", null, undefined, 1, {}]) {
    assert.equal(parseSession(bad), null);
  }
});

test("no session keeps today's keys", () => {
  assert.equal(eventsHashFor(null), "nespresso:events");
  assert.equal(dedupePrefixFor(null), "nespresso-evt:");
});

test("a session gets its own keys", () => {
  assert.equal(eventsHashFor("gif"), "nespresso:events:gif");
  assert.equal(dedupePrefixFor("ensayo"), "nespresso-evt:ensayo:");
});
```

- [ ] **Step 3: Run `npm test`.** Expected: FAIL, cannot find `./session.ts`.

- [ ] **Step 4: Implement `session.ts`** with the five exports above. Run `npm test`. Expected: 3 passing.

- [ ] **Step 5: Make `trackEvent` session-aware** in `events.ts`. Add `"prototype_opened"` to `ProtoEvent` and `ALLOWED_EVENTS`. `trackEvent` reads `readActiveSession()`, dedupes under `dedupePrefixFor(session) + event`, and posts `{ event, session }` (no `session` field when null). Keep `EVENTS_HASH` exported for existing callers.

- [ ] **Step 6: Development memory store** in `kv.ts`. When KV is not configured and `process.env.NODE_ENV === "development"`, `hincrby` and `hgetall` read and write a `Map` kept on `globalThis`. In production without KV, behavior is unchanged (no-op, `{}`).

- [ ] **Step 7: Stats.** `getProtoStats(session = null)` reads `eventsHashFor(session)` and adds `prototypeOpened` from field `prototype_opened`. It reads the hash whenever KV is configured or the memory store is active. `PrototypeStats.tsx` keeps calling it with no argument.

- [ ] **Step 8: API route.**
  - `POST`: a `session` field that is present but not valid → 400. `prototype_opened` without a session → 400. Otherwise increment in `eventsHashFor(session)`. Remove the early 204 for "not configured" so the development memory store receives writes; `hincrby` already no-ops in production without KV.
  - `GET`: `?s=` must parse to a session, else 400. Responds with `getProtoStats(session)` and `Cache-Control: public, s-maxage=2, stale-while-revalidate=5`.

- [ ] **Step 9: Fire `prototype_opened`.** In `PrototypeShell`, one effect on mount: if `readActiveSession()` is not null, `trackEvent("prototype_opened")`.

- [ ] **Step 10: Redirects** in `next.config.ts`, both `permanent: false`: `/gif` → `/projects/nespresso-color-filter/homepage?s=gif`, `/gif-ensayo` → same with `?s=ensayo`.

- [ ] **Step 11: Verify against the dev server** (start it with the `portfolio-dev` launch config):

```bash
curl -s -o /dev/null -w "%{http_code}\n" -X POST localhost:3000/api/proto-events -H "Content-Type: application/json" -d '{"event":"prototype_opened","session":"ensayo"}'   # 204
curl -s -o /dev/null -w "%{http_code}\n" -X POST localhost:3000/api/proto-events -H "Content-Type: application/json" -d '{"event":"prototype_opened"}'                       # 400
curl -s -o /dev/null -w "%{http_code}\n" -X POST localhost:3000/api/proto-events -H "Content-Type: application/json" -d '{"event":"cart_opened","session":"nope"}'            # 400
curl -s "localhost:3000/api/proto-events?s=ensayo"     # totals.prototypeOpened is 1
curl -s "localhost:3000/api/proto-events?s=gif"        # totals.prototypeOpened is 0
curl -s -o /dev/null -w "%{http_code}\n" "localhost:3000/api/proto-events"            # 400
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" localhost:3000/gif-ensayo    # 307 …/homepage?s=ensayo
```

Then in the browser: open `/gif-ensayo`, add a capsule to the cart, and confirm the `ensayo` stats show `prototypeOpened` incremented and one `add_to_cart` color. Open `/projects/nespresso-color-filter` and confirm it renders as before.

---

### Task 2: The frame and the routes

**Files:**
- Create: `src/components/talk/nav.ts`, `nav.test.mjs`, `DeckContext.tsx`, `DeckFrame.tsx`; `src/talks/prototipar-con-ia/deck.ts`, `slides/index.ts`, two stub slides; the four files under `src/app/talks/prototipar-con-ia/`
- Modify: `src/components/ui/ChromeOrNaked.tsx`, `src/app/template.tsx`

**Interfaces:**
- Consumes: `parseSession`, `ProtoSession` from Task 1.
- Produces:
  - `deck.ts`: `type SlideMeta = { slug: string; title: string; section: string; draft?: boolean }`, `TALK_BASE = "/talks/prototipar-con-ia"`, `TALK_TITLE = "Prototipar con IA"`, `slides: SlideMeta[]`
  - `slides/index.ts`: `slideComponents: Record<string, React.ComponentType>`
  - `nav.ts`: `step(dir: 1 | -1, pos: { index: number; beat: number }, beats: number, slideCount: number): { kind: "beat"; beat: number } | { kind: "slide"; index: number; enterAt: "first" | "last" } | { kind: "none" }`
  - `DeckContext.tsx`: `useDeck(): { slides: SlideMeta[]; index: number; beat: number; instant: boolean; session: ProtoSession; next(): void; prev(): void; hrefFor(slug?: string): string; handleKey(e: KeyboardEvent, fromIframe?: boolean): void }` and `useBeats(count: number): number`
  - `index` is `-1` on the overview. `beat` runs from `0` (initial state) to `count` (everything shown). `instant` is true when the slide was entered backwards, so reveals skip their animation.
  - `session` is `"ensayo"` only when the deck URL has `?s=ensayo`, otherwise `"gif"`. `hrefFor` appends `?s=ensayo` in rehearsal.

- [ ] **Step 1: Write the failing tests** in `nav.test.mjs`:

```js
import test from "node:test";
import assert from "node:assert/strict";
import { step } from "./nav.ts";

test("next plays remaining beats before leaving the slide", () => {
  assert.deepEqual(step(1, { index: 2, beat: 0 }, 2, 5), { kind: "beat", beat: 1 });
  assert.deepEqual(step(1, { index: 2, beat: 2 }, 2, 5), { kind: "slide", index: 3, enterAt: "first" });
});

test("previous unwinds beats, then enters the previous slide at its end", () => {
  assert.deepEqual(step(-1, { index: 2, beat: 1 }, 2, 5), { kind: "beat", beat: 0 });
  assert.deepEqual(step(-1, { index: 2, beat: 0 }, 2, 5), { kind: "slide", index: 1, enterAt: "last" });
});

test("the ends of the deck do nothing", () => {
  assert.deepEqual(step(1, { index: 4, beat: 0 }, 0, 5), { kind: "none" });
  assert.deepEqual(step(-1, { index: 0, beat: 0 }, 0, 5), { kind: "none" });
});

test("from the overview, next opens the first slide", () => {
  assert.deepEqual(step(1, { index: -1, beat: 0 }, 0, 5), { kind: "slide", index: 0, enterAt: "first" });
  assert.deepEqual(step(-1, { index: -1, beat: 0 }, 0, 5), { kind: "none" });
});
```

- [ ] **Step 2: Run `npm test`.** Expected: FAIL, cannot find `./nav.ts`.

- [ ] **Step 3: Implement `step`.** Run `npm test`. Expected: all passing.

- [ ] **Step 4: `deck.ts` and two stub slides** (`hola`, `gracias`) registered in `slides/index.ts`.

- [ ] **Step 5: `DeckContext.tsx` and `DeckFrame.tsx`.** `DeckFrame` props: `{ basePath: string; title: string; slides: SlideMeta[]; children: React.ReactNode }`.
  - Root element: `fixed inset-0 overflow-hidden`, `lang="es"`, background `var(--color-background)`.
  - Keys on `window` `keydown`, ignoring `event.repeat`, modifier combinations, and targets that are inputs or contenteditable: Right/Space/PageDown next; Left/PageUp previous; Home/End first/last; `f` fullscreen toggle; `o` or Escape overview. With `fromIframe`, only the arrows and PageUp/PageDown act.
  - Beat state resets on pathname change. On a `slide` result with `enterAt: "last"`, the next slide starts at its registered beat count with `instant: true`.
  - `router.prefetch` for the previous and next slide.
  - Chrome: progress bar, section name, slide number, corner previous/next buttons, a "BORRADOR" tag when the slide's `draft` is true, an "ENSAYO" tag in rehearsal.
  - Children wrapped in a Framer Motion `div` keyed by pathname: opacity 0 → 1 over 0.35s.

- [ ] **Step 6: Routes.**
  - `layout.tsx`: metadata `{ title: TALK_TITLE, robots: { index: false, follow: false } }`; renders `<Suspense><DeckFrame …>{children}</DeckFrame></Suspense>` (the frame uses `useSearchParams`).
  - `[slide]/page.tsx`: `generateStaticParams` from `slides`, `export const dynamicParams = false`, `generateMetadata` with the slide title, renders `slideComponents[slug]`.
  - `[slide]/error.tsx`: shows the slide title and "Esta diapositiva ha fallado" inside the frame.
  - `page.tsx`: overview grid grouped by section, each tile linking through `hrefFor`.

- [ ] **Step 7: Site chrome.** `ChromeOrNaked.isNaked` also returns true for `pathname === "/talks" || pathname.startsWith("/talks/")`. `template.tsx` renders children without the motion wrapper under `/talks/`.

- [ ] **Step 8: Verify in the browser.**
  - `/talks/prototipar-con-ia/hola` shows no Nav or Footer. Right arrow goes to `/talks/prototipar-con-ia/gracias`; Left returns.
  - Load `/talks/prototipar-con-ia/gracias` directly: progress shows the last slide and Left works (Review Focus 2).
  - Dispatch two `keydown` events back to back: the deck advances exactly two steps. Dispatch one with `repeat: true`: nothing happens (Review Focus 5).
  - `/talks/prototipar-con-ia/nope` is a 404.
  - With `?s=ensayo`, the tag shows and the parameter survives Right, Left and the overview.
  - Add a temporary mount log to `DeckFrame` and confirm it mounts once across several slide changes. If it remounts, move the enter-at-last flag to module scope. Remove the log.
  - `/` and `/projects/nespresso-color-filter` still have Nav, Footer and their page transition.

---

### Task 3: The kit and two worked examples

**Files:**
- Create: `src/components/talk/layouts.tsx`, `Beat.tsx`, `Placeholder.tsx`, `Scene.tsx`, `QR.tsx`; `src/components/projects/nespresso/PhoneFrame.tsx`; `src/talks/prototipar-con-ia/scenes/HolaScene.tsx`; slides `Hola.tsx`, `SoftonicProductosFalsos.tsx`
- Modify: `src/components/projects/nespresso/PhoneEmbed.tsx`, `package.json` (`qrcode`, `@types/qrcode`)

**Interfaces:**
- Consumes: `useDeck`, `useBeats` from Task 2.
- Produces:
  - `TitleSlide({ eyebrow?, title, subtitle?, children? })`, `SectionSlide({ number, title, lead? })`, `StatementSlide({ children, footnote? })`, `MediaSlide({ src?, kind?: "image" | "video", caption?, bleed?: boolean, placeholder?: string })`, `SplitSlide({ title, children, media })`. All fill the frame and size type with `clamp()` and viewport units.
  - `Beat({ at: number; children })`: hidden until `beat >= at`, GSAP entrance (opacity and a short rise), immediate when `instant`.
  - `Placeholder({ label: string })`: dashed box reading "FALTA: <label>".
  - `lazyScene(loader: () => Promise<{ default: React.ComponentType }>): React.ComponentType`: `next/dynamic` with `ssr: false`, wrapped in an error boundary that renders nothing.
  - `QR({ path: string; size?: number })`: client component; encodes `window.location.origin + path` as an inline SVG with `qrcode`'s `create()`, dark modules on a white rounded tile.
  - `PhoneFrame({ src, title?, className?, style?, onIframe?: (el: HTMLIFrameElement | null) => void })`: the mockup PNG with the iframe inset. Screen radius becomes `14.92% / 6.85%` so it scales with the frame (equal to today's 60px at 448px wide).

- [ ] **Step 1: Extract `PhoneFrame`** and rebuild `PhoneEmbed` on it with its captions and link unchanged. Verify `/projects/nespresso-color-filter` at desktop width: the phone looks the same and the prototype is usable.

- [ ] **Step 2: Layouts, `Beat`, `Placeholder`.** Portfolio language: `font-display` for display type, Geist for text, `--color-accent` sparingly.

- [ ] **Step 3: `Scene.tsx` and `QR.tsx`.** Install with `npm install qrcode` and `npm install -D @types/qrcode`.

- [ ] **Step 4: Example with beats, `SoftonicProductosFalsos.tsx`.** Three beats driven by one GSAP timeline through `useBeats(3)`: "Productos falsos.", "Flujos falsos.", "Interés real." Stepping back reverses the timeline.

- [ ] **Step 5: Example with WebGL, `Hola.tsx` and `scenes/HolaScene.tsx`.** `TitleSlide` over a full-bleed scene loaded through `lazyScene`. The scene is a self-contained R3F canvas (a slow field of points that reacts to the pointer). Title "Prototipar con IA", subtitle "Adrià Compte · Get Inspired Fest".

- [ ] **Step 6: Verify in the browser.**
  - `softonic-productos-falsos`: three Right presses reveal the three lines and the fourth changes slide. Left from the next slide lands with all three visible and no animation.
  - `hola`: the scene renders and there are no console errors.
  - Temporarily make `HolaScene` throw on render: the title still shows and Right still navigates (Review Focus 4). Revert.
  - `npx tsc --noEmit` passes.

---

### Task 4: The prototype slide and the dashboard

**Files:**
- Create: `src/components/talk/LiveDashboard.tsx`; slides `NespressoPrototipo.tsx`, `NespressoDatos.tsx`

**Interfaces:**
- Consumes: `PhoneFrame`, `QR`, `useDeck` (`session`, `handleKey`), `GET /api/proto-events?s=`, `ProtoStats`, `COLOR_GROUPS`.
- Produces: `LiveDashboard({ session: ProtoSession; intervalMs?: number })`, default 3000.

- [ ] **Step 1: `NespressoPrototipo.tsx`.** Phone on one side at `height: min(82dvh, 916px)` with `aspect-ratio: 448 / 916`, iframe `src` `/projects/nespresso-color-filter/homepage?s=<session>`. Beside it: "Pruébalo en tu móvil", the QR for `/gif` (or `/gif-ensayo` in rehearsal), and the typed link `adriacompte.com/gif`. On each iframe `load`, attach `keydown` on `iframe.contentWindow` calling `handleKey(e, true)`; detach on unmount.

- [ ] **Step 2: `LiveDashboard.tsx`.** Polls while mounted and the document is visible. Keeps the last good response when a request fails or returns non-200. Layout:
  - one large number with the label "personas han abierto el prototipo"
  - four rates against it: "vieron la lista de cafés", "abrieron los filtros", "exploraron la suscripción", "llegaron al checkout"; an em dash when the baseline is 0
  - "Añadidos al carrito, por color" as bars in `COLOR_GROUPS` order with their swatches
  - an "EN DIRECTO" marker
  - GSAP count-up on numbers and width tween on bars when values change
  - with a baseline of 0: "Esperando a los primeros valientes…" in place of the rates

- [ ] **Step 3: `NespressoDatos.tsx`.** Heading "Lo que acabáis de hacer, en datos" above `<LiveDashboard session={session} />`.

- [ ] **Step 4: Verify the loop in the browser, in rehearsal.**
  - Open `/talks/prototipar-con-ia/nespresso-prototipo?s=ensayo`. The QR and link show the rehearsal path. Use the prototype in the slide: open the coffee list, open the filters, add two colors to the cart.
  - Click inside the prototype, then press Right: the deck moves to `nespresso-datos` (Review Focus 1).
  - The dashboard shows 1 person, 100% for the list and filters, and two color bars.
  - In a second tab open `/gif-ensayo` in a mobile viewport and add a capsule: the dashboard updates within a few seconds without a reload. (Same browser profile shares localStorage, so use a private window to count as a second device.)
  - Stop the dev server for ten seconds, then restart it: the numbers stay on screen and polling resumes (Review Focus 3). The in-memory counters reset on restart; that is expected in development.
  - `/api/proto-events?s=gif` still reports zeros.

---

### Task 5: The first deck, and the full check

**Files:**
- Create: the remaining slides under `src/talks/prototipar-con-ia/slides/`
- Modify: `deck.ts`, `slides/index.ts`

**Interfaces:**
- Consumes: the kit from Task 3, the two slides from Task 4.

- [ ] **Step 1: Fill `deck.ts` in this order.** Every slide except `hola`, `nespresso-prototipo` and `nespresso-datos` has `draft: true`.

| Section | Slug | Kind | Draft content |
|---|---|---|---|
| Hola | `hola` | Title + WebGL | Prototipar con IA |
| Hola | `quien-soy` | Split | Adrià Compte: Senior Product Designer en Nespresso; antes UX Engineer en Softonic y HP; profesor en LCI Barcelona y LABASAD; construyendo Bibready. Placeholder: retrato |
| Softonic | `softonic` | Section 01 | Prototipar sin prototipos |
| Softonic | `softonic-productos-falsos` | Beats | Productos falsos. Flujos falsos. Interés real. |
| Softonic | `softonic-ejemplos` | Media | Placeholder: capturas de los experimentos de Softonic |
| Softonic | `softonic-aprendizaje` | Statement | Placeholder: qué aprendí midiendo interés antes de construir |
| Design sprints | `design-sprints` | Section 02 | Design sprints |
| Design sprints | `sprint-que-es` | Split | Un problema y una fecha límite. Placeholder: qué significa un sprint para mí |
| Design sprints | `nespresso-los-morados` | Statement | «¿Cuál es tu café favorito?» «Los morados.» |
| Design sprints | `nespresso-prototipo` | Bespoke | Task 4 |
| Design sprints | `nespresso-datos` | Bespoke | Task 4 |
| Design sprints | `nespresso-aprendizaje` | Statement | Cuando un prototipo cualitativo se vuelve cuantitativo. |
| Aula | `aula` | Section 03 | La IA en el aula: LCI Barcelona y LABASAD |
| Aula | `aula-proyecto-1` | Media | Placeholder: proyecto de estudiante 1 |
| Aula | `aula-proyecto-2` | Media | Placeholder: proyecto de estudiante 2 |
| Aula | `aula-proyecto-3` | Media | Placeholder: proyecto de estudiante 3 |
| Bibready | `bibready` | Section 04 | Bibready: de la idea al producto |
| Bibready | `bibready-idea` | Split | La idea. Placeholder |
| Bibready | `bibready-mvp` | Split | El MVP. Placeholder |
| Bibready | `bibready-producto` | Split | El producto. Placeholder |
| Cierre | `gracias` | Title | Gracias. adriacompte.com |

- [ ] **Step 2: Write the slides** with the layouts. Each is a short file. Missing media uses `Placeholder`.

- [ ] **Step 3: Full check.**
  - `npm test` passes; `npx tsc --noEmit` passes; `npm run build` succeeds and lists one static page per slide.
  - Walk the whole deck with Right from `hola` to `gracias`, then back with Left. No console errors.
  - The overview shows all 21 slides grouped by section and every tile opens its slide.
  - Resize to 1280×720 and 1920×1080: nothing clips or scrolls. At a mobile viewport nothing breaks.
  - `/`, `/projects/nespresso-color-filter` and `/lab` are unchanged.

- [ ] **Step 4: Hand over.** Tell Adrià what is real and what is placeholder, how to add a slide (a file in `slides/`, a line in `deck.ts`, a line in `slides/index.ts`), how to rehearse (`?s=ensayo`), and what he needs to do before Thursday: merge and deploy, rehearse once on production, and check that `nespresso:events:gif` is empty in Upstash.
