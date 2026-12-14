import Image from "next/image";
import { GIF_SLIDE } from "@/components/talk/gif-style";

/**
 * A Softonic category page as it was, and with a fake app slipped in.
 * Hovering crossfades to the doctored version in place, so the audience
 * spots what changed.
 */
export default function SoftonicProductosFalsos() {
  return (
    <div className={GIF_SLIDE}>
      <div className="flex h-full items-center justify-center px-[2vw] pb-[2vw] pt-[calc(2.5vh+var(--garaje-logo-h)+2vw)]">
        <div className="group relative aspect-[2000/1958] h-full max-w-full overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06),0_12px_40px_-12px_rgba(0,0,0,0.25)]">
          <Image
            src="/images/talks/prototipar-con-ia/softonic-antes.jpg"
            alt="Página de productividad de Softonic con las apps más descargadas"
            fill
            priority
            sizes="(min-width: 768px) 70vh, 100vw"
            className="object-contain"
          />
          <Image
            src="/images/talks/prototipar-con-ia/softonic-despues.jpg"
            alt="La misma página con una app falsa, Super Impostor, entre las más descargadas"
            fill
            priority
            sizes="(min-width: 768px) 70vh, 100vw"
            className="object-contain opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
          />
        </div>
      </div>
    </div>
  );
}
