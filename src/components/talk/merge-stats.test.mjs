import test from "node:test";
import assert from "node:assert/strict";
import { mergeStats } from "./dashboard-numbers.ts";

const s = (opened, purple) => ({
  totals: {
    prototypeOpened: opened,
    coffeePlpViewed: 0,
    filterPanelOpened: 0,
    cartOpened: 0,
    subscriptionExplored: 0,
    checkoutReached: 0,
  },
  perColor: [{ color: "purple", addToCart: purple }],
});

test("counters on screen never go down", () => {
  const merged = mergeStats(s(40, 9), s(0, 0));
  assert.equal(merged.totals.prototypeOpened, 40);
  assert.equal(merged.perColor[0].addToCart, 9);
});

test("new highs are taken", () => {
  const merged = mergeStats(s(40, 9), s(42, 8));
  assert.equal(merged.totals.prototypeOpened, 42);
  assert.equal(merged.perColor[0].addToCart, 9);
});

test("the first response is taken as is", () => {
  assert.deepEqual(mergeStats(null, s(3, 1)), s(3, 1));
});
