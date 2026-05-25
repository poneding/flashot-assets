import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildAssetIndex,
  buildPackageManifest,
  canonicalPackageTag,
} from "../scripts/lib/manifest.mjs";

describe("Flashot asset manifests", () => {
  it("builds an OCR package manifest with canonical names and hashes", () => {
    const manifest = buildPackageManifest({
      packageId: "ocr.ppocrv4.zh-en",
      version: "1.0.0",
      engine: "paddleocr-ppocrv4",
      minAppVersion: "0.4.0",
      releaseBaseUrl: "https://github.com/poneding/flashot-assets/releases/download/ocr-ppocrv4-zh-en-v1.0.0",
      files: [
        { name: "det.onnx", sizeBytes: 3, sha256: "a".repeat(64) },
        { name: "rec.onnx", sizeBytes: 4, sha256: "b".repeat(64) },
        { name: "ppocr_keys_v1.txt", sizeBytes: 5, sha256: "c".repeat(64) },
      ],
    });

    assert.equal(manifest.schemaVersion, 1);
    assert.equal(manifest.packageId, "ocr.ppocrv4.zh-en");
    assert.equal(manifest.version, "1.0.0");
    assert.equal(manifest.assets.length, 3);
    assert.deepEqual(
      manifest.assets.map((asset) => asset.name),
      ["det.onnx", "rec.onnx", "ppocr_keys_v1.txt"],
    );
    assert.equal(
      manifest.assets[0].url,
      "https://github.com/poneding/flashot-assets/releases/download/ocr-ppocrv4-zh-en-v1.0.0/det.onnx",
    );
  });

  it("builds a global index that points Flashot at the latest package manifest", () => {
    const index = buildAssetIndex({
      packages: [
        {
          packageId: "ocr.ppocrv4.zh-en",
          latest: "1.0.0",
          engine: "paddleocr-ppocrv4",
          minAppVersion: "0.4.0",
          manifestUrl:
            "https://github.com/poneding/flashot-assets/releases/download/ocr-ppocrv4-zh-en-v1.0.0/manifest.json",
        },
      ],
    });

    assert.equal(index.schemaVersion, 1);
    assert.equal(index.packages["ocr.ppocrv4.zh-en"].latest, "1.0.0");
    assert.equal(
      index.packages["ocr.ppocrv4.zh-en"].manifestUrl,
      "https://github.com/poneding/flashot-assets/releases/download/ocr-ppocrv4-zh-en-v1.0.0/manifest.json",
    );
  });

  it("uses stable release tags for packages", () => {
    assert.equal(canonicalPackageTag("ocr.ppocrv4.zh-en", "1.0.0"), "ocr-ppocrv4-zh-en-v1.0.0");
  });
});
