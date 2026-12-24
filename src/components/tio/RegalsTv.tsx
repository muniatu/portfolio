"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DOLENTS_WORD, POEM, type DolentsState } from "@/lib/tio/dolents";
import { PLAYERS, ROOM, toWords } from "@/lib/tio/game";
import { BUTTON, QUIET_BUTTON } from "./buttons";
import Lobby from "./Lobby";
import Tio from "./Tio";
import TvFrame from "./TvFrame";
import { SCALE, useBells } from "./use-bells";
import { useTio } from "./use-tio";
import Verses from "./Verses";

const WORDS = toWords(POEM, DOLENTS_WORD);

type Flight = { id: number; from: number; to: number; delay: number };
/** More than this at once is a blur. */
const MAX_FLIGHTS = 8;

/** The middle of a player's card, as a share of the row's width. */
const middle = (index: number) => `${((index + 0.5) / PLAYERS.length) * 100}%`;

/** A lump of coal on its way from one card to another. */
function Coal({ flight, onLanded }: { flight: Flight; onLanded: (id: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { id, from, to, delay } = flight;

  useEffect(() => {
    const throwing = ref.current?.animate(
      [
        { left: middle(from), transform: "translate(-50%, 0) rotate(0deg)", opacity: 1 },
        { transform: "translate(-50%, -16vh) rotate(200deg)", opacity: 1, offset: 0.5 },
        { left: middle(to), transform: "translate(-50%, 0) rotate(400deg)", opacity: 1 },
      ],
      { duration: 750, delay, easing: "ease-in-out" },
    );
    if (!throwing) return;
    throwing.onfinish = () => onLanded(id);
    return () => throwing.cancel();
  }, [id, from, to, delay, onLanded]);

  return (
    <div ref={ref} className="absolute top-0 w-[3.4vw] opacity-0" aria-hidden>
      <svg viewBox="0 0 60 50">
        <path d="M4 34 14 10 36 3l20 17-5 23-30 5z" fill="#1b1614" stroke="#8d7f77" strokeWidth="3" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function Cards({ state }: { state: DolentsState }) {
  const [flights, setFlights] = useState<Flight[]>([]);
  const seen = useRef<number[][] | null>(null);
  const nextId = useRef(0);

  // Every new throw since the last answer becomes a flight.
  useEffect(() => {
    const now = state.players.map((p) => p.threw);
    const before = seen.current;
    seen.current = now;
    if (!before) return;
    const fresh: Flight[] = [];
    now.forEach((row, from) =>
      row.forEach((count, to) => {
        for (let n = before[from][to]; n < count && fresh.length < MAX_FLIGHTS; n++) {
          fresh.push({ id: nextId.current++, from, to, delay: fresh.length * 70 });
        }
      }),
    );
    if (fresh.length) setFlights((old) => [...old, ...fresh].slice(-MAX_FLIGHTS * 2));
  }, [state]);

  const [land] = useState(() => (id: number) => setFlights((old) => old.filter((f) => f.id !== id)));

  return (
    <div className="relative">
      {flights.map((flight) => <Coal key={flight.id} flight={flight} onLanded={land} />)}
      <div className="grid grid-cols-4 gap-[1.6vw]">
        {PLAYERS.map(({ name, color }, i) => (
          <div key={name} className="rounded-lg px-2 py-[1.4vh] text-center leading-tight" style={{ background: color, color: "#231108" }}>
            <span className="block truncate text-[min(2.2vw,4vh)]">{name}</span>
            <span className="block text-[min(4.4vw,8vh)] leading-none tabular-nums">{state.points[i]}</span>
            <span className="block text-[min(1.5vw,2.7vh)]">
              Carbó rebut: {state.players.reduce((sum, other) => sum + other.threw[i], 0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RegalsTv({ lanHost }: { lanHost: string | null }) {
  const { state, offline, send } = useTio<DolentsState>("dolents", 600);
  const { unlock, bells } = useBells();
  const heard = useRef<number | null>(null);

  const letters = state?.letters ?? 0;
  const phase = state?.phase;

  // Brings the phones to this game.
  useEffect(() => send({ type: "show" }), [send]);

  useEffect(() => {
    if (!phase) return;
    const before = heard.current;
    heard.current = letters;
    if (before === null || before === letters) return;
    if (phase === "done") bells(...SCALE);
    else if (letters > before) bells(SCALE[letters % SCALE.length]);
  }, [letters, phase, bells]);

  function press(type: "start" | "reset") {
    if (!state) return;
    unlock();
    send({ type, round: state.round });
  }

  return (
    <TvFrame waiting={!state} offline={offline}>
      {state && phase === "lobby" && (
        <Lobby
          key={state.round}
          title="Regals i carbó"
          text="Quedeu-vos els regals i tireu el carbó als altres. De pressa, i compte amb el paper!"
          joined={state.players.map((p) => p.joined)}
          lanHost={lanHost}
          onStart={() => press("start")}
        />
      )}

      {state && phase !== "lobby" && (
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-[2vh]">
          <Verses words={WORDS} letters={letters} className="text-[min(3.2vw,7vh)]" />
          <div className="flex items-center justify-center gap-[2.4vw]">
            <Tio happy={phase === "done"} className="h-[20vh]" />
            {phase === "done" && (
              <Link href={`/tio/${ROOM}/final`} className={BUTTON}>Resultats finals</Link>
            )}
            <button type="button" className={QUIET_BUTTON} onClick={() => press("reset")}>
              {phase === "done" ? "Torna a jugar" : "Torna als codis QR"}
            </button>
          </div>
          <Cards key={state.round} state={state} />
        </div>
      )}
    </TvFrame>
  );
}
