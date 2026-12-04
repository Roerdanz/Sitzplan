// Sitzplan – Service Worker: macht die App offline nutzbar. Es werden keine Daten verschickt.
const CACHE='sitzplan-v2';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async cache=>{
    const key=req.mode==='navigate'?'./index.html':req;
    const hit=await cache.match(key,{ignoreSearch:true});
    const net=fetch(req).then(res=>{if(res&&res.ok)cache.put(key,res.clone());return res;}).catch(()=>hit);
    return hit||net; // sofort aus dem Cache, im Hintergrund aktualisieren
  }));
});
