"use client";

import { useEffect, useState } from "react";
import { GIF_SLIDE } from "@/components/talk/gif-style";

const PHOTOS = "/images/talks/prototipar-con-ia/no-miris";

/**
 * The installation at the school, photos supplied by the presenter, on a
 * six-row grid. Left: the mirror box and the projector, half the height
 * each. Right: the projection on a third, and the collage of visitors
 * (portrait) on the other two thirds. `place` is the cell, `focus` the
 * object-position for the crop.
 */
const TILES = [
  {
    src: `${PHOTOS}/espejo.jpg`,
    alt: "Una caja con espejo entre las taquillas: «Can you keep a secret?», una flecha, un círculo y un QR",
    place: "col-start-1 row-span-3 row-start-1",
    focus: "50% 50%",
  },
  {
    src: `${PHOTOS}/proyeccion.jpg`,
    alt: "Palabras garabateadas en blanco y rojo, proyectadas",
    place: "col-start-2 row-span-2 row-start-1",
    focus: "50% 50%",
  },
  {
    src: `${PHOTOS}/visitantes.jpg`,
    alt: "Estudiantes parándose a mirar la instalación",
    place: "col-start-2 row-span-4 row-start-3",
    focus: "50% 50%",
  },
  {
    src: `${PHOTOS}/proyector.jpg`,
    alt: "Detrás del espejo, un proyector ilumina el círculo",
    place: "col-start-1 row-span-3 row-start-4",
    focus: "50% 50%",
  },
];

/**
 * A student project from LCI Barcelona, part one: before anything on a
 * screen, Elena Lara tested the idea as an installation in the school.
 * The next slide shows the website she built after it.
 */
export default function AulaNoMiris() {
  const [shown, setShown] = useState(false);

  // Bring the photos in on the frame after mount, so the transition runs.
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className={GIF_SLIDE}>
      <div className="flex h-full flex-col items-center justify-center gap-[5vw] px-[6vw] pb-[4vh] pt-[calc(2.5vh+var(--garaje-logo-h)+2vw)] md:flex-row">
        <div className="max-w-[32vw]">
          <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
            LCI Barcelona · Proyecto de estudiante
          </p>
          <h1 className="mt-[2.5vh] whitespace-nowrap text-[clamp(2.5rem,5.5vw,7rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
            No miris
          </h1>
          <p className="mt-[2.5vh] whitespace-nowrap text-[clamp(1.25rem,2.35vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-black/45">
            de Elena Lara
          </p>
          <p className="mt-[3.5vh] text-[clamp(1rem,1.6vw,2rem)] font-medium leading-[1.3] tracking-[-0.01em] text-black/70">
            Primero lo probó en un espacio físico: una instalación entre las taquillas de la
            escuela que preguntaba «Can you keep a secret?».
          </p>
          <p className="mt-[2vh] text-[clamp(1rem,1.6vw,2rem)] font-medium leading-[1.3] tracking-[-0.01em] text-black/45">
            Un prototipo en el mundo real, para ver cómo reacciona la gente antes de construir
            nada más.
          </p>
        </div>

        {/* Two columns, six rows; see TILES for who goes where. */}
        <div className="grid h-[min(70vh,41vw)] w-[min(46vw,80vh)] shrink-0 grid-cols-2 grid-rows-6 gap-[0.8vw]">
          {TILES.map((tile, i) => (
            <div
              key={tile.src}
              className={`${tile.place} overflow-hidden rounded-[0.6vw] bg-black/5 transition-[opacity,translate] duration-700 ease-out ${
                shown ? "translate-y-0 opacity-100" : "translate-y-[2vh] opacity-0"
              }`}
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- small local photos, cropped by CSS */}
              <img
                src={tile.src}
                alt={tile.alt}
                className="h-full w-full object-cover"
                style={{ objectPosition: tile.focus }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
