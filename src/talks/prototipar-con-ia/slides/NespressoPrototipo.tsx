"use client";

import { useEffect, useState } from "react";
import PhoneFrame from "@/components/projects/nespresso/PhoneFrame";
import { useDeck } from "@/components/talk/DeckContext";
import QR from "@/components/talk/QR";
import { GIF_SLIDE } from "@/components/talk/gif-style";

const PROTOTYPE = "/projects/nespresso-color-filter/homepage";

/** The phone's size: as tall as the slide allows, never past the PNG's own height. */
const PHONE_BOX: React.CSSProperties = { height: "min(100%, 916px)", aspectRatio: "448 / 916" };

/** If the iframe never reports a load, show it anyway after this long. */
const REVEAL_FALLBACK_MS = 6000;

/**
 * The working prototype, live in the slide, plus the way in for the
 * audience: a QR code and a short link. Everything they do is counted in
 * the deck's session and shows up on the next slide.
 *
 * Loading is staged so nothing jumps: the phone's space is reserved from
 * the first paint, the frame fades in on a dark screen, and the prototype
 * fades in only once its page has loaded.
 */
export default function NespressoPrototipo() {
  const { session, sessionReady, handleKey } = useDeck();
  const [iframe, setIframe] = useState<HTMLIFrameElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [shown, setShown] = useState(false);

  const shortPath = session === "ensayo" ? "/gif-ensayo" : "/gif";

  // Fade the frame in on the frame after mount, so the transition runs.
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!sessionReady) return;
    const id = setTimeout(() => setLoaded(true), REVEAL_FALLBACK_MS);
    return () => clearTimeout(id);
  }, [sessionReady]);

  // An iframe swallows key presses once it has focus. It is same-origin, so
  // hand its arrow keys back to the deck. Rebind on every load: a full
  // navigation inside the prototype replaces the iframe's window.
  useEffect(() => {
    if (!iframe) return;
    let win: Window | null = null;
    const onKey = (e: KeyboardEvent) => handleKey(e, true);
    const bind = () => {
      try {
        win?.removeEventListener("keydown", onKey);
        win = iframe.contentWindow;
        win?.addEventListener("keydown", onKey);
      } catch {
        /* cross-origin or detached: the corner arrows still work */
      }
    };
    bind();
    iframe.addEventListener("load", bind);
    return () => {
      iframe.removeEventListener("load", bind);
      try {
        win?.removeEventListener("keydown", onKey);
      } catch {
        /* already gone */
      }
    };
  }, [iframe, handleKey]);

  return (
    <div className={GIF_SLIDE}>
      <div className="flex h-full flex-col items-center justify-center gap-[6vw] px-[6vw] pb-[2vw] pt-[calc(2.5vh+var(--garaje-logo-h)+2vw)] md:flex-row">
        {/* Reserved from the first paint, so the text never shifts when the phone arrives. */}
        <div className="relative h-full shrink-0" style={PHONE_BOX}>
          <div
            className={`h-full w-full transition-[opacity,transform] duration-700 ease-out ${
              shown ? "translate-y-0 opacity-100" : "translate-y-[2vh] opacity-0"
            }`}
          >
            {/* Wait for the session so a rehearsal never loads the live one. */}
            {sessionReady && (
              <PhoneFrame
                src={`${PROTOTYPE}?s=${session}`}
                title="Prototipo de Nespresso"
                loading="eager"
                onIframe={setIframe}
                // A short pause after load lets the prototype settle its own layout.
                onLoad={() => setTimeout(() => setLoaded(true), 250)}
                screenColor="#0d0d0d"
                iframeClassName={`transition-opacity duration-500 ease-out ${
                  loaded ? "opacity-100" : "opacity-0"
                }`}
                className="h-full w-full"
              />
            )}
          </div>
        </div>

        <div>
          <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
            Nespresso · Design sprint
          </p>
          <h1 className="mt-[2.5vh] whitespace-nowrap text-[clamp(2.5rem,5.5vw,7rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
            Pruébalo en tu móvil
          </h1>
          <p className="mt-[2.5vh] whitespace-nowrap text-[clamp(1.25rem,2.35vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-black/45">
            Intenta comprar las cápsulas que más te gusten.
          </p>

          <div className="mt-[5vh] flex items-center gap-[2.5vw]">
            <QR path={shortPath} size="clamp(140px, 15vw, 280px)" />
            <div>
              <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
                O escribe
              </p>
              <p className="mt-[1vh] whitespace-nowrap text-[clamp(1.4rem,2.6vw,3.25rem)] font-semibold tracking-[-0.03em]">
                <span className="text-black/45">adriacompte.com</span>
                {shortPath}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
