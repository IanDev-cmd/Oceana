const CACHE = 'aether-soul-v6';
const ASSETS = ['/', '/index.html', '/style.css', '/app.js', '/charts.js', '/reminders.js', '/landing.js', '/install.js', '/install-capture.js', '/manifest.json',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-192.png', '/icons/icon-maskable-512.png', '/icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('aether-soul-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function cached(req) {
  const c = await caches.open(CACHE);
  return (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? c.match('/index.html') : undefined);
}

// Network first so new deploys show up, with the cache as the offline fallback.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname === '/sw.js') return;
  const nav = req.mode === 'navigate';
  e.respondWith((async () => {
    try {
      const res = await (nav ? fetch(req) : fetch(req, { cache: 'no-cache' }));
      if (res.ok && !res.redirected) {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then((c) => c.put(nav ? url.origin + url.pathname : req, copy)).catch(() => {}));
      }
      return res;
    } catch {
      return (await cached(req)) || Response.error();
    }
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => 'focus' in c);
    return open ? open.focus() : self.clients.openWindow('/?source=pwa');
  }));
});
