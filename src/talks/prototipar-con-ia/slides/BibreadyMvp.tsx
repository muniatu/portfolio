import { GIF_SLIDE } from "@/components/talk/gif-style";

const FEATURES = [
  "Homepage y landings explicando la propuesta de valor y el funcionamiento.",
  "Páginas de carreras locales con alta participación (Barcelona).",
  "Un sistema de alertas para saber cuándo hay dorsales disponibles.",
  "Un chat que permite a vendedor y comprador cerrar el trato.",
];

/** Bibready, step two: the smallest product that could test the idea. */
export default function BibreadyMvp() {
  return (
    <div className={GIF_SLIDE}>
      <div className="flex h-full flex-col justify-center px-[8vw] pb-[4vh] pt-[calc(2.5vh+var(--garaje-logo-h)+2vw)]">
        <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
          Bibready · El MVP
        </p>
        <h1 className="mt-[2.5vh] text-[clamp(2.5rem,5.5vw,7rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
          El MVP, un prototipo total
        </h1>
        <p className="mt-[2vh] text-[clamp(1.1rem,2vw,2.4rem)] font-medium leading-[1.2] tracking-[-0.02em] text-black/55">
          Lo que no se lanza, no existe. Las funcionalidades clave:
        </p>
        <ul className="mt-[6vh] grid max-w-[84vw] gap-[3vw] md:grid-cols-4">
          {FEATURES.map((feature) => (
            <li key={feature} className="border-t border-black/15 pt-[2.5vh]">
              <p className="text-[clamp(1.05rem,1.6vw,2rem)] font-semibold leading-[1.25] tracking-[-0.02em]">
                {feature}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
