const CURRENCY = "EUR";
const LOCALE = "en-IE";
const MAX_WHOLE_DIGITS = 5;

const currencyFormat = new Intl.NumberFormat(LOCALE, { style: "currency", currency: CURRENCY });
const wholeFormat = new Intl.NumberFormat(LOCALE);

export const currencySymbol = currencyFormat
  .formatToParts(0)
  .find((part) => part.type === "currency").value;

export const formatCents = (cents) => currencyFormat.format(cents / 100);

/** The typed amount before it is saved: whole digits, and cents once "." was pressed. */
export const EMPTY_DRAFT = Object.freeze({ whole: "", cents: null });

export const draftFromCents = (amountCents) => {
  const whole = String(Math.floor(amountCents / 100));
  if (amountCents % 100 === 0) return { whole, cents: null };
  return { whole, cents: String(amountCents % 100).padStart(2, "0") };
};

export const centsFromDraft = ({ whole, cents }) =>
  Number(whole) * 100 + Number((cents ?? "").padEnd(2, "0"));

export const formatDraft = ({ whole, cents }) => {
  const wholeText = wholeFormat.format(Number(whole));
  if (cents === null) return wholeText;
  return `${wholeText}.${cents}`;
};

export const typeDigit = (draft, digit) => {
  if (draft.cents !== null) return { ...draft, cents: (draft.cents + digit).slice(0, 2) };
  if (draft.whole.length >= MAX_WHOLE_DIGITS) return draft;
  return { ...draft, whole: String(Number(draft.whole + digit)) };
};

export const typePoint = (draft) => ({ ...draft, cents: draft.cents ?? "" });

export const eraseLast = ({ whole, cents }) => {
  if (cents === null) return { whole: whole.slice(0, -1), cents };
  if (cents === "") return { whole, cents: null };
  return { whole, cents: cents.slice(0, -1) };
};
