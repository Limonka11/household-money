/** Names match the CATEGORIES list in google/Code.gs. */
export const INCOME = "Income";

export const CATEGORIES = [
  { name: "Groceries", icon: "basket", hue: 145 },
  { name: "Bills", icon: "receipt", hue: 250 },
  { name: "Eating out", icon: "utensils", hue: 40 },
  { name: "Transport", icon: "car", hue: 215 },
  { name: "Kids", icon: "baby", hue: 85 },
  { name: "Health", icon: "heart", hue: 10 },
  { name: "Fun", icon: "ticket", hue: 310 },
  { name: "Other", icon: "dots", hue: 280 },
  { name: INCOME, icon: "banknote", hue: 170 },
];

const UNKNOWN_CATEGORY = { icon: "dots", hue: 280 };

export const categoryNamed = (name) =>
  CATEGORIES.find((category) => category.name === name) ?? { ...UNKNOWN_CATEGORY, name };
