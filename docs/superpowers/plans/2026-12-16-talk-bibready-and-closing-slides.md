# Bibready and closing slides Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the draft Bibready slides with five finished slides, add tools, bibliography and thanks slides, and add a laptop mockup, all in the Garaje de Ideas look.

**Architecture:** Each slide is its own client component in `src/talks/prototipar-con-ia/slides/`, copying the patterns of the finished light slides (`Aula.tsx`, `AulaProyecto1.tsx`, `NespressoDatos.tsx`). A new `LaptopShell` mirrors `PhoneShell`. Slides are registered in `deck.ts` and `slides/index.ts`.

**Tech Stack:** Next.js 15, React, Tailwind v4, GSAP (via `Beat`), R3F (via `ChromeAsciiScene`).

**Spec:** `docs/superpowers/specs/2026-12-16-talk-bibready-and-closing-slides-design.md` (all copy and values come from it).

## Global Constraints

- Root of every new slide: `GIF_SLIDE`; content padding top `pt-[calc(2.5vh+var(--garaje-logo-h)+…)]`.
- All on-screen text in Spanish, exactly as in the spec.
- New `deck.ts` entries: `theme: "light"`, no `draft`.
- Links: `target="_blank" rel="noopener noreferrer"`, styled like `AulaProyecto1.tsx`'s link.
- Numbers with Spanish thousands separators: `+10.000`, `+2.500`, `+800`.
- No commits: Adrià reviews the slides before anything is committed.
- Components are presentational; there is no component test setup. Verification per task is `npx tsc --noEmit` and `npm test` (includes `nav.test.mjs`).

## Review Focus

- Short or 4:3 screens: the laptop is sized by height like the phone (`height: min(100%, …)` + aspect ratio) so it never overflows; text column stays readable.
- Stepping backwards into Tracción shows all three figures at once (`Beat` handles `instant`); stepping forward from it to the next slide needs exactly 3 presses after arrival.
- Video not loaded yet: poster shows; behind it the screen colour is white (`#fff`), not a gap.
- Tools slide with one extra item added later: columns grow without overlapping the footer area.
- Overview page (`/talks/prototipar-con-ia`): new slugs appear under sections "Bibready" and "Cierre"; no slug without a component (covered by `npm test` / `nav.test.mjs` if it checks registration, otherwise by `tsc` on `index.ts`).

---

### Task 1: LaptopShell

**Files:**
- Create: `src/components/talk/LaptopShell.tsx`

**Interfaces:**
- Produces: `export const LAPTOP_W = 1216; export const LAPTOP_H = 735;` and
  `export function LaptopShell(props: { children: React.ReactNode; className?: string; style?: React.CSSProperties; screenColor?: string; url?: string }): JSX.Element`.
  Children fill the area *below* the drawn browser bar, which has aspect 16:9 at full screen width. `url` is the address shown in the bar (default `"bibready.com"`).

- [ ] **Step 1:** Measure the transparent screen opening of `public/images/talks/prototipar-con-ia/macbook.png` (first/last alpha-0 column and row along the screen's middle lines). Convert to percentage insets of 1216 × 735.
- [ ] **Step 2:** Implement `LaptopShell`: PNG on top (`z-20`, `pointer-events-none`, `aria-hidden`), content box under it with the measured insets (extended ~0.15 % under the bezel), rounded top corners. Inside the box, top to bottom: black menu-bar strip (3.8 % of screen height), light toolbar (three dots `#ff5f57 #febc2e #28c840`, rounded address field with `url`) filling the rest of the band, then a 16:9 region for `children`. The band's total height is the screen height minus the 16:9 region.
- [ ] **Step 3:** Run `npx tsc --noEmit`. Expected: no errors.

### Task 2: Bibready slides

**Files:**
- Rewrite: `src/talks/prototipar-con-ia/slides/Bibready.tsx`, `BibreadyMvp.tsx`
- Create: `slides/BibreadyProblema.tsx`, `slides/BibreadyTraccion.tsx`, `slides/BibreadyOrganizadores.tsx`
- Delete: `slides/BibreadyIdea.tsx`, `slides/BibreadyProducto.tsx`
- Modify: `src/talks/prototipar-con-ia/deck.ts`, `slides/index.ts`

**Interfaces:**
- Consumes: `LaptopShell` (Task 1); `Beat`, `Beats` from `@/components/talk/Beat`; `GIF_SLIDE`, `GIF_HALO`, `GIF_ASCII_SOFT`.

- [ ] **Step 1:** `Bibready.tsx`: copy `Aula.tsx`, text `"04"`, h1 `BIBREADY`, sub `Un marketplace para traspasar dorsales de carreras.`
- [ ] **Step 2:** `BibreadyProblema.tsx` and `BibreadyMvp.tsx`: text slides with the spec's eyebrow, h1 and points, sizes from `AulaProyecto1.tsx`.
- [ ] **Step 3:** `BibreadyTraccion.tsx`: `<Beats count={3}>`, three figures in a row, each in `<Beat at={1..3}>`; footnote `Datos de diciembre de 2026`.
- [ ] **Step 4:** `BibreadyOrganizadores.tsx`: `AulaProyecto1.tsx` layout with `LaptopShell` (video `/videos/talks/bibready-dashboard.mp4`, poster `/images/talks/bibready-dashboard-poster.jpg`, `aria-label="Grabación del panel de Bibready para organizadores"`), the spec's copy and a `bibready.com ↗` link to `https://bibready.com`.
- [ ] **Step 5:** Update `deck.ts` and `index.ts` for slugs `bibready`, `bibready-problema`, `bibready-mvp`, `bibready-traccion`, `bibready-organizadores` (section `Bibready`); delete the two old components.
- [ ] **Step 6:** Run `npx tsc --noEmit` and `npm test`. Expected: no errors, all tests pass.

### Task 3: Closing slides

**Files:**
- Create: `slides/Herramientas.tsx`, `slides/Bibliografia.tsx`
- Rewrite: `slides/Gracias.tsx`
- Modify: `deck.ts`, `slides/index.ts`

**Interfaces:**
- Consumes: `QR` from `@/components/talk/QR` (`path="/"`).

- [ ] **Step 1:** `Herramientas.tsx`: h1 + three columns with the spec's lists and the one-line definition under "Entornos de agentes".
- [ ] **Step 2:** `Bibliografia.tsx`: h1 + the seven entries in the spec's order; book titles italic.
- [ ] **Step 3:** `Gracias.tsx`: `Gracias`, `¿Preguntas?`, link `adriacompte.com` → `https://adriacompte.com`, `QR path="/"`.
- [ ] **Step 4:** `deck.ts`: `herramientas`, `bibliografia`, `gracias` with section `Cierre`; register in `index.ts`.
- [ ] **Step 5:** Run `npx tsc --noEmit` and `npm test`. Expected: no errors, all tests pass.
