"use client";

import dynamic from "next/dynamic";
import { FlatText, SceneBoundary } from "@/components/talk/Scene";
import { GIF_SLIDE } from "@/components/talk/gif-style";

// The scene is its own lazy chunk; if it fails the cover keeps its text
// and shows the letters flat.
const ChromeAsciiScene = dynamic(() => import("@/components/talk/ChromeAsciiScene"), {
  ssr: false,
});

export default function Hola() {
  return (
    <div className={GIF_SLIDE}>
      <div aria-hidden className="absolute inset-0">
        <SceneBoundary fallback={<FlatText text="GIF" />}>
          <ChromeAsciiScene text="GIF" offsetY={0.05} />
        </SceneBoundary>
      </div>

      <h1 className="sr-only">
        GIF · Prototipar sin miedo al éxito en tiempos de IA · Adrià Compte
      </h1>

      <div className="pointer-events-none absolute inset-x-[2vw] bottom-[2vw] flex items-end justify-between gap-[4vw]">
        <p className="max-w-[20ch] text-[clamp(1.5rem,3vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
          Prototipar sin miedo al éxito en tiempos de IA
        </p>
        <div className="text-right text-[clamp(0.85rem,1.1vw,1.25rem)] leading-snug">
          <p className="font-semibold">Adrià Compte</p>
          <p className="text-black/55">Senior product designer en Nespresso</p>
          <p className="text-black/55">Co-fundador de Bibready</p>
        </div>
      </div>
    </div>
  );
}
