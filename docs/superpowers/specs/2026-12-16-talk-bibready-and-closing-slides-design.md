# Prototipar con IA: Bibready and closing slides

Date: 2026-12-16
Talk: `/talks/prototipar-con-ia` (Get Inspired Fest, LinkedIn Live, 17.12.2026)

## Intent

The talk tells one story: prototype to learn before you build. Softonic
(pretotyping, smoke tests), Nespresso (design sprints) and the students
(AI as the main prototyping tool) are done. Bibready is the last and most
personal case: the same method applied to Adrià's own company, from
interviews to an MVP to traction, and then to selling with prototypes.
After it, the talk closes with the tools, the sources and a thanks/Q&A.

The audience is designers watching a live stream. Every slide is in
Spanish and in the Garaje de Ideas (GIF) look used by the finished slides.

## Goals

- Replace the four draft Bibready slides (dark, placeholder copy) with five
  finished slides that tell the Bibready story.
- Add a tools slide, a bibliography slide and a single thanks + questions
  slide.
- Add a laptop mockup that matches the phone mockup, for showing desktop
  products.

## Non-goals

- The two unfinished student slides (`aula-proyecto-2`, `aula-proyecto-3`)
  and the shared dark layouts in `src/components/talk/layouts.tsx`. Leave
  both as they are.
- Making the dashboard interactive. It is a recording.
- Links on the bibliography slide. It is a reading list on screen.

## Anti-goals

- A slide that looks like the old dark templates, or like a generic
  template. Every slide must sit naturally next to `AulaProyecto1` and the
  Nespresso slides.
- Showing personal data. The dashboard recording already has Adrià's email
  covered; nothing new may reintroduce it.
- Inventing facts or numbers. Copy below uses only what Adrià said; where
  the copy is a proposal, it says so.

## Constraints

- Light GIF look: root element uses `GIF_SLIDE` from
  `src/components/talk/gif-style.ts` (grey `#e9e9e9`, ink `#0d0d0d`, Inter
  via `--font-talk`). Content starts below the Garaje logo:
  `pt-[calc(2.5vh+var(--garaje-logo-h)+…)]`, as in `AulaProyecto1.tsx` and
  `NespressoDatos.tsx`.
- Type scale and spacing copied from the finished slides, not invented:
  eyebrow, h1, sub and body sizes as in `AulaProyecto1.tsx`; slide title
  as in `NespressoDatos.tsx`.
- Adding a slide: component in `src/talks/prototipar-con-ia/slides/`, a line
  in `src/talks/prototipar-con-ia/deck.ts`, and an entry in
  `slides/index.ts` under the same slug (see the comment at the top of
  `deck.ts`). New slides get `theme: "light"` and no `draft` flag.
- The deck is presented with arrow keys (`DeckFrame`). Links on slides open
  in a new tab and must not change the slide.

## Approaches considered

1. **Each slide built on its own in the GIF look (chosen).** All 15 finished
   slides are built this way; only the drafts use the shared templates.
   Copying the finished slides' patterns keeps the new ones consistent.
2. **Restyle the shared templates in light grey and compose from them.**
   Less code per slide, but no finished slide uses them, so the new slides
   would drift from the rest, and the two student drafts still depend on
   the dark templates. Rejected.

Adrià picked approach 1.

## Running order

Replaces everything from `bibready` to `gracias` in `deck.ts`:

| # | slug | title (deck.ts) | section |
|---|------|-----------------|---------|
| 1 | `bibready` | Bibready | Bibready |
| 2 | `bibready-problema` | El problema | Bibready |
| 3 | `bibready-mvp` | El MVP | Bibready |
| 4 | `bibready-traccion` | Tracción | Bibready |
| 5 | `bibready-organizadores` | Vender antes de construir | Bibready |
| 6 | `herramientas` | Herramientas | Cierre |
| 7 | `bibliografia` | Bibliografía | Cierre |
| 8 | `gracias` | Gracias | Cierre |

`bibready-idea` and `bibready-producto` are removed (their components
deleted, their entries dropped from `deck.ts` and `index.ts`). `Bibready.tsx`,
`BibreadyMvp.tsx` and `Gracias.tsx` are rewritten in place.

## The slides

Adrià's facts are the source; the wording, including the items marked
*(proposal)*, was approved with this document on 2026-12-16. He will
adjust copy himself after seeing the slides.

### 1 · Bibready (chapter opener)

Same as `Aula.tsx`: a chrome ASCII **"04"** behind the title
(`ChromeAsciiScene` in a `SceneBoundary` with `FlatText` fallback,
`GIF_ASCII_SOFT` ink, `GIF_HALO` on the text).

- h1: **BIBREADY**
- sub: **Un marketplace para traspasar dorsales de carreras.** (from the
  existing draft)

### 2 · El problema

Text slide.

- eyebrow: `Bibready · El problema`
- h1: **Antes de construir, preguntamos**
- body, two points:
  - Entrevistamos a amigos corredores: todos se habían peleado para vender
    un dorsal de una carrera a la que no podían ir, o para comprar uno de
    segunda mano.
  - Y la evidencia ya estaba ahí: grupos de Facebook y de WhatsApp, y
    anuncios en Wallapop, llenos de dorsales.

No image. If Adrià later supplies anonymised screenshots of those groups
or listings, they can be added; not part of this build.

### 3 · El MVP

Text slide (Adrià has not supplied screenshots of the first landing).

- eyebrow: `Bibready · El MVP`
- h1: **Lo mínimo para probarlo**
- lead: Una landing con lo justo:
- three items:
  - Páginas de las carreras clave de Barcelona
  - Un sistema de alertas
  - Un chat

### 4 · Tracción

Three big figures in a row, label under each.

| figure | label |
|--------|-------|
| **+10.000** | usuarios registrados |
| **+2.500** | dorsales publicados |
| **+800** | dorsales vendidos |

- eyebrow: `Bibready · Tracción`
- h1: **La idea tenía tracción** *(proposal)*
- footnote, small and muted: **Datos de diciembre de 2026** *(proposal,
  approved: Adrià gave the figures on 2026-12-16 as current)*

Numbers use Spanish thousands separators (`10.000`, `2.500`). The three
figures appear one per arrow press using the deck's beats
(`useBeats` / `Beat.tsx`, as in `SprintQueEs.tsx`). No count-up animation.

All other new slides show their content at once (no beats).

### 5 · Vender antes de construir

Layout of `AulaProyecto1.tsx` (media left, text right, `md:flex-row`,
reserved media box so text never shifts, fade-in on mount), with the new
laptop in place of the phone.

- Media: `LaptopShell` (below) playing
  `/videos/talks/bibready-dashboard.mp4`, poster
  `/images/talks/bibready-dashboard-poster.jpg`; `autoPlay muted loop
  playsInline preload="auto"`, Spanish `aria-label`
  ("Grabación del panel de Bibready para organizadores").
- eyebrow: `Bibready · Organizadores`
- h1: **Vender antes de construir**
- body:
  - Para organizadores de carreras y festivales.
  - Les enseñamos un prototipo que funciona, aunque no todo esté
    construido.
  - Ven las funciones que nos piden antes de que existan, y construimos
    soluciones a medida.

- link under the body, styled like the Alçar slide's link
  (`AulaProyecto1.tsx`, `SITE_URL`): **bibready.com ↗**, opens
  `https://bibready.com` in a new tab. *(my call, to match Alçar)*

The laptop is wider than the phone, so the text column is narrower than
on the Alçar slide (whose text column is now `max-w-[32vw]`, in the
working tree); balance the two so the laptop reads as the hero.

### 6 · Herramientas

- eyebrow or h1: **Herramientas**
- three columns:

| Prototipar | Entornos de agentes | Skills |
|---|---|---|
| Claude (artifacts) | Claude Code | Superpowers |
| Paper | Cursor | frontend-design |
| Pencil | Codex | Impeccable |
| Figma Make | | emil-design-eng |
| Figma + MCP | | ui-ux-pro-max |
| v0 | | |
| Lovable | | |
| Stitch | | |

- one line under "Entornos de agentes" *(proposal)*: el programa que deja a
  un modelo usar herramientas y trabajar en tu proyecto.
- Adrià uses Claude Code; Cursor and Codex are listed as examples. No
  "uso / no uso" distinction on screen.
- Adrià may add one more tool he can't recall yet. The columns must take
  one extra item without redesign.

### 7 · Bibliografía

- h1: **Bibliografía**
- list, ordered by year, original titles, author — title (year):
  - Houde & Hill — What do Prototypes Prototype? (1997)
  - Eric Ries — The Lean Startup (2011)
  - Tom Chi — Rapid prototyping Google Glass (TEDx, 2012)
  - Paul Graham — Do Things That Don't Scale (2013)
  - Knapp, Zeratsky & Kowitz — Sprint (2016)
  - Alberto Savoia — The Right It (2019)
  - Knapp & Zeratsky — Click (2025)

Titles in italics for books, plain for paper/talk/essay is fine; the
builder may treat all the same if it reads better.

### 8 · Gracias

One slide for thanks and questions.

- h1: **Gracias**
- sub: **¿Preguntas?**
- `adriacompte.com` next to a QR code (`src/components/talk/QR.tsx`,
  `path="/"`). The text is a link to `https://adriacompte.com` in a new
  tab, styled like the Alçar link. *(my call)*
- No LinkedIn unless Adrià sends the link.

## The laptop mockup (`LaptopShell`)

A component like `PhoneShell` in
`src/components/projects/nespresso/PhoneFrame.tsx`: the PNG on top
(`z-20`, `pointer-events-none`), the content in a clipped box under the
transparent screen.

- Image: `public/images/talks/prototipar-con-ia/macbook.png`, 1216 × 735,
  space-grey 14″ MacBook Pro, screen and notch area fully transparent
  (alpha 0), bezel and notch opaque.
- Screen opening measured roughly at x 125–1091, y 18–645 (≈ 967 × 628,
  ratio ≈ 1.54). The builder measures the exact transparent bounds from
  the PNG and expresses insets as percentages, as `PhoneShell` does. The
  content box may extend a pixel or two under the bezel so no gap shows.
  Top corners of the opening are rounded; bottom corners are square.
- Location: `src/components/talk/LaptopShell.tsx` (talk-level, not tied to
  a project).
- Sized from outside, like the phone: a height plus
  `aspect-ratio: 1216 / 735`, or a width.

**Fitting a 16:9 recording.** The dashboard video is 1512 × 850 (16:9);
the screen is ≈ 1.54. The video fills the full width and sits at the
bottom of the screen. The ≈ 13 % strip above it is a drawn macOS browser
top:

- a black menu-bar strip directly under the notch (≈ 3.8 % of screen
  height, like a real notched MacBook), empty;
- a light browser toolbar filling the rest: three window dots (red,
  yellow, green) on the left and a rounded address field showing
  `bibready.com`.

Drawn in HTML/CSS inside `LaptopShell` (or a prop such as `chrome`), so it
scales with the laptop. Neutral greys; it should read as a browser, not
draw attention.

## Assets (already in the repo, uncommitted)

- `public/images/talks/prototipar-con-ia/macbook.png`: laptop mockup.
- `public/videos/talks/bibready-dashboard.mp4`: 44 s, 1512 × 850, H.264,
  no audio, 1.4 MB. Demo data only (`@example.test`); Adrià's email in the
  sidebar footer is painted over. Race name "Infinite Race Val d'Aran" is
  visible; Adrià approved showing it.
- `public/images/talks/bibready-dashboard-poster.jpg`: first frame.

## Left to the builder

- Exact spacing and type sizes, within the scale of the finished slides.
- Whether text slides use a single column or a two-column split.
- Entry motion beyond the laptop fade-in, if any, as long as it matches
  the finished slides.
- Exact greys of the drawn browser bar.

## Verification

- `npx tsc --noEmit` passes; existing talk tests
  (`src/components/talk/*.test.mjs`) still pass.
- Adrià checks the slides visually himself.
