"use client";

import { useEffect, useState } from "react";
import { LAPTOP_H, LAPTOP_W, LaptopShell } from "@/components/talk/LaptopShell";
import { GIF_SLIDE } from "@/components/talk/gif-style";

/**
 * A 56-second scroll through the No miris website (1512 × 854, H.264, no
 * sound), scrollbar trimmed. To replace it, drop another 16:9 MP4 here.
 */
const RECORDING = "/videos/talks/no-miris.mp4";

/** The recording's first frame, shown until the video can play. */
const POSTER = "/images/talks/no-miris-poster.jpg";

/** The live site, opened in a new tab from the slide. */
const SITE_URL = "https://mira.elenalara.com/";
const SITE_HOST = "mira.elenalara.com";

/** Same laptop size as the Bibready organisers slide. */
const LAPTOP_BOX: React.CSSProperties = {
  width: "min(56vw, 115vh)",
  aspectRatio: `${LAPTOP_W} / ${LAPTOP_H}`,
};

const LINES = [
  "Como continuidad de la exposición, construyó una web entera alrededor de la experiencia.",
  "Le enganchó lo rápido que podía construir, y llegó hasta el final.",
];

/**
 * No miris, part two: after the installation, the website Elena Lara
 * built around it, as a recording in the laptop. Same layout as the
 * Bibready organisers slide.
 */
export default function AulaNoMirisWeb() {
  const [shown, setShown] = useState(false);

  // Fade the laptop in on the frame after mount, so the transition runs.
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className={GIF_SLIDE}>
      <div className="flex h-full flex-col items-center justify-center gap-[4vw] px-[5vw] pb-[2vw] pt-[calc(2.5vh+var(--garaje-logo-h)+2vw)] md:flex-row">
        {/* Reserved from the first paint, so the text never shifts when the laptop arrives. */}
        <div className="relative shrink-0" style={LAPTOP_BOX}>
          <div
            className={`h-full w-full transition-[opacity,transform] duration-700 ease-out ${
              shown ? "translate-y-0 opacity-100" : "translate-y-[2vh] opacity-0"
            }`}
          >
            <LaptopShell className="h-full w-full" url={SITE_HOST}>
              <video
                src={RECORDING}
                poster={POSTER}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-label="Grabación de la web de No miris"
                className="block h-full w-full object-cover"
              />
            </LaptopShell>
          </div>
        </div>

        <div className="max-w-[28vw]">
          <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
            No miris · Elena Lara
          </p>
          <h1 className="mt-[2.5vh] text-[clamp(2.25rem,4.5vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
            Del espacio
            <br />
            a la web
          </h1>

          <div className="mt-[3.5vh] space-y-[1.8vh]">
            {LINES.map((line, i) => (
              <p
                key={line}
                className={`text-[clamp(1rem,1.5vw,1.9rem)] font-medium leading-[1.3] tracking-[-0.01em] ${
                  i === 0 ? "text-black/70" : "text-black/45"
                }`}
              >
                {line}
              </p>
            ))}
          </div>

          <a
            href={SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-[3vh] inline-block text-[clamp(1rem,1.5vw,1.9rem)] font-semibold leading-[1.3] tracking-[-0.01em] underline decoration-black/25 underline-offset-[0.2em] transition-colors hover:decoration-black"
          >
            {SITE_HOST} ↗
          </a>
        </div>
      </div>
    </div>
  );
}
