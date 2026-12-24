import test from "node:test";
import assert from "node:assert/strict";
import {
  FINAL_WORD, MAX_BATCH, SONG_WORDS, TARGET_POINTS, TOTAL_LETTERS,
  lettersOf, parseAction, rankingOf, readState,
} from "./game.ts";

const chars = SONG_WORDS.flat(2);

test("the last letters of the song spell the prize", () => {
  const final = chars.filter((c) => c.final).map((c) => c.char).join("");
  assert.equal(final.toUpperCase(), FINAL_WORD);
  assert.equal(chars.filter((c) => c.index !== null).length, TOTAL_LETTERS);
});

const game = (people, fields) => readState({ "r0:start": String(people), ...fields });

test("however many play, everyone has plenty of torrons to catch", () => {
  const each = [1, 2, 3, 4].map((n) => TARGET_POINTS / game(n, {}).perTorro / n);
  assert.ok(Math.min(...each) > 100 && Math.max(...each) < 200, each.join());
  assert.equal(game(9, {}).perTorro, 2);
});

test("ten points are a letter, and an arengada costs two torrons", () => {
  assert.equal(lettersOf(game(4, { "r0:good1": "3", "r0:good2": "2" })), 1);
  assert.equal(lettersOf(game(4, { "r0:good1": "6", "r0:bad1": "1" })), 0);
});

test("one player's arengadas never eat another player's stack", () => {
  assert.equal(lettersOf(game(4, { "r0:good1": "10", "r0:bad2": "9" })), 2);
});

test("the game ends at the target, and stays ended", () => {
  const needed = Math.ceil(TARGET_POINTS / game(4, {}).perTorro);
  assert.equal(game(4, { "r0:good1": String(needed - 1) }).phase, "playing");
  assert.ok(lettersOf(game(4, { "r0:good1": String(needed - 1) })) < TOTAL_LETTERS);
  assert.equal(game(4, { "r0:good1": String(needed) }).phase, "done");
  assert.equal(game(4, { "r0:good1": String(needed), "r0:bad1": "3", "r0:done": "1" }).phase, "done");
});

const result = (points, bad = [0, 0, 0, 0], played = [true, true, true, true]) => ({
  name: "X",
  scores: points.map((p, i) => ({ points: p, bad: bad[i], played: played[i] })),
});
const lastOnes = (rows) => rows.filter((r) => r.last).map((r) => r.player);

test("the overall ranking adds up every minigame", () => {
  const rows = rankingOf([result([50, 10, 30, 20]), result([0, 60, 5, 20])]);
  assert.deepEqual(rows.map((r) => [r.player, r.points]), [[2, 70], [1, 50], [4, 40], [3, 35]]);
  assert.deepEqual(lastOnes(rows), [3]);
});

test("on equal points more mistakes is last; a full tie is shared", () => {
  assert.deepEqual(lastOnes(rankingOf([result([9, 5, 5, 8], [0, 0, 1, 0])])), [3]);
  const tie = rankingOf([result([9, 5, 5, 8])]);
  assert.deepEqual(lastOnes(tie), [2, 3]);
  assert.deepEqual(tie.map((r) => r.place), [1, 2, 3, 3]);
});

test("someone absent is not last, nor is a lone player", () => {
  assert.deepEqual(lastOnes(rankingOf([result([9, 0, 5, 0], undefined, [true, false, true, false])])), [3]);
  assert.deepEqual(lastOnes(rankingOf([result([9, 0, 0, 0], undefined, [true, false, false, false])])), []);
});

test("replaying a minigame replaces its score once finished", () => {
  const first = { round: "0", "r0:start": "4", "r0:good1": "400", "r0:good2": "50", "r0:done": "1" };
  assert.equal(readState(first).games[0].scores[0].points, 800);
  const replaying = { ...first, round: "1", "r1:start": "4", "r1:good1": "3" };
  assert.equal(readState(replaying).games[0].scores[0].points, 800);
  const again = readState({ ...replaying, "r1:good2": "450", "r1:done": "1" });
  assert.deepEqual(again.games.map((g) => g.scores[0].points), [6]);
  assert.deepEqual(readState({}).games, []);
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
