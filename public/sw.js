// Service Worker Kegelkrampen: Seite auch ohne Netz starten (Kegelbahn, Funkloch).
// Eigene Dateien: erst Netz (immer aktuell), bei Funkloch der Zwischenspeicher.
// Firebase-Bibliotheken und Schriften (feste Versionen): erst Zwischenspeicher.
// Datenbank, Anmeldung und Fotos (Firestore, Auth, Storage) laufen nicht hierüber –
// deren Offline-Speicher übernimmt Firestore selbst (enablePersistence in js/backend.js).
const CACHE = 'kk-v2';
const NET_TIMEOUT = 4000; // so lange auf das Netz warten, dann den Zwischenspeicher nehmen

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await fetch('index.html', { cache: 'no-store' });
      const html = await res.clone().text();
      await c.put('index.html', res);
      // Alles, was index.html lädt (Skripte, Styles, Icons, Firebase), gleich mit ablegen.
      const urls = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1])
        .filter(u => !u.startsWith('data:') && !u.startsWith('mailto:') && (u.startsWith('https://www.gstatic.com/') || !/^https?:/.test(u)));
      await Promise.all(urls.map(u => c.add(new Request(u, { mode: /^https?:/.test(u) ? 'no-cors' : 'same-origin' })).catch(() => {})));
    } catch (err) {}
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

const netFirst = async (req, key) => {
  const c = await caches.open(CACHE);
  const net = fetch(req).then(res => { if (res.ok) c.put(key || req, res.clone()); return res; });
  const timeout = new Promise(r => setTimeout(r, NET_TIMEOUT, null));
  try {
    const res = await Promise.race([net, timeout]);
    if (res) return res;
  } catch (err) {}
  const hit = await c.match(key || req, { ignoreSearch: !key });
  if (hit) return hit;
  return net; // kein Zwischenspeicher: weiter auf das Netz warten (oder Fehler)
};

const cacheFirst = async req => {
  const c = await caches.open(CACHE);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') c.put(req, res.clone());
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Eigene Seiten (Impressum, Datenschutz) unter ihrem Namen ablegen, die App unter index.html.
  if (req.mode === 'navigate' && url.origin === location.origin) {
    const app = /\/(index\.html)?$/.test(url.pathname);
    return e.respondWith(netFirst(req, app ? 'index.html' : url.pathname));
  }
  if (url.origin === location.origin) {
    if (url.pathname.endsWith('/sw.js')) return;
    return e.respondWith(netFirst(req));
  }
  if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) return e.respondWith(cacheFirst(req));
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') return e.respondWith(cacheFirst(req));
});
