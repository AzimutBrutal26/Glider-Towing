// Réseau d'abord (pour recevoir les mises à jour), copie locale si le réseau manque ou traîne.
const C='carnet-12',F=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const own=u.origin===location.origin,font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.host);if(!own&&!font)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),k=e.request.mode==='navigate'?'./':e.request,hit=await c.match(k);
    if(font&&hit)return hit;
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(k,r.clone());return r});
    if(!hit)return net;
    net.catch(()=>{});
    return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),2500))]);
  })())});
