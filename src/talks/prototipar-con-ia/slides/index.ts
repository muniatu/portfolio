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
import AulaInmersivasVsProducto from "./AulaInmersivasVsProducto";
import AulaNoMiris from "./AulaNoMiris";
import AulaNoMirisWeb from "./AulaNoMirisWeb";
import AulaProyecto1 from "./AulaProyecto1";
import Bibready from "./Bibready";
import BibreadyOrigen from "./BibreadyOrigen";
import BibreadyProblema from "./BibreadyProblema";
import BibreadyMvp from "./BibreadyMvp";
import BibreadyTraccion from "./BibreadyTraccion";
import BibreadyLegends from "./BibreadyLegends";
import BibreadyOrganizadores from "./BibreadyOrganizadores";
import Herramientas from "./Herramientas";
import YuiPrototipo from "./YuiPrototipo";
import Bibliografia from "./Bibliografia";
import Gracias from "./Gracias";
import Encuesta from "./Encuesta";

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
  "aula-inmersivas-vs-producto": AulaInmersivasVsProducto,
  "aula-no-miris": AulaNoMiris,
  "aula-no-miris-web": AulaNoMirisWeb,
  "aula-proyecto-1": AulaProyecto1,
  bibready: Bibready,
  "bibready-origen": BibreadyOrigen,
  "bibready-problema": BibreadyProblema,
  "bibready-mvp": BibreadyMvp,
  "bibready-traccion": BibreadyTraccion,
  "bibready-legends": BibreadyLegends,
  "bibready-organizadores": BibreadyOrganizadores,
  herramientas: Herramientas,
  "yui-prototipo": YuiPrototipo,
  bibliografia: Bibliografia,
  gracias: Gracias,
  encuesta: Encuesta,
};
