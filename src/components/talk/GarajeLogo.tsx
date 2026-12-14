"use client";

import { useEffect, useRef, useState } from "react";
import type { AnimationItem } from "lottie-web";
// Garaje de ideas' animated wordmark, unpacked from the `logo-garaje 4.lottie`
// file their site's nav bar uses (garajedeideas.com). "Garaje." collapses
// letter by letter into "G." over 120 frames.
import logoData from "./garaje-logo.json";

const LAST_FRAME = 119;
/** How often the logo replays on its own, and how long it stays flipped. */
const PEEK_EVERY = 40_000;
/** The animation runs 2 s each way (120 frames at 60 fps); hold 1.5 s. */
const PEEK_HOLD = 3_500;

/**
 * The composition is 1920×1080; this is the full "Garaje." inside it,
 * measured once from the first frame. Cropping to it makes the logo sit
 * flush in its box. Width / height = GARAJE_LOGO_ASPECT.
 */
const VIEWBOX = "54.125 259.719 1811.749 616.408";
export const GARAJE_LOGO_ASPECT = 1811.749 / 616.408;

/**
 * Garaje de ideas' wordmark for the deck's top-left corner. Reads
 * "Garaje." when `collapsed` is false and "G." when it is true, playing
 * the animation between the two. Hovering opens it back up. Takes the
 * current text colour.
 */
export default function GarajeLogo({
  collapsed,
  className = "",
}: {
  collapsed: boolean;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const anim = useRef<AnimationItem | null>(null);
  const [hover, setHover] = useState(false);
  const [ready, setReady] = useState(false);
  // Easter egg: every PEEK_EVERY ms the logo flips to its other state for a
  // moment and back ("G." opens to "Garaje.", or the reverse on the cover).
  const [peek, setPeek] = useState(false);
  const resting = collapsed && !hover;
  const closed = peek && !hover ? !resting : resting;
  const closedRef = useRef(closed);
  closedRef.current = closed;

  useEffect(() => {
    if (!ready || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let back: ReturnType<typeof setTimeout> | undefined;
    const every = setInterval(() => {
      if (document.hidden) return;
      setPeek(true);
      back = setTimeout(() => setPeek(false), PEEK_HOLD);
    }, PEEK_EVERY);
    return () => {
      clearInterval(every);
      clearTimeout(back);
      setPeek(false);
    };
  }, [ready]);

  useEffect(() => {
    let cancelled = false;
    let item: AnimationItem | null = null;
    // lottie touches `document` when imported, so load it in the browser.
    void import("lottie-web/build/player/lottie_light").then(({ default: lottie }) => {
      if (cancelled || !box.current) return;
      item = lottie.loadAnimation({
        container: box.current,
        renderer: "svg",
        loop: false,
        autoplay: false,
        // The player annotates the data it is given; hand it a copy.
        animationData: structuredClone(logoData),
        rendererSettings: { preserveAspectRatio: "xMinYMid meet" },
      });
      item.addEventListener("DOMLoaded", () => {
        if (cancelled || !item || !box.current) return;
        box.current.querySelector("svg")?.setAttribute("viewBox", VIEWBOX);
        // Start where the deck is: no animation on first paint.
        item.goToAndStop(closedRef.current ? LAST_FRAME : 0, true);
        anim.current = item;
        setReady(true);
      });
    });
    return () => {
      cancelled = true;
      item?.destroy();
      anim.current = null;
    };
  }, []);

  useEffect(() => {
    const a = anim.current;
    if (!a || !ready) return;
    a.setDirection(closed ? 1 : -1);
    a.play();
  }, [closed, ready]);

  return (
    <div
      ref={box}
      role="img"
      aria-label="Garaje de ideas"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      style={{ aspectRatio: GARAJE_LOGO_ASPECT }}
      className={`garaje-logo transition-opacity duration-300 [&_path]:fill-current ${
        ready ? "opacity-100" : "opacity-0"
      } ${className}`}
    />
  );
}
