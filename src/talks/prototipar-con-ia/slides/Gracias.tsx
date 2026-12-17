import QR from "@/components/talk/QR";
import { GIF_SLIDE } from "@/components/talk/gif-style";

/** Thanks and questions, with a way to find the speaker afterwards. */
export default function Gracias() {
  return (
    <div className={GIF_SLIDE}>
      <div className="flex h-full flex-col items-center justify-center gap-[6vw] px-[6vw] pb-[4vh] pt-[calc(2.5vh+var(--garaje-logo-h)+2vw)] md:flex-row md:justify-between md:px-[8vw]">
        <div>
          <h1 className="text-[clamp(3rem,10vw,12.5rem)] font-extrabold leading-none tracking-[-0.05em]">
            Gracias
          </h1>
          <p className="mt-[3vh] text-[clamp(1.5rem,3.5vw,4.5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-black/45">
            ¿Preguntas?
          </p>
        </div>

        <div className="flex flex-col items-center gap-[2.5vh]">
          <QR path="/" size="min(22vw, 34vh)" />
          <a
            href="https://adriacompte.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[clamp(1.1rem,1.75vw,2.2rem)] font-semibold tracking-[-0.02em] underline decoration-black/25 underline-offset-[0.2em] transition-colors hover:decoration-black"
          >
            adriacompte.com ↗
          </a>
        </div>
      </div>
    </div>
  );
}
