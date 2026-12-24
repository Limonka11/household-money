import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";

const isoDayOf = (date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");

const storedValue = (value) => (typeof value === "string" ? value.replace(/^'/, "") : value);

const createFakeSheet = () => {
  const rows = [];
  let name = "Sheet1";

  const rangeAt = (row, column, rowCount = 1, columnCount = 1) => {
    const range = {
      setValues: (values) => {
        values.forEach((rowValues, rowOffset) => {
          const target = (rows[row - 1 + rowOffset] ??= []);
          rowValues.forEach((value, offset) => (target[column - 1 + offset] = storedValue(value)));
        });
        return range;
      },
      setValue: (value) => range.setValues([[value]]),
      getValues: () =>
        Array.from({ length: rowCount }, (_, rowOffset) =>
          Array.from({ length: columnCount }, (_, offset) => rows[row - 1 + rowOffset]?.[column - 1 + offset] ?? ""),
        ),
      createTextFinder: (text) => ({
        matchEntireCell: () => ({
          findNext: () => {
            const index = rows.findIndex((cells) => cells[column - 1] === text);
            return index === -1 ? null : { getRow: () => index + 1 };
          },
        }),
      }),
      setFormula: () => range,
      setFontWeight: () => range,
      setNumberFormat: () => range,
      setDataValidation: () => range,
    };
    return range;
  };

  const sheet = {
    rows,
    getName: () => name,
    setName: (newName) => {
      name = newName;
      return sheet;
    },
    setFrozenRows: () => sheet,
    hideColumns: () => sheet,
    getMaxRows: () => 1000,
    getLastRow: () => rows.length,
    deleteRow: (row) => rows.splice(row - 1, 1),
    getRange: (first, ...rest) => (typeof first === "string" ? rangeAt(1, 1) : rangeAt(first, ...rest)),
  };
  return sheet;
};

/** Runs the real google/Code.gs against a spreadsheet kept in memory. */
export const createFakeGoogle = () => {
  const sheets = [createFakeSheet()];
  const rule = new Proxy({}, { get: () => () => rule });
  const spreadsheet = {
    getSpreadsheetTimeZone: () => "local",
    getSheets: () => sheets,
    getSheetByName: (name) => sheets.find((sheet) => sheet.getName() === name) ?? null,
    insertSheet: (name = "New") => {
      const sheet = createFakeSheet().setName(name);
      sheets.push(sheet);
      return sheet;
    },
  };
  const script = createContext({
    Date,
    SpreadsheetApp: { getActiveSpreadsheet: () => spreadsheet, newDataValidation: () => rule },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (text) => ({ setMimeType: () => text }),
    },
    Utilities: {
      getUuid: randomUUID,
      parseDate: (text) => new Date(text.replace(" ", "T")),
      formatDate: isoDayOf,
    },
  });
  runInContext(readFileSync(new URL("../google/Code.gs", import.meta.url), "utf8"), script);

  return {
    post: (body) => script.doPost({ postData: { contents: body } }),
    sheetNamed: spreadsheet.getSheetByName,
  };
};
