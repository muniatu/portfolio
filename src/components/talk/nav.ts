/**
 * Where one press of "next" or "previous" takes the deck.
 *
 * A slide has `beats` staged reveals. `beat` runs from 0 (nothing revealed)
 * to `beats` (everything revealed). `index` is -1 on the overview.
 *
 * No imports on purpose, so the Node test runner can load this directly.
 */
export type Position = { index: number; beat: number };

export type NavResult =
  | { kind: "beat"; beat: number }
  | { kind: "slide"; index: number; enterAt: "first" | "last" }
  | { kind: "none" };

export function step(
  dir: 1 | -1,
  pos: Position,
  beats: number,
  slideCount: number,
): NavResult {
  if (dir === 1) {
    if (pos.index >= 0 && pos.beat < beats) {
      return { kind: "beat", beat: pos.beat + 1 };
    }
    if (pos.index < slideCount - 1) {
      return { kind: "slide", index: pos.index + 1, enterAt: "first" };
    }
    return { kind: "none" };
  }

  if (pos.index >= 0 && pos.beat > 0) {
    return { kind: "beat", beat: pos.beat - 1 };
  }
  if (pos.index > 0) {
    return { kind: "slide", index: pos.index - 1, enterAt: "last" };
  }
  return { kind: "none" };
}
