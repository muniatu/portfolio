"use client";

import { createContext, useContext, useLayoutEffect } from "react";
import type { ProtoSession } from "@/lib/proto/session";
import type { SlideMeta } from "@/talks/prototipar-con-ia/deck";

export type DeckContextValue = {
  slides: SlideMeta[];
  /** Position of the current slide in `slides`; -1 on the overview. */
  index: number;
  /** 0 = nothing revealed yet … N = every beat of the slide revealed. */
  beat: number;
  /** True when the slide was entered backwards: reveals skip their animation. */
  instant: boolean;
  /** `ensayo` when the deck URL has `?s=ensayo`, otherwise `gif`. */
  session: ProtoSession;
  /**
   * False until the deck URL has been read in the browser. Anything that
   * sends or reads session data must wait for it; before that, `session`
   * is only the default.
   */
  sessionReady: boolean;
  next(): void;
  prev(): void;
  /** URL of a slide (or the overview), keeping the rehearsal switch. */
  hrefFor(slug?: string): string;
  /**
   * The deck's key handler. Slides that embed a same-origin iframe attach
   * it to the iframe's window with `fromIframe` so the arrows keep working
   * after the presenter clicks inside it.
   */
  handleKey(e: KeyboardEvent, fromIframe?: boolean): void;
  /** Internal: used by `useBeats`. */
  registerBeats(count: number): void;
};

export const DeckContext = createContext<DeckContextValue | null>(null);

export function useDeck(): DeckContextValue {
  const ctx = useContext(DeckContext);
  if (!ctx) throw new Error("useDeck must be used inside <DeckFrame>");
  return ctx;
}

/**
 * Declare how many beats this slide has and get the current one back.
 * "Next" plays the following beat and only leaves the slide once they
 * have all played.
 */
export function useBeats(count: number): number {
  const { beat, registerBeats } = useDeck();

  // Layout effect so the count (and a backwards entry's final state) is in
  // place before the slide's first paint. No cleanup: the frame forgets a
  // slide's beats when the path changes.
  useLayoutEffect(() => {
    registerBeats(count);
  }, [count, registerBeats]);

  return Math.min(beat, count);
}
