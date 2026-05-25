#!/usr/bin/env node
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildAssetIndex, compareVersions, stableJson } from "./lib/manifest.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const args = parseArgs(process.argv.slice(2));
const releaseBaseUrl = args["base-url"] ?? "https://github.com/poneding/flashot-assets/releases/download";

const packagesById = new Map();
for (const entry of await readdir(DIST, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const manifestPath = path.join(DIST, entry.name, "manifest.json");
  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch {
    continue;
  }

  const existing = packagesById.get(manifest.packageId);
  if (!existing || compareVersions(existing.version, manifest.version) < 0) {
    packagesById.set(manifest.packageId, {
      packageId: manifest.packageId,
      latest: manifest.version,
      engine: manifest.engine,
      minAppVersion: manifest.minAppVersion,
      manifestUrl: `${releaseBaseUrl.replace(/\/+$/, "")}/${entry.name}/manifest.json`,
      version: manifest.version,
    });
  }
}

const index = buildAssetIndex({ packages: [...packagesById.values()] });
await writeFile(path.join(DIST, "index.json"), stableJson(index));
console.log(`Wrote ${path.join(DIST, "index.json")}`);

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const raw = argv[i];
    if (!raw.startsWith("--")) throw new Error(`unexpected argument: ${raw}`);
    const key = raw.slice(2);
    const value = argv[i + 1];
    if (!value || value.startsWith("--")) {
      out[key] = "true";
    } else {
      out[key] = value;
      i += 1;
    }
  }
  return out;
}

