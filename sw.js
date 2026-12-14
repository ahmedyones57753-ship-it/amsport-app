const CACHE = 'amsport-v126';
const SHELL = ['./', './index.html', './manifest.json', './assets/fonts/cairo-arabic-wght-normal.woff2', './assets/fonts/cairo-latin-wght-normal.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

// الملفات المحلية: من الشبكة الأول (عشان التحديثات توصل)، ولو مفيش نت يرجع للكاش.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // الصفحة نفسها وملفات الكود: من غير كاش المتصفح خالص، عشان التحديث يوصل علطول
  const fresh = e.request.mode === 'navigate' || /\.(html|js|json)$/.test(url.pathname) || url.pathname.endsWith('/');
  e.respondWith(
    (fresh ? fetch(url.href, { cache: 'no-store', credentials: 'same-origin' }) : fetch(e.request)).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html')))
  );
});
