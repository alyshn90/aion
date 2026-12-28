const VERSION = 'aion-v1.4.0';
const CORE = [
  './', './index.html', './manifest.json',
  './assets/icon.svg', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET') return;
  if(/fonts\.(googleapis|gstatic)\.com|unpkg\.com|peerjs/.test(req.url)){
    e.respondWith(caches.open(VERSION + '-libs').then(cache =>
      cache.match(req).then(cached => {
        const fetchP = fetch(req).then(res => { cache.put(req, res.clone()); return res; }).catch(()=>cached);
        return cached || fetchP;
      })
    ));
    return;
  }
  if(new URL(req.url).origin === location.origin){
    e.respondWith(caches.match(req).then(cached => {
      const fetchP = fetch(req).then(res => {
        if(res && res.status === 200) caches.open(VERSION).then(c => c.put(req, res.clone()));
        return res;
      }).catch(()=>cached);
      return cached || fetchP;
    }));
  }
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type:'window', includeUncontrolled:true }).then(list => {
    if(list.length){ list[0].focus(); return; }
    clients.openWindow('./index.html');
  }));
});