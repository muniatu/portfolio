"use client";

import { useEffect, useState } from "react";
import { PhoneShell } from "@/components/projects/nespresso/PhoneFrame";
import { GIF_SLIDE } from "@/components/talk/gif-style";

/**
 * A 33-second loop of the site at iPhone size (780 × 1704, H.264, no
 * sound): home, the menu, Stories, Visit and back home. Captured from
 * Chrome in mobile emulation. To replace it, drop another MP4 at this path.
 */
const RECORDING = "/videos/talks/alcar.mp4";

/** The recording's first frame, shown until the video can play. */
const POSTER = "/images/talks/alcar-poster.jpg";

/** The live project, opened in a new tab from the slide. */
const SITE_URL = "https://alcaranaanes.netlify.app/";

/** The site's background, behind the screen before the poster paints. */
const SCREEN_COLOR = "#1f1c12";

/** The phone's size: as tall as the slide allows, never past the PNG's own height. */
const PHONE_BOX: React.CSSProperties = { height: "min(100%, 916px)", aspectRatio: "448 / 916" };

/**
 * A student project from the master's at LCI Barcelona, shown as a screen
 * recording in the same phone and layout as the Nespresso prototype. The
 * live site refuses to load inside a frame, so the presenter demos it
 * separately.
 */
export default function AulaProyecto1() {
  const [shown, setShown] = useState(false);

  // Fade the phone in on the frame after mount, so the transition runs.
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className={GIF_SLIDE}>
      <div className="flex h-full flex-col items-center justify-center gap-[6vw] px-[6vw] pb-[2vw] pt-[calc(2.5vh+var(--garaje-logo-h)+2vw)] md:flex-row">
        {/* Reserved from the first paint, so the text never shifts when the phone arrives. */}
        <div className="relative h-full shrink-0" style={PHONE_BOX}>
          <div
            className={`h-full w-full transition-[opacity,transform] duration-700 ease-out ${
              shown ? "translate-y-0 opacity-100" : "translate-y-[2vh] opacity-0"
            }`}
          >
            <PhoneShell screenColor={SCREEN_COLOR} className="h-full w-full">
              <video
                src={RECORDING}
                poster={POSTER}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-label="Grabación de pantalla de Alçar en un móvil"
                className="block h-full w-full object-cover"
              />
            </PhoneShell>
          </div>
        </div>

        <div className="max-w-[32vw]">
          <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
            LCI Barcelona · Proyecto de estudiante
          </p>
          <h1 className="mt-[2.5vh] whitespace-nowrap text-[clamp(2.5rem,5.5vw,7rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
            Alçar
          </h1>
          <p className="mt-[2.5vh] whitespace-nowrap text-[clamp(1.25rem,2.35vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-black/45">
            de Ana Anes
          </p>
          <p className="mt-[3.5vh] text-[clamp(1rem,1.6vw,2rem)] font-medium leading-[1.3] tracking-[-0.01em] text-black/70">
            Una instalación inmersiva y un archivo participativo de voces: ¿qué pasa cuando un
            cuerpo resiste?
          </p>
          <a
            href={SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-[2.5vh] inline-block text-[clamp(1rem,1.6vw,2rem)] font-semibold leading-[1.3] tracking-[-0.01em] underline decoration-black/25 underline-offset-[0.2em] transition-colors hover:decoration-black"
          >
            alcaranaanes.netlify.app ↗
          </a>

          <div className="mt-[5vh] border-t border-black/15 pt-[2.5vh]">
            <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
              Hecho en
            </p>
            <p className="mt-[1vh] text-[clamp(1.1rem,1.75vw,2.2rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              Official Master’s Degree in Interaction and Immersive Experience Design
            </p>
            <p className="mt-[0.5vh] text-[clamp(1.1rem,1.75vw,2.2rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-black/45">
              LCI Barcelona
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
