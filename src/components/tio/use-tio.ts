"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CurrentGame } from "@/lib/tio/game";

/** What the server adds to every game's state. */
type Shared = {
  current: CurrentGame;
  /** Whose phone is connected right now. */
  here: boolean[];
  /** Everyone's points this evening. */
  totals: number[];
};

/** One message to the server, or just a read. */
export async function request<S>(game: CurrentGame, action?: object): Promise<S & Shared> {
  const res = await fetch(`/api/tio${game === "bons" ? "" : `?game=${game}`}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
    ...(action && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...action, game }),
    }),
  });
  if (!res.ok) throw new Error(`status ${res.status}`);
  return res.json();
}

/**
 * Keeps a screen in step with a game. Every `interval` it sends whatever
 * `next` returns, or just reads. One request at a time, so an old answer
 * can never overwrite a newer one.
 */
export function useTio<S, A extends object = object>(
  game: CurrentGame,
  interval: number,
  next?: (state: S) => A | null,
  onFail?: (action: A) => void,
) {
  const [state, setState] = useState<(S & Shared) | null>(null);
  const [offline, setOffline] = useState(false);
  const queued = useRef<A | null>(null);
  const wake = useRef<() => void>(() => {});
  const callbacks = useRef({ next, onFail });

  useEffect(() => {
    callbacks.current = { next, onFail };
  });

  useEffect(() => {
    let stopped = false;
    let busy = false;
    let timer: ReturnType<typeof setTimeout>;
    let latest: (S & Shared) | null = null;

    async function tick() {
      if (busy) return;
      busy = true;
      clearTimeout(timer);
      const button = queued.current;
      queued.current = null;
      const action = button ?? (latest && callbacks.current.next?.(latest)) ?? null;
      let wait = interval;
      try {
        latest = await request<S>(game, action ?? undefined);
        if (stopped) return;
        setState(latest);
        setOffline(false);
        // Something was pressed meanwhile: do not make it wait.
        if (queued.current) wait = 0;
      } catch {
        if (stopped) return;
        if (button) queued.current ??= button;
        else if (action) callbacks.current.onFail?.(action);
        setOffline(true);
      } finally {
        busy = false;
      }
      timer = setTimeout(tick, wait);
    }

    wake.current = tick;
    tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [game, interval]);

  /** For buttons and answers: goes out right away, and is retried. */
  const send = useCallback((action: A) => {
    queued.current = action;
    wake.current();
  }, []);

  return { state, offline, send };
}
