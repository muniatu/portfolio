"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Action, GameState } from "@/lib/tio/game";

async function request(action?: Action): Promise<GameState> {
  const res = await fetch("/api/tio", {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
    ...(action && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(action),
    }),
  });
  if (!res.ok) throw new Error(`status ${res.status}`);
  return res.json();
}

/**
 * Keeps a screen in step with the game. Every `interval` it sends whatever
 * `next` returns, or just reads. One request at a time, so an old answer
 * can never overwrite a newer one.
 */
export function useTio(
  interval: number,
  next?: (state: GameState) => Action | null,
  onFail?: (action: Action) => void,
) {
  const [state, setState] = useState<GameState | null>(null);
  const [offline, setOffline] = useState(false);
  const queued = useRef<Action | null>(null);
  const callbacks = useRef({ next, onFail });

  useEffect(() => {
    callbacks.current = { next, onFail };
  });

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    let latest: GameState | null = null;

    async function tick() {
      const button = queued.current;
      queued.current = null;
      const action = button ?? (latest && callbacks.current.next?.(latest)) ?? null;
      try {
        latest = await request(action ?? undefined);
        if (stopped) return;
        setState(latest);
        setOffline(false);
      } catch {
        if (stopped) return;
        if (button) queued.current ??= button;
        else if (action) callbacks.current.onFail?.(action);
        setOffline(true);
      }
      timer = setTimeout(tick, interval);
    }

    tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [interval]);

  /** For buttons: goes out with the next message, and is retried. */
  const send = useCallback((action: Action) => {
    queued.current = action;
  }, []);

  return { state, offline, send };
}
