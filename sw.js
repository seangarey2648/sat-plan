// Offline support. Every file is cached on first visit, so the app opens with no signal.
// Files are served from the cache right away and refreshed in the background,
// so a new version shows up the next time the app is opened.
// When you change the list of files, bump VERSION.
const VERSION = 'sat-v1.3.0';
const FILES = ['./', 'index.html', 'app.js', 'lessons.js', 'questions.js', 'questions2.js', 'questions3.js', 'questions4.js', 'questions5.js',
  'manifest.webmanifest', 'fonts/Inter.woff2', 'fonts/SpaceGrotesk.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => { if (res && res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || (req.mode === 'navigate' ? cache.match('index.html') : Response.error());
  }));
});
