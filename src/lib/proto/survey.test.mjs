import test from "node:test";
import assert from "node:assert/strict";
import { surveyHashFor, surveyVotedKeyFor } from "./session.ts";
import {
  SURVEY_LEVELS,
  parseLevel,
  surveyCounts,
} from "./survey.ts";

test("there are five levels, 1 to 5", () => {
  assert.deepEqual(SURVEY_LEVELS.map((l) => l.level), [1, 2, 3, 4, 5]);
  for (const l of SURVEY_LEVELS) {
    assert.ok(l.emoji.length > 0);
    assert.ok(l.label.length > 0);
  }
});

test("parseLevel accepts only the integers 1 to 5", () => {
  for (const ok of [1, 2, 3, 4, 5]) assert.equal(parseLevel(ok), ok);
  for (const bad of [0, 6, -1, 2.5, "3", null, undefined, NaN, {}, [3]]) {
    assert.equal(parseLevel(bad), null);
  }
});

test("each session has its own hash and its own once-per-phone flag", () => {
  assert.equal(surveyHashFor("gif"), "talk:survey:gif:r2");
  assert.equal(surveyHashFor("ensayo"), "talk:survey:ensayo:r2");
  assert.equal(surveyVotedKeyFor("gif"), "talk-survey-voted:gif:r2");
  assert.equal(surveyVotedKeyFor("ensayo"), "talk-survey-voted:ensayo:r2");
});

test("surveyCounts reads the hash into five counts and a total", () => {
  assert.deepEqual(surveyCounts({ "1": "2", "4": "10", "5": "7" }), {
    counts: [2, 0, 0, 10, 7],
    total: 19,
  });
});

test("surveyCounts ignores junk fields and bad numbers", () => {
  assert.deepEqual(surveyCounts({}), { counts: [0, 0, 0, 0, 0], total: 0 });
  assert.deepEqual(surveyCounts({ "3": "x", "9": "4", foo: "1", "2": "-3" }), {
    counts: [0, 0, 0, 0, 0],
    total: 0,
  });
});
