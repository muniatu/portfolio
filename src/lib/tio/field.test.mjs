import test from "node:test";
import assert from "node:assert/strict";
import { movePiece, pieceAt, spawnBunch } from "./field.ts";

const W = 390, H = 700, R = 54;
const piece = (extra) => ({ kind: "torro", x: 100, y: 100, speed: 200, tilt: 0, disguised: false, sway: 0, phase: 0, age: 0, turnsAt: null, turn: 0, ...extra });

test("bunches mix both kinds, overlap, and stay on the screen", () => {
  let torrons = 0, all = 0;
  for (let i = 0; i < 3000; i++) {
    const bunch = spawnBunch(W, H, R, 30);
    all += bunch.length;
    torrons += bunch.filter((p) => p.kind === "torro").length;
    for (const p of bunch) assert.ok(p.x >= R && p.x <= W - R, `x ${p.x}`);
    if (bunch.length > 1) {
      assert.equal(new Set(bunch.map((p) => p.kind)).size, 2);
      assert.ok(Math.abs(bunch[0].x - bunch[1].x) < R * 2);
    }
  }
  assert.ok(torrons / all > 0.45 && torrons / all < 0.55, `${torrons / all}`);
});

test("only arengades are disguised, and swinging stays on the screen", () => {
  let disguised = 0;
  for (let i = 0; i < 1500; i++) {
    for (const p of spawnBunch(W, H, R, 60)) {
      if (p.disguised) { disguised++; assert.equal(p.kind, "arengada"); }
      while (p.y < H) { movePiece(p, 1 / 30); assert.ok(p.x > 0 && p.x < W, `x ${p.x}`); }
    }
  }
  assert.ok(disguised > 100);
});

test("a tap hits the piece on top, and forgives a near miss", () => {
  const pair = [piece({}), piece({ kind: "arengada", x: 140 })];
  assert.equal(pieceAt(pair, 125, 100, R), 1);
  assert.equal(pieceAt(pair, 60, 100, R), 0);
  assert.equal(pieceAt([pair[0]], 100, 100 + R * 0.9, R), 0);
  assert.equal(pieceAt(pair, 300, 400, R), -1);
});

test("a treacherous torró turns into an arengada, and never at the start", () => {
  const traitor = piece({ y: 0, turnsAt: 200 });
  for (let i = 0; i < 55; i++) movePiece(traitor, 1 / 60);
  assert.equal(traitor.kind, "torro");
  for (let i = 0; i < 40; i++) movePiece(traitor, 1 / 60);
  assert.equal(traitor.kind, "arengada");
  assert.equal(traitor.turn, 1);
  for (let i = 0; i < 500; i++) assert.ok(spawnBunch(W, H, R, 5).every((p) => p.turnsAt === null && !p.disguised));
});
