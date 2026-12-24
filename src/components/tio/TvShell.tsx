"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { ROOM } from "@/lib/tio/game";
import { QUIET_BUTTON } from "./buttons";
import QrCodes from "./QrCodes";

/** "Nadales en català amb llar de foc", by Esteve Castells on YouTube. */
const VIDEO = "mcdecGvR1kg";
const PLAYER = `https://www.youtube.com/embed/${VIDEO}?autoplay=1&loop=1&playlist=${VIDEO}&playsinline=1&rel=0`;

/** The TV's screens. Phones and the test page stay quiet. */
const TV_PATHS = ["", "/canco", "/regals", "/enigma", "/apat", "/cami", "/enigma2", "/final"].map((path) => `/tio/${ROOM}${path}`);

const CORNER =
  "rounded-md border border-current px-2 py-1 text-base leading-none opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100";

/** The player and its margins, in pixels. */
const STRIP = 232;

function onResize(changed: () => void) {
  window.addEventListener("resize", changed);
  return () => window.removeEventListener("resize", changed);
}

/**
 * What stays the same on every TV screen: the codes, one press away for a
 * phone that got lost, and the music.
 *
 * Carols by the fire, off until someone presses the button. It lives in the
 * layout, so the music carries on from one game to the next. YouTube asks
 * for its player to stay visible, at 200 pixels or more: here, a fireplace.
 * The game shrinks a little to leave it a strip of its own.
 */
export default function TvShell({ lanHost, children }: {
  lanHost: string | null;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const onTv = TV_PATHS.includes(path);
  const codes = useRef<HTMLDialogElement>(null);
  const [on, setOn] = useState(false);
  const width = useSyncExternalStore(onResize, () => window.innerWidth, () => 1920);
  const shrink = onTv && on;

  return (
    <>
      <div className={shrink ? "flex h-[100svh] items-center overflow-hidden" : ""}>
        <div className={shrink ? "w-[100vw] shrink-0" : ""} style={shrink ? { zoom: 1 - STRIP / width } : undefined}>
          {children}
        </div>
      </div>
      {onTv && (
        <div className="fixed right-3 top-3 z-20 flex flex-col items-end gap-2">
          {on && (
            <iframe
              src={PLAYER}
              title="Nadales amb llar de foc"
              allow="autoplay; encrypted-media"
              referrerPolicy="strict-origin-when-cross-origin"
              width={200}
              height={200}
              className="rounded-lg bg-black"
            />
          )}
          {path !== TV_PATHS[0] && (
            <button type="button" aria-label="Mostra els QR" className={CORNER} onClick={() => codes.current?.showModal()}>
              QR
            </button>
          )}
          <button
            type="button"
            aria-pressed={on}
            aria-label={on ? "Treu la música" : "Posa música"}
            onClick={() => setOn(!on)}
            className={CORNER}
          >
            {/* On a small window the words would touch the title. */}
            {on ? "Treu la música" : <>♪<span className="max-[1250px]:hidden"> Posa música</span></>}
          </button>
        </div>
      )}
      {onTv && (
        <dialog
          ref={codes}
          aria-label="Codis QR"
          className="m-auto rounded-2xl bg-[#1f5a48] px-[3vw] py-[4vh] text-[#fff3dc] backdrop:bg-black/70"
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
