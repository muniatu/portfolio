"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROOM, type CurrentGame } from "@/lib/tio/game";
import { QUIET_BUTTON } from "./buttons";
import QrCodes from "./QrCodes";
import { request } from "./use-tio";

/** The carols. While the file is not there, the controls stay hidden. */
const TRACK = "/audio/nadales.mp3";

/** The TV's screens in order. Phones and the test page have no controls. */
const FLOW: { path: string; game?: CurrentGame }[] = [
  { path: "" },
  { path: "/canco", game: "bons" },
  { path: "/regals", game: "dolents" },
  { path: "/enigma", game: "enigma" },
  { path: "/apat", game: "taberna" },
  { path: "/cami", game: "nordoest" },
  { path: "/enigma2", game: "enigma2" },
  { path: "/final" },
];

const CORNER =
  "rounded-md border border-current px-2 py-1 text-base leading-none opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100";

/**
 * What stays the same on every TV screen: the codes, one press away for a
 * phone that got lost, and the music. It lives in the layout, so the music
 * carries on from one game to the next. Off until someone presses play.
 */
export default function TvShell({ lanHost, children }: {
  lanHost: string | null;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const place = FLOW.findIndex((screen) => `/tio/${ROOM}${screen.path}` === path);
  const onTv = place >= 0;
  const game = FLOW[place]?.game;
  const router = useRouter();
  const [skipping, setSkipping] = useState(false);
  const codes = useRef<HTMLDialogElement>(null);
  const music = useRef<HTMLAudioElement>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** Quiet enough to hear the bells over it. */
  const [volume, setVolume] = useState(0.4);

  useEffect(() => {
    if (music.current) music.current.volume = volume;
  }, [volume, onTv]);

  /** First to the end of this game; once it is over, on to the next one. */
  async function skip() {
    if (!game) return;
    setSkipping(true);
    try {
      const { phase, round } = await request<{ phase: string; round: number }>(game);
      if (phase === "done") router.push(`/tio/${ROOM}${FLOW[place + 1].path}`);
      else await request(game, { type: "finish", round });
    } catch {
      /* no connection: the screen already says so, and it can be pressed again */
    } finally {
      setSkipping(false);
    }
  }

  function toggle() {
    const audio = music.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }

  return (
    <>
      {children}
      {onTv && (
        <div className="fixed right-3 top-3 z-20 flex flex-col items-end gap-2">
          <audio
            // The file may have loaded before React was listening.
            ref={(audio) => {
              music.current = audio;
              if (audio && audio.readyState > 0) setReady(true);
            }}
            src={TRACK}
            loop
            preload="metadata"
            onLoadedMetadata={() => setReady(true)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
          {place > 0 && (
            <button type="button" aria-label="Mostra els QR" className={CORNER} onClick={() => codes.current?.showModal()}>
              QR
            </button>
          )}
          {ready && (
            <button type="button" aria-label={playing ? "Pausa la música" : "Posa música"} className={CORNER} onClick={toggle}>
              {playing ? "❚❚" : "♪"}
            </button>
          )}
          {game && (
            <button type="button" aria-label="Salta el joc" title="Salta el joc" className={CORNER} disabled={skipping} onClick={skip}>
              <svg viewBox="0 0 20 16" className="h-4 w-5" fill="currentColor" aria-hidden>
                <path d="M1 1l8 7-8 7zM9 1l8 7-8 7zM17 1h2v14h-2z" />
              </svg>
            </button>
          )}
          {ready && playing && (
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              aria-label="Volum de la música"
              className="h-24 w-6 accent-[#ffc53d] opacity-60 transition-opacity [direction:rtl] [writing-mode:vertical-lr] hover:opacity-100 focus-visible:opacity-100"
            />
          )}
        </div>
      )}
      {onTv && (
        <dialog
          ref={codes}
          aria-label="Codis QR"
          className="m-auto rounded-2xl border-2 border-current bg-[#12352b] px-[3vw] py-[4vh] text-[#fff3dc] backdrop:bg-black/70"
        >
          <div className="flex flex-col items-center gap-[3vh]">
            <QrCodes lanHost={lanHost} />
            <button type="button" className={QUIET_BUTTON} onClick={() => codes.current?.close()}>Tanca</button>
          </div>
        </dialog>
      )}
    </>
  );
}
