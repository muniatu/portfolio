"use client";

import { useEffect, useRef, useState } from "react";
import { PhoneShell } from "@/components/projects/nespresso/PhoneFrame";
import { useDeck } from "@/components/talk/DeckContext";
import QR from "@/components/talk/QR";
import { GIF_SLIDE } from "@/components/talk/gif-style";

/**
 * Hosted copy of the Claude artifact
 * (https://claude.ai/artifact/ByUXhsdKqBxC3ZG6cVgFqm). claude.ai only lets
 * its own pages frame the original, so the slide loads this copy instead.
 * `?embed` hides the labels around the phone; see the page's own CSS.
 */
const PROTOTYPE = "/prototypes/yui.html";

/** The width the prototype was designed at. The iframe renders at this size and is scaled to the screen. */
const DESIGN_W = 390;

/** The phone's size: as tall as the slide allows, never past the PNG's own height. */
const PHONE_BOX: React.CSSProperties = { height: "min(100%, 916px)", aspectRatio: "448 / 916" };

/**
 * Yui, by Laura Gutiérrez Larrañaga (LABASAD, Máster Online en Diseño Web
 * y App: UX/UI): a mid-fidelity prototype made with Claude Artifacts, live
 * in the phone: every tap works. A pulsing "en vivo" tag says so until someone
 * touches the screen, and a QR code lets the audience try it themselves.
 */
export default function YuiPrototipo() {
  const { handleKey } = useDeck();
  const screenRef = useRef<HTMLDivElement>(null);
  const [iframe, setIframe] = useState<HTMLIFrameElement | null>(null);
  const [screen, setScreen] = useState({ w: 0, h: 0 });
  const [loaded, setLoaded] = useState(false);
  const [shown, setShown] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Track the screen's size, so the 390px-wide prototype scales to fit it exactly.
  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScreen({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The iframe is same-origin: hand its arrow keys back to the deck, and
  // hide the "en vivo" tag on the first tap inside it.
  useEffect(() => {
    if (!iframe) return;
    let win: Window | null = null;
    const onKey = (e: KeyboardEvent) => handleKey(e, true);
    const onTouch = () => setTouched(true);
    const bind = () => {
      try {
        win?.removeEventListener("keydown", onKey);
        win?.removeEventListener("pointerdown", onTouch);
        win = iframe.contentWindow;
        win?.addEventListener("keydown", onKey);
        win?.addEventListener("pointerdown", onTouch);
      } catch {
        /* detached: the corner arrows still work */
      }
    };
    bind();
    iframe.addEventListener("load", bind);
    return () => {
      iframe.removeEventListener("load", bind);
      try {
        win?.removeEventListener("keydown", onKey);
        win?.removeEventListener("pointerdown", onTouch);
      } catch {
        /* already gone */
      }
    };
  }, [iframe, handleKey]);

  const scale = screen.w ? screen.w / DESIGN_W : 1;

  return (
    <div className={GIF_SLIDE}>
      <div className="flex h-full flex-col items-center justify-center gap-[6vw] px-[6vw] pb-[2vw] pt-[calc(2.5vh+var(--garaje-logo-h)+2vw)] md:flex-row">
        {/* Reserved from the first paint, so the text never shifts when the phone arrives. */}
        <div className="relative h-full shrink-0" style={PHONE_BOX}>
          <div
            className={`h-full w-full transition-[opacity,translate] duration-700 ease-out ${
              shown ? "translate-y-0 opacity-100" : "translate-y-[2vh] opacity-0"
            }`}
          >
            <PhoneShell className="h-full w-full">
              <div ref={screenRef} className="h-full w-full">
                {screen.w > 0 && (
                  <iframe
                    ref={setIframe}
                    src={`${PROTOTYPE}?embed`}
                    title="Prototipo de Yui, hecho con Claude Artifacts"
                    onLoad={() => setLoaded(true)}
                    className={`block origin-top-left bg-white transition-opacity duration-500 ease-out ${
                      loaded ? "opacity-100" : "opacity-0"
                    }`}
                    style={{
                      border: "none",
                      width: DESIGN_W,
                      height: screen.h / scale,
                      transform: `scale(${scale})`,
                    }}
                  />
                )}
              </div>
            </PhoneShell>
          </div>

          {/* "It's live": pulses until the first tap on the screen. */}
          <div
            aria-hidden
            className={`pointer-events-none absolute -right-[1.5vw] top-[18%] z-30 flex items-center gap-[0.5vw] rounded-full bg-[#0d0d0d] px-[1vw] py-[0.55vw] text-[clamp(0.7rem,0.95vw,1.15rem)] font-semibold uppercase tracking-[0.08em] text-white shadow-lg transition-opacity duration-500 ${
              loaded && !touched ? "opacity-100" : "opacity-0"
            }`}
          >
            <span className="relative flex h-[0.6vw] min-h-2 w-[0.6vw] min-w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#ff3b30] opacity-75" />
              <span className="relative h-full w-full rounded-full bg-[#ff3b30]" />
            </span>
            En vivo · tócalo
          </div>
        </div>

        <div className="max-w-[36vw]">
          <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase tracking-[0.08em] text-black/45">
            LABASAD · Proyecto de estudiante
          </p>
          <h1 className="mt-[2.5vh] text-[clamp(3rem,7vw,9rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">
            Yui
          </h1>
          <p className="mt-[1.5vh] text-[clamp(1.25rem,2.35vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
            de Laura Gutiérrez Larrañaga
          </p>
          <p className="mt-[1vh] text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium leading-[1.3] text-black/45">
            Máster Online en Diseño Web y App: UX/UI
          </p>
          <p className="mt-[3.5vh] text-[clamp(1.1rem,1.75vw,2.2rem)] font-semibold leading-[1.25] tracking-[-0.02em] text-black/45">
            Un prototipo de fidelidad media hecho con Claude Artifacts: pantallas en gris, pero el
            flujo funciona de principio a fin.
          </p>

          <div className="mt-[5vh] flex items-center gap-[2vw]">
            <QR path={PROTOTYPE} size="clamp(120px, 11vw, 220px)" />
            <p className="text-[clamp(0.85rem,1.2vw,1.5rem)] font-medium uppercase leading-[1.4] tracking-[0.08em] text-black/45">
              Pruébalo
              <br />
              en tu móvil
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
