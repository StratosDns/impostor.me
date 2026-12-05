const test = require("node:test");
const assert = require("node:assert/strict");
const cases = require("../data/cases");

test("the word deck has at least 1,000 unique word-and-hint cases", () => {
  assert.ok(cases.length >= 1000, `Expected at least 1,000 cases, got ${cases.length}`);
  assert.equal(new Set(cases.map(({ word, hint }) => `${word}:${hint}`)).size, cases.length);
  assert.ok(cases.every(({ word, hint }) => word && hint && word !== hint));
});
