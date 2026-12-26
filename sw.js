// Die App startet immer sofort aus der Kopie auf dem Handy, auch ohne Netz (Gym-Keller).
// Beim Öffnen wird im Hintergrund nach Neuem geschaut. Neues wird nur komplett übernommen,
// damit nie alte und neue Dateien gemischt laufen. Dann lädt sich die Seite einmal neu.
const CACHE = 'gym-trainer';
const DATEIEN = ['./', 'index.html', 'style.css', 'inhalt.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png'];
const holen = () => Promise.all(DATEIEN.map(async (d) => {
  const r = await fetch(`${d}?${Date.now()}`, { cache: 'no-store' }); // Zeitstempel, damit kein Zwischenspeicher antwortet
  if (!r.ok) throw new Error(d);
  return [d, r];
}));
const ablegen = async (neu) => { const c = await caches.open(CACHE); await Promise.all(neu.map(([d, r]) => c.put(d, r))); };
async function erneuern() {
  const neu = await holen(), c = await caches.open(CACHE);
  const gleich = await Promise.all(neu.map(async ([d, r]) => { const alt = await c.match(d); return !!alt && (await alt.text()) === (await r.clone().text()); }));
  if (gleich.every(Boolean)) return;
  await ablegen(neu);
  (await self.clients.matchAll()).forEach((k) => k.postMessage('neu'));
}
self.addEventListener('install', (e) => e.waitUntil(holen().then(ablegen).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const kopie = caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }));
  e.respondWith(kopie.then((k) => k || fetch(e.request)));
  if (e.request.mode === 'navigate') e.waitUntil(kopie.then((k) => k && erneuern()).catch(() => {}));
});
