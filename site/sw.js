/* Front Mastery service worker. Generated source; __BUILD_ID__ is replaced at build time. */
const BUILD_ID = "__BUILD_ID__";
const PREFIX = "front-mastery";
const STATIC_CACHE = `${PREFIX}-static-${BUILD_ID}`;
const PAGE_CACHE = `${PREFIX}-pages-${BUILD_ID}`;
const IMAGE_CACHE = `${PREFIX}-images-${BUILD_ID}`;
const OFFLINE_URL = "/offline.html";
const PRECACHE = [
  "/", "/offline.html", "/manifest.webmanifest", "/icons/front-mastery.svg",
  "/icons/icon-192.png", "/icons/icon-512.png", "/assets/course.css",
  "/assets/course.js", "/assets/pwa.js", "/assets/front.js", "/assets/landing.js",
  "/assets/search-index.json", "/tracks/roadmap/", "/tracks/javascript/",
  "/tracks/react/", "/tracks/nextjs/", "/tracks/interview/"
];
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(STATIC_CACHE);
    await Promise.allSettled(PRECACHE.map(url => cache.add(new Request(url, { cache: "reload" }))));
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(`${PREFIX}-`) && ![STATIC_CACHE,PAGE_CACHE,IMAGE_CACHE].includes(name)).map(name => caches.delete(name)));
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});
self.addEventListener("message", event => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});
async function trim(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) await Promise.all(keys.slice(0, keys.length - maxEntries).map(key => cache.delete(key)));
}
async function navigationStrategy(event) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const preload = await event.preloadResponse;
    const response = preload || await fetch(event.request);
    if (response?.ok && response.type === "basic") {
      event.waitUntil(cache.put(event.request, response.clone()).then(() => trim(PAGE_CACHE, 90)));
    }
    return response;
  } catch {
    return (await cache.match(event.request)) || (await caches.match(OFFLINE_URL));
  }
}
async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok && response.type === "basic") {
    await cache.put(request, response.clone());
    await trim(cacheName, maxEntries);
  }
  return response;
}
async function staleWhileRevalidate(event, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(event.request);
  const network = fetch(event.request).then(async response => {
    if (response.ok && response.type === "basic") {
      await cache.put(event.request, response.clone());
      await trim(cacheName, maxEntries);
    }
    return response;
  }).catch(() => null);
  if (hit) { event.waitUntil(network); return hit; }
  return (await network) || Response.error();
}
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(navigationStrategy(event));
    return;
  }
  if (url.pathname === "/sw.js" || url.pathname.startsWith("/_meta/")) return;
  if (/\.[a-f0-9]{12}\.(?:css|js)$/.test(url.pathname)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE, 40));
    return;
  }
  if (request.destination === "image" || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/og/")) {
    event.respondWith(staleWhileRevalidate(event, IMAGE_CACHE, 50));
    return;
  }
  if (["style","script","font"].includes(request.destination)) {
    event.respondWith(staleWhileRevalidate(event, STATIC_CACHE, 60));
  }
});
