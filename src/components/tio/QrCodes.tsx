"use client";

import { useSyncExternalStore } from "react";
import QR from "@/components/talk/QR";
import { PLAYERS, ROOM } from "@/lib/tio/game";

const noSubscribe = () => () => {};

/** Where the phones go: this page's address, or the Wi-Fi one on localhost. */
function phoneOrigin(lanHost: string | null) {
  const { origin, hostname, port } = window.location;
  const local = hostname === "localhost" || hostname === "127.0.0.1";
  return local && lanHost ? `http://${lanHost}:${port}` : origin;
}

/** Everyone's code. A phone keeps it for the whole evening. */
export default function QrCodes({ lanHost, joined }: { lanHost: string | null; joined?: boolean[] }) {
  const origin = useSyncExternalStore(noSubscribe, () => phoneOrigin(lanHost), () => null);
  return (
    <div className="grid grid-cols-4 gap-[3vw]">
      {PLAYERS.map(({ name, color }, i) => (
        <div key={name} className="text-center">
          {origin && <QR origin={origin} path={`/tio/${ROOM}/${i + 1}`} size="min(17vw,34vh)" />}
          <p className="mt-[1.2vh] text-[min(2vw,3.6vh)]" style={{ color }}>{name}</p>
          {joined && <p className="text-[min(1.5vw,2.8vh)]">{joined[i] ? "A punt!" : "Escaneja el codi"}</p>}
          {lanHost && origin && (
            <p className="font-sans text-[min(0.95vw,1.8vh)] opacity-75">
              {origin.replace(/^https?:\/\//, "")}/tio/{ROOM}/{i + 1}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
