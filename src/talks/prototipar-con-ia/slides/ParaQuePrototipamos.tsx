import FloatingMedia, { type FloatItem } from "@/components/talk/FloatingMedia";
import { GIF_SLIDE } from "@/components/talk/gif-style";

const GIFS = "/images/talks/prototipar-con-ia/gifs";

const FLOATERS: FloatItem[] = [
  // Clips from Giphy, saved as MP4; aspect = their real size.
  { src: `${GIFS}/wireframes.mp4`, alt: "Pantallas de wireframes de una app", left: "5%", top: "14%", width: "17vw", aspect: 480 / 270, depth: 0.5, rotate: -2 },
  { src: `${GIFS}/the-more-you-know.mp4`, alt: "The more you know", left: "78%", top: "16%", width: "15vw", aspect: 478 / 354, depth: 0.85, rotate: 3 },
  { src: `${GIFS}/think-hmm.mp4`, alt: "Un chico señalándose la sien, pensando", left: "7%", top: "64%", width: "15vw", aspect: 480 / 264, depth: 0.7, rotate: 2 },
  { src: `${GIFS}/a-ha.mp4`, alt: "Homer con una lupa: A-ha!", left: "79%", top: "60%", width: "14vw", aspect: 480 / 362, depth: 0.4, rotate: -3 },
];

/** The question that opens the talk's first chapter. */
export default function ParaQuePrototipamos() {
  return (
    <div className={`${GIF_SLIDE} flex items-center justify-center px-[6vw] text-center`}>
      <FloatingMedia items={FLOATERS} />
      <h1 className="relative max-w-[14ch] text-[clamp(3rem,8.5vw,11rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
        ¿Para qué prototipamos?
      </h1>
    </div>
  );
}
