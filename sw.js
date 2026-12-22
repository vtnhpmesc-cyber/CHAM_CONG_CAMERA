/* AI Time Log – giúp ứng dụng nhân viên mở nhanh, chạy toàn màn hình và hiện thông báo nhắc giờ */
const C = 'aitimelog-nv-1';
const FILES = ['nhanvien.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !FILES.some(f => u.pathname.endsWith('/' + f))) return;
  // Lấy bản mới khi có mạng, mất mạng thì dùng bản đã lưu
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) if (c.url.includes('nhanvien')) return c.focus();
    return clients.openWindow('nhanvien.html');
  }));
});
