"use client";

import dynamic from "next/dynamic";
import { FlatText, SceneBoundary } from "@/components/talk/Scene";
import { GIF_ASCII_SOFT, GIF_HALO as HALO, GIF_SLIDE } from "@/components/talk/gif-style";

const ChromeAsciiScene = dynamic(() => import("@/components/talk/ChromeAsciiScene"), {
  ssr: false,
});

/** Chapter 02: a chrome "02" in ASCII with the chapter title centred over it. */
export default function DesignSprints() {
  return (
    <div className={GIF_SLIDE}>
      <div aria-hidden className="absolute inset-0">
        <SceneBoundary fallback={<FlatText text="02" />}>
          <ChromeAsciiScene text="02" ink={GIF_ASCII_SOFT} width={0.85} height={0.64} />
        </SceneBoundary>
      </div>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-[6vw] text-center">
        {/* Three letters longer than PRETOTYPING, so a step smaller to stay on one line. */}
        <h1
          className="whitespace-nowrap text-[clamp(2.5rem,8.5vw,10.5rem)] font-extrabold leading-none tracking-[-0.05em]"
          style={HALO}
        >
          DESIGN SPRINTS
        </h1>
        <p
          className="mt-[2.5vh] text-[clamp(1.1rem,2vw,2.4rem)] font-medium leading-[1.2] tracking-[-0.02em]"
          style={HALO}
        >
          Cinco días para pasar de una pregunta a un prototipo.
        </p>
      </div>
    </div>
  );
}
