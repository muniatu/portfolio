"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ORDINALS, PLAYERS, ROOM, rankingOf, type GameState } from "@/lib/tio/game";
import { BUTTON, QUIET_BUTTON } from "./buttons";
import Snow from "./Snow";
import Tio from "./Tio";
import { useTio } from "./use-tio";

/** Time to watch each minigame's points land. */
const STEP_MS = 2200;

/**
 * The overall scores, Mario Party style. Nothing shows until the button is
 * pressed; then each minigame stacks its points, the places appear, and
 * last of all, who pays for the wine.
 */
export default function FinalScreen() {
  const { state, offline } = useTio<GameState>("bons", 3000);
  const [step, setStep] = useState(0);
  const games = state?.games ?? [];
  const placesStep = games.length + 1;
  const wineStep = games.length + 2;

  useEffect(() => {
    if (step === 0 || step >= wineStep) return;
    const timer = setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [step, wineStep]);

  const ranking = rankingOf(games);
  const best = Math.max(1, ...ranking.map((row) => row.points));
  const losers = ranking.filter((row) => row.last).map((row) => PLAYERS[row.player - 1].name);
  const landed = games.slice(0, step);

  let headline = "Resultats finals";
  if (step > 0 && step < placesStep) headline = games[step - 1].name;
  if (step >= wineStep && losers.length > 0) {
    headline = `🍷 ${new Intl.ListFormat("ca").format(losers)} ${losers.length > 1 ? "paguen" : "paga"} el vi!`;
  }

  return (
    <div className="relative isolate flex h-[100svh] flex-col items-center overflow-hidden px-[6vw] py-[4vh]">
      <Snow />
      <h1 aria-live="polite" className="text-center text-[min(5.6vw,10vh)] leading-tight">
        {headline}
      </h1>

      {step === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-[4vh]">
          <Tio happy={false} className="h-[38vh]" />
          {state && games.length === 0 && (
            <p className="text-[min(2.4vw,4.4vh)]">Encara no heu acabat cap joc.</p>
          )}
          {games.length > 0 && (
            <button type="button" className={BUTTON} onClick={() => setStep(1)}>
              Mostra els resultats
            </button>
          )}
          <Link href={`/tio/${ROOM}`} className={QUIET_BUTTON}>Torna al joc</Link>
        </div>
      ) : (
        <div className="mt-[3vh] grid min-h-0 w-full flex-1 grid-cols-4 gap-[3vw]">
          {PLAYERS.map(({ name, color }, i) => {
            const row = ranking.find((r) => r.player === i + 1);
            const points = landed.reduce((sum, game) => sum + game.scores[i].points, 0);
            return (
              <div key={name} className={`flex min-h-0 flex-col items-center ${row ? "" : "opacity-40"}`}>
                <div className="flex min-h-0 w-full flex-1 flex-col justify-end">
                  <p className={`text-center text-[min(4vw,7vh)] leading-tight transition-opacity duration-500 ${step >= placesStep && row ? "" : "opacity-0"}`}>
                    {row ? ORDINALS[row.place - 1] : ""}
                  </p>
                  <div className="flex h-[80%] w-full flex-col justify-end">
                    {/* Last minigame on top, the first at the bottom. */}
                    {games.map((game, g) => ({ game, g })).reverse().map(({ game, g }) => (
                      <div
                        key={game.name}
                        className="w-full border-t-2 border-[#12352b] transition-[height] duration-[1500ms] ease-out"
                        style={{
                          height: g < step ? `${(game.scores[i].points / best) * 100}%` : "0%",
                          background: color,
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="mt-[1vh] w-full text-center text-[min(2.2vw,4vh)] leading-tight">
                  <span className="block truncate" style={{ color }}>{name}</span>
                  <span className="tabular-nums">{points}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {offline && (
        <p role="status" className="absolute inset-x-0 bottom-0 bg-[#8c2318] py-3 text-center text-2xl">
          Sense connexió. Ho tornem a provar...
        </p>
      )}
    </div>
  );
}
