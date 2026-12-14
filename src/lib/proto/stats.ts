import { hgetall, isKvAvailable, isKvConfigured } from "./kv";
import {
  COLOR_GROUP_IDS,
  type ColorGroupId,
} from "./color-groups";
import { eventsHashFor, type ProtoSession } from "./session";

export type ProtoStats = {
  configured: boolean;
  totals: {
    articleViewed: number;
    /** Devices that opened the prototype inside a session. 0 outside one. */
    prototypeOpened: number;
    coffeePlpViewed: number;
    filterPanelOpened: number;
    cartOpened: number;
    subscriptionExplored: number;
    checkoutReached: number;
  };
  perColor: Array<{
    color: ColorGroupId;
    filterApplied: number;
    addToCart: number;
  }>;
};

/**
 * Server-side read of the prototype event counters. Wraps the Redis HGETALL
 * call in a typed shape the MDX component and the talk dashboard consume.
 * Without a session it reads the portfolio's own counters.
 *
 * Inside a session the read is strict: a KV outage throws rather than
 * reading as zero, so the live dashboard can keep its last numbers.
 */
export async function getProtoStats(
  session: ProtoSession | null = null,
): Promise<ProtoStats> {
  const configured = isKvConfigured();
  const raw = isKvAvailable()
    ? await hgetall(eventsHashFor(session), { strict: session !== null })
    : {};
  const get = (k: string) => Number.parseInt(raw[k] ?? "0", 10) || 0;

  return {
    configured,
    totals: {
      articleViewed: get("article_viewed"),
      prototypeOpened: get("prototype_opened"),
      coffeePlpViewed: get("coffee_plp_viewed"),
      filterPanelOpened: get("filter_panel_opened"),
      cartOpened: get("cart_opened"),
      subscriptionExplored: get("subscription_explored"),
      checkoutReached: get("checkout_reached"),
    },
    perColor: COLOR_GROUP_IDS.map((color) => ({
      color,
      filterApplied: get(`color_filter_applied:${color}`),
      addToCart: get(`add_to_cart:${color}`),
    })),
  };
}
