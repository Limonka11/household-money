import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { text } from "node:stream/consumers";
import { fileURLToPath } from "node:url";
import { createFakeGoogle } from "./fakeGoogle.js";

const PORT = Number(process.env.PORT ?? 8799);
const ORIGIN = `http://localhost:${PORT}`;
const WEB_FOLDER = fileURLToPath(new URL("../web", import.meta.url));
const CONTENT_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};

const google = createFakeGoogle();

const appFile = async (path) => {
  const content = await readFile(join(WEB_FOLDER, normalize(path)));
  if (path !== "/src/sheetLink.js") return content;
  return content.toString().replace("https://script.google.com", ORIGIN);
};

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, ORIGIN);
  try {
    if (request.method === "POST") {
      response.setHeader("Access-Control-Allow-Origin", "*");
      return response.end(google.post(await text(request)));
    }
    const path = pathname === "/" ? "/index.html" : pathname;
    response.setHeader("Content-Type", CONTENT_TYPES[extname(path)] ?? "text/plain");
    response.setHeader("Cache-Control", "no-store");
    response.end(await appFile(path));
  } catch (error) {
    console.error(request.method, pathname, error.message);
    response.writeHead(404).end();
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`${ORIGIN}/#sheet=${encodeURIComponent(`${ORIGIN}/exec`)}`);
});
