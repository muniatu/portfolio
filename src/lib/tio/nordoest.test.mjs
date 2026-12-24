import test from "node:test";
import assert from "node:assert/strict";
import {
  DIRECTIONS, LETTER_ORDER, READY_MS, REVEAL_MS, STEPS, cluesFor, nordoestResult,
  packPick, parseNordoest, pathFor, pointsFor, readNordoest, stepMs,
} from "./nordoest.ts";

const T = 1_700_000_000_000;
const FIRST = T + READY_MS;
const joined = { join1: T - 5, join2: T - 5 };
const at = (now, fields = {}) =>
  readNordoest(Object.fromEntries(Object.entries({ start: T, ...joined, ...fields }).map(([k, v]) => [`n0:${k}`, String(v)])), now);

test("every way home ends northwest and never turns straight back", () => {
  for (let round = 0; round < 300; round++) {
    const path = pathFor(round);
    assert.equal(path.length, STEPS);
    assert.equal(DIRECTIONS[path.at(-1)], "NO");
    path.slice(1).forEach((d, i) => assert.ok(d !== path[i] && d !== (path[i] + 4) % 8));
  }
  assert.notDeepEqual(pathFor(0), pathFor(1));
  assert.deepEqual([...LETTER_ORDER].sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test("together the clues leave exactly the right way; alone nobody knows", () => {
  for (let round = 0; round < 60; round++) {
    for (let step = 0; step < STEPS; step++) {
      for (const dealt of [[1, 2, 3, 4], [1, 3, 4], [2, 4]]) {
        const clues = Object.values(cluesFor(round, step, dealt));
        const all = clues.flat();
        assert.equal(new Set(all).size, 7);
        assert.ok(!all.includes(pathFor(round)[step]));
        for (const mine of clues) assert.ok(mine.length >= 1 && mine.length <= 4);
      }
      assert.equal(cluesFor(round, step, [2])[2].length, 7);
    }
  }
});

test("with nobody choosing, the clock still walks to the end", () => {
  assert.equal(readNordoest({}, T).phase, "lobby");
  assert.equal(at(T + 1).phase, "ready");
  assert.equal(at(FIRST).phase, "choose");
  assert.equal(at(FIRST + stepMs(0)).phase, "reveal");
  assert.equal(at(FIRST + stepMs(0) + REVEAL_MS).step, 1);
  let end = FIRST;
  for (let s = 0; s < STEPS; s++) end += stepMs(s) + REVEAL_MS;
  assert.equal(at(end - 1).phase, "reveal");
  assert.equal(at(end).phase, "done");
});

test("a crossroads closes when everyone has picked; only the right way scores", () => {
  const right = pathFor(0)[0];
  const picks = { s0p1: packPick(FIRST + 1000, right), s0p2: packPick(FIRST + 3000, (right + 1) % 8) };
  const state = at(FIRST + 3500, picks);
  assert.equal(state.phase, "reveal");
  assert.deepEqual(state.points, [pointsFor(0, 1000), 0, 0, 0]);
  assert.deepEqual(state.picks, [right, (right + 1) % 8, null, null]);
  assert.equal(at(FIRST + 3500, { ...picks, join3: T + 1 }).phase, "reveal");
  assert.deepEqual(at(FIRST, { join3: T + 1 }).dealt, [1, 2]);
});

test("everyone right earns the extra, but one person alone does not", () => {
  const right = pathFor(0)[0];
  const both = { s0p1: packPick(FIRST, right), s0p2: packPick(FIRST, right) };
  assert.deepEqual(at(FIRST + 1, both).points, [30, 30, 0, 0]);
  assert.deepEqual(at(FIRST + 1, { join2: 0, s0p1: packPick(FIRST, right) }).points, [25, 0, 0, 0]);
});

test("skipping, results and bad messages", () => {
  assert.equal(at(FIRST + 2100, { skip0: FIRST + 2000 }).phase, "reveal");
  const raw = { "n0:start": String(T), "n0:join1": "1", "n0:s0p1": String(packPick(FIRST, pathFor(0)[0])) };
  assert.deepEqual(nordoestResult(raw, FIRST + 1), []);
  assert.equal(nordoestResult(raw, T + 600_000)[0].scores[0].points, 25);
  const ok = { type: "pick", round: 0, player: 1, step: 7, direction: 7 };
  assert.deepEqual(parseNordoest(ok), ok);
  for (const change of [{ player: 0 }, { step: 8 }, { direction: 8 }, { direction: "1" }, { type: "x" }]) assert.equal(parseNordoest({ ...ok, ...change }), null);
});

test("ending early keeps the points made so far", () => {
  const pick = { s0p1: packPick(FIRST, pathFor(0)[0]) };
  const cut = at(FIRST + 100, { ...pick, end: FIRST + 50 });
  assert.deepEqual([cut.phase, cut.step, cut.points[0]], ["done", STEPS - 1, 25]);
  assert.equal(readNordoest({ "n0:end": "5" }, T).phase, "done");
  assert.deepEqual(nordoestResult({ "n0:end": "5", "n:round": "1", "n:from": "1" }, T), []);
});
