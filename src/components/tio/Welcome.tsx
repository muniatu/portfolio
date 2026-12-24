"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ROOM, type GameState } from "@/lib/tio/game";
import BottomBar, { BarButton, NO_POINTS } from "./BottomBar";
import QrCodes from "./QrCodes";
import Tio from "./Tio";
import TvFrame from "./TvFrame";
import { request, useTio } from "./use-tio";

/** The first screen: everyone scans once, and their phone follows the TV. */
export default function Welcome({ lanHost }: { lanHost: string | null }) {
  const { state, offline, send } = useTio<GameState>("bons", 600);

  const joined = state?.players.map((p) => p.joined) ?? [];
  const router = useRouter();
  const [starting, setStarting] = useState(false);

  /** A new evening: everyone starts at zero. */
  async function start() {
    setStarting(true);
    try {
      await request("bons", { type: "evening" });
      router.push(`/tio/${ROOM}/canco`);
    } catch {
      setStarting(false);
    }
  }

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
          <QrCodes lanHost={lanHost} />
          <BottomBar points={NO_POINTS} here={joined}>
            <BarButton main disabled={starting} onClick={start}>
              {starting ? "Comencem..." : "Comença"}
            </BarButton>
          </BottomBar>
        </div>
      )}
    </TvFrame>
  );
}
