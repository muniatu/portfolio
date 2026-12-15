"use client";

import { useDeck } from "@/components/talk/DeckContext";
import LiveDashboard from "@/components/talk/LiveDashboard";
import { GIF_SLIDE } from "@/components/talk/gif-style";

/** What the audience just did in the prototype, as live numbers. */
export default function NespressoDatos() {
  const { session, sessionReady } = useDeck();

  return (
    <div className={GIF_SLIDE}>
      <div className="flex h-full flex-col gap-[5vh] px-[6vw] pb-[4vh] pt-[calc(2.5vh+var(--garaje-logo-h)+3vh)]">
        <h1 className="text-[clamp(2rem,4vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
          Lo que acabáis de hacer, en datos
        </h1>
        {sessionReady && <LiveDashboard session={session} />}
      </div>
    </div>
  );
}
