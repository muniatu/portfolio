import test from "node:test";
import assert from "node:assert/strict";
import { SOURCES, shortPath, bibliographyRedirects } from "./bibliography.ts";

test("every source has a unique, URL-safe slug", () => {
  const slugs = SOURCES.map((s) => s.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9-]+$/);
});

test("every source links to an https URL", () => {
  for (const s of SOURCES) assert.equal(new URL(s.url).protocol, "https:");
});

test("sources are ordered by year", () => {
  const years = SOURCES.map((s) => Number(s.year));
  assert.deepEqual(years, [...years].sort((a, b) => a - b));
});

test("short links redirect to the source, temporarily", () => {
  assert.equal(shortPath({ slug: "sprint" }), "/b/sprint");
  const sprint = bibliographyRedirects().find((r) => r.source === "/b/sprint");
  assert.deepEqual(sprint, {
    source: "/b/sprint",
    destination: "https://www.thesprintbook.com",
    permanent: false,
  });
  assert.equal(bibliographyRedirects().length, SOURCES.length);
});
