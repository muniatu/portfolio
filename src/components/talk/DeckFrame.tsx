"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { parseSession, type ProtoSession } from "@/lib/proto/session";
import type { SlideMeta } from "@/talks/prototipar-con-ia/deck";
import { DeckContext, type DeckContextValue } from "./DeckContext";
import { step } from "./nav";
import GarajeLogo from "./GarajeLogo";
import { GIF_PILL, GIF_PILL_SHAPE } from "./gif-style";

type Props = {
  basePath: string;
  title: string;
  slides: SlideMeta[];
  children: React.ReactNode;
};

/**
 * Beat state belongs to one visit of one slide. Keying it by visit (not
 * just path) resets it when the deck comes back to a slide later.
 */
type BeatState = { visit: number; beat: number; beats: number; instant: boolean };

/** Height of the navigation footer. Slides end above it. */
const FOOTER_H = "2.75rem";

/** If a slide change never lands, stop holding key presses after this long. */
const NAV_TIMEOUT_MS = 2000;

/**
 * The frame every slide renders inside. It lives in the route's layout, so
 * it stays mounted while slides change. It owns navigation (keys, beats,
 * the corner arrows), the rehearsal switch and the quiet chrome around a
 * slide.
 */
export default function DeckFrame({ basePath, title, slides, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const [session, setSession] = useState<ProtoSession>("gif");
  // False until the URL has been read in the browser. Slides that send or
  // read session data wait for it, so a rehearsal never touches `gif`.
  const [sessionReady, setSessionReady] = useState(false);
  const onSession = useCallback((next: ProtoSession) => {
    setSession(next);
    setSessionReady(true);
  }, []);
  const [beatState, setBeatState] = useState<BeatState>({
    visit: 0,
    beat: 0,
    beats: 0,
    instant: false,
  });

  const slug = pathname.startsWith(basePath + "/")
    ? pathname.slice(basePath.length + 1).replace(/\/$/, "")
    : "";
  const index = slides.findIndex((s) => s.slug === slug);
  const current = index >= 0 ? slides[index] : null;
  // Slides move to the GIF look (light greys, white, black) one at a time.
  const theme = current?.theme ?? "dark";
  const light = theme === "light";

  // Synchronous mirror of the position. Key presses can arrive faster than
  // React re-renders, so navigation reads and writes this, not state.
  // Arriving at a slide starts a new visit, which is what forgets its beats.
  const live = useRef({
    visit: 0,
    path: pathname,
    index,
    beat: 0,
    beats: 0,
    registered: null as number | null,
  });
  if (live.current.path !== pathname) {
    live.current = {
      visit: live.current.visit + 1,
      path: pathname,
      index,
      beat: 0,
      beats: 0,
      registered: null,
    };
  }
  live.current.index = index;

  const onThisSlide = beatState.visit === live.current.visit;
  const beat = onThisSlide ? beatState.beat : 0;
  const instant = onThisSlide ? beatState.instant : false;

  // Path of the slide being entered backwards, if any. Kept until the deck
  // leaves that slide (not consumed on first read) so React's development
  // double-mount of the slide sees the same answer twice.
  const enterAtLastPath = useRef<string | null>(null);
  const pendingPath = useRef<string | null>(null);
  const pendingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queue = useRef<Array<1 | -1>>([]);

  const hrefFor = useCallback(
    (target?: string) =>
      `${basePath}${target ? `/${target}` : ""}${
        session === "ensayo" ? "?s=ensayo" : ""
      }`,
    [basePath, session],
  );

  const registerBeats = useCallback((count: number) => {
    const path = live.current.path;
    // Registering the same count again (React's development double-mount)
    // must not rewind a slide that has already been stepped through.
    if (live.current.registered === count) return;
    live.current.registered = count;
    const atEnd = count > 0 && enterAtLastPath.current === path;
    const startBeat = atEnd ? count : 0;
    live.current.beats = count;
    live.current.beat = startBeat;
    setBeatState({
      visit: live.current.visit,
      beat: startBeat,
      beats: count,
      instant: atEnd,
    });
  }, []);

  const goToIndex = useCallback(
    (target: number, enterAt: "first" | "last") => {
      const slide = slides[target];
      if (!slide) return;
      const targetPath = `${basePath}/${slide.slug}`;
      // Already here: a navigation would never land, and keys would be
      // held until the timeout.
      if (targetPath === live.current.path) return;
      enterAtLastPath.current = enterAt === "last" ? targetPath : null;
      pendingPath.current = targetPath;
      if (pendingTimer.current) clearTimeout(pendingTimer.current);
      pendingTimer.current = setTimeout(() => {
        pendingPath.current = null;
        queue.current = [];
      }, NAV_TIMEOUT_MS);
      router.push(hrefFor(slide.slug));
    },
    [basePath, hrefFor, router, slides],
  );

  const move = useCallback(
    (dir: 1 | -1) => {
      // A slide change is on its way: hold the press until it lands, so we
      // know how many beats the slide we arrive at has.
      if (pendingPath.current) {
        queue.current.push(dir);
        return;
      }
      const pos = live.current;
      const result = step(dir, pos, pos.beats, slides.length);
      if (result.kind === "beat") {
        pos.beat = result.beat;
        setBeatState({
          visit: pos.visit,
          beat: result.beat,
          beats: pos.beats,
          instant: false,
        });
      } else if (result.kind === "slide") {
        goToIndex(result.index, result.enterAt);
      }
    },
    [goToIndex, slides.length],
  );

  // A slide change has landed. Child layout effects (useBeats) have already
  // run, so `live` knows the new slide's beats and held presses can play.
  const moveRef = useRef(move);
  moveRef.current = move;
  useEffect(() => {
    if (enterAtLastPath.current !== pathname) enterAtLastPath.current = null;
    pendingPath.current = null;
    if (pendingTimer.current) clearTimeout(pendingTimer.current);
    // Each held press either plays here (a beat) or starts the next slide
    // change, which holds the rest until it lands.
    while (queue.current.length > 0 && !pendingPath.current) {
      moveRef.current(queue.current.shift()!);
    }
  }, [pathname]);

  const next = useCallback(() => move(1), [move]);
  const prev = useCallback(() => move(-1), [move]);

  const handleKey = useCallback(
    (e: KeyboardEvent, fromIframe = false) => {
      if (e.defaultPrevented || e.repeat) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName ?? "";
      // In a text field or select, arrows and space belong to the field.
      // Page Up / Page Down still move the deck: they are what clickers send.
      const inField =
        /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || target?.isContentEditable;
      if (inField && e.key !== "PageDown" && e.key !== "PageUp") return;

      let handled = true;
      switch (e.key) {
        case "ArrowRight":
        case "PageDown":
          move(1);
          break;
        case "ArrowLeft":
        case "PageUp":
          move(-1);
          break;
        case " ":
          // Space on a focused button or link is that control's own click.
          if (fromIframe || tag === "BUTTON" || tag === "A") handled = false;
          else move(1);
          break;
        case "Home":
          if (fromIframe) handled = false;
          else goToIndex(0, "first");
          break;
        case "End":
          if (fromIframe) handled = false;
          else goToIndex(slides.length - 1, "first");
          break;
        case "f":
        case "F":
          if (fromIframe) handled = false;
          else if (document.fullscreenElement) void document.exitFullscreen();
          else void document.documentElement.requestFullscreen?.();
          break;
        case "o":
        case "O":
        case "Escape":
          // Escape in fullscreen belongs to the browser.
          if (fromIframe || document.fullscreenElement) handled = false;
          else router.push(hrefFor());
          break;
        default:
          handled = false;
      }
      if (handled) e.preventDefault();
    },
    [goToIndex, hrefFor, move, router, slides.length],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => handleKey(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleKey]);

  // Have the neighbours ready so a slide change never waits on the network.
  useEffect(() => {
    for (const neighbour of [slides[index - 1], slides[index + 1]]) {
      if (neighbour) router.prefetch(hrefFor(neighbour.slug));
    }
  }, [hrefFor, index, router, slides]);

  const value = useMemo<DeckContextValue>(
    () => ({
      slides,
      index,
      beat,
      instant,
      session,
      sessionReady,
      next,
      prev,
      hrefFor,
      handleKey,
      registerBeats,
    }),
    [slides, index, beat, instant, session, sessionReady, next, prev, hrefFor, handleKey, registerBeats],
  );

  const isFirst = index <= 0 && beat === 0;
  const isLast =
    index === slides.length - 1 && (!onThisSlide || beat >= beatState.beats);

  return (
    <DeckContext.Provider value={value}>
      <Suspense fallback={null}>
        <SessionFromUrl onSession={onSession} />
      </Suspense>

      <div
        lang="es"
        data-deck-frame
        data-slide={current?.slug ?? ""}
        data-beat={beat}
        data-theme={theme}
        className={`fixed inset-0 overflow-hidden bg-[var(--deck-bg)] text-[rgb(var(--deck-fg))] lining-nums transition-colors duration-300 ${
          light ? "font-[family-name:var(--font-talk)]" : ""
        }`}
        style={
          {
            "--deck-bg": light ? "#e9e9e9" : "var(--color-background)",
            "--deck-fg": light ? "13 13 13" : "255 255 255",
            // Shared with slides that lay things out beside the logo.
            "--garaje-logo-h": "clamp(16px, 1.55vw, 30px)",
          } as React.CSSProperties
        }
      >
        <motion.div
          key={pathname}
          className="absolute inset-x-0 top-0"
          style={{ bottom: current ? FOOTER_H : 0 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
        >
          {children}
        </motion.div>

        {/* The organiser's wordmark, on every slide. Full on the cover,
            collapsed to "G." everywhere else. */}
        <GarajeLogo
          collapsed={index !== 0}
          className="absolute left-[2vw] top-[2.5vh] z-20 h-[var(--garaje-logo-h)]"
        />

        {/* Top-right row, level with the logo: the slide's labels, then
            whether this slide is a draft and whether the deck is rehearsing. */}
        <div className="pointer-events-none absolute right-[2vw] top-[2.5vh] z-20 flex h-[var(--garaje-logo-h)] items-center gap-[0.5vw] font-[family-name:var(--font-talk)]">
          {current?.labels?.map((label) => (
            <span key={label} className={GIF_PILL}>
              {label}
            </span>
          ))}
          {current?.draft && (
            <span className={`${GIF_PILL_SHAPE} bg-white text-black/45`}>Borrador</span>
          )}
          {session === "ensayo" && (
            <span
              className={`${GIF_PILL_SHAPE} ${
                light ? "bg-black text-white" : "bg-[var(--color-accent)] text-black"
              }`}
            >
              Ensayo
            </span>
          )}
        </div>

        {/* Navigation footer: the same on every slide, whatever its theme.
            #333 on #d4d4d4 is about 8.5:1. */}
        {current && (
          <footer
            className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between border-t border-black/10 bg-[#d4d4d4] pl-6 pr-3 font-[family-name:var(--font-talk)] text-[11px] font-medium uppercase tracking-[0.16em] text-[#333]"
            style={{ height: FOOTER_H }}
          >
            {/* Progress, along the footer's top edge. */}
            <div
              aria-hidden
              className="absolute -top-px left-0 h-[3px] bg-[var(--color-accent)] transition-[width] duration-500 ease-out"
              style={{ width: `${((index + 1) / slides.length) * 100}%` }}
            />

            <div className="flex items-center gap-3">
              <span className="tabular-nums">
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(slides.length).padStart(2, "0")}
              </span>
              <span className="h-1 w-1 rounded-full bg-[#333]/50" />
              <span>{current.section}</span>
            </div>

            <div className="flex items-center gap-1">
              <Link
                href={hrefFor()}
                aria-label={`Ver todas las diapositivas de ${title}`}
                className="rounded-md px-3 py-2 transition-colors hover:bg-black/[0.06] hover:text-black"
              >
                Índice
              </Link>
              <ArrowButton
                label="Anterior"
                onClick={prev}
                disabled={isFirst}
                d="M15 6l-6 6 6 6"
              />
              <ArrowButton
                label="Siguiente"
                onClick={next}
                disabled={isLast}
                d="M9 6l6 6-6 6"
              />
            </div>
          </footer>
        )}
      </div>
    </DeckContext.Provider>
  );
}

function ArrowButton({
  label,
  onClick,
  disabled,
  d,
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  d: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="cursor-pointer rounded-md p-1.5 transition-colors hover:bg-black/[0.06] hover:text-black disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-[#333]"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d={d} />
      </svg>
    </button>
  );
}

/**
 * Reads `?s=` on its own, inside a Suspense boundary, so the rest of the
 * frame and the slide can still be prerendered as static HTML.
 */
function SessionFromUrl({
  onSession,
}: {
  onSession: (session: ProtoSession) => void;
}) {
  const params = useSearchParams();
  const session = parseSession(params.get("s")) === "ensayo" ? "ensayo" : "gif";
  useEffect(() => {
    onSession(session);
  }, [onSession, session]);
  return null;
}
