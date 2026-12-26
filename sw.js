// Zuerst das Neueste aus dem Netz. Kein oder schlechtes Netz (Gym-Keller): nach 1,5 s die letzte Kopie.
const CACHE = 'gym-trainer';
const DATEIEN = ['./', 'index.html', 'style.css', 'inhalt.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-600-normal.woff2'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const kopie = () => caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }));
  const netz = fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const k = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, k)); }
    return r;
  });
  const warten = new Promise((ok) => setTimeout(ok, 1500)).then(kopie).then((k) => k || netz);
  e.respondWith(Promise.race([netz, warten]).catch(async () => (await kopie()) || Response.error()));
});
