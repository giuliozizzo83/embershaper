import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const clientRoot = path.join(projectRoot, "dist", "client");
const origin = "https://embershaper.test";
const metadata = JSON.parse(
  await fs.readFile(path.join(clientRoot, "offline-assets.json"), "utf8"),
);
const workerSource = await fs.readFile(path.join(clientRoot, "sw.js"), "utf8");
const listeners = new Map();
const stores = new Map();
let online = true;

const absoluteUrl = (input) => {
  const value = typeof input === "string" ? input : input.url;
  return new URL(value, origin).href;
};
const comparableUrl = (input, ignoreSearch = false) => {
  const url = new URL(absoluteUrl(input));
  if (ignoreSearch) url.search = "";
  return url.href;
};
const mimeFor = (pathname) => {
  if (pathname.endsWith(".js")) return "text/javascript";
  if (pathname.endsWith(".css")) return "text/css";
  if (pathname.endsWith(".svg")) return "image/svg+xml";
  if (pathname.endsWith(".webmanifest")) return "application/manifest+json";
  return "application/octet-stream";
};
const networkFetch = async (input) => {
  if (!online) throw new TypeError("Network unavailable");
  const url = new URL(absoluteUrl(input));
  if (url.pathname === "/") {
    return new Response("<!doctype html><main>EmberShaper</main>", {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
  const file = path.join(clientRoot, url.pathname.slice(1));
  try {
    return new Response(await fs.readFile(file), {
      status: 200,
      headers: { "content-type": mimeFor(url.pathname) },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
};

class MemoryCache {
  constructor(store) {
    this.store = store;
  }
  async addAll(inputs) {
    const additions = [];
    for (const input of inputs) {
      const response = await networkFetch(input);
      if (!response.ok) throw new TypeError(`Precache failed for ${input}`);
      additions.push([comparableUrl(input), response.clone()]);
    }
    for (const [key, response] of additions) this.store.set(key, response);
  }
  async match(input, options = {}) {
    const key = comparableUrl(input, options.ignoreSearch);
    for (const [storedKey, response] of this.store) {
      if (comparableUrl(storedKey, options.ignoreSearch) === key) {
        return response.clone();
      }
    }
  }
  async put(input, response) {
    this.store.set(comparableUrl(input), response.clone());
  }
}

const cacheStorage = {
  async open(name) {
    if (!stores.has(name)) stores.set(name, new Map());
    return new MemoryCache(stores.get(name));
  },
  async keys() {
    return [...stores.keys()];
  },
  async delete(name) {
    return stores.delete(name);
  },
  async match(input, options) {
    for (const store of stores.values()) {
      const response = await new MemoryCache(store).match(input, options);
      if (response) return response;
    }
  },
};

const workerGlobal = {
  location: { origin },
  clients: { claim: async () => undefined },
  skipWaiting: async () => undefined,
  addEventListener(type, handler) {
    listeners.set(type, handler);
  },
};
vm.runInNewContext(workerSource, {
  self: workerGlobal,
  caches: cacheStorage,
  fetch: networkFetch,
  URL,
  Set,
  Promise,
  Response,
  TypeError,
});

let installWork;
listeners.get("install")({ waitUntil: (work) => (installWork = work) });
await installWork;
assert.equal(stores.get(metadata.caches[0]).size, metadata.assets.length);

stores.set("embershaper-shell-obsolete", new Map());
stores.set("unrelated-cache", new Map());
let activateWork;
listeners.get("activate")({ waitUntil: (work) => (activateWork = work) });
await activateWork;
assert(!stores.has("embershaper-shell-obsolete"));
assert(stores.has(metadata.caches[0]));
assert(stores.has(metadata.caches[1]));
assert(stores.has("unrelated-cache"));

online = false;
const dispatchFetch = async (request) => {
  let responsePromise;
  listeners.get("fetch")({
    request,
    respondWith: (response) => (responsePromise = Promise.resolve(response)),
  });
  return responsePromise ? responsePromise : null;
};

const documentResponse = await dispatchFetch({
  method: "GET",
  mode: "navigate",
  destination: "document",
  url: `${origin}/?offline-test=1`,
});
assert.match(documentResponse.headers.get("content-type"), /^text\/html/);
assert.match(await documentResponse.text(), /EmberShaper/);

const jsAsset = metadata.assets.find((asset) => /page-.*\.js$/.test(asset));
const jsResponse = await dispatchFetch({
  method: "GET",
  mode: "same-origin",
  destination: "script",
  url: `${origin}${jsAsset}`,
});
assert.match(jsResponse.headers.get("content-type"), /^text\/javascript/);
assert(!/^\s*</.test(await jsResponse.text()));

for (const dynamicAsset of metadata.assets.filter((asset) =>
  /(spell|feat)-catalog-.*\.js$/.test(asset),
)) {
  const dynamicResponse = await dispatchFetch({
    method: "GET",
    mode: "same-origin",
    destination: "script",
    url: `${origin}${dynamicAsset}`,
  });
  assert.match(dynamicResponse.headers.get("content-type"), /^text\/javascript/);
  assert((await dynamicResponse.text()).length > 100);
}

const cssAsset = metadata.assets.find((asset) => asset.endsWith(".css"));
const cssResponse = await dispatchFetch({
  method: "GET",
  mode: "same-origin",
  destination: "style",
  url: `${origin}${cssAsset}`,
});
assert.equal(cssResponse.headers.get("content-type"), "text/css");

await assert.rejects(
  dispatchFetch({
    method: "GET",
    mode: "same-origin",
    destination: "script",
    url: `${origin}/_next/static/chunks/not-cached.js`,
  }),
  /Network unavailable/,
);

const postResponse = await dispatchFetch({
  method: "POST",
  mode: "cors",
  destination: "",
  url: `${origin}/api/pdf`,
});
assert.equal(postResponse, null);

console.log("Service worker runtime simulation passed: offline document, JS/CSS MIME, cache cleanup and POST bypass.");
