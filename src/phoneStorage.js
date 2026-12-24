const read = (key) => JSON.parse(localStorage.getItem(key) ?? "null");
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export const settingsStorage = {
  load: () => read("settings") ?? { sheetLink: null, person: null },
  store: (settings) => write("settings", settings),
};

export const ledgerStorage = (sheetLink) => ({
  load: () => read(`ledger ${sheetLink}`) ?? {},
  store: (ledger) => write(`ledger ${sheetLink}`, ledger),
});
