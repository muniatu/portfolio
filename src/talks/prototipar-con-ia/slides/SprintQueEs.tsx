"use client";

import Image from "next/image";
import { useBeats, useDeck } from "@/components/talk/DeckContext";
import { GIF_SLIDE } from "@/components/talk/gif-style";

const DAYS = [
  { day: "Lunes", verb: "Entender" },
  { day: "Martes", verb: "Bocetar" },
  { day: "Miércoles", verb: "Decidir" },
  { day: "Jueves", verb: "Prototipar", star: true },
  { day: "Viernes", verb: "Testear" },
];

/**
 * The sprint week as an agenda, beside a photo from a real sprint. The week
 * shows faintly; each press lights the next day, Thursday biggest, and a
 * last press brings in what AI changed.
 */
export default function SprintQueEs() {
  const beat = useBeats(DAYS.length + 1);
  const { instant } = useDeck();
  const motion = instant ? "transition-none" : "transition-all duration-500 ease-out";
  const showAi = beat > DAYS.length;

  return (
    <div className={GIF_SLIDE}>
      <div className="grid h-full grid-cols-1 gap-[4vw] px-[2vw] pb-[2vw] pt-[calc(2.5vh+var(--garaje-logo-h)+2vw)] md:grid-cols-[1fr_auto]">
        <div className="flex flex-col justify-center pl-[4vw]">
          <ol>
            {DAYS.map(({ day, verb, star }, i) => {
              const on = beat > i;
              const dayTone = on ? "text-black/45" : "text-black/10";
              const verbTone = on ? "text-[#0d0d0d]" : "text-black/10";
              return (
                <li
                  key={day}
                  className={`grid grid-cols-[11vw_1fr] items-baseline border-t border-black/15 first:border-t-0 ${
                    star ? "py-[2.2vh]" : "py-[1.6vh]"
                  }`}
                >
                  <span
                    className={`text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] ${motion} ${dayTone}`}
                  >
                    {day}
                  </span>
                  <span
                    className={`${motion} ${verbTone} ${
                      star
                        ? "text-[clamp(3rem,6.5vw,8rem)] font-extrabold leading-[0.95] tracking-[-0.05em]"
                        : "text-[clamp(1.4rem,2.6vw,3.2rem)] font-semibold leading-[1.15] tracking-[-0.03em]"
                    }`}
                  >
                    {verb}
                  </span>
                </li>
              );
            })}
          </ol>

          <p
            className={`ml-[11vw] mt-[5vh] text-[clamp(1.1rem,2vw,2.4rem)] font-semibold leading-[1.15] tracking-[-0.02em] ${motion} ${
              showAi ? "translate-y-0 opacity-100" : "translate-y-[1.5vh] opacity-0"
            }`}
          >
            <span className="text-black/45">Antes, un prototipo limitado nos llevaba el jueves entero.</span>
            <br />
            Hoy, con IA, un prototipo totalmente funcional, una mañana.
          </p>
        </div>

        <div className="relative hidden aspect-[1156/1536] h-full max-h-full overflow-hidden rounded-xl md:block">
          <Image
            src="/images/talks/prototipar-con-ia/the-decider.jpg"
            alt="Un pósit con el dibujo de «The Decider» delante de los storyboards de un sprint"
            fill
            priority
            sizes="40vw"
            className="object-cover"
          />
        </div>
      </div>
    </div>
  );
}
