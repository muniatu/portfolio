/**
 * The arithmetic behind the live dashboard, kept apart from the component
 * so it can be tested. No imports on purpose (see nav.ts).
 */
export type DashboardInput = {
  totals: {
    prototypeOpened: number;
    coffeePlpViewed: number;
    filterPanelOpened: number;
    cartOpened: number;
    subscriptionExplored: number;
    checkoutReached: number;
  };
  perColor: Array<{ color: string; addToCart: number }>;
};

export type DashboardNumbers = {
  /** People counted as having opened the prototype. */
  base: number;
  /** Whole percentages of `base`; null while there is no baseline. */
  rates: {
    list: number | null;
    filters: number | null;
    subscription: number | null;
    checkout: number | null;
  };
  totalAdds: number;
  /** Largest per-color count, at least 1, for scaling the bars. */
  maxAdds: number;
};

/**
 * Combine the numbers on screen with a fresh response. Every counter only
 * grows during a session, so a lower value means a bad read, never real
 * data: keep the higher of the two, counter by counter.
 */
export function mergeStats<T extends DashboardInput>(prev: T | null, next: T): T {
  if (!prev) return next;
  const totals = { ...next.totals };
  for (const key of Object.keys(totals) as Array<keyof DashboardInput["totals"]>) {
    totals[key] = Math.max(totals[key], prev.totals[key] ?? 0);
  }
  const before = new Map(prev.perColor.map((c) => [c.color, c.addToCart]));
  const perColor = next.perColor.map((c) => ({
    ...c,
    addToCart: Math.max(c.addToCart, before.get(c.color) ?? 0),
  }));
  return { ...next, totals, perColor };
}

export function dashboardNumbers(stats: DashboardInput | null): DashboardNumbers {
  const t = stats?.totals;
  const adds = (stats?.perColor ?? []).map((c) => c.addToCart);
  const largestAdd = Math.max(0, ...adds);

  // Each counter is one per device, so nothing can truly exceed the number
  // of people who opened the prototype. If the "opened" count is behind
  // (counters emptied after someone had already visited, or a lost
  // request), the busiest step is the better estimate.
  const base = t
    ? Math.max(
        t.prototypeOpened,
        t.coffeePlpViewed,
        t.filterPanelOpened,
        t.cartOpened,
        t.subscriptionExplored,
        t.checkoutReached,
        largestAdd,
      )
    : largestAdd;

  const rate = (n: number | undefined) =>
    base > 0 ? Math.round(((n ?? 0) / base) * 100) : null;

  return {
    base,
    rates: {
      list: rate(t?.coffeePlpViewed),
      filters: rate(t?.filterPanelOpened),
      subscription: rate(t?.subscriptionExplored),
      checkout: rate(t?.checkoutReached),
    },
    totalAdds: adds.reduce((sum, n) => sum + n, 0),
    maxAdds: Math.max(1, largestAdd),
  };
}
