"use client";

import { useState, useSyncExternalStore } from "react";
import QR from "@/components/talk/QR";
import { PLAYERS, ROOM } from "@/lib/tio/game";
import { BUTTON } from "./buttons";
import Tio from "./Tio";

const noSubscribe = () => () => {};

/** Where the phones go: this page's address, or the Wi-Fi one on localhost. */
function phoneOrigin(lanHost: string | null) {
  const { origin, hostname, port } = window.location;
  const local = hostname === "localhost" || hostname === "127.0.0.1";
  return local && lanHost ? `http://${lanHost}:${port}` : origin;
}

/** Before a game: what to do, who is in, and the start button. */
export default function Lobby({
  title,
  text,
  joined,
  lanHost,
  onStart,
}: {
  title: string;
  text: string;
  joined: boolean[];
  lanHost: string | null;
  onStart: () => void;
}) {
  const origin = useSyncExternalStore(noSubscribe, () => phoneOrigin(lanHost), () => null);
  const [starting, setStarting] = useState(false);

  return (
    <div className="flex flex-1 flex-col items-center justify-between gap-[2vh]">
      <div className="flex items-center gap-[3vw]">
        <Tio happy={false} className="h-[26vh]" />
        <div>
          <h1 className="text-[min(7vw,13vh)] leading-none">{title}</h1>
          <p className="mt-[1.5vh] max-w-[24em] text-[min(2.2vw,4vh)] leading-snug">{text}</p>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-[3vw]">
        {PLAYERS.map(({ name, color }, i) => (
          <div key={name} className="text-center">
            {origin && <QR origin={origin} path={`/tio/${ROOM}/${i + 1}`} size="min(17vw,32vh)" />}
            <p className="mt-[1.2vh] text-[min(2vw,3.6vh)]" style={{ color }}>{name}</p>
            <p className="text-[min(1.5vw,2.8vh)]">{joined[i] ? "A punt!" : "Escaneja el codi"}</p>
            {lanHost && origin && (
              <p className="font-sans text-[min(0.95vw,1.8vh)] opacity-75">
                {origin.replace(/^https?:\/\//, "")}/tio/{ROOM}/{i + 1}
              </p>
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        className={BUTTON}
        onClick={() => {
          setStarting(true);
          onStart();
        }}
      >
        {starting ? "Comencem..." : "Comença"}
      </button>
    </div>
  );
}
