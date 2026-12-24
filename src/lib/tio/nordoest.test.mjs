import test from "node:test";
import assert from "node:assert/strict";
import {
  HOME_POINTS, LOST_POINTS, RACE_MS, READY_MS, hit, isOff, newRunner, nordoestResult, parseNordoest, readNordoest, run,
} from "./nordoest.ts";

const T = 1_700_000_000_000;
const FIRST = T + READY_MS;
const joined = { join1: T - 5, join2: T - 5 };
const at = (now, fields = {}) =>
  readNordoest(Object.fromEntries(Object.entries({ start: T, ...joined, ...fields }).map(([k, v]) => [`n0:${k}`, String(v)])), now);

/** Someone who taps `react` ms after he starts wandering off. */
function play(react, seed = 7) {
  let s = seed;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let tio = newRunner(), time = 0, veering = 0, off = 0;
  for (; tio.progress < 100 && time < RACE_MS; time += 16) {
    tio = run(tio, 16, random);
    veering = tio.veer ? veering + 16 : 0;
    if (isOff(tio)) off += 16;
    if (veering >= react) tio = hit(tio, tio.veer, random).tio;
  }
  return { time, off, progress: tio.progress };
}

test("the quicker the stick, the sooner home, and left alone he never arrives", () => {
  for (const seed of [7, 99, 1234]) {
    const [quick, normal, slow] = [350, 700, 1300].map((ms) => play(ms, seed));
    assert.ok(quick.time < normal.time && normal.time < slow.time, JSON.stringify([quick, normal, slow]));
    assert.ok(quick.time > 39_000 && normal.time < 65_000, JSON.stringify([quick, normal, slow]));
    assert.ok(quick.off < 1_000);
    // Slow is not always home in time, but never far from it.
    assert.ok(slow.progress > 70);
    assert.ok(play(Infinity, seed).progress < 15);
  }
});

test("off the path he loses ground, and a tap brings him back", () => {
  const lost = { ...newRunner(40), x: 1.5, veer: 1 };
  assert.ok(run(lost, 100).progress < 40);
  assert.equal(run({ ...lost, progress: 0 }, 100).progress, 0);
  const { tio, how } = hit(lost, 1);
  assert.equal(how, "back");
  let back = tio;
  for (let i = 0; i < 26; i++) back = run(back, 16);
  assert.equal(back.x, 0);
  assert.ok(back.progress > 40);
});

test("a feint: he starts one way and bolts the other", () => {
  let tio = { ...newRunner(50), x: 0.3, veer: 1, feint: 0.4 };
  for (let i = 0; i < 20 && tio.veer === 1; i++) tio = run(tio, 16);
  assert.equal(tio.veer, -1);
  assert.equal(hit(tio, 1).how, "wrong");
  assert.equal(hit(tio, -1).how, "back");
});

test("from behind he runs even further off", () => {
  for (const veer of [-1, 1]) {
    const { tio, how } = hit({ ...newRunner(10), x: 0.6 * veer, veer }, -veer);
    assert.equal(how, "wrong");
    assert.ok(isOff(tio) && tio.veer === veer);
    assert.equal(hit(tio, veer).how, "back");
  }
});

test("a tap he did not deserve stops him; a double tap does no harm", () => {
  const { tio, how } = hit(newRunner(10), 1);
  assert.equal(how, "fright");
  assert.equal(run(tio, 500).progress, 10);
  assert.equal(hit(tio, 1).how, "none");
  assert.equal(hit(hit({ ...newRunner(10), x: 0.6, veer: 1 }, 1).tio, 1).how, "none");
});

test("the race: ready, running, and over when everyone is home", () => {
  assert.equal(readNordoest({}, T).phase, "lobby");
  assert.equal(at(T + 1).phase, "ready");
  assert.equal(at(FIRST).phase, "race");
  const one = at(FIRST + 40_000, { home2: FIRST + 35_000, run1: 50 });
  assert.equal(one.phase, "race");
  assert.deepEqual(one.places, [null, 1, null, null]);
  assert.deepEqual(one.points, [LOST_POINTS / 2, HOME_POINTS[0], 0, 0]);
  const both = { home2: FIRST + 35_000, home1: FIRST + 41_000 };
  assert.equal(at(FIRST + 41_000, both).phase, "done");
  assert.deepEqual(at(FIRST + 41_000, both).points, [HOME_POINTS[1], HOME_POINTS[0], 0, 0]);
  assert.equal(at(FIRST + 41_000, { ...both, join3: T + 1 }).phase, "done");
});

test("time runs out, and almost home is worth less than last one home", () => {
  assert.equal(at(FIRST + RACE_MS).phase, "done");
  assert.ok(at(FIRST + RACE_MS, { run1: 99 }).points[0] < HOME_POINTS[3]);
  assert.equal(at(FIRST + RACE_MS, { run1: 100 }).places[0], null);
});

test("ending early, results and bad messages", () => {
  assert.equal(readNordoest({ "n0:end": "5" }, T).phase, "done");
  assert.deepEqual(nordoestResult({ "n0:end": "5", "n:round": "1", "n:from": "1" }, T), []);
  const raw = { "n0:start": String(T), "n0:join1": "1", "n0:home1": String(FIRST + 9) };
  assert.equal(nordoestResult(raw, FIRST + 10)[0].scores[0].points, HOME_POINTS[0]);
  const ok = { type: "run", round: 0, player: 1, progress: 100 };
  assert.deepEqual(parseNordoest(ok), ok);
  for (const change of [{ player: 0 }, { progress: 101 }, { progress: -1 }, { progress: "1" }, { type: "x" }]) assert.equal(parseNordoest({ ...ok, ...change }), null);
});
