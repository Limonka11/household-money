import assert from "node:assert/strict";
import test from "node:test";
import { createFakeGoogle } from "../dev/fakeGoogle.js";

const thisYear = new Date().getFullYear();
const lunch = { id: "lunch", date: `${thisYear}-03-05`, amountCents: 1999, category: "Eating out", person: "Ana", note: "=1+1" };
const post = (google, changes) => JSON.parse(google.post(JSON.stringify({ changes }))).entries;
const save = (entry) => ({ kind: "save", entry });

test("a saved expense comes back unchanged", () => {
  assert.deepEqual(post(createFakeGoogle(), [save(lunch)]), [lunch]);
});

test("sending the same expense twice keeps one row", () => {
  const google = createFakeGoogle();
  post(google, [save(lunch)]);
  assert.deepEqual(post(google, [save({ ...lunch, amountCents: 2100 })]), [{ ...lunch, amountCents: 2100 }]);
});

test("a deleted expense is gone, and deleting it again does nothing", () => {
  const google = createFakeGoogle();
  post(google, [save(lunch), save({ ...lunch, id: "dinner" })]);
  const remove = { kind: "delete", entryId: "lunch" };
  assert.deepEqual(post(google, [remove, remove]).map(({ id }) => id), ["dinner"]);
});

test("a row typed into the sheet gets an ID that stays the same", () => {
  const google = createFakeGoogle();
  post(google, [save(lunch)]);
  google.sheetNamed("Transactions").rows.push([new Date(thisYear, 4, 1), 12.5, "Fun", "Ivo", "", ""]);
  const [, first] = post(google, []);
  const [, second] = post(google, []);
  assert.equal(first.amountCents, 1250);
  assert.ok(first.id);
  assert.equal(first.id, second.id);
});

test("a half-typed row and rows older than last year are left out", () => {
  const google = createFakeGoogle();
  post(google, [save(lunch), save({ ...lunch, id: "old", date: `${thisYear - 2}-12-31` })]);
  google.sheetNamed("Transactions").rows.push([new Date(), "", "Fun", "", "", ""]);
  assert.deepEqual(post(google, []).map(({ id }) => id), ["lunch"]);
});

const invalidEntries = [
  { ...lunch, amountCents: -5 },
  { ...lunch, amountCents: "1999" },
  { ...lunch, category: "Yachts" },
  { ...lunch, date: "yesterday" },
  { ...lunch, note: "x".repeat(201) },
];
invalidEntries.forEach((entry) => {
  test(`the sheet refuses ${JSON.stringify(entry).slice(0, 90)}`, () => {
    const google = createFakeGoogle();
    assert.throws(() => post(google, [save(entry)]), /Invalid change/);
    assert.deepEqual(post(google, []), []);
  });
});
