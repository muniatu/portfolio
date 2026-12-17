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
  { slug: "aula-inmersivas-vs-producto", title: "Experiencias inmersivas vs diseño de producto digital", section: "Aula", theme: "light" },
  { slug: "herramientas", title: "Herramientas clave", section: "Aula", theme: "light" },
  { slug: "yui-prototipo", title: "Yui, de Laura Gutiérrez Larrañaga", section: "Aula", theme: "light" },
  { slug: "aula-no-miris", title: "No miris, de Elena Lara", section: "Aula", theme: "light" },
  { slug: "aula-no-miris-web", title: "No miris: del espacio a la web", section: "Aula", theme: "light" },
  { slug: "aula-proyecto-1", title: "Alçar, de Ana Anes", section: "Aula", theme: "light" },

  { slug: "bibready", title: "Convirtiendo una idea en un negocio", section: "Bibready", theme: "light" },
  { slug: "bibready-origen", title: "El origen de la idea", section: "Bibready", theme: "light" },
  { slug: "bibready-problema", title: "El problema", section: "Bibready", theme: "light" },
  { slug: "bibready-mvp", title: "El MVP", section: "Bibready", theme: "light" },
  { slug: "bibready-traccion", title: "Tracción", section: "Bibready", theme: "light" },
  { slug: "bibready-legends", title: "We are the last-minute legends", section: "Bibready", theme: "light" },
  { slug: "bibready-organizadores", title: "Vender antes de construir", section: "Bibready", theme: "light" },

  { slug: "bibliografia", title: "Bibliografía", section: "Cierre", theme: "light" },
  { slug: "gracias", title: "Gracias", section: "Cierre", theme: "light" },
  { slug: "encuesta", title: "Encuesta", section: "Cierre", theme: "light" },
];
