import FloatingMedia, { type FloatItem } from "@/components/talk/FloatingMedia";
import { GIF_SLIDE } from "@/components/talk/gif-style";

const GIFS = "/images/talks/prototipar-con-ia/gifs";

/**
 * Clips from Giphy, saved as MP4; aspect = their real size. The immersive
 * pair floats above the title, by "Experiencias inmersivas"; the digital
 * product pair below it, by "Diseño de producto digital".
 */
const FLOATERS: FloatItem[] = [
  { src: `${GIFS}/britelite-vr.mp4`, alt: "Una persona con gafas de realidad virtual pintando flores de luz a su alrededor", left: "6%", top: "11%", width: "17vw", aspect: 480 / 270, depth: 0.6, rotate: -3 },
  { src: `${GIFS}/moment-factory.mp4`, alt: "Visitantes ante una proyección inmersiva violeta en una sala oscura", left: "79%", top: "9%", width: "13vw", aspect: 1, depth: 0.85, rotate: 3 },
  { src: `${GIFS}/ui-ux.mp4`, alt: "Una pantalla de perfil de una app móvil", left: "10%", top: "60%", width: "11vw", aspect: 384 / 480, depth: 0.4, rotate: 2 },
  { src: `${GIFS}/art-fashion-loop.mp4`, alt: "Una landing de zapatillas en negro y rojo", left: "75%", top: "63%", width: "16vw", aspect: 480 / 360, depth: 0.7, rotate: -2 },
];

/**
 * Sets up the student projects: the master's is about immersive
 * experiences, the rest of the talk about digital product design.
 */
export default function AulaInmersivasVsProducto() {
  return (
    <div className={`${GIF_SLIDE} flex items-center justify-center px-[6vw] text-center`}>
      <FloatingMedia items={FLOATERS} />
      <h1 className="relative text-[clamp(2.25rem,5.5vw,7.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
        Experiencias inmersivas
        <span className="my-[2.5vh] block text-[0.45em] font-semibold tracking-[-0.02em] text-black/35">
          vs
        </span>
        Diseño de producto digital
      </h1>
    </div>
  );
}
