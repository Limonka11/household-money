import assert from "node:assert/strict";
import test from "node:test";
import { draftAfterKey } from "../web/src/components/Keypad.js";
import { centsFromDraft, draftFromCents, EMPTY_DRAFT, formatDraft } from "../web/src/money.js";

const type = (keys) => keys.reduce(draftAfterKey, EMPTY_DRAFT);

const typedAmounts = [
  { keys: ["2", "4", ".", "5"], shown: "24.5", cents: 2450 },
  { keys: ["2", "4", ",", "0", "5"], shown: "24.05", cents: 2405 },
  { keys: [".", "9"], shown: "0.9", cents: 90 },
  { keys: ["0", "0", "7"], shown: "7", cents: 700 },
  { keys: ["1", ".", "2", "3", "4"], shown: "1.23", cents: 123 },
  { keys: ["1", ".", ".", "2"], shown: "1.2", cents: 120 },
  { keys: ["1", "2", "3", "4", "5", "6"], shown: "12,345", cents: 1234500 },
  { keys: ["1", ".", "5", "Backspace", "Backspace", "Backspace"], shown: "0", cents: 0 },
];

typedAmounts.forEach(({ keys, shown, cents }) => {
  test(`typing ${keys.join(" ")} shows ${shown}`, () => {
    assert.equal(formatDraft(type(keys)), shown);
    assert.equal(centsFromDraft(type(keys)), cents);
  });
});

test("opening a saved amount keeps its value", () => {
  [1, 9, 10, 99, 100, 105, 2450, 9999999].forEach((cents) => assert.equal(centsFromDraft(draftFromCents(cents)), cents));
});
