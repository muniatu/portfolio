import Beat, { Beats } from "@/components/talk/Beat";
import { GIF_SLIDE } from "@/components/talk/gif-style";

const FIGURES = [
  { value: "+10.000", label: "usuarios registrados" },
  { value: "+2.500", label: "dorsales publicados" },
  { value: "+800", label: "dorsales vendidos" },
];

/** Bibready, step three: the numbers, one per arrow press. */
export default function BibreadyTraccion() {
  return (
    <Beats count={FIGURES.length}>
      <div className={GIF_SLIDE}>
        <div className="flex h-full flex-col justify-center px-[8vw] pb-[4vh] pt-[calc(2.5vh+var(--garaje-logo-h)+2vw)]">
          <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
            Bibready · Tracción
          </p>
          <h1 className="mt-[2.5vh] text-[clamp(2.5rem,5.5vw,7rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
            Durante nuestro primer año:
          </h1>

          <div className="mt-[8vh] grid gap-[4vw] md:grid-cols-3">
            {FIGURES.map((figure, i) => (
              <Beat key={figure.label} at={i + 1}>
                <div className="border-t border-black/15 pt-[2.5vh]">
                  <p className="text-[clamp(3rem,5.5vw,7rem)] font-extrabold leading-none tracking-[-0.05em] tabular-nums">
                    {figure.value}
                  </p>
                  <p className="mt-[1.5vh] text-[clamp(1.1rem,1.75vw,2.2rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-black/45">
                    {figure.label}
                  </p>
                </div>
              </Beat>
            ))}
          </div>

          <p className="mt-[6vh] text-[clamp(0.75rem,1vw,1.25rem)] font-medium uppercase tracking-[0.08em] text-black/35">
            Datos de diciembre de 2026
          </p>
        </div>
      </div>
    </Beats>
  );
}
