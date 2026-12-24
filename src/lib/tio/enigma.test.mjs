import test from "node:test";
import assert from "node:assert/strict";
import {
  ENIGMA_ANSWER, ENIGMA_MS, enigmaResult, everyoneSolved, isEnigmaSolved, parseEnigma, readEnigma,
} from "./enigma.ts";

const T = 1_000_000;
const at = (now, fields) =>
  readEnigma(Object.fromEntries(Object.entries({ start: T, ...fields }).map(([k, v]) => [`e0:${k}`, String(v)])), now);

test("any sensible way of writing the answer is right", () => {
  for (const text of [ENIGMA_ANSWER, "obra de teatre", " Una obra de teatre!", "teatre", "Teatré"]) assert.ok(isEnigmaSolved(text), text);
  for (const text of ["", "obra", "pel·lícula", "una serie"]) assert.ok(!isEnigmaSolved(text), text);
});

test("the round runs until time is up, everyone has it, or it is skipped", () => {
  assert.equal(readEnigma({}, T).phase, "lobby");
  assert.equal(at(T + 1, {}).phase, "guess");
  assert.equal(at(T + ENIGMA_MS, {}).phase, "done");
  assert.equal(at(T + 1, { done: T }).phase, "done");
  assert.ok(!everyoneSolved(at(T + 5000, { join1: 1, join2: 1, solved1: T + 4000 })));
  assert.ok(everyoneSolved(at(T + 5000, { join1: 1, join2: 1, solved1: T + 4000, solved2: T + 4500 })));
  assert.ok(!everyoneSolved(at(T + 5000, {})));
});

test("faster is worth more, and someone arriving late cannot reopen it", () => {
  const { points } = at(T + ENIGMA_MS + 9, { solved1: T, solved2: T + ENIGMA_MS, solved3: T + ENIGMA_MS + 1 });
  assert.deepEqual(points, [60, 20, 0, 0]);
  assert.equal(at(T + 9000, { done: T + 5000, join1: 1, solved1: T + 5000, join4: 1 }).phase, "done");
});

test("only a finished round counts, and bad messages are refused", () => {
  const raw = { "e0:start": String(T), "e0:solved1": String(T) };
  assert.deepEqual(enigmaResult(raw, T + 1), []);
  assert.equal(enigmaResult(raw, T + ENIGMA_MS)[0].scores[0].points, 60);
  const ok = { type: "solve", round: 0, player: 1, answer: "x" };
  assert.deepEqual(parseEnigma(ok), ok);
  for (const change of [{ player: 5 }, { answer: 1 }, { answer: "x".repeat(61) }, { round: -1 }, { type: "x" }]) assert.equal(parseEnigma({ ...ok, ...change }), null);
});
