/* Offline cache for the trip site. Pages and files: cache first, refreshed in the background.
   Weather and currency: network first, cached copy when offline. */
const V='wt-v1';
const CORE=['./','index.html','apple.html','material.html','road.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(/open-meteo\.com|er-api\.com/.test(u.hostname)){
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r)));return}
 if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com/.test(u.hostname)){
  e.respondWith(caches.match(r,{ignoreSearch:u.origin===location.origin}).then(hit=>{
   const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>hit||(r.mode==='navigate'?caches.match('index.html'):undefined));
   return hit||net}))}
});
