"use client";

import { useState } from "react";
import { PLAYERS, ROOM, rankingOf, type GameState, type MinigameResult } from "@/lib/tio/game";
import BottomBar, { BarButton } from "./BottomBar";
import Tio from "./Tio";
import TvFrame from "./TvFrame";
import { useTio } from "./use-tio";

/** "MONTSE I PERE", in capitals like the rest of the sentence. */
const listed = (names: string[]) => new Intl.ListFormat("ca").format(names).toUpperCase();

/** Every score of every game, with the losers' columns lit up. */
function ScoreTable({ games, ranking }: { games: MinigameResult[]; ranking: ReturnType<typeof rankingOf> }) {
  const rows = PLAYERS.map((_, i) => ranking.find((row) => row.player === i + 1));
  const cell = (i: number) =>
    `px-[1vw] text-center tabular-nums ${rows[i]?.last ? "bg-[#ffc53d] text-[#231108]" : "opacity-75"}`;

  return (
    <div className="flex min-h-0 w-full flex-1 items-center">
      <table className="w-full table-fixed border-separate border-spacing-x-[0.8vw] border-spacing-y-0 text-[min(2.3vw,4.2vh)] leading-[1.55]">
        <thead>
          <tr>
            <td className="w-[30%]" />
            {PLAYERS.map(({ name, color }, i) => (
              <th key={name} scope="col" className={`rounded-t-lg pt-[1vh] font-normal ${cell(i)}`} style={rows[i]?.last ? undefined : { color }}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {games.map((game) => (
            <tr key={game.name}>
              <th scope="row" className="truncate text-left text-[0.8em] font-normal">{game.name}</th>
              {game.scores.map((score, i) => (
                <td key={i} className={cell(i)}>{score.played ? score.points : "-"}</td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="text-[1.5em]">
            <th scope="row" className="text-left font-normal">TOTAL</th>
            {rows.map((row, i) => (
              <td key={i} className={`rounded-b-lg pb-[1vh] ${cell(i)}`}>{row?.points ?? "-"}</td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/** Two screens: every score of the evening, and then who pays for the wine. */
export default function FinalScreen() {
  const { state, offline } = useTio<GameState>("bons", 3000);
  const [wine, setWine] = useState(false);
  const games = state?.games ?? [];
  const ranking = rankingOf(games);
  const losers = ranking.filter((row) => row.last).map((row) => PLAYERS[row.player - 1].name);
  const totals = PLAYERS.map((_, i) => ranking.find((row) => row.player === i + 1)?.points);
  const played = losers.length > 0;

  return (
    <TvFrame waiting={!state} offline={offline}>
      {state && (
        <>
          {wine && played ? (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[4vh]">
              <Tio happy className="h-[24vh]" />
              <h1 className="text-balance text-center text-[min(5.6vw,10vh)] leading-tight text-[#ffc53d]">
                {`HO SENTO ${listed(losers)}, ${losers.length > 1 ? "HEU PERDUT I US TOCA" : "HAS PERDUT I ET TOCA"} PAGAR EL VI`}
              </h1>
            </div>
          ) : (
            <>
              <h1 className="text-center text-[min(5.6vw,10vh)] leading-tight">Resultats finals</h1>
              {played ? (
                <ScoreTable games={games} ranking={ranking} />
              ) : (
                <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[4vh]">
                  <Tio happy={false} className="h-[38vh]" />
                  <p className="text-[min(2.4vw,4.4vh)]">Encara no ha jugat ningú.</p>
                </div>
              )}
            </>
          )}
          <BottomBar
            points={totals.map((points) => points ?? 0)}
            here={totals.map((points) => points !== undefined)}
          >
            {wine && played ? (
              <BarButton onClick={() => setWine(false)}>Enrere</BarButton>
            ) : (
              <BarButton href={`/tio/${ROOM}/enigma2`}>Enrere</BarButton>
            )}
            {played && !wine ? (
              <BarButton main onClick={() => setWine(true)}>Qui paga?</BarButton>
            ) : (
              <BarButton main href={`/tio/${ROOM}`}>Nova partida</BarButton>
            )}
          </BottomBar>
        </>
      )}
    </TvFrame>
  );
}
