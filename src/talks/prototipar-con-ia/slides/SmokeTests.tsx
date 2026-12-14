"use client";

import dynamic from "next/dynamic";
import { SceneBoundary } from "@/components/talk/Scene";
import { GIF_HALO, GIF_SLIDE } from "@/components/talk/gif-style";

const SmokeAsciiScene = dynamic(() => import("@/components/talk/SmokeAsciiScene"), {
  ssr: false,
});

/** "Smoke tests", centred, over an ASCII smoke explosion. */
export default function SmokeTests() {
  return (
    <div className={GIF_SLIDE}>
      <div aria-hidden className="absolute inset-0">
        <SceneBoundary>
          <SmokeAsciiScene />
        </SceneBoundary>
      </div>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-[6vw] text-center">
        <h1
          className="text-[clamp(3rem,10vw,12.5rem)] font-extrabold leading-none tracking-[-0.05em]"
          style={GIF_HALO}
        >
          SMOKE TESTS
        </h1>
      </div>
    </div>
  );
}
