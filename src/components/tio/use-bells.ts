"use client";

import { useCallback, useRef } from "react";

export const SCALE = [523.25, 587.33, 659.25, 783.99, 880];

/** One soft bell. */
export function ring(audio: AudioContext, frequency: number, delay: number) {
  const at = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "triangle";
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.18, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + 0.5);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + 0.5);
}

/** The TV's bells. Browsers only allow sound after a click: call `unlock` from one. */
export function useBells() {
  const audio = useRef<AudioContext | null>(null);

  const unlock = useCallback(() => {
    try {
      audio.current ??= new AudioContext();
      void audio.current.resume();
    } catch {
      /* no sound, the game still works */
    }
  }, []);

  /** Plays the notes one after another. */
  const bells = useCallback((...notes: number[]) => {
    const context = audio.current;
    if (context) notes.forEach((note, i) => ring(context, note, i * 0.14));
  }, []);

  return { unlock, bells };
}
