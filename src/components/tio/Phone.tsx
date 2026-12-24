"use client";

import { useState } from "react";
import type { CurrentGame } from "@/lib/tio/game";
import PhoneGame from "./PhoneGame";
import RegalsPhone from "./RegalsPhone";
import TabernaPhone from "./TabernaPhone";

const GAMES = { bons: PhoneGame, taberna: TabernaPhone, dolents: RegalsPhone };

/** One person's phone. It plays whichever game is on the TV. */
export default function Phone({ player }: { player: number }) {
  const [game, setGame] = useState<CurrentGame>("bons");
  const Game = GAMES[game];
  return <Game player={player} onCurrent={setGame} />;
}
