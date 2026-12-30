const prefix = 'career-desk-' + self.registration.scope + '-',
  cacheName = prefix + '5c20ee3570f8',
  files = ["./","./icon-192.png","./icon-512.png","./index.html","./jobs.json","./manifest.webmanifest","./mark.svg","./assets/dist-7W8C9lAi.js","./assets/dm-sans-latin-wght-normal-B-1ZcOuy.woff2","./assets/index-17MOih_j.js","./assets/index-D6mS4cs2.css","./assets/mammoth.browser-SCS-ea1n.js","./assets/manrope-latin-wght-normal-DJf-PKTH.woff2","./assets/pdf-TYrZqVzP.js","./assets/pdf.worker.min-BDPki_jR.js","./assets/pdf.worker.min-wgc6bjNh.mjs"]
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((c) => c.addAll(files.map((path) => new Request(path, { cache: 'reload' })))),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const n of await caches.keys())
        if (n.startsWith(prefix) && n !== cacheName) await caches.delete(n)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('message', (e) => {
  if (e.data === 'activate') self.skipWaiting()
})
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (
    e.request.method !== 'GET' ||
    e.request.headers.has('Authorization') ||
    !u.href.startsWith(self.registration.scope)
  )
    return
  e.respondWith(
    (async () => {
      const c = await caches.open(cacheName)
      if (u.pathname.endsWith('/jobs.json')) {
        try {
          const r = await fetch(e.request)
          if (r.ok && r.headers.get('content-type')?.includes('json')) {
            await c.put('./jobs.json', r.clone())
            return r
          }
        } catch {}
        return (await c.match('./jobs.json')) || Response.error()
      }
      if (e.request.mode === 'navigate') return (await c.match('./index.html')) || fetch(e.request)
      return (await c.match(e.request)) || fetch(e.request)
    })(),
  )
})
self.addEventListener('push', (e) => {
  let data = e.data?.json() || {}
  e.waitUntil(
    self.registration.showNotification('Career Desk', {
      body: data.body || 'Review your reminders',
      tag: 'career',
      icon: './icon-192.png',
    }),
  )
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(
    (async () => {
      for (const c of await clients.matchAll({ type: 'window' })) {
        if (c.url.startsWith(self.registration.scope)) {
          c.postMessage('alerts')
          return c.focus()
        }
      }
      return clients.openWindow('./?alerts=1')
    })(),
  )
})
