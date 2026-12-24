"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { ROOM } from "@/lib/tio/game";

/** "Nadales en català amb llar de foc", by Esteve Castells on YouTube. */
const VIDEO = "mcdecGvR1kg";
const PLAYER = `https://www.youtube.com/embed/${VIDEO}?autoplay=1&loop=1&playlist=${VIDEO}&playsinline=1&rel=0`;

/** The TV's screens. Phones and the test page stay quiet. */
const TV_PATHS = ["", "/regals", "/enigma", "/apat", "/cami", "/enigma2", "/final"].map((path) => `/tio/${ROOM}${path}`);

/**
 * Carols by the fire, off until someone presses the button. It lives in the
 * layout, so the music carries on from one game to the next. YouTube asks
 * for its player to stay visible, at 200 pixels or more: here, a fireplace.
 */
export default function Music() {
  const onTv = TV_PATHS.includes(usePathname());
  const [on, setOn] = useState(false);
  if (!onTv) return null;

  return (
    <div className="fixed right-4 top-4 z-20 flex flex-col items-end gap-2">
      {on && (
        <iframe
          src={PLAYER}
          title="Nadales amb llar de foc"
          allow="autoplay; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          width={200}
          height={200}
          className="rounded-lg bg-black"
        />
      )}
      <button
        type="button"
        aria-pressed={on}
        onClick={() => setOn(!on)}
        className="rounded-md border border-current px-3 py-1 text-base opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100"
      >
        {on ? "Treu la música" : "Posa música"}
      </button>
    </div>
  );
}
