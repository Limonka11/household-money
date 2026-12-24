const LOCALE = "en-GB";
const DAY_MS = 24 * 60 * 60 * 1000;

const twoDigits = (number) => String(number).padStart(2, "0");

/** Days are stored as "2026-12-24", months as "2026-12". */
export const dayOf = (date) =>
  `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;

const noonOf = (day) => new Date(`${day}T12:00:00`);

export const monthOf = (day) => day.slice(0, 7);

export const shiftMonth = (month, count) => {
  const firstDay = noonOf(`${month}-01`);
  firstDay.setMonth(firstDay.getMonth() + count);
  return monthOf(dayOf(firstDay));
};

export const formatMonth = (month) =>
  noonOf(`${month}-01`).toLocaleDateString(LOCALE, { month: "long", year: "numeric" });

export const formatMonthName = (month) =>
  noonOf(`${month}-01`).toLocaleDateString(LOCALE, { month: "long" });

export const formatDay = (day, today) => {
  if (day === today) return "Today";
  if (day === dayOf(new Date(noonOf(today).getTime() - DAY_MS))) return "Yesterday";
  return noonOf(day).toLocaleDateString(LOCALE, { weekday: "short", day: "numeric", month: "short" });
};
