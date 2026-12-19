const CACHE="yonkehub-v16";
const LIB="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.58.0/dist/umd/supabase.min.js";
const CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./apple-touch-icon.png","./icon-512.png","./icon-maskable-512.png","./config.js","./custom-menu.js","./shawarma/","./shawarma/index.html","./shawarma/cloud.js","./shawarma/manifest.webmanifest","./shawarma/icon-192.png","./shawarma/icon-512.png","./shawarma/icon-maskable-512.png","./shawarma/hero.jpg","./takoyonke/hero.jpg","./yonketato/hero.jpg","./takoyonke/","./takoyonke/index.html","./takoyonke/cloud.js","./takoyonke/manifest.webmanifest","./takoyonke/icon-192.png","./takoyonke/icon-512.png","./takoyonke/icon-maskable-512.png","./yonketato/","./yonketato/index.html","./yonketato/cloud.js","./yonketato/manifest.webmanifest","./yonketato/icon-192.png","./yonketato/icon-512.png","./yonketato/icon-maskable-512.png"];
const EXTRA=[LIB];
const isFont=h=>h==="fonts.googleapis.com"||h==="fonts.gstatic.com";
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE).then(()=>Promise.all(EXTRA.map(u=>c.add(u).catch(()=>{}))))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin&&u.hostname!=="cdn.jsdelivr.net"&&!isFont(u.hostname))return; // never cache Supabase data
  // network first; with no signal (or a slow one, after 1.5s) the saved copy opens instantly so the app works exactly like online
  const net=fetch(e.request).then(r=>{
    if(r&&(r.status===200||r.type==="opaque")){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}
    return r;
  });
  // exact match first, then the same file ignoring ?v=... so a reload offline never loses a script
  const saved=()=>caches.match(e.request).then(r=>r||caches.match(e.request,{ignoreSearch:true}));
  e.respondWith(Promise.race([net,new Promise(res=>setTimeout(res,1500)).then(()=>saved().then(r=>r||net))])
    .catch(()=>saved().then(r=>r||(e.request.mode==="navigate"?caches.match("./index.html"):undefined)||Response.error())));
  e.waitUntil(net.catch(()=>{}));
});
