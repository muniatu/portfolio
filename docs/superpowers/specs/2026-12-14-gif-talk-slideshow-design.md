# GIF talk: "Prototipar con IA" as a slideshow inside the portfolio

**Date:** 2026-12-14
**Branch:** `feature/gif-talk` (cut from `origin/master`)
**Deadline:** the talk is Thursday 2026-12-17

## Intent

Adrià is speaking at Get Inspired Fest (GIF), an online afterwork run by Garaje de ideas for a Spanish-speaking community of about 6,000 UX and product designers. The talk is about prototyping with AI.

Instead of a PowerPoint, the presentation is a working website inside the portfolio. The medium makes the argument: the slideshow is itself a coded prototype, it holds a live prototype the audience uses on their phones, and it shows the numbers that prototype produces while they use it.

## The story (Adrià's, in his order)

1. **Hola.** Who he is and his experience as a designer.
2. **Softonic.** How he got into prototyping: testing ideas without building them, with fake products and fake user flows that measured interest.
3. **Design sprints.** How he learned about them and what they mean to him, leading to the Nespresso sprint.
   - **The prototype.** The fully working Nespresso prototype sits in a slide. He shares it and the audience uses it.
   - **The dashboard.** The next slide shows the quantitative data from what the audience just did. The point: complex coded prototypes give better qualitative findings, and now even simple ones can be wired to quantitative data.
4. **Aula.** At LCI and LABASAD, AI is the main high-fidelity prototyping tool. Two or three student projects.
5. **Bibready.** From idea, to MVP, to working product.

The talk is in Spanish. Most of the material is new and will arrive between now and Thursday; it is not in the portfolio today.

## Goals

- Each slide is a real page with its own URL.
- Slides can carry complex animation and WebGL experiments, not just text and images.
- The Nespresso prototype runs live inside a slide, with a QR code and a short link so the audience can open it on their phones.
- A dashboard slide shows what the audience did, starting from zero and updating while Adrià is on the slide.
- Adding, editing and reordering slides is quick, because content will keep changing until Thursday.
- It looks like part of the portfolio, not like a slide tool.

## Non-goals (for Thursday)

- Presenter notes, a presenter view or a timer.
- PDF or print export.
- A phone-optimized reading experience for the slides themselves. They must not break on a phone, but they are designed for a shared desktop screen.
- A link to the talk from the portfolio navigation.
- One continuous 3D scene that morphs across the whole deck (see Approaches).

## Anti-goals

- Anything that can fail live and take the deck with it. A broken experiment must stay inside its own slide.
- Audience numbers mixed into the portfolio's existing prototype statistics, or the other way round.
- A slide change that makes the presenter wait.

## Approaches

Three were considered.

**A. One MDX file per slide.** Text and a layout name per file, ordered by filename, special slides via components. Cheapest for changing words. Rejected after Adrià said he wants complex animations and WebGL experiments in the slides: timelines, staged reveals and 3D scenes want to be code, and MDX would get in the way.

**B. One React component per slide, with a kit around it. Chosen.** Every slide is a `.tsx` file with full freedom. Shared layouts keep simple slides to about ten lines. An order file lists the slides. Costs more than MDX for plain text slides, and reordering is an edit to the order file.

**C. An off-the-shelf slide tool (reveal.js, Slidev).** Fastest first slide, but it lives outside the Next.js site, cannot hold the prototype and dashboard as first-class pieces, and would not look like the portfolio. Rejected.

Inside B, each WebGL slide owns its own canvas. A single continuous scene across the deck was considered and set aside: it ties every slide to shared state and is too risky for the deadline. The frame stays mounted between slides, so a deck-level layer can be added later without restructuring.

## Design

### Where things live

```
src/talks/prototipar-con-ia/
  deck.ts                 ordered list: { slug, title, section, component }
  slides/                 one .tsx per slide
src/components/talk/      the frame and the kit (reusable by a future talk)
src/app/talks/prototipar-con-ia/
  layout.tsx              the frame; stays mounted between slides
  page.tsx                overview grid of every slide
  [slide]/page.tsx        one statically generated page per slide
```

URLs: `/talks/prototipar-con-ia` is the overview and `/talks/prototipar-con-ia/<slug>` is a slide, for example `/talks/prototipar-con-ia/nespresso-prototipo`. An unknown slug is a 404.

### The frame

- Full viewport, no scrolling. `ChromeOrNaked` treats anything under `/talks/` as naked, so no Nav, Footer, HeroCanvas or Lenis.
- Slides are fluid and fill the window (type sized with `clamp()` and viewport units), not a fixed 16:9 stage scaled to fit. Full-bleed canvases and animations need the real viewport.
- A thin progress indicator and the section name, quiet enough to ignore.
- Next and previous slides are prefetched.
- A short fade as each slide enters. Per CLAUDE.md, Framer Motion is for page transitions and GSAP for everything inside a slide. If the root `template.tsx` remounts or replays its fade-and-slide on every slide change, exclude `/talks/` from it.
- The wrapper carries `lang="es"` (the root `<html>` stays `en`).
- Pages are `noindex` for now and not linked from the site.

### Moving through the deck

- Next: Right arrow, Space, Page Down. Previous: Left arrow, Page Up. Presentation clickers send Page Up and Page Down.
- Home and End jump to the first and last slide. `F` toggles fullscreen. `Esc` or `O` opens the overview.
- Small arrow buttons in a corner for mouse and touch. No click-anywhere-to-advance, because interactive slides need their clicks.
- **Beats.** A slide can declare a number of beats. Next plays the following beat and only moves to the next slide once the beats run out; Previous steps back the same way. The URL does not change within a slide. Arriving at a slide by going backwards shows it in its final state.
- The Nespresso prototype runs in a same-origin iframe, which swallows key presses once clicked. The frame also listens for the navigation keys on the iframe's document so the arrows keep working after Adrià touches the prototype.

### The kit

Layouts: `TitleSlide`, `SectionSlide` (chapter divider), `StatementSlide` (one big sentence), `MediaSlide` (image or video, full-bleed or contained, optional caption), `SplitSlide` (text beside media).

Pieces: `Beat` (reveals its children from a given beat onward, with a GSAP entrance), a `useBeat()` hook for slides that drive their own timeline, `Scene` (lazy-loaded R3F canvas wrapper, `next/dynamic` with `ssr: false`, with an error boundary so a failing scene leaves a blank background rather than a crashed slide), `QR`, `PhoneFrame`, `LiveDashboard`.

Visual language is the portfolio's: dark background, Playfair Display for display type, Geist for text, the existing accent color, the film grain.

### The prototype slide

- `PhoneEmbed` today includes English captions written for the case study. The phone-and-iframe part is extracted into a bare `PhoneFrame` that both `PhoneEmbed` and the slide use, so the case study is unchanged.
- The phone is sized by viewport height so the whole device fits on screen.
- Beside it: a QR code and a short typed link, `adriacompte.com/gif` (see Short links below).

### Talk counters

The prototype already reports events through `trackEvent()` to `POST /api/proto-events`, which increments fields in the Redis hash `nespresso:events`. Events are deduped once per browser through localStorage.

- **Session.** When a prototype page loads with `?s=<session>`, the session is remembered for that tab (sessionStorage), so it survives navigation inside the prototype. `trackEvent` then sends `{ event, session }`.
- **Storage.** The API validates the session against an allowlist and writes to `nespresso:events:<session>`. No session means today's behavior, untouched. Allowed sessions: `gif` (the talk) and `ensayo` (rehearsal).
- **Dedupe.** Session events use their own localStorage prefix, so someone who has visited the case study before still counts in the room, and each device counts once per event. Rates stay at or below 100%.
- **Denominator.** A new event, `prototype_opened`, fires once per device when a prototype page loads within a session. It replaces `article_viewed` as the baseline for the talk dashboard.
- **The presenter counts.** The prototype embedded in the slide loads with the deck's session, so Adrià's laptop is one device in the numbers and his on-stage taps show up like anyone else's. Excluding him would need a third "tracked nowhere" mode for little gain.
- **Where it runs.** Adrià presents from production (`adriacompte.com`) and rehearses there too. The branch must be merged and deployed before Thursday, and content changes after that need a deploy.
- **Which session the deck uses.** The session is chosen by the deck's URL, not by the deployment. The default is `gif`. Opening the deck with `?s=ensayo` switches the whole deck to rehearsal: the frame keeps that parameter through every slide change and the overview, the embedded prototype and the dashboard use `ensayo`, and the QR code and typed link point to `/gif-ensayo` instead of `/gif`. Rehearsal taps therefore never reach the live numbers, on any deployment. A visible "ensayo" marker in the frame shows which mode the deck is in.
- **Short links.** `/gif` redirects to `/projects/nespresso-color-filter/homepage?s=gif` and `/gif-ensayo` to the same page with `?s=ensayo`. The QR code encodes the current origin plus the short path.
- **Emptying the counters.** If the `gif` counters hold anything before the talk, delete the key `nespresso:events:gif` in the Upstash console. There is no reset endpoint.
- **Load.** One Redis write per event, as today; dedupe bounds it to a handful per phone. This assumes a live audience in the hundreds and a plan that allows tens of thousands of commands in a day. Attendance and the plan's limits are unconfirmed; if either is far off, writes would need rethinking before Thursday.
- **Reading.** `GET /api/proto-stats?s=<session>` returns the same shape as `getProtoStats()` plus `prototypeOpened`. It is cached at the CDN for two seconds, so the number of Redis reads does not grow with the number of people who open the dashboard slide.
- **Local development.** There are no KV credentials locally. Without them, session counters are kept in memory so the whole loop (open prototype, tap, watch the dashboard) can be tested on localhost.

### The dashboard slide

`LiveDashboard` polls the stats endpoint every three seconds while the slide is on screen. In Spanish, at presentation size:

- one large number: people who opened the prototype
- four rates against that number: saw the coffee list, opened the filters, explored the subscription, reached checkout
- add-to-cart by color as bars in the existing rainbow order, using the swatches from `COLOR_GROUPS`
- numbers count up and bars grow when values change (GSAP), and a small "en directo" marker shows it is live

It has an empty state for zero and keeps the last good numbers if a request fails.

### First version of the deck

So the deck is usable from the first build and Adrià fills it in as material arrives:

- Every section of the story exists as slides with draft Spanish headlines taken from what he described. Draft copy and missing media are visibly marked as placeholders.
- Built for real: the frame, the kit, the overview, the prototype slide, the dashboard slide.
- Two worked examples to copy from: an opener with a WebGL scene, and one slide that uses beats with a GSAP timeline.

## Constraints

- Follow CLAUDE.md: server components by default, R3F always lazy-loaded with `ssr: false`, GSAP for in-slide motion, Framer Motion only for the page-level transition.
- `next.config.ts` sends `X-Frame-Options: SAMEORIGIN`; the prototype iframe is same-origin, so this is fine. The `/gif` redirect is added there.
- The repository has no test runner. Verification is `npm run lint`, `npm run build`, and exercising the deck in the browser, including the prototype-to-dashboard loop with the in-memory counters.
- No commit trailers (per CLAUDE.md). Adrià decides when to commit, push and deploy.

## Decisions Adrià made

- The story and its order; Spanish.
- A website slideshow inside the portfolio with one URL per slide.
- The working Nespresso prototype in a slide, shared with the audience, followed by a dashboard of quantitative data.
- The talk has its own counters starting from zero, a QR code on the prototype slide, and a dashboard that updates live.
- Approach B: React component per slide with a kit, because he wants complex animations and WebGL experiments.
- Don't build around existing portfolio material; most of the content will be new.
- He presents from production.

## Calls made in this document (not yet confirmed by Adrià)

- The URL path `/talks/prototipar-con-ia` and the short link `/gif`.
- Fluid full-viewport slides rather than a fixed 16:9 stage.
- Per-slide WebGL canvases rather than one continuous scene.
- Key bindings, corner arrows, no click-anywhere-to-advance.
- `prototype_opened` as the dashboard baseline; one count per device.
- Rehearsal through `?s=ensayo` on the deck URL; emptying counters through the Upstash console rather than a reset endpoint.
- The presenter's laptop counts as one device.
- One Redis write per event with no batching, on the assumption of an audience in the hundreds.
- `noindex` and unlinked until he decides to publish it.
- A first deck of draft headlines and marked placeholders, plus two worked examples.
- Adding the `qrcode` package to draw the QR code.

## Left to the builder

- How slide components are loaded from `deck.ts` (static map or dynamic imports).
- The exact entrance animation of the frame and the styling of progress, arrows and overview.
- The internals of beats (context shape, how a slide registers its count).
- How many placeholder slides each section starts with (roughly 14 to 18 in total).
- What the example WebGL opener shows; it is an example to be replaced or kept.
