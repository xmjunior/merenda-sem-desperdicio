const CACHE='merenda-v2.2';
const CORE=['./','./index.html','./style.css','./weekly.css','./weekly-app.js','./weekly-engine.js'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)));self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('merenda-')&&k!==CACHE&&!k.startsWith('merenda-daily')).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',event=>{const u=new URL(event.request.url);if(event.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.includes('/revisao-1/')||/\.(mp4|webm)$/.test(u.pathname))return;event.respondWith(fetch(event.request).catch(()=>caches.match(event.request)));});
