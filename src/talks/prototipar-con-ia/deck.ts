/**
 * The talk's running order. The array order is the slide order; `slug` is
 * the last segment of the slide's URL.
 *
 * To add a slide: create its component in ./slides, add a line here, and
 * register the component under the same slug in ./slides/index.ts.
 */
export type SlideMeta = {
  slug: string;
  title: string;
  section: string;
  /** Shows a "BORRADOR" tag: copy or media still to be replaced. */
  draft?: boolean;
  /** "light" is the GIF look: light grey surface, black type. Default dark. */
  theme?: "light" | "dark";
  /** White labels in the top-right corner. */
  labels?: string[];
};

export const TALK_BASE = "/talks/prototipar-con-ia";
export const TALK_TITLE = "Prototipar con IA";

export const slides: SlideMeta[] = [
  {
    slug: "hola",
    title: "Portada",
    section: "Hola",
    theme: "light",
    labels: ["Get Inspired Fest©", "17.12.2026 · 19:00h · LinkedIn Live"],
  },
  { slug: "quien-soy", title: "Soy Adrià", section: "Hola", theme: "light", labels: ["Hola"] },

  { slug: "para-que-prototipamos", title: "¿Para qué prototipamos?", section: "Hola", theme: "light" },
  { slug: "softonic", title: "Pretotyping", section: "Softonic", theme: "light" },
  { slug: "smoke-tests", title: "Smoke tests", section: "Softonic", theme: "light" },
  { slug: "softonic-productos-falsos", title: "Productos falsos, interés real", section: "Softonic", theme: "light" },
  { slug: "softonic-aprendizaje", title: "Aprender al máximo", section: "Softonic", theme: "light" },

  { slug: "design-sprints", title: "Design sprints", section: "Design sprints", theme: "light" },
  { slug: "sprint-que-es", title: "La semana del sprint", section: "Design sprints", theme: "light" },
  { slug: "nespresso-los-morados", title: "«Los morados»", section: "Design sprints", theme: "light" },
  { slug: "nespresso-prototipo", title: "El prototipo", section: "Design sprints", theme: "light" },
  { slug: "nespresso-datos", title: "Los datos, en directo", section: "Design sprints", theme: "light" },
  { slug: "nespresso-aprendizaje", title: "De cualitativo a cuantitativo", section: "Design sprints", theme: "light" },

  { slug: "aula", title: "Prototipado avanzado", section: "Aula", theme: "light" },
  { slug: "aula-proyecto-1", title: "Proyecto de estudiante 1", section: "Aula", draft: true },
  { slug: "aula-proyecto-2", title: "Proyecto de estudiante 2", section: "Aula", draft: true },
  { slug: "aula-proyecto-3", title: "Proyecto de estudiante 3", section: "Aula", draft: true },

  { slug: "bibready", title: "Bibready", section: "Bibready", draft: true },
  { slug: "bibready-idea", title: "La idea", section: "Bibready", draft: true },
  { slug: "bibready-mvp", title: "El MVP", section: "Bibready", draft: true },
  { slug: "bibready-producto", title: "El producto", section: "Bibready", draft: true },

  { slug: "gracias", title: "Gracias", section: "Cierre", draft: true },
];
