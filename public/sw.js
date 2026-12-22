// Guarda o app no aparelho para abrir sem internet
const C = 'physical-v4', IMG = 'physical-img';
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(C), r = await fetch('/', { cache: 'reload' }), html = await r.clone().text();
  await c.put('/', r);
  const files = [...new Set([...html.matchAll(/\/_next\/static\/[^"'\\\s)]+/g)].map((m) => m[0]))];
  await Promise.allSettled([...files, '/manifest.webmanifest', '/icon-braco-192.png', ...['vellane', 'verily', 'creato-400', 'creato-500', 'creato-700'].map((f) => `/fonts/${f}.woff2`)].map((f) => c.add(f)));
  self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== C && k !== IMG) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') return e.respondWith((async () => {
    try { const r = await fetch(e.request); if (r.ok && u.pathname === '/') (await caches.open(C)).put('/', r.clone()); return r; } catch { return caches.match('/'); }
  })());
  const img = u.host === 'cdn.jsdelivr.net';
  if (img || (u.origin === location.origin && /^\/(_next\/static|fonts|icon)/.test(u.pathname))) e.respondWith((async () => {
    const hit = await caches.match(e.request); if (hit) return hit;
    const r = await fetch(e.request); if (r.ok || r.type === 'opaque') (await caches.open(img ? IMG : C)).put(e.request, r.clone()); return r;
  })());
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then((c) => (c[0] ? c[0].focus() : self.clients.openWindow('/')))); });
