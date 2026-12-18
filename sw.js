const CACHE="yonkehub-v9";
const CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./config.js","./shawarma/icon-192.png","./takoyonke/icon-192.png","./yonketato/icon-192.png"];
const MINE=new Set(CORE.map(p=>new URL(p,self.location).pathname));
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin||!MINE.has(u.pathname))return; // only the hub's own files; the two apps have their own service workers
  const net=fetch(e.request).then(r=>{if(r&&r.status===200){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r});
  const saved=()=>caches.match(e.request);
  e.respondWith(Promise.race([net,new Promise(res=>setTimeout(res,1500)).then(()=>saved().then(r=>r||net))]).catch(()=>saved().then(r=>r||caches.match("./index.html"))));
  e.waitUntil(net.catch(()=>{}));
});
