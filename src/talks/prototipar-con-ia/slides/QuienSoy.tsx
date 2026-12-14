import AsciiPhoto from "@/components/talk/AsciiPhoto";
import { GIF_SLIDE } from "@/components/talk/gif-style";

/** Who's talking. Hovering the portrait turns it into ASCII. */
export default function QuienSoy() {
  return (
    <div className={GIF_SLIDE}>
      <div className="grid h-full grid-cols-1 gap-[4vw] px-[2vw] pb-[2vw] pt-[calc(2.5vh+var(--garaje-logo-h)+2vw)] md:grid-cols-[1fr_auto]">
        <div className="flex flex-col justify-end pb-[3vw]">
          <h1 className="text-[clamp(3rem,8vw,10rem)] font-semibold leading-[0.9] tracking-[-0.045em]">
            Soy Adrià
          </h1>
          <ul className="mt-[3vh] max-w-[30ch] space-y-[0.15em] text-[clamp(1.25rem,2.35vw,2.75rem)] font-medium leading-[1.15] tracking-[-0.02em]">
            <li>Senior Product Designer en Nespresso.</li>
            <li className="text-black/55">Antes, UX Engineer en Softonic y HP.</li>
            <li className="text-black/55">Profesor en LCI Barcelona y LABASAD.</li>
            <li className="text-black/55">Co-fundador de Bibready.</li>
          </ul>
          <p className="mt-[3vh] text-[clamp(1.25rem,2.35vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
            Tecnología + Diseño = Diversión
          </p>
        </div>

        <AsciiPhoto
          src="/images/talks/prototipar-con-ia/adria.jpg"
          alt="Retrato de Adrià Compte"
          className="aspect-[1354/1600] h-full max-h-full rounded-xl"
        />
      </div>
    </div>
  );
}
