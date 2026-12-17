import { GIF_SLIDE } from "@/components/talk/gif-style";

const POINTS = [
  "Entrevistamos a amigos corredores: todos se habían peleado para vender un dorsal de una carrera a la que no podían ir, o para comprar uno de segunda mano.",
  "Y la evidencia ya estaba ahí: grupos de Facebook y de WhatsApp, y anuncios en Wallapop, llenos de dorsales.",
  "Ya existían soluciones parecidas para nichos de mercado distintos: TicketSwap.",
];

/** Bibready, step one: just enough research to know the problem was real. */
export default function BibreadyProblema() {
  return (
    <div className={GIF_SLIDE}>
      <div className="flex h-full flex-col justify-center px-[8vw] pb-[4vh] pt-[calc(2.5vh+var(--garaje-logo-h)+2vw)]">
        <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
          Bibready · Investigación de mercado
        </p>
        <h1 className="mt-[2.5vh] text-[clamp(2.5rem,5.5vw,7rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
          Investigación de mercado, la justa
        </h1>

        <ul className="mt-[6vh] grid max-w-[84vw] gap-[3vw] md:grid-cols-3">
          {POINTS.map((point) => (
            <li key={point} className="border-t border-black/15 pt-[2.5vh]">
              <p className="text-[clamp(1.05rem,1.6vw,2rem)] font-semibold leading-[1.25] tracking-[-0.02em]">
                {point}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
