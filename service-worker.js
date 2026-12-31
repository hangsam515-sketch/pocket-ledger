const CACHE = "pocket-ledger-v1-8-weekly-boss-candidate-39";
const FILES = ["./", "./index.html", "./manifest.json", "./icons/pl-icon-192.png", "./icons/pl-icon-512.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("pocket-ledger-") && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request, {cache:"no-store"}).then(async response => {
      if (response && response.ok) {
        // Cache the latest successful app shell before resolving the navigation.
        // A cache-write failure must not prevent the online page from loading.
        try { await caches.open(CACHE).then(cache => cache.put("./index.html", response.clone())); }
        catch (cacheError) { console.warn("Could not refresh the offline app shell:", cacheError); }
        return response;
      }
      // A server error (for example a transient 5xx) should still allow the
      // last known-good app shell to open when it is already cached.
      return (await caches.match("./index.html")) || response;
    }).catch(async () => (await caches.match("./index.html")) || Response.error()));
    return;
  }
  event.respondWith(caches.match(request).then(cached => {
    if (cached) return cached;
    return fetch(request).then(response => {
      if (response && response.ok) { const copy=response.clone(); caches.open(CACHE).then(cache=>cache.put(request,copy)); }
      return response;
    });
  }));
});
