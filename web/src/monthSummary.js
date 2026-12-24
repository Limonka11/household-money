import { monthOf } from "./calendar.js";
import { INCOME } from "./categories.js";

const sumCents = (entries) => entries.reduce((total, entry) => total + entry.amountCents, 0);

const groupBy = (field, entries) => {
  const groups = new Map(entries.map((entry) => [entry[field], []]));
  entries.forEach((entry) => groups.get(entry[field]).push(entry));
  return [...groups];
};

const totalsBy = (field, entries) =>
  groupBy(field, entries)
    .map(([name, group]) => ({ name, cents: sumCents(group) }))
    .sort((a, b) => b.cents - a.cents);

/** Everything the month screen shows, for one month. */
export const summarizeMonth = (entries, month) => {
  const monthEntries = entries.filter((entry) => monthOf(entry.date) === month);
  const spending = monthEntries.filter((entry) => entry.category !== INCOME);
  const income = monthEntries.filter((entry) => entry.category === INCOME);
  const newestFirst = [...monthEntries].reverse().sort((a, b) => b.date.localeCompare(a.date));

  return {
    spentCents: sumCents(spending),
    receivedCents: sumCents(income),
    byCategory: totalsBy("category", spending),
    byPerson: totalsBy("person", spending),
    days: groupBy("date", newestFirst).map(([date, dayEntries]) => ({ date, entries: dayEntries })),
  };
};

export const firstMonthOf = (entries, currentMonth) =>
  entries.map((entry) => monthOf(entry.date)).reduce((a, b) => (a < b ? a : b), currentMonth);
