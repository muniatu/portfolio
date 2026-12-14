"use client";

import dynamic from "next/dynamic";
import { FlatText, SceneBoundary } from "@/components/talk/Scene";
import { GIF_ASCII_SOFT, GIF_HALO as HALO, GIF_SLIDE } from "@/components/talk/gif-style";

const ChromeAsciiScene = dynamic(() => import("@/components/talk/ChromeAsciiScene"), {
  ssr: false,
});

/** Chapter 01: a chrome "01" in ASCII with the chapter title centred over it. */
export default function Softonic() {
  return (
    <div className={GIF_SLIDE}>
      <div aria-hidden className="absolute inset-0">
        <SceneBoundary fallback={<FlatText text="01" />}>
          <ChromeAsciiScene text="01" ink={GIF_ASCII_SOFT} width={0.85} height={0.64} />
        </SceneBoundary>
      </div>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-[6vw] text-center">
        <h1
          className="text-[clamp(3rem,10vw,12.5rem)] font-extrabold leading-none tracking-[-0.05em]"
          style={HALO}
        >
          PRETOTYPING
        </h1>
        <p
          className="mt-[2.5vh] max-w-[34ch] text-[clamp(1.1rem,2vw,2.4rem)] font-medium leading-[1.2] tracking-[-0.02em]"
          style={HALO}
        >
          El arte de asegurarse que hacemos lo correcto,
          <br />
          antes de hacer lo correcto.
        </p>
      </div>
    </div>
  );
}
