import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const clientRoot = path.join(projectRoot, "dist", "client");
const serverRoot = path.join(projectRoot, "dist", "server");
const workerPath = path.join(clientRoot, "sw.js");

const walk = async (directory) => {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(entryPath)));
    else if (entry.isFile()) files.push(entryPath);
  }
  return files;
};

const clientFiles = await walk(clientRoot);
const generatedAssetFiles = clientFiles
  .filter((file) => {
    const relative = path.relative(clientRoot, file).replaceAll(path.sep, "/");
    return (
      relative.startsWith("_next/static/") ||
      relative.startsWith("icons/app/") ||
      relative === "favicon.svg" ||
      relative === "manifest.webmanifest"
    );
  })
  .sort();

if (!generatedAssetFiles.some((file) => file.endsWith(".css"))) {
  throw new Error("PWA build: no generated CSS asset found.");
}
if (!generatedAssetFiles.some((file) => file.endsWith(".js"))) {
  throw new Error("PWA build: no generated JavaScript asset found.");
}
if (!generatedAssetFiles.some((file) => file.includes("spell-catalog-"))) {
  throw new Error("PWA build: spell catalog chunk was not generated.");
}
if (!generatedAssetFiles.some((file) => file.includes("feat-catalog-"))) {
  throw new Error("PWA build: feat catalog chunk was not generated.");
}

const versionHash = createHash("sha256");
for (const file of generatedAssetFiles) {
  const relative = path.relative(clientRoot, file).replaceAll(path.sep, "/");
  versionHash.update(relative);
  versionHash.update(await fs.readFile(file));
}

// Server output also participates in the version so a server-rendered document
// change cannot reuse the previous document cache with a new deployment.
for (const file of (await walk(serverRoot)).sort()) {
  versionHash.update(path.relative(serverRoot, file).replaceAll(path.sep, "/"));
  versionHash.update(await fs.readFile(file));
}

const version = versionHash.digest("hex").slice(0, 12);
const assets = [
  "/",
  ...generatedAssetFiles.map(
    (file) => `/${path.relative(clientRoot, file).replaceAll(path.sep, "/")}`,
  ),
];

const source = await fs.readFile(workerPath, "utf8");
const generatedBlock = `/* __EMBERSHAPER_BUILD_START__ */\nconst APP_VERSION = ${JSON.stringify(version)};\nconst PRECACHE_ASSETS = ${JSON.stringify(assets, null, 2)};\n/* __EMBERSHAPER_BUILD_END__ */`;
const generatedWorker = source.replace(
  /\/\* __EMBERSHAPER_BUILD_START__ \*\/[\s\S]*?\/\* __EMBERSHAPER_BUILD_END__ \*\//,
  generatedBlock,
);

if (generatedWorker === source) {
  throw new Error("PWA build: service worker build markers were not found.");
}

await fs.writeFile(workerPath, generatedWorker);
await fs.writeFile(
  path.join(clientRoot, "offline-assets.json"),
  `${JSON.stringify({ version, caches: [`embershaper-shell-${version}`, `embershaper-runtime-${version}`], assets }, null, 2)}\n`,
);

console.log(`PWA offline bundle ${version}: ${assets.length} assets.`);
