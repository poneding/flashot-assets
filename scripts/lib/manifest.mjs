const SCHEMA_VERSION = 1;

export function canonicalPackageTag(packageId, version) {
  assertNonEmptyString(packageId, "packageId");
  assertNonEmptyString(version, "version");
  return `${packageId.replaceAll(".", "-")}-v${version}`;
}

export function buildPackageManifest({
  packageId,
  version,
  engine,
  minAppVersion,
  releaseBaseUrl,
  files,
}) {
  assertNonEmptyString(packageId, "packageId");
  assertNonEmptyString(version, "version");
  assertNonEmptyString(engine, "engine");
  assertNonEmptyString(minAppVersion, "minAppVersion");
  assertNonEmptyString(releaseBaseUrl, "releaseBaseUrl");
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error("files must be a non-empty array");
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    packageId,
    version,
    engine,
    minAppVersion,
    assets: files.map((file) => {
      assertNonEmptyString(file.name, "file.name");
      assertSha256(file.sha256, file.name);
      if (!Number.isSafeInteger(file.sizeBytes) || file.sizeBytes <= 0) {
        throw new Error(`${file.name} sizeBytes must be a positive integer`);
      }
      return {
        name: file.name,
        url: `${releaseBaseUrl.replace(/\/+$/, "")}/${encodeURIComponent(file.name)}`,
        sha256: file.sha256,
        sizeBytes: file.sizeBytes,
      };
    }),
  };
}

export function buildAssetIndex({ packages }) {
  if (!Array.isArray(packages) || packages.length === 0) {
    throw new Error("packages must be a non-empty array");
  }

  const out = {
    schemaVersion: SCHEMA_VERSION,
    packages: {},
  };

  for (const pkg of packages) {
    assertNonEmptyString(pkg.packageId, "packageId");
    assertNonEmptyString(pkg.latest, `${pkg.packageId}.latest`);
    assertNonEmptyString(pkg.engine, `${pkg.packageId}.engine`);
    assertNonEmptyString(pkg.minAppVersion, `${pkg.packageId}.minAppVersion`);
    assertNonEmptyString(pkg.manifestUrl, `${pkg.packageId}.manifestUrl`);
    out.packages[pkg.packageId] = {
      latest: pkg.latest,
      engine: pkg.engine,
      minAppVersion: pkg.minAppVersion,
      manifestUrl: pkg.manifestUrl,
    };
  }

  return out;
}

export function compareVersions(a, b) {
  const aa = String(a).split(".").map((part) => Number.parseInt(part, 10));
  const bb = String(b).split(".").map((part) => Number.parseInt(part, 10));
  for (let i = 0; i < Math.max(aa.length, bb.length); i += 1) {
    const ai = Number.isFinite(aa[i]) ? aa[i] : 0;
    const bi = Number.isFinite(bb[i]) ? bb[i] : 0;
    if (ai !== bi) return ai - bi;
  }
  return 0;
}

export function stableJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function assertNonEmptyString(value, field) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${field} must be a non-empty string`);
  }
}

function assertSha256(value, label) {
  if (typeof value !== "string" || !/^[a-f0-9]{64}$/i.test(value)) {
    throw new Error(`${label} sha256 must be 64 hex characters`);
  }
}
