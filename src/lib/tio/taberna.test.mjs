import test from "node:test";
import assert from "node:assert/strict";
import {
  HIDDEN, HUNT_MS, MENU, ORDER, READY_MS, REVEAL_MS, WORD_MS,
  isSolved, normalize, parseTaberna, pointsFor, readTaberna, tabernaResult,
} from "./taberna.ts";

const T = 1_000_000;
const FIRST = T + READY_MS;
const joined = { "t0:join1": String(T - 5), "t0:join2": String(T - 5) };
const at = (now, extra = {}) => readTaberna({ "t0:start": String(T), ...joined, ...extra }, now);

test("the menu's first letters hide the word, but not in playing order", () => {
  assert.equal(MENU.map((d) => d.word[0]).join(""), HIDDEN);
  assert.deepEqual([...ORDER].sort(), [0, 1, 2, 3, 4, 5, 6]);
  assert.notEqual(ORDER.map((i) => MENU[i].word[0]).join(""), HIDDEN);
});

test("with no answers, the clock walks through everything to the end", () => {
  assert.equal(readTaberna({}, T).phase, "lobby");
  assert.equal(at(T + 1).phase, "ready");
  assert.equal(at(FIRST).phase, "word");
  assert.equal(at(FIRST + WORD_MS).phase, "reveal");
  assert.deepEqual([at(FIRST + WORD_MS + REVEAL_MS).phase, at(FIRST + WORD_MS + REVEAL_MS).step], ["word", 1]);
  const hunt = FIRST + 7 * (WORD_MS + REVEAL_MS);
  assert.equal(at(hunt).phase, "hunt");
  assert.equal(at(hunt + HUNT_MS).phase, "done");
});

test("a word ends when everyone who was in at the start has solved it", () => {
  const one = { "t0:s0p1": String(FIRST + 3000) };
  assert.equal(at(FIRST + 6000, one).phase, "word");
  const both = { ...one, "t0:s0p2": String(FIRST + 5000) };
  assert.equal(at(FIRST + 6000, both).phase, "reveal");
  // Someone who scans late plays, but nobody waits for them.
  const late = { ...both, "t0:join3": String(T + 1) };
  assert.equal(at(FIRST + 6000, late).phase, "reveal");
});

test("skipping closes a word and keeps the points already won", () => {
  const raw = { "t0:s0p1": String(FIRST), "t0:skip0": String(FIRST + 2000) };
  const state = at(FIRST + 2500, raw);
  assert.deepEqual([state.phase, state.points[0], state.points[1]], ["reveal", 30, 0]);
  assert.equal(at(FIRST + 1000, raw).phase, "word");
});

test("faster is worth more, and late answers are worth nothing", () => {
  assert.equal(pointsFor(0, 0), 30);
  assert.equal(pointsFor(0, WORD_MS), 10);
  assert.equal(pointsFor(7, 0), 60);
  const state = at(FIRST + WORD_MS + 1, { "t0:s0p1": String(FIRST + 1000), "t0:s0p2": String(FIRST + WORD_MS + 1) });
  assert.ok(state.points[0] > 25);
  assert.equal(state.points[1], 0);
});

test("answers ignore accents and case, and only count for the current word", () => {
  assert.equal(normalize(" raïm "), "RAIM");
  const word = MENU[ORDER[0]].word;
  assert.ok(isSolved(at(FIRST), 0, word.toLowerCase()));
  assert.ok(!isSolved(at(FIRST), 1, MENU[ORDER[1]].word));
  assert.ok(!isSolved(at(FIRST), 0, "PILOTA"));
  assert.ok(!isSolved(at(FIRST + WORD_MS), 0, word));
});

test("only a finished game reaches the overall scores, and a replay keeps it until done", () => {
  const raw = { "t0:start": String(T), ...joined, "t0:s0p1": String(FIRST) };
  const end = T + 10 * 60_000;
  assert.deepEqual(tabernaResult(raw, FIRST + 1), []);
  assert.equal(tabernaResult(raw, end)[0].scores[0].points, 30);
  assert.equal(tabernaResult({ ...raw, "t:round": "1", "t1:start": String(end) }, end + 1)[0].scores[0].points, 30);
});

test("bad messages are refused", () => {
  const ok = { game: "taberna", type: "solve", round: 0, player: 1, step: 7, answer: "x" };
  assert.deepEqual(parseTaberna(ok), ok);
  for (const change of [{ player: 5 }, { step: 8 }, { step: -1 }, { answer: 3 }, { answer: "x".repeat(41) }, { type: "x" }]) {
    assert.equal(parseTaberna({ ...ok, ...change }), null);
  }
});
