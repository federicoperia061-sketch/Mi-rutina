// Guarda la app en el teléfono para que abra sin conexión.
// Los datos no pasan por acá: se guardan en el teléfono y se sincronizan con Supabase desde la app.
const CACHE = 'mi-rutina-v1'
const SHELL = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon-180.png']

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()))
})

const put = (req, res) => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return res }

self.addEventListener('fetch', e => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin === location.origin) {
    if (req.mode === 'navigate') {
      // Página: primero la red (para recibir actualizaciones); sin señal, la guardada.
      e.respondWith(fetch(req).then(r => put('/', r)).catch(() => caches.match('/')))
    } else if (url.pathname.startsWith('/assets/')) {
      // Archivos de Vite: tienen hash en el nombre, nunca cambian.
      e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => put(req, res))))
    } else {
      e.respondWith(fetch(req).then(res => put(req, res)).catch(() => caches.match(req)))
    }
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => put(req, res))))
  }
})
