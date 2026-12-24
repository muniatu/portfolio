import { SCALE, ring } from "./use-bells";

/**
 * What each phone plays for its own person. The TV keeps the moments that
 * are for everyone. An iPhone on silent stays silent.
 */
const SOUNDS = {
  good: [SCALE[2], SCALE[4]],
  bad: [170, 120],
  /** A choice made, with the answer still to come. */
  pick: [SCALE[1]],
  /** "It is your turn", or "look at this". */
  turn: [SCALE[3], SCALE[3]],
  win: [SCALE[0], SCALE[2], SCALE[3], SCALE[4]],
};

/** One for the whole evening: phones allow only a few. */
let audio: AudioContext | null = null;

/** Browsers only allow sound after a touch, so this runs on every one. */
export function unlockSounds() {
  try {
    audio ??= new AudioContext();
    if (audio.state !== "running") void audio.resume();
  } catch {
    /* no sound, the game still works */
  }
}

export function playSound(name: keyof typeof SOUNDS) {
  const context = audio;
  // Still locked: better silent than late.
  if (context?.state !== "running") return;
  SOUNDS[name].forEach((note, i) => ring(context, note, i * 0.09));
}
