"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ROOM, type GameState } from "@/lib/tio/game";
import { BUTTON } from "./buttons";
import QrCodes from "./QrCodes";
import Tio from "./Tio";
import TvFrame from "./TvFrame";
import { useTio } from "./use-tio";

/** The first screen: everyone scans once, and their phone follows the TV. */
export default function Welcome({ lanHost }: { lanHost: string | null }) {
  const { state, offline, send } = useTio<GameState>("bons", 600);

  // Finished games go back to their start, so none opens on its answer.
  useEffect(() => send({ type: "welcome" }), [send]);

  return (
    <TvFrame waiting={!state} offline={offline}>
      {state && (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-between gap-[2vh]">
          <div className="flex items-center gap-[3vw]">
            <Tio happy className="h-[24vh]" />
            <div>
              <h1 className="text-[min(7vw,13vh)] leading-none text-[#ffc53d]">El joc del Tió</h1>
              <p className="mt-[1.5vh] text-[min(2.2vw,4vh)] leading-snug">
                Escaneja el teu codi i no tanquis la pàgina.
              </p>
            </div>
          </div>
          <QrCodes lanHost={lanHost} joined={state.players.map((p) => p.joined)} />
          <Link href={`/tio/${ROOM}/canco`} className={BUTTON}>Comença</Link>
        </div>
      )}
    </TvFrame>
  );
}
