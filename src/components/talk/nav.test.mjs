import test from "node:test";
import assert from "node:assert/strict";
import { step } from "./nav.ts";

test("next plays remaining beats before leaving the slide", () => {
  assert.deepEqual(step(1, { index: 2, beat: 0 }, 2, 5), { kind: "beat", beat: 1 });
  assert.deepEqual(step(1, { index: 2, beat: 2 }, 2, 5), { kind: "slide", index: 3, enterAt: "first" });
});

test("previous unwinds beats, then enters the previous slide at its end", () => {
  assert.deepEqual(step(-1, { index: 2, beat: 1 }, 2, 5), { kind: "beat", beat: 0 });
  assert.deepEqual(step(-1, { index: 2, beat: 0 }, 2, 5), { kind: "slide", index: 1, enterAt: "last" });
});

test("the ends of the deck do nothing", () => {
  assert.deepEqual(step(1, { index: 4, beat: 0 }, 0, 5), { kind: "none" });
  assert.deepEqual(step(-1, { index: 0, beat: 0 }, 0, 5), { kind: "none" });
});

test("from the overview, next opens the first slide", () => {
  assert.deepEqual(step(1, { index: -1, beat: 0 }, 0, 5), { kind: "slide", index: 0, enterAt: "first" });
  assert.deepEqual(step(-1, { index: -1, beat: 0 }, 0, 5), { kind: "none" });
});
