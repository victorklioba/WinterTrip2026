/* Offline cache for the trip site.
   Pages and files: network first (so updates arrive at once), cached copy when offline or slow.
   Fonts: cache first. Weather and currency: network first, cached copy when offline. */
const V='wt-v3';
const CORE=['./','index.html','apple.html','material.html','road.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(r,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res};
const netFirst=(r,ms,fallback)=>new Promise(resolve=>{let done=false;
 const t=setTimeout(()=>{caches.match(r,{ignoreSearch:true}).then(hit=>{if(hit&&!done){done=true;resolve(hit)}})},ms);
 fetch(r,{cache:'no-store'}).then(res=>{clearTimeout(t);put(r,res);if(!done){done=true;resolve(res)}}).catch(()=>{clearTimeout(t);caches.match(r,{ignoreSearch:true}).then(hit=>{if(!done){done=true;resolve(hit||fallback())}})})});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(/open-meteo\.com|er-api\.com/.test(u.hostname)){e.respondWith(fetch(r).then(res=>put(r,res)).catch(()=>caches.match(r)));return}
 if(/fonts\.(googleapis|gstatic)\.com/.test(u.hostname)){e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>put(r,res))));return}
 if(u.origin===location.origin){e.respondWith(netFirst(r,4000,()=>r.mode==='navigate'?caches.match('index.html'):Response.error()))}
});
