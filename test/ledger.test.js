import assert from "node:assert/strict";
import test from "node:test";
import { createLedger, deleteChange, saveChange } from "../web/src/ledger.js";

const lunch = { id: "lunch", date: "2026-12-24", amountCents: 1200, category: "Eating out", person: "Ana", note: "" };

const memoryStorage = () => {
  let saved = {};
  return { load: () => saved, store: (state) => (saved = state) };
};
const offline = async () => {
  throw new Error("offline");
};

test("an expense shows before the sheet answers", () => {
  const ledger = createLedger({ ...memoryStorage(), sendChanges: () => new Promise(() => {}) });
  ledger.record(saveChange(lunch));
  assert.deepEqual(ledger.entries(), [lunch]);
});

test("an expense typed offline survives closing the app and is sent later", async () => {
  const storage = memoryStorage();
  await createLedger({ ...storage, sendChanges: offline }).record(saveChange(lunch));

  const sent = [];
  const reopened = createLedger({
    ...storage,
    sendChanges: async (changes) => {
      sent.push(...changes);
      return [lunch];
    },
  });
  assert.deepEqual(reopened.entries(), [lunch]);
  await reopened.sync();
  assert.deepEqual(sent.map((change) => change.entry), [lunch]);
  assert.equal(reopened.pendingCount(), 0);
});

test("a change made while another is being sent goes out in the next round", async () => {
  const rounds = [];
  let answerFirst;
  const ledger = createLedger({
    ...memoryStorage(),
    sendChanges: (changes) => {
      rounds.push(changes.map((change) => change.kind));
      if (rounds.length === 1) return new Promise((resolve) => (answerFirst = () => resolve([lunch])));
      return Promise.resolve([]);
    },
  });
  const finished = ledger.record(saveChange(lunch));
  ledger.record(deleteChange(lunch.id));
  answerFirst();
  await finished;
  assert.deepEqual(rounds, [["save"], ["delete"]]);
  assert.deepEqual(ledger.entries(), []);
});
