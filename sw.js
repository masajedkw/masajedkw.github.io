/* يحفظ صفحة الدخول على الجهاز لتفتح بدون إنترنت. لا يحفظ أي بيانات. */
const C='masajed-shell-v1';
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(['./','./index.html'])}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});

self.addEventListener('fetch', function(event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const own = url.origin === location.origin;
  const font = /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!own && !font) return;

  const storage = caches.open(C).catch(() => null);
  const findSaved = () => storage.then(cache =>
    cache ? cache.match(request, {ignoreSearch: own}).catch(() => undefined) : undefined
  );
  const network = fetch(request);
  event.waitUntil(network.then(response => {
    if (!response.ok && response.type !== 'opaque') return;
    const copy = response.clone();
    return storage.then(cache => cache && cache.put(request, copy));
  }).catch(() => {}));

  if (font) {
    event.respondWith(findSaved().then(hit => hit || network));
    return;
  }

  event.respondWith(network.catch(async error => {
    const hit = await findSaved();
    if (hit) return hit;
    throw error;
  }));
});
