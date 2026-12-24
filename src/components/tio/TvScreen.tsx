"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import QR from "@/components/talk/QR";
import {
  PLAYERS, POINTS_PER_CATCH, ROOM, SONG_WORDS, lettersOf, stackOf, type GameState,
} from "@/lib/tio/game";
import Snow from "./Snow";
import Tio from "./Tio";
import { useTio } from "./use-tio";

const noSubscribe = () => () => {};

/** One soft bell. Rising notes while the song advances. */
function ring(audio: AudioContext, frequency: number, delay = 0) {
  const at = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "triangle";
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.18, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + 0.5);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + 0.5);
}
const SCALE = [523.25, 587.33, 659.25, 783.99, 880];

function Song({ letters }: { letters: number }) {
  return (
    <div className="text-center text-[min(4.1vw,6.4vh)] leading-[1.22]">
      {SONG_WORDS.map((line, l) => (
        <p key={l} className="flex justify-center gap-[0.32em]">
          {line.map((word, w) => (
            <span key={w} className="flex">
              {word.map(({ char, index, final }, c) => {
                // Punctuation appears with the letter before it.
                const place = index ?? word[c - 1]?.index ?? 0;
                const shown = place < letters;
                if (index === null) {
                  return <span key={c} className={shown ? "" : "opacity-0"}>{char}</span>;
                }
                return (
                  <span
                    key={c}
                    className={`relative inline-block min-w-[0.5em] text-center ${final ? "mx-[0.04em] uppercase text-[#ffc53d]" : ""}`}
                  >
                    <span className={`inline-block transition-[opacity,transform] duration-300 ${shown ? "" : "scale-50 opacity-0"}`} aria-hidden={!shown}>
                      {shown ? char : "n"}
                    </span>
                    {!shown && (
                      <span className={`absolute inset-x-[0.05em] bottom-[0.16em] h-[0.08em] rounded-full ${final ? "bg-[#ffc53d]" : "bg-current opacity-35"}`} />
                    )}
                  </span>
                );
              })}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

function Stacks({ state }: { state: GameState }) {
  const counts = state.players.map(stackOf);
  // The tallest stack fills the space once it passes 40 torrons.
  const scale = Math.max(40, ...counts);
  return (
    <div className="grid h-full grid-cols-4 gap-[2vw]">
      {PLAYERS.map(({ name, color }, i) => (
        <div key={name} className="flex min-h-0 flex-col items-center">
          <div className="flex min-h-0 w-full flex-1 flex-col-reverse items-center">
            {Array.from({ length: counts[i] }, (_, n) => (
              <div
                key={n}
                className="w-[70%] shrink-0 rounded-[3px] border-b border-[#8a5429] bg-[#f6dfb0]"
                style={{ height: `${100 / scale}%`, transform: `translateX(${((n * 7) % 5) - 2}%)` }}
              />
            ))}
          </div>
          <div className="mt-[0.8vh] w-full rounded-md px-2 py-[0.6vh] text-center text-[min(1.7vw,3vh)] leading-tight" style={{ background: color, color: "#231108" }}>
            <span className="block truncate">{name}</span>
            <span className="tabular-nums">{counts[i] * POINTS_PER_CATCH}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

const BUTTON =
  "rounded-lg bg-[#ffc53d] px-[2.4vw] py-[1.4vh] text-[min(2.4vw,4.4vh)] text-[#231108] transition-transform hover:scale-[1.03] active:scale-95 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white";

/** Where the phones go: this page's address, or the Wi-Fi one on localhost. */
function phoneOrigin(lanHost: string | null) {
  const { origin, hostname, port } = window.location;
  const local = hostname === "localhost" || hostname === "127.0.0.1";
  return local && lanHost ? `http://${lanHost}:${port}` : origin;
}

export default function TvScreen({ lanHost }: { lanHost: string | null }) {
  const { state, offline, send } = useTio(600);
  const origin = useSyncExternalStore(noSubscribe, () => phoneOrigin(lanHost), () => null);
  const audio = useRef<AudioContext | null>(null);
  const heard = useRef<number | null>(null);
  const [pressed, setPressed] = useState<string | null>(null);

  const letters = state ? lettersOf(state) : 0;
  const phase = state?.phase;

  useEffect(() => {
    if (!phase) return;
    const before = heard.current;
    heard.current = letters;
    const context = audio.current;
    if (!context || before === null || before === letters) return;
    if (phase === "done") SCALE.forEach((note, i) => ring(context, note, i * 0.14));
    else if (letters > before) ring(context, SCALE[letters % SCALE.length]);
    else if (letters > 0) ring(context, 150);
  }, [letters, phase]);

  /** Browsers only allow sound after a click, so the buttons switch it on. */
  function press(type: "start" | "reset") {
    if (!state) return;
    try {
      audio.current ??= new AudioContext();
      void audio.current.resume();
    } catch {
      /* no sound, the game still works */
    }
    setPressed(`${type}${state.round}`);
    send({ type, round: state.round });
  }

  return (
    <div className="relative isolate flex h-[100svh] flex-col overflow-hidden px-[4vw] py-[3vh]">
      <Snow />
      {!state && !offline && <p className="m-auto text-4xl">Connectant...</p>}

      {state && phase === "lobby" && (
        <div className="flex flex-1 flex-col items-center justify-between gap-[2vh]">
          <div className="flex items-center gap-[3vw]">
            <Tio happy={false} className="h-[26vh]" />
            <div>
              <h1 className="text-[min(7vw,13vh)] leading-none">Caga Tió!</h1>
              <p className="mt-[1.5vh] max-w-[24em] text-[min(2.2vw,4vh)] leading-snug">
                Toqueu els torrons i deixeu passar les arengades. Entre tots, acabeu la cançó.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-[3vw]">
            {PLAYERS.map(({ name, color }, i) => (
              <div key={name} className="text-center">
                {origin && <QR origin={origin} path={`/tio/${ROOM}/${i + 1}`} size="min(17vw,32vh)" />}
                <p className="mt-[1.2vh] text-[min(2vw,3.6vh)]" style={{ color }}>{name}</p>
                <p className="text-[min(1.5vw,2.8vh)]">
                  {state.players[i].joined ? "A punt!" : "Escaneja el codi"}
                </p>
                {lanHost && origin && (
                  <p className="font-sans text-[min(0.95vw,1.8vh)] opacity-75">
                    {origin.replace(/^https?:\/\//, "")}/tio/{ROOM}/{i + 1}
                  </p>
                )}
              </div>
            ))}
          </div>
          <button type="button" className={BUTTON} onClick={() => press("start")}>
            {pressed === `start${state.round}` ? "Comencem..." : "Comença"}
          </button>
        </div>
      )}

      {state && phase !== "lobby" && (
        <>
          <Song letters={letters} />
          <div className="mt-[2vh] grid min-h-0 flex-1 grid-cols-[1fr_2.4fr] items-end gap-[4vw]">
            <div className="flex flex-col items-center gap-[2vh]">
              <Tio happy={phase === "done"} className="max-h-[32vh] w-full" />
              {phase === "done" ? (
                <button type="button" className={BUTTON} onClick={() => press("reset")}>
                  Torna a jugar
                </button>
              ) : (
                <button
                  type="button"
                  className="rounded-lg border-2 border-current px-[1.4vw] py-[0.8vh] text-[min(1.5vw,2.8vh)] opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100"
                  onClick={() => press("reset")}
                >
                  Torna als codis QR
                </button>
              )}
            </div>
            <Stacks state={state} />
          </div>
        </>
      )}

      {offline && (
        <p role="status" className="absolute inset-x-0 bottom-0 bg-[#8c2318] py-3 text-center text-2xl">
          Sense connexió. Ho tornem a provar...
        </p>
      )}
    </div>
  );
}
