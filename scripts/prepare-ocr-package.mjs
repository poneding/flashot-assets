#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPackageManifest, canonicalPackageTag, stableJson } from "./lib/manifest.mjs";
import { copyLocalFile, downloadFile, fileSize, sha256File } from "./lib/files.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const PACKAGE_ID = "ocr.ppocrv4.zh-en";
const ENGINE = "paddleocr-ppocrv4";
const CANONICAL_FILES = [
  ["det.onnx", "det"],
  ["rec.onnx", "rec"],
  ["ppocr_keys_v1.txt", "keys"],
];

const args = parseArgs(process.argv.slice(2));
const version = args.version ?? "1.0.0";
const minAppVersion = args["min-app-version"] ?? "0.4.0";
const tag = canonicalPackageTag(PACKAGE_ID, version);
const releaseBaseUrl =
  args["release-base-url"] ??
  `https://github.com/poneding/flashot-assets/releases/download/${tag}`;
const outDir = path.join(DIST, tag);

await mkdir(outDir, { recursive: true });

const files = [];
for (const [fileName, key] of CANONICAL_FILES) {
  const destination = path.join(outDir, fileName);
  const sourcePath = args["from-dir"] ? path.join(args["from-dir"], fileName) : null;
  const sourceUrl = args[`${key}-url`];

  if (sourcePath) {
    await copyLocalFile(sourcePath, destination);
  } else if (sourceUrl) {
    await downloadFile(sourceUrl, destination);
  } else {
    throw new Error(
      `missing source for ${fileName}; pass --from-dir <dir> or --${key}-url <url>`,
    );
  }

  files.push({
    name: fileName,
    sizeBytes: await fileSize(destination),
    sha256: await sha256File(destination),
  });
}

const manifest = buildPackageManifest({
  packageId: PACKAGE_ID,
  version,
  engine: ENGINE,
  minAppVersion,
  releaseBaseUrl,
  files,
});

await writeFile(path.join(outDir, "manifest.json"), stableJson(manifest));
await writeFile(path.join(outDir, "manifest.preview.json"), stableJson({
  ...manifest,
  note: "Upload manifest.json and the listed assets to the matching GitHub Release tag.",
}));

console.log(`Prepared ${tag}`);
console.log(`Release files: ${outDir}`);
console.log(`Next: npm run build:index -- --base-url ${releaseBaseUrl.replace(`/${tag}`, "")}`);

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

