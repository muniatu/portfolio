import test from "node:test";
import assert from "node:assert/strict";
import {
  FINAL_WORD, MAX_BATCH, POINTS_PER_CATCH, SONG_WORDS, TARGET_POINTS, TOTAL_LETTERS,
  lettersOf, parseAction, readState,
} from "./game.ts";

const chars = SONG_WORDS.flat(2);

test("the last letters of the song spell the prize", () => {
  const final = chars.filter((c) => c.final).map((c) => c.char).join("");
  assert.equal(final.toUpperCase(), FINAL_WORD);
  assert.equal(chars.filter((c) => c.index !== null).length, TOTAL_LETTERS);
});

test("two torrons are one letter, and an arengada takes a torró back", () => {
  assert.equal(lettersOf(readState({ "r0:start": "1", "r0:good1": "1", "r0:good2": "1" })), 1);
  assert.equal(lettersOf(readState({ "r0:start": "1", "r0:good1": "2", "r0:bad1": "1" })), 0);
});

test("one player's arengadas never eat another player's stack", () => {
  assert.equal(lettersOf(readState({ "r0:start": "1", "r0:good1": "4", "r0:bad2": "9" })), 2);
});

test("the game ends exactly at the target, and stays ended", () => {
  const needed = TARGET_POINTS / POINTS_PER_CATCH;
  const at = (good, extra = {}) =>
    readState({ "r0:start": "1", "r0:good1": String(good), ...extra });
  assert.equal(at(needed - 1).phase, "playing");
  assert.ok(lettersOf(at(needed - 1)) < TOTAL_LETTERS);
  assert.equal(at(needed).phase, "done");
  assert.equal(at(needed, { "r0:bad1": "3", "r0:done": "1" }).phase, "done");
});

test("a new round starts empty in the lobby", () => {
  const state = readState({ round: "1", "r0:start": "1", "r0:good1": "50" });
  assert.equal(state.phase, "lobby");
  assert.equal(state.players[0].good, 0);
});

test("bad messages are refused", () => {
  const ok = { type: "catch", round: 0, player: 4, good: 1, bad: 0 };
  assert.deepEqual(parseAction(ok), ok);
  for (const change of [{ player: 5 }, { player: 0 }, { good: -1 }, { good: MAX_BATCH + 1 }, { bad: 0.5 }, { round: "0" }, { type: "x" }]) {
    assert.equal(parseAction({ ...ok, ...change }), null);
  }
  assert.equal(parseAction(null), null);
});
