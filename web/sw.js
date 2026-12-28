// Keeps the whole mess on the device. tools/stamp.mjs fills in the version and file list before deploy.
const VERSION = 'dev', FILES = [];
const CACHE = 'hemogoblin-' + VERSION;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), core = FILES.filter(f => !f.startsWith('audio/') || f.endsWith('.json')), rest = FILES.filter(f => !core.includes(f));
  await c.addAll(core.map(f => new Request(f, { cache: 'reload' })));
  // Sound is nice to have offline, but a dropped connection must not stop the install.
  await Promise.allSettled(rest.map(f => c.add(f)));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('hemogoblin-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (e.request.mode === 'navigate') { try { const r = await fetch(e.request); if (r.ok) return r; throw 0; } catch { return (await c.match(u.pathname.endsWith('/') ? u.pathname : u.pathname + '/', { ignoreSearch: true })) ?? (await c.match('play/')) ?? Response.error(); } }
    const hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit;
    const r = await fetch(e.request); if (r.ok && r.status === 200 && VERSION !== 'dev') c.put(e.request, r.clone()); return r;
  })());
});
