import test from "node:test";
import assert from "node:assert/strict";
import { dashboardNumbers } from "./dashboard-numbers.ts";

const stats = (totals, perColor = []) => ({
  totals: {
    prototypeOpened: 0,
    coffeePlpViewed: 0,
    filterPanelOpened: 0,
    cartOpened: 0,
    subscriptionExplored: 0,
    checkoutReached: 0,
    ...totals,
  },
  perColor,
});

test("before any data there is no baseline and no rates", () => {
  const n = dashboardNumbers(null);
  assert.equal(n.base, 0);
  assert.deepEqual(n.rates, { list: null, filters: null, subscription: null, checkout: null });
  assert.equal(n.totalAdds, 0);
  assert.equal(n.maxAdds, 1);
});

test("rates are percentages of the people who opened the prototype", () => {
  const n = dashboardNumbers(
    stats(
      { prototypeOpened: 10, coffeePlpViewed: 8, filterPanelOpened: 5, subscriptionExplored: 1, checkoutReached: 3 },
      [
        { color: "purple", addToCart: 4 },
        { color: "yellow", addToCart: 2 },
      ],
    ),
  );
  assert.equal(n.base, 10);
  assert.deepEqual(n.rates, { list: 80, filters: 50, subscription: 10, checkout: 30 });
  assert.equal(n.totalAdds, 6);
  assert.equal(n.maxAdds, 4);
});

test("a lost 'opened' count never hides activity or pushes a rate past 100", () => {
  // Counters were emptied, or one request was lost: steps outnumber openers.
  const n = dashboardNumbers(
    stats({ prototypeOpened: 1, coffeePlpViewed: 3, filterPanelOpened: 2 }, [
      { color: "navy", addToCart: 1 },
    ]),
  );
  assert.equal(n.base, 3);
  assert.deepEqual(n.rates, { list: 100, filters: 67, subscription: 0, checkout: 0 });

  const onlyAdds = dashboardNumbers(stats({}, [{ color: "navy", addToCart: 1 }]));
  assert.equal(onlyAdds.base, 1);
});
