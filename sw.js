const cacheName='og-undertow-3f5849326a5c';
const files=["/","/install.js","/app.webmanifest","/icon.svg","/icon-192.png","/icon-512.png"];
self.addEventListener('install', event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(files);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('og-undertow-') && k!==cacheName).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', event=>{
  const u=new URL(event.request.url);
  if(event.request.method!=='GET'||u.origin!==self.location.origin)return;
  const p=u.pathname==='/index.html'?'/':u.pathname;
  if(!files.includes(p))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    return await cache.match(p) || fetch(event.request);
  })());
});
