// Lưu sẵn giao diện để mở ngay. Dữ liệu tài chính không bao giờ được lưu vào bộ nhớ đệm.
const C = 'pc-f65e626ad6', FILES = ["./","app.js","charts.js","csv.js","finance.js","fonts/be-vietnam-pro-latin-400-normal.woff2","fonts/be-vietnam-pro-latin-500-normal.woff2","fonts/be-vietnam-pro-latin-600-normal.woff2","fonts/be-vietnam-pro-latin-700-normal.woff2","fonts/be-vietnam-pro-vietnamese-400-normal.woff2","fonts/be-vietnam-pro-vietnamese-500-normal.woff2","fonts/be-vietnam-pro-vietnamese-600-normal.woff2","fonts/be-vietnam-pro-vietnamese-700-normal.woff2","icon-180.png","icon-192.png","icon-512.png","icon-96.png","icon-maskable-512.png","index.html","manifest.webmanifest","qr.js","styles.css"];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('pc-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
