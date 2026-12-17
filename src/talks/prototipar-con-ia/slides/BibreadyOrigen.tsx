import FloatingMedia, { type FloatItem } from "@/components/talk/FloatingMedia";
import { GIF_SLIDE } from "@/components/talk/gif-style";

const GIFS = "/images/talks/prototipar-con-ia/gifs";

const FLOATERS: FloatItem[] = [
  // Clips from Giphy, saved as MP4; aspect = their real size.
  { src: `${GIFS}/parks-and-rec-what.mp4`, alt: "Andy, de Parks and Recreation, boquiabierto", left: "6%", top: "13%", width: "16vw", aspect: 480 / 306, depth: 0.6, rotate: -3 },
  { src: `${GIFS}/surprised-sunglasses.mp4`, alt: "Audrey Hepburn bajándose las gafas de sol, sorprendida", left: "78%", top: "15%", width: "15vw", aspect: 244 / 166, depth: 0.85, rotate: 3 },
  { src: `${GIFS}/stoner-sees.mp4`, alt: "Un hombre con barba, desconcertado", left: "9%", top: "60%", width: "11vw", aspect: 244 / 256, depth: 0.4, rotate: 2 },
  { src: `${GIFS}/shocked.mp4`, alt: "Mr. Bean, sorprendido en un restaurante", left: "77%", top: "59%", width: "15vw", aspect: 480 / 370, depth: 0.7, rotate: -2 },
];

/** Opens the Bibready story: where the idea came from. */
export default function BibreadyOrigen() {
  return (
    <div className={`${GIF_SLIDE} flex items-center justify-center px-[6vw] text-center`}>
      <FloatingMedia items={FLOATERS} />
      <h1 className="relative max-w-[14ch] text-[clamp(3rem,8.5vw,11rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
        El origen de la idea
      </h1>
    </div>
  );
}
