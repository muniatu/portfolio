import test from "node:test";
import assert from "node:assert/strict";
import {
  CHOICES_EACH, DOLENTS_WORD, POEM, POEM_LETTERS, addBatch, batchFields, batchSize,
  dolentsResult, emptyBatch, nextParcel, parseDolents, readDolents, timeFor,
} from "./dolents.ts";

const game = (people, fields) =>
  readDolents(Object.fromEntries([["start", people], ...Object.entries(fields)].map(([k, v]) => [`d0:${k}`, String(v)])));

test("the rhyme ends in the hidden word", () => {
  assert.ok(POEM.at(-1).replace(/[^\p{L}]/gu, "").endsWith(DOLENTS_WORD));
});

test("presents score, coal hurts whoever gets it", () => {
  const { points } = game(4, { kept1: 10, "threw1-2": 3, kept2: 4, coal3: 1, kept3: 2, "gave4-1": 1 });
  assert.deepEqual(points, [50 + 6 + 5, 20 - 6, 10 - 5, 0]);
});

test("the rhyme needs the same from each person, however many play", () => {
  assert.equal(game(1, { kept1: CHOICES_EACH - 1 }).phase, "playing");
  assert.equal(game(1, { kept1: CHOICES_EACH }).phase, "done");
  assert.equal(game(4, { kept1: CHOICES_EACH }).phase, "playing");
  assert.equal(game(4, { kept1: CHOICES_EACH * 4 }).letters, POEM_LETTERS);
});

test("mistakes do not move the rhyme forward", () => {
  assert.equal(game(1, { coal1: 500, "gave1-2": 500 }).letters, 0);
});

test("parcels start honest, get tricky, and never lie about what they are", () => {
  const looks = new Set();
  for (let i = 0; i < 2000; i++) {
    assert.ok(["gift", "coal"].includes(nextParcel(i % 6).look));
    const { coal, look } = nextParcel(30);
    looks.add(look);
    assert.equal(coal, look === "coal" || look === "fake");
  }
  assert.equal(looks.size, 4);
  assert.deepEqual([timeFor(0), timeFor(50), timeFor(500)], [3200, 1300, 1300]);
});

test("batches add up and only write what changed", () => {
  const one = { ...emptyBatch(), kept: 2, threw: [0, 1, 0, 0] };
  const two = addBatch(one, one);
  assert.equal(batchSize(two), 6);
  assert.deepEqual(batchFields(1, two), [["kept1", 4], ["threw1-2", 2]]);
});

test("bad messages are refused", () => {
  const batch = { ...emptyBatch(), kept: 1, threw: [0, 1, 0, 0] };
  const ok = { type: "play", round: 0, player: 1, batch };
  assert.deepEqual(parseDolents(ok), ok);
  for (const change of [
    { player: 2 }, // that would be throwing at yourself
    { batch: { ...batch, kept: -1 } },
    { batch: { ...batch, threw: [0, 1] } },
    { batch: { ...batch, gave: "x" } },
    { batch: null },
    { type: "x" },
  ]) assert.equal(parseDolents({ ...ok, ...change }), null);
});

test("only finished games reach the overall scores", () => {
  assert.deepEqual(dolentsResult({ "d0:start": "1", "d0:kept1": "5" }), []);
  const [result] = dolentsResult({ "d:round": "1", "d0:start": "1", "d0:kept1": "90", "d0:threw1-2": "3" });
  assert.deepEqual(result.scores.map((s) => [s.points, s.played]), [[456, true], [0, false], [0, false], [0, false]]);
});
