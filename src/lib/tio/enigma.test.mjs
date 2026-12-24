import test from "node:test";
import assert from "node:assert/strict";
import {
  LIVES, READY_MS, canGuess, enigmaResult, packGuess, parseEnigma, readEnigma,
} from "./enigma.ts";

const T = 1_700_000_000_000;
const FIRST = T + READY_MS;
const everyone = { join1: 1, join2: 1, join3: 1, join4: 1 };
const read = (now, fields) =>
  readEnigma(Object.fromEntries(Object.entries({ start: T, ...fields }).map(([k, v]) => [`e0:${k}`, String(v)])), now, "enigma");
/** Letters picked one second apart, each by the next player. */
const picks = (letters, people = 4) =>
  Object.fromEntries([...letters].map((l, i) => [`g${i}`, packGuess(FIRST + i * 1000, (i % people) + 1, l)]));

test("turns go round, wait as long as needed, and can be passed on", () => {
  assert.equal(readEnigma({}, T, "enigma").phase, "lobby");
  assert.equal(read(T, everyone).phase, "ready");
  assert.equal(read(FIRST, everyone).turn, 1);
  assert.equal(read(FIRST + 3_600_000, everyone).turn, 1);
  assert.equal(read(FIRST, { ...everyone, pass0: 1 }).turn, 2);
  assert.equal(read(FIRST + 10, { ...everyone, pass0: 1, ...picks("E") }).turn, 2);
  assert.equal(read(FIRST + 10, { ...everyone, ...picks("E") }).turn, 2);
  assert.equal(read(FIRST + 3010, { ...everyone, ...picks("EXAZ") }).turn, 1);
  assert.equal(read(FIRST + 10, { join1: 1, join4: 1, ...picks("E") }).turn, 4);
  assert.equal(read(FIRST + 10, { join2: 1 }).turn, 2);
  assert.equal(read(FIRST + 10, {}).turn, null);
});

test("each place a letter appears in scores for whoever picked it", () => {
  const state = read(FIRST + 5000, { ...everyone, ...picks("EXT") });
  assert.deepEqual(state.points, [30, 0, 20, 0]);
  assert.equal(state.lives, LIVES - 1);
});

test("solving it rewards everyone who is in", () => {
  const state = read(FIRST + 9000, { ...everyone, ...picks("OBRADET") });
  assert.deepEqual([state.phase, state.solved], ["done", true]);
  assert.deepEqual(state.points, [10 + 10 + 20, 10 + 30 + 20, 20 + 20 + 20, 20 + 20]);
});

test("the second hangman has its own answer and its own fields", () => {
  const raw = Object.fromEntries(Object.entries({ start: T, ...everyone, ...picks("NUBODIAR") }).map(([k, v]) => [`f0:${k}`, String(v)]));
  const state = readEnigma(raw, FIRST + 9000, "enigma2");
  assert.deepEqual([state.phase, state.solved, state.lives], ["done", true, LIVES]);
  assert.deepEqual(state.points, [30 + 10 + 20, 10 + 10 + 20, 10 + 10 + 20, 10 + 10 + 20]);
  assert.equal(readEnigma(raw, FIRST + 9000, "enigma").phase, "lobby");
  assert.equal(enigmaResult(raw, FIRST + 9000, "enigma2")[0].name, "TABERNA NORDOEST");
  assert.deepEqual(enigmaResult(raw, FIRST + 9000, "enigma"), []);
});

test("running out of lives ends it, without the reward", () => {
  const state = read(FIRST + 9000, { ...everyone, ...picks("XYZWQK") });
  assert.deepEqual([state.phase, state.solved, state.lives], ["done", false, 0]);
  assert.deepEqual(state.points, [0, 0, 0, 0]);
});

test("only the person whose turn it is, and only new letters", () => {
  const state = read(FIRST + 10, { ...everyone, ...picks("E") });
  assert.ok(canGuess(state, 2, "A"));
  assert.ok(!canGuess(state, 1, "A"));
  assert.ok(!canGuess(state, 2, "E"));
  assert.ok(!canGuess(read(T, everyone), 1, "A"));
});

test("only a finished round counts, and bad messages are refused", () => {
  const raw = (extra) => Object.fromEntries(Object.entries({ start: T, join1: 1, ...picks("E", 1), ...extra }).map(([k, v]) => [`e0:${k}`, String(v)]));
  assert.deepEqual(enigmaResult(raw({}), FIRST + 1, "enigma"), []);
  assert.equal(enigmaResult(raw({ done: T }), FIRST + 1, "enigma")[0].scores[0].points, 30);
  const ok = { type: "guess", round: 0, player: 1, letter: "A" };
  assert.deepEqual(parseEnigma(ok), ok);
  for (const change of [{ player: 5 }, { letter: "a" }, { letter: "AB" }, { letter: 1 }, { round: -1 }, { type: "x" }]) assert.equal(parseEnigma({ ...ok, ...change }), null);
});

test("a round can be ended early, and old rounds stop counting", () => {
  const raw = { "f0:done": "5", "f0:join1": "1", "f0:g0": String(packGuess(FIRST, 1, "N")) };
  assert.equal(readEnigma(raw, T, "enigma2").phase, "done");
  assert.equal(enigmaResult(raw, T, "enigma2")[0].scores[0].points, 30);
  assert.deepEqual(enigmaResult({ ...raw, "f:round": "1", "f:from": "1" }, T, "enigma2"), []);
});
