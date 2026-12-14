import type { ComponentType } from "react";
import Hola from "./Hola";
import QuienSoy from "./QuienSoy";
import ParaQuePrototipamos from "./ParaQuePrototipamos";
import Softonic from "./Softonic";
import SmokeTests from "./SmokeTests";
import SoftonicProductosFalsos from "./SoftonicProductosFalsos";
import SoftonicAprendizaje from "./SoftonicAprendizaje";
import DesignSprints from "./DesignSprints";
import SprintQueEs from "./SprintQueEs";
import NespressoLosMorados from "./NespressoLosMorados";
import NespressoPrototipo from "./NespressoPrototipo";
import NespressoDatos from "./NespressoDatos";
import NespressoAprendizaje from "./NespressoAprendizaje";
import Aula from "./Aula";
import AulaProyecto1 from "./AulaProyecto1";
import AulaProyecto2 from "./AulaProyecto2";
import AulaProyecto3 from "./AulaProyecto3";
import Bibready from "./Bibready";
import BibreadyIdea from "./BibreadyIdea";
import BibreadyMvp from "./BibreadyMvp";
import BibreadyProducto from "./BibreadyProducto";
import Gracias from "./Gracias";

/** Slide components by slug. Every slug in ../deck.ts needs an entry here. */
export const slideComponents: Record<string, ComponentType> = {
  hola: Hola,
  "quien-soy": QuienSoy,
  "para-que-prototipamos": ParaQuePrototipamos,
  softonic: Softonic,
  "smoke-tests": SmokeTests,
  "softonic-productos-falsos": SoftonicProductosFalsos,
  "softonic-aprendizaje": SoftonicAprendizaje,
  "design-sprints": DesignSprints,
  "sprint-que-es": SprintQueEs,
  "nespresso-los-morados": NespressoLosMorados,
  "nespresso-prototipo": NespressoPrototipo,
  "nespresso-datos": NespressoDatos,
  "nespresso-aprendizaje": NespressoAprendizaje,
  aula: Aula,
  "aula-proyecto-1": AulaProyecto1,
  "aula-proyecto-2": AulaProyecto2,
  "aula-proyecto-3": AulaProyecto3,
  bibready: Bibready,
  "bibready-idea": BibreadyIdea,
  "bibready-mvp": BibreadyMvp,
  "bibready-producto": BibreadyProducto,
  gracias: Gracias,
};
