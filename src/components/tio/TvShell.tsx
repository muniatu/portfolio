"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROOM, type CurrentGame } from "@/lib/tio/game";
import { QUIET_BUTTON } from "./buttons";
import QrCodes from "./QrCodes";
import { request } from "./use-tio";

/** "Nadales en català", a playlist on Spotify. */
const PLAYER = "https://open.spotify.com/embed/playlist/5DFmtJL1DFzZoBhbSPgxVI?theme=0";

/** The top bar, in pixels. Spotify's smallest player is 80 high, so it is shown smaller, never cut. */
const BAR = 56;
const PLAYER_SCALE = 0.6;
/** Room at the right of the bar for the three small buttons. */
const BUTTONS = 170;

function onResize(changed: () => void) {
  window.addEventListener("resize", changed);
  return () => window.removeEventListener("resize", changed);
}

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
 * carries on from one game to the next. Off until someone asks for it.
 *
 * Spotify's player has to stay in sight, so the game shrinks a little to
 * leave it a bar of its own at the top. Whole songs need a browser
 * that is logged in to Spotify; otherwise it plays previews.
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
  const [music, setMusic] = useState(false);
  const height = useSyncExternalStore(onResize, () => window.innerHeight, () => 1080);
  const shrink = onTv && music;
  const zoom = 1 - BAR / height;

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

  return (
    <>
      <div className={shrink ? "flex h-[100svh] items-end overflow-hidden" : ""}>
        <div className={shrink ? "shrink-0" : ""} style={shrink ? { zoom, width: `calc(100vw / ${zoom})` } : undefined}>
          {children}
        </div>
      </div>
      {shrink && (
        <div className="fixed inset-x-0 top-0 z-20 bg-black/25" style={{ height: BAR }}>
          <iframe
            src={PLAYER}
            title="Nadales en català, a Spotify"
            allow="autoplay; encrypted-media"
            height={80}
            className="absolute left-3 top-1 origin-top-left rounded-xl"
            style={{ width: `calc((100vw - ${BUTTONS}px) / ${PLAYER_SCALE})`, maxWidth: "none", scale: PLAYER_SCALE }}
          />
        </div>
      )}
      {onTv && (
        <div
          className={`fixed right-3 z-20 flex gap-2 ${shrink ? "top-0 items-center" : "top-3 flex-col items-end"}`}
          style={shrink ? { height: BAR } : undefined}
        >
          {place > 0 && (
            <button type="button" aria-label="Mostra els QR" className={CORNER} onClick={() => codes.current?.showModal()}>
              QR
            </button>
          )}
          <button type="button" aria-pressed={music} aria-label={music ? "Treu la música" : "Posa música"} title={music ? "Treu la música" : "Posa música"} className={CORNER} onClick={() => setMusic(!music)}>
            {music ? "✕" : "♪"}
          </button>
          {game && (
            <button type="button" aria-label="Salta el joc" title="Salta el joc" className={CORNER} disabled={skipping} onClick={skip}>
              <svg viewBox="0 0 20 16" className="h-4 w-5" fill="currentColor" aria-hidden>
                <path d="M1 1l8 7-8 7zM9 1l8 7-8 7zM17 1h2v14h-2z" />
              </svg>
            </button>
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
