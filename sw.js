// Lưu sẵn các file của app để mở nhanh và mở được khi mạng yếu.
const CACHE = 'kiemton-v1';
const STATIC = ['xlsx.full.min.js', 'zxing-reader.js', 'zxing_reader.wasm', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
const PAGES = ['./', 'index.html', 'config.js'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(STATIC.concat(PAGES))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;   // máy chủ Google: không can thiệp
  const isStatic = STATIC.some((f) => url.pathname.endsWith('/' + f));
  if (isStatic) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return res; })));
  } else {
    // trang và config: lấy bản mới nhất, mất mạng thì dùng bản đã lưu
    e.respondWith(fetch(e.request).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return res; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
  }
});
