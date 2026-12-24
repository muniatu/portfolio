"use client";

import { useState } from "react";
import type { CurrentGame } from "@/lib/tio/game";
import EnigmaPhone from "./EnigmaPhone";
import NordoestPhone from "./NordoestPhone";
import PhoneGame from "./PhoneGame";
import RegalsPhone from "./RegalsPhone";
import TabernaPhone from "./TabernaPhone";

type Props = { player: number; onCurrent: (game: CurrentGame) => void };
const LastEnigma = (props: Props) => <EnigmaPhone id="enigma2" {...props} />;

const GAMES = {
  bons: PhoneGame,
  taberna: TabernaPhone,
  dolents: RegalsPhone,
  enigma: EnigmaPhone,
  nordoest: NordoestPhone,
  enigma2: LastEnigma,
};

/** One person's phone. It plays whichever game is on the TV. */
export default function Phone({ player }: { player: number }) {
  const [game, setGame] = useState<CurrentGame>("bons");
  const Game = GAMES[game];
  return <Game player={player} onCurrent={setGame} />;
}
