"use client";

import { useEffect, useState } from "react";
import { BEAT_MS, type CurrentGame } from "@/lib/tio/game";
import EnigmaPhone from "./EnigmaPhone";
import NordoestPhone from "./NordoestPhone";
import { unlockSounds } from "./phone-sounds";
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

  // Which touches count as a permission for sound depends on the phone.
  useEffect(() => {
    const touches = ["pointerdown", "pointerup", "touchend", "click"];
    touches.forEach((type) => window.addEventListener(type, unlockSounds));
    return () => touches.forEach((type) => window.removeEventListener(type, unlockSounds));
  }, []);

  // The TV shows who is connected. A closed page says goodbye if it can;
  // if not, or if the phone is locked, its silence is enough.
  useEffect(() => {
    const url = "/api/tio";
    const beat = () => {
      if (document.visibilityState !== "visible") return;
      const body = JSON.stringify({ type: "here", player });
      fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body }).catch(() => {});
    };
    const bye = () => navigator.sendBeacon(url, JSON.stringify({ type: "bye", player }));
    beat();
    const timer = setInterval(beat, BEAT_MS);
    document.addEventListener("visibilitychange", beat);
    window.addEventListener("pageshow", beat);
    window.addEventListener("pagehide", bye);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", beat);
      window.removeEventListener("pageshow", beat);
      window.removeEventListener("pagehide", bye);
    };
  }, [player]);

  return <Game player={player} onCurrent={setGame} />;
}
