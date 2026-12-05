const test = require("node:test");
const assert = require("node:assert/strict");
const casesByLanguage = require("../data/cases");

for (const language of ["en", "el"]) {
  test(`the ${language} word deck has at least 1,000 unique word-and-hint cases`, () => {
    const cases = casesByLanguage[language];
    assert.ok(cases.length >= 1000, `Expected at least 1,000 cases, got ${cases.length}`);
    assert.equal(new Set(cases.map(({ word, hint }) => `${word}:${hint}`)).size, cases.length);
    assert.ok(cases.every(({ word, hint }) => word && hint && word !== hint));
  });
}

test("English and Greek decks use matching word-pair positions", () => {
  const englishCases = casesByLanguage.en;
  const greekCases = casesByLanguage.el;
  assert.equal(englishCases.length, greekCases.length);
  assert.ok(englishCases.every((entry, index) =>
    entry.word !== greekCases[index].word && entry.hint !== greekCases[index].hint
  ));
});

test("Greek round words and hints are written in Greek", () => {
  assert.ok(casesByLanguage.el.every(({ word, hint }) =>
    /\p{Script=Greek}/u.test(word) && /\p{Script=Greek}/u.test(hint)
  ));
});
