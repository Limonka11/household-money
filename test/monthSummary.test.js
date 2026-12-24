import assert from "node:assert/strict";
import test from "node:test";
import { shiftMonth } from "../web/src/calendar.js";
import { summarizeMonth } from "../web/src/monthSummary.js";

const entry = (id, date, amountCents, category, person) => ({ id, date, amountCents, category, person, note: "" });

test("a month keeps income apart from spending and leaves other months out", () => {
  const summary = summarizeMonth(
    [
      entry("a", "2026-12-01", 5000, "Groceries", "Ana"),
      entry("b", "2026-12-20", 90000, "Bills", "Ivo"),
      entry("c", "2026-12-20", 200000, "Income", "Ivo"),
      entry("d", "2026-11-30", 7000, "Groceries", "Ana"),
    ],
    "2026-12",
  );
  assert.equal(summary.spentCents, 95000);
  assert.equal(summary.receivedCents, 200000);
  assert.deepEqual(summary.byPerson, [
    { name: "Ivo", cents: 90000 },
    { name: "Ana", cents: 5000 },
  ]);
  assert.deepEqual(summary.days.map((day) => day.entries.map(({ id }) => id)), [["c", "b"], ["a"]]);
});

test("months roll over the year", () => {
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
  assert.equal(shiftMonth("2027-01", -1), "2026-12");
});
