// Service worker viết tay: cache index.html + /assets/* để tải lại được khi mất mạng.
// Phiên bản cache = tham số ?v= (tên tệp entry băm của bản build), nên mỗi bản build mới là một cache mới.
const V = 'vl3d-' + new URL(self.location).searchParams.get('v')

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(V)
    const html = await (await fetch('/', { cache: 'reload' })).clone().text()
    const urls = ['/', ...(html.match(/\/assets\/[^"')\s]+/g) ?? [])]
    // phông nhúng nằm trong CSS (url(...)) nên quét thêm các tệp .css
    for (const css of urls.filter((u) => u.endsWith('.css'))) urls.push(...((await (await fetch(css)).text()).match(/\/assets\/[^"')\s]+/g) ?? []))
    await c.addAll(urls)
    self.skipWaiting()
  })())
})

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V) await caches.delete(k)
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url)
  if (r.method !== 'GET' || u.origin !== location.origin) return
  if (r.mode === 'navigate') {
    // trang: ưu tiên mạng (nhận bản mới), mất mạng thì dùng bản đã cache
    e.respondWith(fetch(r).catch(() => caches.match('/', { ignoreVary: true })))
  } else {
    // /assets có băm trong tên: cache trước
    e.respondWith(caches.match(r, { ignoreVary: true }).then((hit) => hit ?? fetch(r).then((res) => {
      if (res.ok) { const c = res.clone(); caches.open(V).then((k) => k.put(r, c)) }
      return res
    })))
  }
})
