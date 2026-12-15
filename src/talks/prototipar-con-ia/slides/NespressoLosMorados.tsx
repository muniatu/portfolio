"use client";

import { useBeats, useDeck } from "@/components/talk/DeckContext";
import RainbowText from "@/components/talk/RainbowText";
import { GIF_SLIDE } from "@/components/talk/gif-style";

/** A purple close to Nespresso's capsules, used only on the word "morado". */
const PURPLE = "#6d2f9c";

/**
 * The insight behind the Nespresso prototype. The question shows on arrival;
 * each press adds the answer, what it tells us, and the conclusion.
 */
export default function NespressoLosMorados() {
  const beat = useBeats(3);
  const { instant } = useDeck();
  const motion = instant ? "transition-none" : "transition-all duration-500 ease-out";
  const show = (n: number) =>
    `${motion} ${beat >= n ? "translate-y-0 opacity-100" : "translate-y-[1.5vh] opacity-0"}`;

  return (
    <div className={`${GIF_SLIDE} flex flex-col items-center justify-center px-[6vw] pb-[14vh] text-center`}>
      <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
        Una respuesta recurrente
      </p>

      <p className="mt-[3vh] text-[clamp(1.5rem,3vw,3.6rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-black/45">
        “¿Cuál es tu café favorito?”
      </p>

      <p
        className={`mt-[1.5vh] text-[clamp(3rem,7vw,8.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em] ${show(1)}`}
      >
        “A mí me gusta el <span style={{ color: PURPLE }}>morado</span>.”
      </p>

      <p
        className={`mt-[6vh] text-[clamp(1.25rem,2.35vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.02em] ${show(2)}`}
      >
        <span className="text-black/45">Los usuarios a menudo no recuerdan los nombres.</span>
        <br />
        Recuerdan el color.
      </p>

      <p
        className={`absolute inset-x-[6vw] bottom-[8vh] text-[clamp(1.25rem,2.35vw,2.75rem)] font-semibold uppercase leading-[1.15] tracking-[-0.01em] ${show(3)}`}
      >
        <RainbowText>Un modelo mental por explorar.</RainbowText>
      </p>
    </div>
  );
}
