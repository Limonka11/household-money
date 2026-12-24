/** @OnlyCurrentDoc */

const APP_ADDRESS = "https://limonka11.github.io/household-money/";
const CATEGORIES = ["Groceries", "Bills", "Eating out", "Transport", "Kids", "Health", "Fun", "Other", "Income"];
const COLUMNS = ["Date", "Amount", "Category", "Person", "Note", "ID"];
const ID_COLUMN = COLUMNS.indexOf("ID") + 1;

/** Page shown when you open the script's own link: one button into the app. */
function doGet() {
  transactionsSheet();
  const appLink = APP_ADDRESS + "#sheet=" + encodeURIComponent(ScriptApp.getService().getUrl());
  return HtmlService.createHtmlOutput(
    '<body style="font:18px system-ui;display:grid;place-content:center;min-height:90vh;text-align:center">' +
      "<p>Your sheet is ready.</p>" +
      '<a target="_top" href="' + appLink + '" style="background:#17614a;color:#fff;padding:16px 28px;border-radius:14px;text-decoration:none">Open the app</a>' +
      "</body>",
  )
    .setTitle("Our money")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

/** Saves the changes a phone sends and answers with the current transactions. */
function doPost(request) {
  const changes = JSON.parse(request.postData.contents).changes;
  changes.forEach(assertValidChange);

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = transactionsSheet();
    changes.forEach((change) => applyChange(sheet, change));
    if (sheet.getLastRow() > 1) ensureMonthsSheet();
    return ContentService.createTextOutput(JSON.stringify({ entries: recentEntries(sheet) })).setMimeType(
      ContentService.MimeType.JSON,
    );
  } finally {
    lock.releaseLock();
  }
}

function assertValidChange(change) {
  if (change.kind === "delete" && isText(change.entryId, 1, 64)) return;
  if (change.kind === "save" && isValidEntry(change.entry)) return;
  throw new Error("Invalid change");
}

function isValidEntry(entry) {
  const checks = [
    isText(entry.id, 1, 64),
    isText(entry.person, 0, 40),
    isText(entry.note, 0, 200),
    /^\d{4}-\d{2}-\d{2}$/.test(entry.date),
    Number.isInteger(entry.amountCents),
    entry.amountCents > 0,
    CATEGORIES.includes(entry.category),
  ];
  return checks.every(Boolean);
}

function isText(value, minLength, maxLength) {
  return typeof value === "string" && value.length >= minLength && value.length <= maxLength;
}

function applyChange(sheet, change) {
  switch (change.kind) {
    case "save":
      return saveEntry(sheet, change.entry);
    case "delete":
      return deleteEntry(sheet, change.entryId);
    default:
      throw new Error("Unknown change: " + change.kind);
  }
}

function saveEntry(sheet, entry) {
  const row = rowOfEntry(sheet, entry.id) || sheet.getLastRow() + 1;
  sheet
    .getRange(row, 1, 1, COLUMNS.length)
    .setValues([
      [
        Utilities.parseDate(entry.date + " 12:00", sheetTimeZone(), "yyyy-MM-dd HH:mm"),
        entry.amountCents / 100,
        entry.category,
        asPlainText(entry.person),
        asPlainText(entry.note),
        asPlainText(entry.id),
      ],
    ]);
}

function deleteEntry(sheet, entryId) {
  const row = rowOfEntry(sheet, entryId);
  if (row) sheet.deleteRow(row);
}

function rowOfEntry(sheet, entryId) {
  const cell = sheet
    .getRange(1, ID_COLUMN, sheet.getMaxRows(), 1)
    .createTextFinder(entryId)
    .matchEntireCell(true)
    .findNext();
  return cell ? cell.getRow() : null;
}

/** The leading apostrophe stops Sheets from reading a note like "=1+1" or "12/3" as a formula or date. */
function asPlainText(text) {
  return text === "" ? "" : "'" + text;
}

/** This year and last year. Older rows stay in the sheet. */
function recentEntries(sheet) {
  const rowCount = sheet.getLastRow() - 1;
  if (rowCount < 1) return [];

  const firstYear = new Date().getFullYear() - 1;
  const timeZone = sheetTimeZone();
  return sheet
    .getRange(2, 1, rowCount, COLUMNS.length)
    .getValues()
    .map((values, index) => ({ values: values, row: index + 2 }))
    .filter(({ values }) => isFilledIn(values) && values[0].getFullYear() >= firstYear)
    .map(({ values, row }) => ({
      id: values[5] || assignId(sheet, row),
      date: Utilities.formatDate(values[0], timeZone, "yyyy-MM-dd"),
      amountCents: Math.round(values[1] * 100),
      category: values[2],
      person: String(values[3]),
      note: String(values[4]),
    }));
}

function isFilledIn(values) {
  return values[0] instanceof Date && values[1] > 0 && values[2] !== "";
}

/** Rows typed straight into the sheet have no ID yet. */
function assignId(sheet, row) {
  const id = Utilities.getUuid();
  sheet.getRange(row, ID_COLUMN).setValue(id);
  return id;
}

function sheetTimeZone() {
  return SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
}

function transactionsSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  return spreadsheet.getSheetByName("Transactions") || createTransactionsSheet(spreadsheet);
}

function createTransactionsSheet(spreadsheet) {
  const firstSheet = spreadsheet.getSheets()[0];
  const sheet = firstSheet.getLastRow() === 0 ? firstSheet : spreadsheet.insertSheet();
  const rows = sheet.getMaxRows() - 1;
  const newRule = () => SpreadsheetApp.newDataValidation().setAllowInvalid(false);

  sheet.setName("Transactions").setFrozenRows(1);
  sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]).setFontWeight("bold");
  sheet.getRange(2, 1, rows, 1).setNumberFormat("dd mmm yyyy").setDataValidation(newRule().requireDate().build());
  sheet.getRange(2, 2, rows, 1).setNumberFormat("#,##0.00").setDataValidation(newRule().requireNumberGreaterThan(0).build());
  sheet.getRange(2, 3, rows, 1).setDataValidation(newRule().requireValueInList(CATEGORIES).build());
  sheet.hideColumns(ID_COLUMN);
  return sheet;
}

/** One row per month, one column per category. The formula adds new months by itself. */
function ensureMonthsSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (spreadsheet.getSheetByName("Months")) return;

  const sheet = spreadsheet.insertSheet("Months", 1);
  sheet
    .getRange("A1")
    .setFormula(
      '=QUERY(Transactions!A2:C, "select year(A), month(A)+1, sum(B) where A is not null ' +
        "group by year(A), month(A)+1 pivot C order by year(A) desc, month(A)+1 desc " +
        "label year(A) 'Year', month(A)+1 'Month'\", 0)",
    );
  sheet.getRange("C2:Z").setNumberFormat("#,##0.00");
  sheet.setFrozenRows(1);
  sheet.getRange("1:1").setFontWeight("bold");
}
