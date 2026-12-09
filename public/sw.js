/* EmberShaper offline worker.
 * The build replaces the marked block with a content-derived version and the
 * complete list of generated client assets. Keep the development defaults
 * valid so local development never registers a syntactically invalid worker.
 */
/* __EMBERSHAPER_BUILD_START__ */
const APP_VERSION = "dev";
const PRECACHE_ASSETS = ["/", "/favicon.svg", "/manifest.webmanifest"];
/* __EMBERSHAPER_BUILD_END__ */

const CACHE_PREFIX = "embershaper-";
const SHELL_CACHE = `${CACHE_PREFIX}shell-${APP_VERSION}`;
const RUNTIME_CACHE = `${CACHE_PREFIX}runtime-${APP_VERSION}`;
const CURRENT_CACHES = new Set([SHELL_CACHE, RUNTIME_CACHE]);

const isCacheableResponse = (response) =>
  response && response.ok && response.type !== "error";

const putSafely = async (cacheName, request, response) => {
  if (!isCacheableResponse(response) || request.method !== "GET") return;
  const cache = await caches.open(cacheName);
  await cache.put(request, response.clone());
};

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await cache.addAll(PRECACHE_ASSETS);

      // A failed addAll rejects installation, leaving the previous complete
      // worker and its caches untouched. Do not skipWaiting here: updates must
      // not replace the worker controlling a session without user consent.
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await caches.open(RUNTIME_CACHE);
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter(
            (cacheName) =>
              cacheName.startsWith(CACHE_PREFIX) &&
              !CURRENT_CACHES.has(cacheName),
          )
          .map((cacheName) => caches.delete(cacheName)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") void self.skipWaiting();
});

const cachedDocument = async (request) => {
  const shell = await caches.open(SHELL_CACHE);
  return (await shell.match(request, { ignoreSearch: true })) || shell.match("/");
};

const handleNavigation = async (request) => {
  // The document and its hashed bundles are prepared by the same worker
  // version. Serving the precached document first prevents old/new asset mixes.
  const cached = await cachedDocument(request);
  if (cached) return cached;

  // This branch is only a recovery path for a navigation/document request.
  // It is intentionally never used for scripts, styles, fonts or other assets.
  const response = await fetch(request);
  if (isCacheableResponse(response)) {
    await putSafely(RUNTIME_CACHE, request, response);
  }
  return response;
};

const handleStaticAsset = async (request) => {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;

  const response = await fetch(request);
  if (isCacheableResponse(response)) {
    await putSafely(RUNTIME_CACHE, request, response);
  }
  return response;
};

const handleSameOriginGet = async (request) => {
  try {
    const response = await fetch(request);
    if (isCacheableResponse(response)) {
      await putSafely(RUNTIME_CACHE, request, response);
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    throw error;
  }
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate" || request.destination === "document") {
    event.respondWith(handleNavigation(request));
    return;
  }

  if (
    url.pathname.startsWith("/_next/static/") ||
    ["script", "style", "font", "image"].includes(request.destination)
  ) {
    event.respondWith(handleStaticAsset(request));
    return;
  }

  event.respondWith(handleSameOriginGet(request));
});
