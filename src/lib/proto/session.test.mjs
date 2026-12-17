import test from "node:test";
import assert from "node:assert/strict";
import { parseSession, eventsHashFor, dedupePrefixFor } from "./session.ts";

test("parseSession accepts only the two sessions", () => {
  assert.equal(parseSession("gif"), "gif");
  assert.equal(parseSession("ensayo"), "ensayo");
  for (const bad of ["GIF", "gif ", "", "foo", "gif:x", null, undefined, 1, {}]) {
    assert.equal(parseSession(bad), null);
  }
});

test("no session keeps today's keys", () => {
  assert.equal(eventsHashFor(null), "nespresso:events");
  assert.equal(dedupePrefixFor(null), "nespresso-evt:");
});

test("a session gets its own keys, in the current round", () => {
  assert.equal(eventsHashFor("gif"), "nespresso:events:gif:r2");
  assert.equal(dedupePrefixFor("ensayo"), "nespresso-evt:ensayo:r2:");
});
