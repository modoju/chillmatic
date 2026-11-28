/* Lovely Day service worker: everything from the network first, with the last good copy as the offline fallback */
const SHELL = "lovelyday-shell-v4";
const DATA = "lovelyday-data-v4";
const SHELL_FILES = ["./", "index.html", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];
const DATA_HOSTS = ["api.open-meteo.com", "geocoding-api.open-meteo.com", "api.weather.gov", "api.rainviewer.com"];
const STATIC_HOSTS = ["unpkg.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES.map(f => new Request(f, {cache:"reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== SHELL && k !== DATA).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (DATA_HOSTS.includes(url.hostname)) {            // network first, last good copy if offline
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(DATA).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req)));
    return;
  }
  if (url.origin === location.origin) {               // the app itself: network first and past the browser's own cache, so a new publish shows up at once
    e.respondWith(fetch(req.url, {cache:"no-cache"}).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(SHELL).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(hit => hit || caches.match("index.html"))));
    return;
  }
  if (STATIC_HOSTS.includes(url.hostname)) {          // fonts and the map library: cache first
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(SHELL).then(c => c.put(req, copy)); }
      return res;
    })));
  }
  /* map and radar tiles go straight to the network */
});
