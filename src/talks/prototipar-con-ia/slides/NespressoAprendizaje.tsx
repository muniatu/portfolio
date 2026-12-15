"use client";

import GifTrail from "@/components/talk/GifTrail";
import RainbowText from "@/components/talk/RainbowText";
import { GIF_HALO, GIF_SLIDE } from "@/components/talk/gif-style";

const GIFS = "/images/talks/prototipar-con-ia/gifs";

/** Clips the mouse leaves behind as it moves across the slide. */
const TRAIL = [
  `${GIFS}/brain-explode.mp4`,
  `${GIFS}/mind-blown.mp4`,
  `${GIFS}/star-trek-mind-blown.mp4`,
  `${GIFS}/fan-reaction.mp4`,
  `${GIFS}/supa-hot-fire.mp4`,
];

/** Why the Nespresso prototype could be measured, not only watched. */
export default function NespressoAprendizaje() {
  return (
    <div className={`${GIF_SLIDE} flex flex-col items-center justify-center px-[6vw] text-center`}>
      <GifTrail sources={TRAIL} aspect={16 / 10} life={0.9} fade={1.2} />

      <h1
        className="relative max-w-[18ch] text-[clamp(2.5rem,6vw,8rem)] font-extrabold leading-[0.95] tracking-[-0.05em]"
        style={GIF_HALO}
      >
        Cuando un prototipo cualitativo se vuelve <RainbowText>cuantitativo</RainbowText>.
      </h1>
      <p
        className="relative mt-[4vh] text-[clamp(1.1rem,2vw,2.4rem)] font-semibold leading-[1.2] tracking-[-0.02em]"
        style={GIF_HALO}
      >
        <span className="text-black/45">No solamente tenemos prototipos que responden a más casos de uso.</span>
        <br />
        Tenemos prototipos que nos permiten registrar eventos clave.
      </p>
    </div>
  );
}
