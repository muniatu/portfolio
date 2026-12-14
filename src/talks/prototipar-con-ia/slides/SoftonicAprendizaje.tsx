import FloatingMedia, { type FloatItem } from "@/components/talk/FloatingMedia";
import { GIF_SLIDE } from "@/components/talk/gif-style";

const GIFS = "/images/talks/prototipar-con-ia/gifs";

const FLOATERS: FloatItem[] = [
  // Clips from Giphy, saved as MP4 (480 px wide); aspect = their real size.
  { src: `${GIFS}/perezoso.mp4`, alt: "Un perezoso sonriendo", left: "6%", top: "15%", width: "15vw", aspect: 480 / 258, depth: 0.6, rotate: -3 },
  { src: `${GIFS}/escribir.mp4`, alt: "Una chica de anime escribiendo sin ganas", left: "80%", top: "17%", width: "12vw", aspect: 1, depth: 0.9, rotate: 2 },
  { src: `${GIFS}/to-do-nothing.mp4`, alt: "Patricio escribe 'Nothing' en su lista de tareas", left: "4%", top: "64%", width: "15vw", aspect: 480 / 268, depth: 0.4, rotate: 2 },
  { src: `${GIFS}/dos-dolares.mp4`, alt: "It was two dollars", left: "79%", top: "62%", width: "14vw", aspect: 480 / 300, depth: 0.75, rotate: -2 },
];

/** What the Softonic smoke tests taught. */
export default function SoftonicAprendizaje() {
  return (
    <div className={`${GIF_SLIDE} flex items-center justify-center px-[6vw] text-center`}>
      <FloatingMedia items={FLOATERS} />
      <h1 className="relative max-w-[16ch] text-[clamp(2.5rem,6.5vw,8.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
        Aprender al máximo con el mínimo esfuerzo
      </h1>
    </div>
  );
}
