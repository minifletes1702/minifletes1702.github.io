// Guarda la app en el celu para que abra sin señal.
const V = 'minifletes-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './firebase-config.js', './logo.png', './icon-192.png', './icon-512.png'];
const CDN = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    // Primero internet (para tener siempre la última versión); si no hay señal, lo guardado.
    // cache: 'no-cache' = siempre pregunta al servidor si hay versión nueva (sin esperar los 10 min de GitHub).
    e.respondWith(fetch(r, {cache: 'no-cache'}).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r, {ignoreSearch: true}).then(x => x || caches.match('./index.html'))));
  } else if (CDN.includes(u.hostname)) {
    // Librerías y letras: lo guardado primero.
    e.respondWith(caches.match(r).then(x => x || fetch(r).then(res => {
      const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res;
    })));
  }
});
