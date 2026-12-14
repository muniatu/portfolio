import test from "node:test";
import assert from "node:assert/strict";
import { isCrossSite } from "./request-guard.ts";

const req = (origin) =>
  new Request("https://adriacompte.com/api/proto-events", {
    method: "POST",
    headers: origin ? { origin } : {},
  });

test("posts from the site itself are allowed", () => {
  assert.equal(isCrossSite(req("https://adriacompte.com")), false);
});

test("posts without an Origin header are allowed (same as before)", () => {
  assert.equal(isCrossSite(req(null)), false);
});

test("posts from another site are rejected", () => {
  assert.equal(isCrossSite(req("https://evil.example")), true);
  assert.equal(isCrossSite(req("null")), true);
});
