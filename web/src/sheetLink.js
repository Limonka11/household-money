const SHEET_ORIGIN = "https://script.google.com";

const parseUrl = (text) => {
  try {
    return new URL(text);
  } catch {
    return null;
  }
};

/** The link to the sheet travels after "#", so it never reaches the server hosting the app. */
export const sheetLinkFrom = (appLink) => {
  const hash = parseUrl(appLink)?.hash ?? "";
  const sheetLink = new URLSearchParams(hash.slice(1)).get("sheet");
  if (parseUrl(sheetLink)?.origin !== SHEET_ORIGIN) return null;
  return sheetLink;
};

export const appLinkFor = (sheetLink) => {
  const appLink = new URL(location.pathname, location.origin);
  appLink.hash = new URLSearchParams({ sheet: sheetLink });
  return appLink.href;
};

/** The scan code and iPhone home screen icons copy the address, so it always has to carry the link. */
export const keepInAddress = (sheetLink) => history.replaceState(history.state, "", appLinkFor(sheetLink));

/** A plain text body keeps the browser from sending a preflight, which Apps Script cannot answer. */
export const sendChangesTo = (sheetLink) => async (changes) => {
  const response = await fetch(sheetLink, {
    method: "POST",
    body: JSON.stringify({ changes }),
    signal: AbortSignal.timeout(30_000),
  });
  const { entries } = await response.json();
  if (!Array.isArray(entries)) throw new Error("The sheet sent no transactions");
  return entries;
};
