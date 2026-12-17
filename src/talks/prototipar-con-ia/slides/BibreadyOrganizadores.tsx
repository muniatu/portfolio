"use client";

import { useEffect, useRef, useState } from "react";
import { useBeats } from "@/components/talk/DeckContext";
import { LAPTOP_H, LAPTOP_W, LaptopShell } from "@/components/talk/LaptopShell";
import { GIF_SLIDE } from "@/components/talk/gif-style";

/**
 * The two recordings the laptop plays, one per beat: the organisers'
 * dashboard first, then a race landing built for a client. Both are 16:9
 * MP4s with no sound: the dashboard has demo data only and the presenter's
 * email painted out; the landing has its scrollbar trimmed.
 */
const RECORDINGS = [
  {
    src: "/videos/talks/bibready-dashboard.mp4",
    poster: "/images/talks/bibready-dashboard-poster.jpg",
    label: "Grabación del panel de Bibready para organizadores",
  },
  {
    src: "/videos/talks/bibready-landing.mp4",
    poster: "/images/talks/bibready-landing-poster.jpg",
    label: "Grabación de la landing de la Infinite Race Val d'Aran, hecha por Bibready",
  },
];

/** The live product, opened in a new tab from the slide. */
const SITE_URL = "https://bibready.com";

/** The laptop's size: wide, but never taller than about 70% of the slide. */
const LAPTOP_BOX: React.CSSProperties = {
  width: "min(56vw, 115vh)",
  aspectRatio: `${LAPTOP_W} / ${LAPTOP_H}`,
};

const LINES = [
  "Para organizadores de carreras y festivales.",
  "Les enseñamos un prototipo que funciona, aunque no todo esté construido.",
  "Ven las funciones que nos piden antes de que existan, y construimos soluciones a medida.",
];

/**
 * How Bibready sells to organisers: working prototypes shown as recordings
 * in the laptop, the dashboard and then (next click) a client's race
 * landing, with the same layout as the Alçar slide.
 */
export default function BibreadyOrganizadores() {
  const [shown, setShown] = useState(false);
  // Beat 0: the dashboard. Beat 1: the landing.
  const beat = useBeats(1);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);

  // The recording that comes in starts from its beginning.
  useEffect(() => {
    const video = videos.current[beat];
    if (!video) return;
    video.currentTime = 0;
    void video.play().catch(() => {});
  }, [beat]);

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
            <LaptopShell className="h-full w-full" url="bibready.com">
              {RECORDINGS.map((rec, i) => (
                <div
                  key={rec.src}
                  aria-hidden={i !== beat}
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    i === beat ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <video
                    ref={(el) => {
                      videos.current[i] = el;
                    }}
                    src={rec.src}
                    poster={rec.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    aria-label={rec.label}
                    className="block h-full w-full object-cover"
                  />
                </div>
              ))}
            </LaptopShell>
          </div>
        </div>

        <div className="max-w-[28vw]">
          <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
            Bibready · Organizadores
          </p>
          <h1 className="mt-[2.5vh] text-[clamp(2.25rem,4.5vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
            Vender antes
            <br />
            de construir
          </h1>

          <div className="mt-[3.5vh] space-y-[1.8vh]">
            {LINES.map((line, i) => (
              <p
                key={line}
                className={`text-[clamp(1rem,1.5vw,1.9rem)] font-medium leading-[1.3] tracking-[-0.01em] ${
                  i === 0 ? "text-black/45" : "text-black/70"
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
            bibready.com ↗
          </a>
        </div>
      </div>
    </div>
  );
}
