"use client";

import { useEffect, useState } from "react";
import { LAPTOP_H, LAPTOP_W, LaptopShell } from "@/components/talk/LaptopShell";
import { GIF_SLIDE } from "@/components/talk/gif-style";

/** bibready.com's logo, recoloured from white to the slide's black. */
const LOGO = "/images/talks/bibready-logo.svg";

/**
 * A 39-second scroll down bibready.com/es/ (1512 × 856, H.264, no sound),
 * scrollbar trimmed. Shown whole in the laptop's 16:9 browser area.
 */
const RECORDING = "/videos/talks/bibready-home.mp4";

/** The recording's first frame, shown until the video can play. */
const POSTER = "/images/talks/bibready-home-poster.jpg";

/**
 * The laptop is wider than the slide's lower half is tall, so it starts a
 * little under the middle and its bottom runs off the slide.
 */
const LAPTOP_BOX: React.CSSProperties = {
  width: "min(66vw, 128vh)",
  aspectRatio: `${LAPTOP_W} / ${LAPTOP_H}`,
};

/** Bibready's brand: logo, the site's motto, and the homepage peeking up from below. */
export default function BibreadyLegends() {
  const [shown, setShown] = useState(false);

  // Raise the laptop on the frame after mount, so the transition runs.
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className={`${GIF_SLIDE} overflow-hidden`}>
      <div className="relative z-10 flex flex-col items-center px-[6vw] pt-[calc(2.5vh+var(--garaje-logo-h)+3vh)] text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG, nothing for next/image to do */}
        <img src={LOGO} alt="Bibready" className="h-auto w-[min(9vw,17vh)]" />
        <p className="mt-[3.5vh] text-[clamp(2rem,5.2vw,6.5rem)] font-black uppercase leading-[0.95] tracking-[-0.04em]">
          We are the
          <br />
          last-minute legends
        </p>
      </div>

      <div
        className={`absolute left-1/2 top-[37%] -translate-x-1/2 transition-[opacity,translate] duration-1000 ease-out ${
          shown ? "translate-y-0 opacity-100" : "translate-y-[12vh] opacity-0"
        }`}
        style={LAPTOP_BOX}
      >
        <LaptopShell className="h-full w-full" url="bibready.com">
          <video
            src={RECORDING}
            poster={POSTER}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Grabación de la home de bibready.com"
            className="block h-full w-full object-cover"
          />
        </LaptopShell>
      </div>
    </div>
  );
}
