"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ROOM } from "@/lib/tio/game";
import { QUIET_BUTTON } from "./buttons";
import QrCodes from "./QrCodes";

/** The carols. While the file is not there, the controls stay hidden. */
const TRACK = "/audio/nadales.mp3";

/** The TV's screens. Phones and the test page stay quiet. */
const TV_PATHS = ["", "/canco", "/regals", "/enigma", "/apat", "/cami", "/enigma2", "/final"].map((path) => `/tio/${ROOM}${path}`);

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
  const onTv = TV_PATHS.includes(path);
  const codes = useRef<HTMLDialogElement>(null);
  const music = useRef<HTMLAudioElement>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** Quiet enough to hear the bells over it. */
  const [volume, setVolume] = useState(0.4);

  useEffect(() => {
    if (music.current) music.current.volume = volume;
  }, [volume, onTv]);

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
          {path !== TV_PATHS[0] && (
            <button type="button" aria-label="Mostra els QR" className={CORNER} onClick={() => codes.current?.showModal()}>
              QR
            </button>
          )}
          {ready && (
            <button type="button" aria-label={playing ? "Pausa la música" : "Posa música"} className={CORNER} onClick={toggle}>
              {playing ? "❚❚" : "♪"}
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
