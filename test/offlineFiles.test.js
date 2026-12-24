import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const webFolder = fileURLToPath(new URL("../web", import.meta.url));
const NOT_LISTED = ["sw.js", "index.html"];

test("every app file is kept for offline use", () => {
  const serviceWorker = readFileSync(join(webFolder, "sw.js"), "utf8");
  const missing = readdirSync(webFolder, { recursive: true, withFileTypes: true })
    .filter((item) => item.isFile() && !item.name.startsWith("."))
    .map((item) => relative(webFolder, join(item.parentPath, item.name)))
    .filter((path) => !NOT_LISTED.includes(path) && !serviceWorker.includes(`"${path}"`));
  assert.deepEqual(missing, []);
});
