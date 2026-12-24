const CACHE = "our-money";
const APP_FILES = [
  "./",
  "fonts/LICENSE.txt",
  "fonts/inter-cyrillic-opsz-normal.woff2",
  "fonts/inter-latin-opsz-normal.woff2",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon.svg",
  "manifest.webmanifest",
  "src/HouseholdApp.js",
  "src/calendar.js",
  "src/categories.js",
  "src/components/CategoryGrid.js",
  "src/components/DateField.js",
  "src/components/DayList.js",
  "src/components/Icon.js",
  "src/components/Keypad.js",
  "src/components/MonthPicker.js",
  "src/components/NoteField.js",
  "src/components/ShareButton.js",
  "src/components/UndoLine.js",
  "src/ledger.js",
  "src/main.js",
  "src/money.js",
  "src/monthSummary.js",
  "src/phoneStorage.js",
  "src/place.js",
  "src/screens/CategoryScreen.js",
  "src/screens/EntryScreen.js",
  "src/screens/InstallScreen.js",
  "src/screens/LinkScreen.js",
  "src/screens/MonthScreen.js",
  "src/screens/NameScreen.js",
  "src/sheetLink.js",
  "src/useView.js",
  "styles/base.css",
  "styles/entry.css",
  "styles/month.css",
  "styles/setup.css",
  "vendor/preact-htm.js",
  "vendor/qrcode.js",
];

const keepAppFiles = async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(APP_FILES);
  await self.skipWaiting();
};

const refresh = async (request) => {
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
};

/** Opens from the phone at once and picks up a new version for the next start. */
const respond = async (event) => {
  const cached = await caches.match(event.request);
  const refreshed = refresh(event.request);
  if (!cached) return refreshed;
  event.waitUntil(refreshed.catch(() => {}));
  return cached;
};

self.addEventListener("install", (event) => event.waitUntil(keepAppFiles()));
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  const isAppFile = event.request.method === "GET" && new URL(event.request.url).origin === location.origin;
  if (isAppFile) event.respondWith(respond(event));
});
