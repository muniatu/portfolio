"use client";

import { useDeck } from "@/components/talk/DeckContext";
import LiveDashboard from "@/components/talk/LiveDashboard";
import { SlideShell } from "@/components/talk/layouts";

/** What the audience just did in the prototype, as live numbers. */
export default function NespressoDatos() {
  const { session, sessionReady } = useDeck();

  return (
    <SlideShell className="gap-[5vh] !pt-[7vh]">
      <h1 className="font-display text-[clamp(1.75rem,3.4vw,4.25rem)] leading-[0.95] tracking-tighter">
        Lo que acabáis de hacer, <span className="italic">en datos</span>
      </h1>
      {sessionReady && <LiveDashboard session={session} />}
    </SlideShell>
  );
}
