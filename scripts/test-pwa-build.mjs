import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const clientRoot = path.join(projectRoot, "dist", "client");
const metadata = JSON.parse(
  await fs.readFile(path.join(clientRoot, "offline-assets.json"), "utf8"),
);
const worker = await fs.readFile(path.join(clientRoot, "sw.js"), "utf8");

assert.match(metadata.version, /^[a-f0-9]{12}$/);
assert.equal(new Set(metadata.assets).size, metadata.assets.length);
for (const required of ["/", "/favicon.svg", "/manifest.webmanifest"]) {
  assert(metadata.assets.includes(required), `Missing required asset: ${required}`);
}
for (const pattern of [/\.css$/, /page-.*\.js$/, /spell-catalog-.*\.js$/, /feat-catalog-.*\.js$/]) {
  assert(metadata.assets.some((asset) => pattern.test(asset)), `Missing asset matching ${pattern}`);
}
for (const asset of metadata.assets.filter((item) => item !== "/")) {
  await fs.access(path.join(clientRoot, asset.slice(1)));
}

assert(worker.includes(`const APP_VERSION = "${metadata.version}";`));
assert(worker.includes('request.mode === "navigate"'));
assert(worker.includes('url.pathname.startsWith("/_next/static/")'));
assert(worker.includes("event.respondWith(handleStaticAsset(request))"));
assert(!/handleStaticAsset[\s\S]*?shell\.match\("\/"\)/.test(worker));
assert(!/handleSameOriginGet[\s\S]*?shell\.match\("\/"\)/.test(worker));

console.log(`PWA build checks passed (${metadata.assets.length} precached assets, version ${metadata.version}).`);
