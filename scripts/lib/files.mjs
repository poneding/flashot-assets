import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { copyFile, mkdir, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

export async function sha256File(filePath) {
  const hash = createHash("sha256");
  await new Promise((resolve, reject) => {
    createReadStream(filePath)
      .on("data", (chunk) => hash.update(chunk))
      .on("error", reject)
      .on("end", resolve);
  });
  return hash.digest("hex");
}

export async function fileSize(filePath) {
  return (await stat(filePath)).size;
}

export async function copyLocalFile(source, destination) {
  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(source, destination);
}

export async function downloadFile(url, destination) {
  await mkdir(path.dirname(destination), { recursive: true });
  const partial = `${destination}.partial`;
  await rm(partial, { force: true });

  const response = await fetch(url, {
    headers: {
      "User-Agent": "flashot-assets-release-tool",
    },
  });
  if (!response.ok) {
    throw new Error(`download failed ${response.status} ${response.statusText}: ${url}`);
  }

  const bytes = new Uint8Array(await response.arrayBuffer());
  await writeFile(partial, bytes);
  await rename(partial, destination);
}
