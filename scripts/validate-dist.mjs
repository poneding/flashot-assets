#!/usr/bin/env node
import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");

let checked = 0;
for (const entry of await readdir(DIST, { withFileTypes: true }).catch(() => [])) {
  if (!entry.isDirectory()) continue;
  const manifestPath = path.join(DIST, entry.name, "manifest.json");
  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch {
    continue;
  }

  for (const asset of manifest.assets ?? []) {
    await access(path.join(DIST, entry.name, asset.name));
    checked += 1;
  }
}

if (checked === 0) {
  console.warn("No dist assets to validate yet.");
} else {
  console.log(`Validated ${checked} dist assets.`);
}
