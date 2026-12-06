/* يحفظ صفحة الدخول على الجهاز لتفتح بدون إنترنت. لا يحفظ أي بيانات. */
const C='masajed-shell-v1';
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(['./','./index.html'])}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),own=u.origin===location.origin,font=/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!own&&!font)return;
  e.respondWith(caches.open(C).then(function(c){return c.match(r,{ignoreSearch:own}).then(function(hit){
    const net=fetch(r).then(function(res){if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res});
    if(font&&hit){net.catch(function(){});return hit}
    return net.catch(function(){if(hit)return hit;throw new Error('offline')})})}))});
